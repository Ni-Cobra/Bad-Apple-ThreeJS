import * as T from 'three';
import { scene as gesture } from './gesture.js';
import { D, v, register, shot, world, frame, joint, dress, lock, put } from '../characters/body.js';
import { loft, mesh } from '../core/geo.js';
import { flow, smooth, prog } from '../core/timeline.js';

function setup(f) {
  const c = register(f, 'cup', new T.Group());
  c.shards = [];
  const profile = [[.022, -.023], [.031, -.013], [.043, -.004], [.049, .004], [.054, .015], [.056, .027], [.056, .036], [.055, .038],
    [.053, .038], [.052, .019], [.045, .003], [.029, -.012], [.021, -.02]];
  for (let i = 0; i < 7; i++) {
    const rings = Array.from({ length: 14 }, (_, j) => profile.map(([r, y]) => {
      const t = (i + j / 13) * Math.PI * 2 / 7;
      const a = t + y * (2 + 6 * Math.sin(t * 3));
      return v(r * Math.cos(a), y, r * Math.sin(a));
    }));
    c.shards.push(put(c, mesh(loft(rings))));
  }
  c.foot = dress(c, [[0, -.048], [.026, -.048], [.027, -.044], [.024, -.039], [.024, -.028], [.024, -.016], [0, -.014]]);
  c.handle = joint(c);
  lock(c.handle, [[.052, .023, 0], [.067, .034, 0], [.078, .019, 0], [.061, -.003, 0], [.039, -.009, 0]], .005, .004);
}
export function breakCup(c, k) {
  c.shards.forEach((s, i) => {
    const a = (i + .5) * Math.PI * 2 / c.shards.length;
    s.position.set(.03 * Math.cos(a), .016 * Math.sin(i * 5), .04 * Math.sin(a)).multiplyScalar(k);
    s.rotation.set(.88 * k * Math.sin(i * 6.7), .48 * k, .65 * k * Math.sin(i * 3.3));
    if (i === 4) {
      s.position.set(-.041 * k, .003 * k, -.016 * k);
      s.rotation.set(-.29 * k, 1.064 * k, -1.18 * k, 'ZXY');
    }
    if (i === 3) {
      s.position.set(-.008 * k, .006 * k, .018 * k);
      s.rotation.set(1.82 * k, .07 * k, -.23 * k);
    }
  });
  c.foot.position.y = -.016 * k;
  c.handle.position.set(.021 * k, .024 * k, 0);
  c.handle.rotation.z = .24 * k;
}
const carriage = flow([[1098, [405, 146, 410, 84]], [1102, [334, 139, 365, 89]],
  [1109, [262, 159, 325, 97]], [1117, [237, 165, 303, 108]],
  [1130, [228, 166, 297, 111]], [1148, [245, 164, 301, 101]], [1162, [252, 168, 312, 89]],
  [1169, [263, 163, 355, 69]], [1176, [274, 156, 424, 45]],
  [1183, [340, 144, 506, 18]], [1194, [409, 135, 593, 5]], [1208, [419, 132, 661, 5]],
  [1216, [470, 77, 762, 6]]]);
const offer = flow([[1098, [.063, 1.155, .36]], [1162, [.062, 1.054, .329]],
  [1173, [.143, 1.178, .297]], [1181, [.094, 1.216, .276]], [1193, [.162, 1.25, .311]],
  [1207, [.174, 1.241, .332]], [1215, [.171, 1.241, .378]], [1226, [.186, 1.22, .475]]]);
const follow = flow([[1184, [153, 222, 492]], [1195, [143, 211, 607]], [1206, [121, 198, 676]],
  [1213, [125, 185, 769]], [1216, [144, 166, 805]], [1218, [151, 185, 845]], [1221, [177, 263, 995]],
  [1225, [191, 379, 1143]], [1228, [194, 362, 1272]], [1232, [211, 300, 1330]],
  [1236, [231, 205, 1374]], [1243, [240, 98, 1411]], [1249, [241, 65, 1435]],
  [1254, [241, 91, 1473]], [1258, [242, 165, 1502]], [1263, [240, 297, 1520]], [1274, [231, 310, 1615]]]);
