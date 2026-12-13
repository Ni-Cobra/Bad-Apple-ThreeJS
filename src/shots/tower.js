import * as T from 'three';
import { flow, smooth, prog, lerp, rng } from '../core/timeline.js';
import { frame, shot, dress, put, lock, D, register, v, world } from '../characters/body.js';
import { mesh } from '../core/geo.js';
import { fly } from '../characters/marisa.js';
import { ink, wipeMat } from '../core/materials.js';

function setup(f) {
  const mansion = register(f, 'mansion', new T.Group());
  mansion.position.set(-6.3, -8.42, 80);
  const block = (x, y, z, w, h, d) => put(mansion, mesh(new T.BoxGeometry(w, h, d)), x, y, z);
  block(0, -4, 0, 15, 8, 6);
  block(0, 0, 0, 16, .29, 6.4);
  put(mansion, mesh(new T.CylinderGeometry(.72, 1, 1.65, 4)), 0, .8).scale.set(7.85, 1, 4.4);
  for (const [x, z, y, r] of [[-7, -3, 2.9, .92], [7, -3, 2.5, .82], [2, -2, 2.4, .94], [6, 0, 4.6, 1.9]]) {
    put(mansion, mesh(new T.CylinderGeometry(r, r, 12, 8)), x, y - 6, z);
    put(mansion, mesh(new T.ConeGeometry(1.13 * r, 1.7, 8)), x, y + .84, z);
  }
  block(6, 6.45, 0, 1.12, 1.45, 1.15);
  block(6, 7.6, 0, .18, 2, .18);
  block(6, 7.9, 0, .72, .12, .13);
  const random = rng(531);
  const sky = register(f, 'night', new T.InstancedMesh(new T.OctahedronGeometry(1), ink, 1800));
  for (let i = 0; i < sky.count; i++) {
    const r = random() * .039 + .009;
    sky.setMatrixAt(i, new T.Matrix4().makeScale(r, r, r).setPosition(random() * 65 - 50, random() * 40 - 16, 28 + random() * 55));
  }
  const trails = register(f, 'trails', new T.InstancedMesh(new T.OctahedronGeometry(1), ink, 118));
  for (let i = 0; i < trails.count; i++) {
    trails.setMatrixAt(i, new T.Matrix4().makeScale(.013, .013, .16 + random() * .15)
      .setPosition(-random() * 5, random() * 6, random() * 8 - 3));
  }
  const core = register(f, 'core', new T.Group());
  dress(core, [[0, -.063], [.025, -.064], [.031, -.055], [.021, -.036], [.017, -.013],
    [.019, .025], [.027, .048], [.028, .059], [0, .06]], .94, .139, 5);
  lock(core, [[0, .046, 0], [0, .077, 0], [.004, .09, 0]], .0033, .0028);
}
const travel = flow([[644, [246, 122, 97, 90]], [651, [289, 119, 114, 98]],
  [658, [312, 115, 113, 149]], [665, [281, 147, 98, 163.2]],
  [684, [296, 146, 98, 163.1]], [711, [293, 160, 99, 164.1]], [738, [289, 145, 99, 165]],
  [748, [288, 147, 106, 165]], [754, [282, 146, 137, 165]],
  [760, [282, 169, 242, 165]], [765, [248, 198, 394, 165]], [771, [212, 221, 510, 165]],
  [778, [219, 230, 534, 165]], [784, [245, 241, 559, 165]], [790, [227, 242, 599, 165]],
  [795, [221, 304, 657, 165]], [800, [201, 269, 670, 165]], [806, [190, 188, 676, 165]],
  [810, [187, 157, 701, 165]], [817, [213, 112, 730, 165]],
  [823, [242, 75, 771, 165]], [830, [279, 29, 890, 165]], [836, [341, 8, 1002, 165]],
  [840, [309, -11, 1076, 165]], [844, [360, 116, 1173, 165]]]);
