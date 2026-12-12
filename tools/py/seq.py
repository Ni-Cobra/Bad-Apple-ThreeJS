"""Sequence comparison strip and agreement for stills named final_<t>.png."""
import sys

from PIL import Image, ImageDraw

from compare import agree, orig_frame

video, render_dir, out = sys.argv[1:4]
times = [float(x) for x in sys.argv[4:]]
w, h = 200, 150
cols = 6
rows = (len(times) + cols - 1) // cols
sheet = Image.new('RGB', (cols * w, rows * (2 * h + 16)), (90, 0, 0))
draw = ImageDraw.Draw(sheet)
scores = []
for i, t in enumerate(times):
    original = orig_frame(video, t)
    render = Image.open(f'{render_dir}/final_{t:.2f}.png').convert('L').resize(original.size)
    scores.append(f'{t:.2f}:{agree(original, render):.3f}')
    x, y = (i % cols) * w, (i // cols) * (2 * h + 16)
    draw.text((x + 2, y + 2), f'{t:.2f}', fill=(255, 255, 255))
    for j, frame in enumerate((original, render)):
        sheet.paste(frame.resize((w - 4, h - 2)), (x + 2, y + 14 + j * h))
sheet.save(out)
print('  '.join(scores))
