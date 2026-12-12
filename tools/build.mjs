// Resume both views independently. Align range boundaries with the plan so
// a change to an isolated sequence leaves the other completed ranges intact.
import fs from 'node:fs';
import { basename, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { frameCount, fps, source, span } from './span.mjs';
import { hashFile, production, read, run, write } from './production.mjs';
import { renderRange } from './cache.mjs';

export function ranges(sequences, end, size) {
  if (!Number.isSafeInteger(size) || size < 1) throw new Error('Chunk size must be a positive frame count');
  const stops = sequences.map(s => s.end).filter(n => n < end);
  const chunks = [];
  let a = 0;
  for (const stop of [...stops, end]) {
    while (a < stop) {
      const b = Math.min(stop, a + size);
      chunks.push([a, b]);
      a = b;
    }
  }
  return chunks;
}

const pass = view => `tmp_out/${view}.mp4`;
const receipt = 'tmp_out/passes.json';
const views = ['final', 'bts'];

export function matches(project, end) {
  try {
    const saved = read(receipt);
    return saved.end >= end && saved.end <= project.total && saved.reference === project.reference &&
      saved.revision === project.revision(0, saved.end) && views.every(v => saved[v] === hashFile(pass(v)));
  } catch {
    return false;
  }
}

function outputRecord(directory, end) {
  return {
    end, passes: hashFile(receipt),
    movie: hashFile(directory + '/bad_apple_3d.mp4'),
    scores: hashFile(directory + '/score.csv'),
  };
}

export function verifyDelivery(project) {
  if (!matches(project, project.total) || !fs.existsSync('tmp_out/delivery.json') ||
      JSON.stringify(read('tmp_out/delivery.json')) !== JSON.stringify(outputRecord('deliverable', project.total))) {
    throw new Error('Rebuild the current full-length delivery with ./make_video.sh');
  }
}

async function assemble(project, chunks, view, fresh) {
  const end = chunks.at(-1)[1];
  const files = [];
  for (const [a, b] of chunks) {
    const file = await renderRange(project, a, b, view, false, fresh);
    // Absolute boundaries prevent cumulative timestamp rounding at joins.
    const us = k => Math.round(k * 1e6 / fps);
    files.push(`file '${basename(file)}'\nduration ${(us(b) - us(a)) / 1e6}\n`);
    console.log(`${view} ready through frame ${b - 1} of ${end}`);
  }
  const list = `tmp_out/review/cache/${view}-${process.pid}.ffconcat`;
  const temp = `tmp_out/${view}.${process.pid}.part.mp4`;
  fs.writeFileSync(list, files.join(''));
  try {
    await run('ffmpeg', ['-v', 'error', '-xerror', '-y', '-f', 'concat', '-i', list, '-c', 'copy', temp]);
    if (await frameCount(temp) !== end) throw new Error(`Incomplete ${view} assembly`);
    fs.renameSync(temp, pass(view));
  } finally {
    fs.rmSync(list, { force: true });
    fs.rmSync(temp, { force: true });
  }
}

async function main() {
  const { values } = parseArgs({ options: {
    to: { type: 'string' }, fresh: { type: 'boolean' }, reuse: { type: 'boolean' }, output: { type: 'string' },
  } });
  const [, end] = await span(0, values.to);
  const project = production(await frameCount(source));
  if (values.output) {
    if (!matches(project, end) || await frameCount(values.output + '/bad_apple_3d.mp4') !== end) {
      throw new Error('Passes changed or composition has the wrong length. Rerun the build.');
    }
    write(values.output + '/delivery.json', outputRecord(values.output, end));
    return;
  }
  if (values.reuse && !values.fresh && matches(project, end)) {
    console.log('Reusing verified film and witness passes.');
    return;
  }
  const chunks = ranges(project.plan.sequences, end, Number(process.env.BA_CHUNK_FRAMES ?? 300));
  await Promise.all(views.map(view => assemble(project, chunks, view, values.fresh)));
  const revision = project.revision(0, end);
  if (production(project.total).revision(0, end) !== revision) throw new Error('Scene changed during build. Rerun to refresh affected chunks.');
  write(receipt, { end, revision, reference: project.reference, final: hashFile(pass('final')), bts: hashFile(pass('bts')) });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await main();
