"""Review-only measurements and paginated contact sheets on the film clock."""
import csv
import json
from pathlib import Path
import sys

import numpy as np
from PIL import Image, ImageDraw

from metrics import FPS, WINDOW, grayscale, rows

FIELDS = 'start end agreement fg_iou edge_px ref_motion our_motion motion_error lag_frames'.split()


def sheets(folder, label, first, source, render=None, stride=1):
    """Keep every requested frame including the final partial page."""
    cols = 4 if render is not None else 6
    width = 326 if render is not None else 163
    page = cols * 5
    indices = range(0, len(source), stride)
    for start in range(0, len(indices), page):
        tiles = indices[start:start + page]
        image = Image.new('L', (cols * width, 138 * ((len(tiles) + cols - 1) // cols)), 40)
        draw = ImageDraw.Draw(image)
        for k, i in enumerate(tiles):
            x, y = k % cols * width, k // cols * 138
            draw.text((x, y), f'{first+i}   {(first+i)/FPS:.3f}s', fill=255)
            image.paste(Image.fromarray(source[i]), (x, y + 15))
            if render is not None:
                image.paste(Image.fromarray(render[i]), (x + 163, y + 15))
        image.save(folder / f'{label}-{first + tiles[0]:05d}.png')


def low_windows(scores, first):
    # Test every 15-frame window, including those straddling CSV boundaries.
    if len(scores) < WINDOW:
        return []
    means = np.convolve(scores, np.ones(WINDOW), 'valid') / WINDOW
    spans = []
    for i in np.flatnonzero(means < .80 - 1e-10):
        frame = first + int(i)
        if spans and frame <= spans[-1][1]:
            spans[-1][1] = frame + WINDOW
        else:
            spans.append([frame, frame + WINDOW])
    return spans


def centers(mask):
    """Return x/y centroids in diagnostic pixels, NaN where absent."""
    area = mask.sum(axis=(1, 2)).astype(float)
    area[area == 0] = np.nan
    x = mask.sum(axis=1) @ np.arange(mask.shape[2])
    y = mask.sum(axis=2) @ np.arange(mask.shape[1])
    return np.column_stack((x, y)) / area[:, None]


def movement(a, b, first):
    # Reference chooses a common polarity. Skip derivatives across polarity flips.
    light = a.mean(axis=(1, 2)) > .5
    x = centers(a ^ light[:, None, None])
    y = centers(b ^ light[:, None, None])
    for i in range(len(x)):
        flags = []
        speed = [None, None]
        if np.isfinite(x[i, 0]) != np.isfinite(y[i, 0]):
            flags.append('missing-foreground' if np.isfinite(x[i, 0]) else 'extra-foreground')
        if i >= 3 and np.all(light[i - 3:i + 1] == light[i]):
            u, v = x[i] - x[i-3], y[i] - y[i-3]
            du, dv = np.linalg.norm(u), np.linalg.norm(v)
            if np.isfinite(du + dv):
                speed = [round(du * FPS / 3, 2), round(dv * FPS / 3, 2)]
                if max(du, dv) >= 2:
                    if du < .5:
                        flags.append('extra-motion')
                    elif dv < .5:
                        flags.append('missing-motion')
                    elif u @ v < 0:
                        flags.append('opposite-direction')
                    elif max(du, dv) > 2 * min(du, dv):
                        flags.append('speed-mismatch')
        positions = [round(z, 2) if np.isfinite(z) else None for z in (*x[i], *y[i])]
        yield [first + i, *positions, *speed, '|'.join(flags)]


def summarize(a, b, first, name, metrics, motion):
    scores = (a == b).mean(axis=(1, 2))
    flags = []
    for row in rows(a, b, first):
        metrics.writerow([name, *row])
        start, end, agreement, iou, _, ref, ours, _, lag = row
        at = f'{start:.3f}–{end:.3f}s'
        if iou is not None and iou < .5 and agreement >= .90:
            flags.append(f'{at} low foreground overlap despite high agreement')
        if ref is not None and max(ref, ours) > .005 and min(ref, ours) < max(ref, ours) / 3:
            flags.append(f'{at} check missing or extra motion')
        if lag:
            flags.append(f'{at} possible lag {lag:+d} frames')
    counts = {}
    for row in movement(a, b, first):
        motion.writerow([name, *row])
        if row[-1]:
            counts.setdefault(row[-1], []).append(row[0])
    for kind, frames in counts.items():
        flags.append(f'{kind} on {len(frames)} frames, first at {frames[0]}')
    summary = dict(zip(FIELDS, next(rows(a, b, first, window=len(a)))))
    summary = {k: round(float(v), 6) if v is not None else None for k, v in summary.items()}
    summary.update(median=round(float(np.median(scores)), 6),
                   worst=[first + int(i) for i in np.argsort(scores, kind='stable')[:5]],
                   warnings=flags)
    return summary, scores


def analyze(source, current, first, end, pad_start, folder, regions):
    offset = first - pad_start
    sl = slice(offset, offset + end - first)
    a, b = source < 128, current < 128
    report = {}
    with (folder / 'metrics.csv').open('w', newline='') as mf, (folder / 'motion.csv').open('w', newline='') as tf:
        metrics, motion = csv.writer(mf), csv.writer(tf)
        metrics.writerow(['region', *FIELDS])
        motion.writerow('region frame ref_x ref_y our_x our_y ref_px_s our_px_s flags'.split())
        for name, rect in {'full': [0, 0, 1, 1], **regions}.items():
            x, y, right, bottom = np.rint(np.array(rect) * [160, 120, 160, 120]).astype(int)
            if not (0 <= x < right <= 160 and 0 <= y < bottom <= 120):
                raise ValueError(f'Empty or invalid region {name}')
            crop = (sl, slice(y, bottom), slice(x, right))
            summary, scores = summarize(a[crop], b[crop], first, name, metrics, motion)
            report[name] = summary
            if name == 'full':
                # The incoming join belongs to this sequence. Test windows ending
                # inside it without counting context in its score or baseline.
                prior = min(WINDOW - 1, offset)
                incoming = slice(offset - prior, offset)
                context = (a[incoming] == b[incoming]).mean(axis=(1, 2))
                summary['below80'] = low_windows(np.concatenate((context, scores)), first - prior)
                summary['windows'] = [round(float(scores[i:i+WINDOW].mean()), 5)
                                      for i in range(0, len(scores), WINDOW)]
    # Include the entry and exit when padding permits.
    def changes(frames):
        return np.abs(np.diff(frames.astype(np.float32), axis=0)).mean(axis=(1, 2)) / 255
    ref, ours = changes(source), changes(current)
    candidates = range(max(0, offset - 1), min(len(ref), offset + end - first))
    jumps = sorted(candidates, key=lambda i: ours[i] - ref[i], reverse=True)
    report['full']['jumps'] = [
        dict(frame=pad_start + i + 1, reference=round(float(ref[i]), 4), current=round(float(ours[i]), 4))
        for i in jumps[:6] if ours[i] > ref[i] + .02
    ]
    return report


if __name__ == '__main__':
    original, rendered, directory, *args = sys.argv[1:]
    start, stop, first, end = map(int, args[:4])
    folder = Path(directory)
    source = grayscale(original, start, stop - start)
    if rendered == '-':
        sheets(folder, 'survey', start, source, stride=10)
        sheets(folder, 'performance', start, source, stride=2)
        sheets(folder, 'frames', start, source)
    else:
        render = grayscale(rendered, 0, stop - start)
        sheets(folder, 'pairs', start, source, render)
        report = analyze(source, render, first, end, start, folder, json.loads(args[4]))
        (folder / 'measurements.json').write_text(json.dumps(report, indent=2, allow_nan=False) + '\n')
