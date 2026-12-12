// Render on the film clock. Speed changes and overlays only affect the review copy.
import fs from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { source, fps, frameCount, span } from './span.mjs';
import { production, run, read, write } from './production.mjs';
import { historyFor, keyFor, renderRange, reviewDir, valid } from './cache.mjs';

export async function prepare(project, a, b, opt) {
  fs.mkdirSync(reviewDir, { recursive: true });
  const key = keyFor(a, b, opt.draft);
  const base = `${reviewDir}/${key}`;
  if (opt.reference) return { a, b, base };
  const history = historyFor(key);
  const saved = fs.existsSync(history) ? read(history) : {};
  const prior = saved.reference === project.reference ? saved : {};
  const [current, bts] = await Promise.all([
    renderRange(project, a, b, 'final', opt.draft),
    opt.bts ? renderRange(project, a, b, 'bts', opt.draft) : null,
  ]);
  const previous = prior.current === current ? prior.previous : prior.current;
  const best = prior.best;
  write(history, { current, previous, best, reference: project.reference });
  return { a, b, base, current, previous, best, bts, history };
}

export function pin(record) {
  const prior = read(record.history);
  if (prior.current !== record.current) throw new Error('The review range has changed. Regenerate it first.');
  write(record.history, { ...prior, best: record.current });
}

export async function clip(record, opt = {}) {
  const { a, b, base } = record;
  const current = opt.reference ? null : record.current;
  const n = b - a;
  const speed = Number(opt.speed ?? 1);
  const width = opt.draft ? 320 : opt.reference ? 480 : 960;
  const height = width * 3 / 4;
  const panels = ['source'];
  const args = ['-v', 'error', '-y', '-ss', a / fps, '-t', n / fps, '-i', source];
  function panel(name, path) {
    panels.push(name);
    args.push('-i', path);
  }
  if (opt.against) {
    const file = record[opt.against];
    if (!file || !valid(file, n)) throw new Error(`No verified ${opt.against} render for this interval and quality`);
    panel(opt.against, file);
  }
  if (current) panel('current', current);
  if (opt.bts) panel('bts', record.bts);

  const filters = panels.map((name, i) =>
    `[${i}:v]scale=${width}:${height},setsar=1,format=yuv420p,setpts=PTS-STARTPTS[${name}]`);
  if (opt.diff) {
    filters.push('[source]split[src][left]', '[current]split[cur][right]',
      '[left][right]blend=all_mode=difference,format=gray,format=yuv420p[diff]');
    panels[0] = 'src';
    panels[panels.indexOf('current')] = 'cur';
    panels.push('diff');
  }
  const stack = panels.length === 1 ? '' : `hstack=inputs=${panels.length}:shortest=1,`;
  filters.push(panels.map(name => `[${name}]`).join('') + stack + `setpts=PTS/${speed}[video]`);
  const tempo = speed === 1 ? 'anull' : speed === 0.5 ? 'atempo=0.5' : 'atempo=0.5,atempo=0.5';
  filters.push(`[0:a]asetpts=PTS-STARTPTS,${tempo},apad,atrim=duration=${n / fps / speed}[audio]`);
  const names = panels.map(name => ({ src: 'source', cur: 'current' })[name] ?? name);
  console.log(names.join(' | '));
  const output = opt.output ?? [base, ...names, speed + 'x'].join('-') + '.mp4';
  await run('ffmpeg', [...args, '-filter_complex', filters.join(';'), '-map', '[video]', '-map', '[audio]',
    '-r', fps * speed, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', 16, '-c:a', 'aac', '-movflags', '+faststart', output]);
  return output;
}

async function main() {
  const options = {};
  for (const name of ['from', 'to', 'pad', 'speed', 'against']) options[name] = { type: 'string' };
  for (const name of ['draft', 'reference', 'diff', 'bts', 'metrics', 'pin-best', 'help']) options[name] = { type: 'boolean' };
  const { values: opt } = parseArgs({ options });
  if (opt.help) {
    console.log('node tools/review.mjs --from A --to B [--pad 0.5] [--speed 1|0.5|0.25]\n' +
      '  [--draft] [--reference | [--diff] [--bts] [--metrics] [--against previous|best] [--pin-best]]');
    process.exit(0);
  }
  const speed = Number(opt.speed ?? 1);
  if (opt.from === undefined || opt.to === undefined || ![1, 0.5, 0.25].includes(speed)) {
    throw new Error('Supply --from and --to in seconds, speed 1, 0.5 or 0.25');
  }
  if (opt.against && !['previous', 'best'].includes(opt.against)) throw new Error('Use --against previous or best');
  if (opt.reference && (opt.bts || opt.metrics || opt.diff || opt.against || opt['pin-best'])) {
    throw new Error('Reference mode has no render to compare');
  }
  const [a, b] = await span(opt.from, opt.to, opt.pad ?? 0.5);
  const record = await prepare(production(await frameCount(source)), a, b, opt);
  console.log(`Film frames [${a}, ${b}), clip time 0 = ${a / fps}s, speed ${speed}x`);
  console.log(await clip(record, opt));
  if (opt.metrics) await run('.venv/bin/python', ['tools/py/metrics.py', source, record.current, a, b - a, record.base + '.csv']);
  if (opt['pin-best']) pin(record);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await main();
