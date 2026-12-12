// Render on the film clock. Speed changes and overlays only affect the review copy.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { parseArgs } from 'node:util';
import { source, fps, frameCount, span } from './span.mjs';

const options = {};
for (const name of ['from', 'to', 'pad', 'speed', 'against']) options[name] = { type: 'string' };
for (const name of ['draft', 'reference', 'diff', 'bts', 'metrics', 'help']) options[name] = { type: 'boolean' };
const { values: opt } = parseArgs({ options });
if (opt.help) {
  console.log('node tools/review.mjs --from A --to B [--pad 0.5] [--speed 1|0.5|0.25]\n' +
    '  [--draft] [--reference | [--diff] [--bts] [--metrics] [--against previous]]');
  process.exit(0);
}
const speed = Number(opt.speed ?? 1);
if (opt.from === undefined || opt.to === undefined || ![1, 0.5, 0.25].includes(speed)) {
  throw new Error('Supply --from and --to in seconds, speed 1, 0.5 or 0.25');
}
if (opt.against && opt.against !== 'previous') throw new Error('Use --against previous');
if (opt.reference && (opt.bts || opt.metrics || opt.diff || opt.against)) {
  throw new Error('Reference mode has no render to compare');
}
const [a, b] = await span(opt.from, opt.to, opt.pad ?? 0.5);
const n = b - a;
const dir = 'tmp_out/review';
const key = `${a}-${b}-${opt.draft ? 'draft' : 'full'}`;
const base = `${dir}/${key}`;
const cache = dir + '/cache';
fs.mkdirSync(cache, { recursive: true });
console.log(`Film frames [${a}, ${b}), clip time 0 = ${a / fps}s, speed ${speed}x`);

function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args.map(String), { stdio: 'inherit' });
    child.on('error', reject);
    child.on('close', code => code === 0 ? resolve() : reject(new Error(`${command} exited with ${code}`)));
  });
}

function revision() {
  const hash = createHash('sha256');
  for (const path of ['index.html', 'package-lock.json', 'tools/render.mjs',
    ...fs.readdirSync('src', { recursive: true }).sort().map(name => 'src/' + name)]) {
    if (fs.statSync(path).isFile()) hash.update(path).update(fs.readFileSync(path));
  }
  return hash.digest('hex');
}

const width = opt.draft ? 320 : opt.reference ? 480 : 960;
const height = width * 3 / 4;
const rev = opt.reference ? null : revision();
async function render(view) {
  const file = `${cache}/${key}-${rev}-${view}.mp4`;
  if (!fs.existsSync(file)) {
    const temp = `${file}.${process.pid}.mp4`;
    await run(process.execPath, ['tools/render.mjs', 'video', '--from', a / fps, '--to', b / fps,
      '--view', view, '--out', temp, '--w', width, '--h', height, ...(opt.draft ? ['--samples', 1] : [])]);
    if (await frameCount(temp) !== n) throw new Error('Incomplete render');
    fs.renameSync(temp, file);
  }
  return file;
}

const history = base + '.json';
const prior = fs.existsSync(history) ? JSON.parse(fs.readFileSync(history)) : {};
const current = opt.reference ? null : await render('final');
const previous = prior.current === current ? prior.previous : prior.current;
const panels = ['source'];
const args = ['-v', 'error', '-y', '-ss', a / fps, '-t', n / fps, '-i', source];
function panel(name, path) {
  panels.push(name);
  args.push('-i', path);
}
if (opt.against) {
  if (!previous || !fs.existsSync(previous)) throw new Error('No earlier revision for this interval and quality');
  panel('previous', previous);
}
if (current) panel('current', current);
if (opt.bts) panel('bts', await render('bts'));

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
const output = [base, ...names, speed + 'x'].join('-') + '.mp4';
await run('ffmpeg', [...args, '-filter_complex', filters.join(';'), '-map', '[video]', '-map', '[audio]',
  '-r', fps * speed, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', 16, '-c:a', 'aac', '-movflags', '+faststart', output]);
if (current) fs.writeFileSync(history, JSON.stringify({ current, previous }));
console.log(output);
if (opt.metrics) await run('.venv/bin/python', ['tools/py/metrics.py', source, current, a, n, base + '.csv']);
