import { flow, smooth, prog } from '../core/timeline.js';
import { frame, shot, lab, v } from '../characters/body.js';
import { setupSky, fly } from '../characters/marisa.js';

const dolly = flow([
  [441, [263, 198, 1104]], [444, [258, 204, 1085]], [457.6, [258, 204, 1085]], [459, [172, 201, 990]], [460, [47, 205, 804]],
  [462, [-183, 162, 550]], [465, [-324, 146, 467]], [469, [-366, 135, 418]], [474, [-244, 83, 455]],
  [478, [-10, 106, 491]], [481, [155, 140, 584]], [488, [224, 159, 602]],
  [497, [236, 182, 669]], [504, [250, 203, 697]], [509, [258, 224, 633]],
  [516, [252, 230, 541]], [523, [239, 213, 383]], [528, [207, 183, 281]],
  [533, [205, 158, 207]], [540, [214, 137, 129]], [551, [216, 125, 93]],
  [560, [220, 122, 86]], [584, [229, 121, 88]], [607, [220, 145, 89]],
  [628, [217, 134, 89]], [644, [246, 122, 97]],
]);
export function ride(f, n) {
  const pos = fly(f, n);
  const k = smooth(prog(n, 440.5, 444));
  f.apple.visible = true;
  f.apple.position.copy(v(.155, 1.97 - .204 * (n - 440), 1.509 + .011 * (n - 440))).lerp(pos, k);
  f.apple.rotation.set(.33 * smooth(prog(n, 458, 495)), 0, 0);
  f.marisa.root.position.z -= (1 - k) * .348;
  f.broom.position.z -= (1 - k) * .348;
  f.marisa.root.position.y += f.apple.position.y - pos.y + .03 * (1 - k);
  f.broom.position.y += f.apple.position.y - pos.y + .03 * (1 - k);
  const [x, y, ppm] = dolly(n);
  frame(f, f.apple.position, x, y, ppm, 90, 0, 0, 23);
}
const settings = { btsTarget: f => f.broom.position, btsAngle: 2.56, shutter: t => t < 16.03 ? 1 / 69 : 1 / 45, groundY: undefined, fast: [[15.26, 15.43], [15.8, 16.09]] };
export const scene = {
  setup: setupSky, labs: { marisa: lab('marisa', 1.19) },
  cuts: [443.5 / 30],
  shots: [shot('catch', 441, 444, 0, null, ride, settings), shot('flight', 444, 644, 1, null, ride, settings)],
};
