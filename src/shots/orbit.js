import { flow } from '../core/timeline.js';
import { Reimu } from '../characters/reimu.js';
import { register, lab, shot, frame, v } from '../characters/body.js';

const dolly = flow([
  [39, [240, -517, 2450]], [44, [169, -330, 1640]], [48, [148, -312, 1530]],
  [52, [47, -275, 1440]], [56, [110, -257, 1240]], [60, [175, -220, 1020]],
  [64, [223, -178, 903]], [70, [271, -122, 761]], [77, [302, -95, 657]],
  [86, [253, -63, 560]], [93, [226, -59, 524]], [103, [203, -29, 455]],
  [116, [243, 0, 372]], [129, [265, 8, 320]], [142, [235, 13, 301]],
  [155, [214, 17, 291]], [168, [242, 14, 293]], [181, [263, 16, 297]],
  [195, [231, 15, 297]], [198, [230, 15, 306]], [202, [244, 4, 349], [208, [278, -2, 419]]],
]);
export function walk(f, n) {
  const [x, y, ppm] = dolly(n);
  const a = (n - 129) * Math.PI / 26, k = Math.cos(a), swing = Math.sin(a);
  const z = (n - 202) * .012;
  const foot = side => {
    const phase = ((n - 129 + (side < 0 ? 26 : 0)) % 52 + 52) % 52;
    const u = (phase - 26) / 26;
    const stride = .156 - .012 * phase + (u > 0 ? .624 * u * u * (3 - 2 * u) : 0);
    return [.092 * side, .077 + (u > 0 ? .067 * Math.sin(Math.PI * u) ** 2 : 0), stride];
  };
  const h = -.009 - .012 * Math.cos(2 * a);
  f.reimu.pose({
    at: [0, 0, z], shift: [0, h, 0],
    back: [2, 3 * swing, -2 * swing], gaze: [3, -10 * swing, 2 * swing],
    hair: [3, 5 * swing, -3 * swing], skirt: [-2, 8 * k, 8 * swing], tilt: 7 * Math.sin(a - .45),
    left: [.236 - .068 * swing, .734, .03 + .146 * swing], right: [-.236 - .068 * swing, .734, .03 - .146 * swing],
    leftFoot: foot(1), rightFoot: foot(-1),
  });
  frame(f, v(0, 1.73, z), x, y, ppm, 180 + 5 * k - 12 * swing, 0, 0, 23);
}
export const scene = {
  setup: f => register(f, 'reimu', new Reimu()),
  labs: { reimu: lab('reimu') },
  shots: [shot('orbit', 0, 202, 0, (f, t) => v(0, 1.2, (t * 30 - 202) * .012), walk)],
};