function handPose(f, n) {
  const s = smooth(prog(n, 648, 701)), release = smooth(prog(n, 788, 796));
  const reach = s * (-.39 + 1.39 * smooth(prog(n, 750, 769)));
  const sway = smooth(prog(n, 649, 673));
  const hold = fly(f, n, {
    rot: [0, -3.4 * sway * (1 - smooth(prog(n, 749, 768))), 0],
    leftFoot: [.141, .477 - .066 * sway, -.009],
    rightFoot: [-.159, .489 - .058 * sway, -.153],
    back: [21.5 - 15 * smooth(prog(n, 760, 783)), -6, 0],
    left: [lerp(.178, .592, reach), lerp(1.218, 1.253, s) + .008 * reach + .036 * release, lerp(.501, .32, Math.max(reach, 0))],
    leftHand: [lerp(-128, 74, s) + 10 * release, -87 * s - 19 * release, 0],
    leftPole: [.35 - .33 * s, -1 + .16 * s, -.5 + .14 * s], leftCurl: [.76 + s * .011 - release * .42, .76 - .15 * s, .76 - .28 * s, .76 - .38 * s, .76 - .23 * s - release * .5],
    spread: 1 + 1.65 * s + 1.9 * release,
  });
  const w = f.marisa.left.wrist;
  for (const [i, digit] of w.digits.entries()) {
    if (i === 4) continue;
    digit.parts[0].rotation.x -= s * (.045 + i * .027) - release * (i === 0 ? .4 : .14);
    digit.parts[0].rotation.z += s * (.07 * i - .09);
  }
  const tip = world(w.digits[0].tip);
  const thumb = w.digits[4].parts[0];
  const aim = w.worldToLocal(tip.clone()).sub(thumb.position).normalize();
  thumb.quaternion.slerp(new T.Quaternion().setFromUnitVectors(v(0, -1, 0), aim), s * (1 - release));
  for (const part of w.digits[4].parts.slice(1)) part.rotation.x *= 1 - s;
  return hold.lerp(tip.lerp(world(w.digits[4].tip), .5).add(v(0, -.086, 0)), s);
}
export function fall(f, n) {
  const dt = Math.max(n - 789, 0) / 30;
  const held = handPose(f, Math.min(n, 789));
  if (dt) handPose(f, n);
  f.night.visible = f.mansion.visible = n < 775;
  f.stars.visible = n < 682;
  f.marisa.head.rotateZ(.24 * smooth(prog(n, 645, 669)));
  f.marisa.hair.rotation.y = .34 * Math.sin(n * .096) * smooth(prog(n, 644, 670));
  f.trails.visible = n > 644 && n < 662;
  f.trails.scale.z = .02 + smooth(prog(n, 643.5, 650)) * (1 - smooth(prog(n, 654, 662)));
  f.trails.position.z = 13 - (n - 650) * .34;
  f.night.position.x = Math.min(0, n - 668) ** 2 * -.019;
  f.core.visible = n >= 652;
  f.apple.visible = !f.core.visible;
  f.apple.position.copy(held);
  f.apple.rotation.set(.33, 0, 0);
  f.core.position.copy(held).add(v(.39 * dt, -.09 * dt - 1.46 * dt ** 2, 1.62 * dt));
  const twist = flow([[789, 0], [797, .25], [801, .49], [804, 1.26], [810, 3.14],
    [816, 4.82], [822, 6.31], [827, 7.93], [833, 9.41], [837, 11], [841, 12.52], [849, 15.8]])(n);
  f.core.rotation.set(0, 179 * D, twist, 'YXZ');
  const [x, y, ppm, yaw] = travel(n);
  frame(f, f.core.position, x, y, ppm, yaw - 9 * smooth(prog(n, 747, 767)) + 23 * smooth(prog(n, 789, 799)), 1.4 * smooth(prog(n, 653, 695)) - 19 * smooth(prog(n, 750, 768)), 0, 23);
  if (n > 816 && n <= 822.5) {
    wipeMat.uniforms.slope.value = 1.31;
    wipeMat.uniforms.soft.value = .13;
    f.wipe = .108 - .45 * (n - 820);
  }
}
const settings = { groundY: undefined, btsAngle: 3.97, shutter: 1 / 52 };
export const scene = {
  setup, shots: [shot('mansion', 644, 823, 1, f => f.core.position, fall, settings),
    shot('tumble', 823, 841, 0, f => f.core.position, fall, settings)],
};
