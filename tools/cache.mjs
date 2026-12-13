// Immutable, frame-aligned MP4 ranges. Publish a cache entry only after a
// successful encode and verify the checksum again before reusing it.
import fs from 'node:fs';
import { basename } from 'node:path';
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
    // Split the review handles at shot boundaries so the verified core
    // can also be used by the final assembly, without a second encode.
    const cuts = project.plan.sequences.map(s => s.end).filter(n => n > first && n < end);
    // On multicore workstations split long cores among independent browsers.
    // Keep this optional to avoid overloading a laptop or a single GPU.
    const jobs = Math.min(4, Math.floor(Number(process.env.BA_JOBS) || 1));
    const parallel = jobs > 1 && end - first >= 120 && !cuts.length;
    if (parallel) {
      for (let i = 1; i < jobs; i++) cuts.push(first + Math.floor((end - first) * i / jobs));
    }
    if (!draft && cuts.length) {
      let a = first;
      const lines = [];
      const us = n => Math.round(n * 1e6 / fps);
      const ranges = [];
      for (const b of [...cuts, end]) {
        ranges.push([a, b]);
        a = b;
      }
      const segment = async ([lo, hi]) => {
        const part = await renderRange(project, lo, hi, view, draft, fresh);
        return `file '${basename(part)}'\nduration ${(us(hi) - us(lo)) / 1e6}\n`;
      };
      if (parallel) lines.push(...await Promise.all(ranges.map(segment)));
      else for (const range of ranges) lines.push(await segment(range));
      const list = temp + '.ffconcat';
      fs.writeFileSync(list, lines.join(''));
      try {
        await run('ffmpeg', ['-v', 'error', '-xerror', '-y', '-f', 'concat', '-i', list, '-c', 'copy', temp]);
      } finally {
        fs.rmSync(list, { force: true });
      }
    } else {
      await run(process.execPath, ['tools/render.mjs', 'video', '--chunk', '--from', first / fps, '--to', end / fps,
        '--view', view, '--out', temp, ...(draft ? ['--w', 320, '--h', 240, '--samples', 1] : [])]);
    }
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
