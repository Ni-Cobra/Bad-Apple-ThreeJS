"""Check the published movie and its CSV against the current production passes."""
import json
from pathlib import Path
import subprocess
import sys

import numpy as np

from metrics import FPS, WINDOW
from score import agreement
from validate import low_windows


def streams(path):
    probe = subprocess.check_output([
        'ffprobe', '-v', 'error', '-show_streams', '-of', 'json', path,
    ])
    return {s['codec_type']: s for s in json.loads(probe)['streams']}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def main(source, manifest, target=None):
    original = streams(source)
    count = int(original['video']['nb_frames'])
    if target is not None:
        require(0 < int(target) <= count, 'Target exceeds source')
        count = int(target)
    duration = count / FPS
    film = 'tmp_out/final.mp4'
    movie = 'deliverable/bad_apple_3d.mp4'
    for path in [film, 'tmp_out/bts.mp4', movie]:
        info = streams(path)
        v = info['video']
        size = (1920, 1080) if path == movie else (960, 720)
        require((v['width'], v['height']) == size, f'Unexpected dimensions in {path}')
        require(int(v['nb_frames']) == count and v['avg_frame_rate'] == '30/1'
                and abs(float(v['duration']) - duration) < .001, f'Wrong span in {path}')
    audio = info.get('audio')
    require(audio and abs(float(audio['duration']) - duration) < .05
            and abs(float(audio.get('start_time', 0))) < .05, 'Missing or mistimed soundtrack')
    subprocess.run(['ffmpeg', '-v', 'error', '-xerror', '-i', movie, '-f', 'null', '-'], check=True)
    table = np.loadtxt('deliverable/score.csv', delimiter=',', ndmin=2)
    require(table.shape == (count, 2), 'Incomplete score CSV')
    require(np.max(np.abs(table[:, 0] - np.arange(count) / FPS)) <= .000051, 'Incorrect score times')
    scores = agreement(source, film, duration)
    require(len(scores) == count and np.max(np.abs(scores - table[:, 1])) <= .000051, 'Stale scores')
    print(f'{count} frames, mean {scores.mean():.5f}, median {np.median(scores):.5f}')
    weakest = sorted((scores[i:i+FPS].mean(), i // FPS) for i in range(0, count, FPS))
    print('Weakest seconds', ', '.join(f'{s}s {value:.4f}' for value, s in weakest[:10]))
    if min(scores.mean(), np.median(scores)) < .90:
        print('Below the .90 benchmark. Revisit discrepancies and explain remaining tradeoffs in STATUS.')
    for a, b in low_windows(scores, 0):
        print(f'Review rolling half-second agreement below .80 in [{a}, {b})')
    for entry in json.loads(Path(manifest).read_text())['sequences']:
        a, b = entry['first'], entry['end']
        baseline = entry['accepted']['metrics']['full']
        clip = scores[a:b]
        windows = [clip[i:i+WINDOW].mean() for i in range(0, len(clip), WINDOW)]
        drops = [a + i * WINDOW for i, score in enumerate(windows) if score < baseline['windows'][i] - .02]
        if clip.mean() < baseline['agreement'] - .005 or np.median(clip) < baseline['median'] - .005 or drops:
            print(f"Review regression in {entry['id']} at [{a}, {b}), weak windows starting at {drops}")


if __name__ == '__main__':
    main(*sys.argv[1:])
