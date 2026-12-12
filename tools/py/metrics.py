"""Windowed diagnostics for a 30 fps partial render, using absolute film frame indices."""
import csv
import subprocess
import sys

import numpy as np

FPS = 30
WINDOW = 15
RADIUS = 4
CAP = 12


def grayscale(path, start, count):
    raw = subprocess.check_output([
        'ffmpeg', '-v', 'error', '-ss', str(start / FPS), '-i', path,
        '-frames:v', str(count), '-vf', 'scale=160:120', '-fps_mode', 'passthrough',
        '-pix_fmt', 'gray', '-f', 'rawvideo', '-'
    ])
    if len(raw) != count * 120 * 160:
        raise ValueError(f'Incomplete decode of {path} at frame {start} for {count} frames')
    return np.frombuffer(raw, np.uint8).reshape(count, 120, 160)


def decode(path, start, count):
    return grayscale(path, start, count) < 128


def edges(mask):
    result = np.zeros_like(mask)
    result[:, 1:] |= mask[:, 1:] != mask[:, :-1]
    result[:, :, 1:] |= mask[:, :, 1:] != mask[:, :, :-1]
    return result


def distance(a, b):
    # Sum distances by counting edges still unreached after each Manhattan dilation.
    total = 0
    for _ in range(CAP):
        missed = np.count_nonzero(a & ~b)
        if not missed:
            break
        total += missed
        expanded = b.copy()
        expanded[:, 1:] |= b[:, :-1]
        expanded[:, :-1] |= b[:, 1:]
        expanded[:, :, 1:] |= b[:, :, :-1]
        expanded[:, :, :-1] |= b[:, :, 1:]
        b = expanded
    return total


def lag(original, render, start, end):
    # Compare identical source samples for every candidate. Positive means render late.
    lo, hi = max(start, RADIUS), min(end, len(original) - RADIUS)
    if hi - lo < 5:
        return None
    ref = original[lo:hi]
    if (ref[1:] != ref[:-1]).mean() < 0.001:
        return None
    errors = sorted(((ref != render[lo + k:hi + k]).mean(), k)
                    for k in range(-RADIUS, RADIUS + 1))
    error, shift = errors[0]
    if errors[1][0] - error < 0.0005 or error > 0.15:
        return None
    return shift


def rows(original, render, first, window=WINDOW):
    steps = original[1:] ^ original[:-1]
    ours = render[1:] ^ render[:-1]
    for i in range(0, len(original), window):
        j = min(i + window, len(original))
        a, b = original[i:j], render[i:j]
        # Use the same inferred foreground polarity for both images.
        invert = a.mean(axis=(1, 2), keepdims=True) > 0.5
        x, y = a ^ invert, b ^ invert
        union = (x | y).sum()
        ea, eb = edges(a), edges(b)
        count = ea.sum() + eb.sum()
        m, r = steps[max(0, i - 1):j - 1], ours[max(0, i - 1):j - 1]
        yield [(first + i) / FPS, (first + j) / FPS, (a == b).mean(),
               (x & y).sum() / union if union else None,
               (distance(ea, eb) + distance(eb, ea)) / count if count else None,
               m.mean() if len(m) else None, r.mean() if len(r) else None,
               (m ^ r).mean() if len(m) else None, lag(original, render, i, j)]


def main(source, render, first, count, output):
    original = decode(source, first, count)
    current = decode(render, 0, count)
    header = 'start end agreement fg_iou edge_px ref_motion our_motion motion_error lag_frames'.split()
    with open(output, 'w', newline='') as file:
        writer = csv.writer(file)
        writer.writerow(header)
        print(*header)
        for row in rows(original, current, first):
            writer.writerow(row)
            print(*(f'{v:.4f}' if v is not None else '-' for v in row[:-1]),
                  '-' if row[-1] is None else f'{row[-1]:+d}')
            if row[-1]:
                direction = 'late' if row[-1] > 0 else 'early'
                print(f'  Check timing around {row[0]:.2f}s. Render may be {abs(row[-1])} frame(s) {direction}.')
    print(output)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5])