function model(f, n) {
  const a = f.remilia;
  const extend = smooth(prog(n, 1167, 1194)), beat = (n - 1108) * Math.PI / 13;
  const open = smooth(prog(n, 1215, 1219));
  const flap = smooth(prog(n, 1098, 1115));
  a.pose({ at: [18.584, 1.35 + .027 * Math.sin(beat) * flap, .013], rot: [0, -81, 0],
    back: [-8 * extend, 0, 0], gaze: [9 + 15 * extend - 9 * smooth(prog(n, 1195, 1216)), 52 * (1 - smooth(prog(n, 1098, 1114))) + 8 * extend, 2 * Math.cos(beat)],
    flap: 2 + flap * (2.5 * Math.cos(beat) - 5 + 6 * extend), fold: 36 - 32 * flap + 5 * Math.sin(beat) * flap + 22 * Math.sin(Math.PI * prog(n, 1166, 1186)),
    left: offer(n), leftPole: [.35 + .38 * extend, -.96, .43], leftHand: [-90, 0, 0], leftCurl: .472 - .426 * open, spread: -.42 + .95 * open,
    right: [-.054, 1.11 - .175 * extend - .074 * smooth(prog(n, 1098, 1119)) * (1 - extend), .339 - .304 * smooth(prog(n, 1167, 1178))], rightPole: [0, -1, 0],
    rightHand: [-88 + 62 * extend, 14, 0], rightCurl: .45, hair: [4 * Math.sin(beat) - 6 * extend, 0, 0] });
  const thumb = a.left.wrist.digits[4].parts[0];
  thumb.rotation.set(-.32, .39, 1.08 + open * 1.23);
  for (const [i, digit] of a.left.wrist.digits.slice(0, 4).entries()) {
    digit.parts[0].rotation.z += (.12 - i * .06) * (1 - open);
    digit.parts[1].rotation.x += (.13 - .12 * Math.sin(i * 3)) * open;
  }
  a.left.wrist.rotation.set(-Math.PI / 2, 0, Math.PI / 2, 'ZXY');
  a.left.wrist.rotateZ(-.29 * (1 - open) + .17 * open);
  a.wings.forEach(w => w.rotateX(smooth(prog(n, 1098, 1111)) * (.42 + .12 * Math.sin(beat) - extend * .37)));
  return a.left.wrist.localToWorld(v(.008, -.069, .067));
}
const incoming = gesture.shots.find(s => s.name === 'incantation');
export function fallingCup(f, n) {
  if (n < 1100) {
    incoming.apply(f, 1097.5 / 30);
    const handoff = prog(n, 1097.5, 1100);
    f.patchouli.root.position.x -= .28 * handoff;
    f.patchouli.root.position.y += .041 * handoff ** 2;
    f.patchouli.root.position.z -= .127 * handoff;
    f.patchouli.right.wrist.rotateX(-1.65 * handoff);
  }
  const dt = Math.max(0, n - 1216) / 30;
  const pivot = model(f, Math.min(n, 1216));
  if (dt) model(f, n);
  const c = f.cup;
  c.visible = true;
  c.position.copy(pivot).add(v(-.371 * dt - .122 * dt ** 2, -.55 * dt - 2.66 * dt ** 2, 0));
  const [x, y, ppm, yaw] = carriage(n);
  const [u, w, scale] = follow(n);
  const k = smooth(prog(n, 1183, 1197));
  const spin = smooth(prog(n, 1218, 1255));
  const tip = smooth(prog(n, 1240, 1264));
  c.rotation.set(.08 + .064 * Math.sin(Math.PI * prog(n, 1223, 1256)), (5 + 90 * (1 - spin)) * D, -.41 * tip, 'ZXY');
  breakCup(c, smooth(prog(n, 1263, 1277)));
  frame(f, world(f.remilia.head).lerp(c.position, k), x + (u - x) * k, y + (w - y) * k + 5.5 * Math.sin((n - 1115) * Math.PI / 13) * smooth(prog(n, 1098, 1111)) * (1 - smooth(prog(n, 1167, 1175))),
    ppm + (scale - ppm) * k, yaw, 0, 0, 23);
}
const settings = { groundY: undefined, shutter: 1 / 55, btsAngle: 1.9 };
export const scene = {
  setup, cuts: [1262.5 / 30],
  shots: [shot('tea', 1098, 1263, 0, f => f.cup.position, fallingCup, settings),
    shot('porcelain', 1263, 1274, 1, f => f.cup.position, fallingCup, settings)],
};
