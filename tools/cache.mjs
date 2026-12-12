// Immutable, frame-aligned MP4 ranges. Publish a cache entry only after a
// successful encode and verify the checksum again before reusing it.
import fs from 'node:fs';
import { fps, frameCount } from './span.mjs';
import { hashFile, production, read, run, write } from './production.mjs';

export const reviewDir = 'tmp_out/review';
export const keyFor = (first, end, draft) => `${first}-${end}-${draft ? 'draft' : 'full'}`;
export const historyFor = key => `${reviewDir}/${key}.json`;

export function valid(file, frames) {
  try {
    const saved = read(file + '.json');
    return saved.frames === frames && saved.sha256 === hashFile(file);
  } catch {
    return false;
  }
}

export async function renderRange(project, first, end, view, draft = false, fresh = false) {
  const key = keyFor(first, end, draft);
  const cache = reviewDir + '/cache';
  fs.mkdirSync(cache, { recursive: true });
  const revision = project.revision(first, end);
  const file = `${cache}/${key}-${revision}-${view}.mp4`;
  if (!fresh && valid(file, end - first)) return file;
  const temp = `${file}.${process.pid}.part.mp4`;
  try {
    await run(process.execPath, ['tools/render.mjs', 'video', '--chunk', '--from', first / fps, '--to', end / fps,
      '--view', view, '--out', temp, ...(draft ? ['--w', 320, '--h', 240, '--samples', 1] : [])]);
    if (await frameCount(temp) !== end - first) throw new Error('Incomplete render');
    if (production(project.total).revision(first, end) !== revision) {
      throw new Error('Scene changed during render. Rerun to refresh affected ranges.');
    }
    fs.renameSync(temp, file);
    write(file + '.json', { frames: end - first, sha256: hashFile(file) });
    return file;
  } finally {
    fs.rmSync(temp, { force: true });
  }
}
