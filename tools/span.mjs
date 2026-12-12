import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export const source = 'bad_apple_original.mp4';
export const fps = 30;

export async function frameCount(file, rate = fps) {
  const { streams: [video] } = JSON.parse((await promisify(execFile)('ffprobe', [
    '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=nb_frames,avg_frame_rate',
    '-of', 'json', file,
  ])).stdout);
  const [num, den] = video.avg_frame_rate.split('/').map(Number);
  const frames = Number(video.nb_frames);
  if (!Number.isInteger(frames) || frames < 1 || num !== rate * den) {
    throw new Error(`Expected a counted ${rate} fps video stream in ${file}`);
  }
  return frames;
}

export async function span(from, to, pad = 0) {
  const total = await frameCount(source);
  const first = Math.round(Number(from) * fps);
  const end = to === undefined ? total : Math.round(Number(to) * fps);
  const extra = Math.round(Number(pad) * fps);
  if (!(from >= 0 && first < end && end <= total && pad >= 0 && Number.isFinite(extra))) {
    throw new Error(`Expected a nonempty interval in [0, ${total / fps}] and nonnegative padding`);
  }
  return [Math.max(0, first - extra), Math.min(total, end + extra)];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, end] = await span(0, process.argv[2]);
  for (const file of process.argv.slice(3)) {
    if (await frameCount(file) < end) throw new Error(`${file} is too short for --reuse`);
  }
  console.log(end / fps);
}
