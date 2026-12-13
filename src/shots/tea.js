import * as T from 'three';
import { D, v, register, shot, world, frame, joint, dress, lock, put } from '../characters/body.js';
import { loft, mesh } from '../core/geo.js';
import { flow, smooth, prog } from '../core/timeline.js';

function setup(f) {
  const c = register(f, 'cup', new T.Group());
  c.shards = [];
  const profile = [[.022, -.023], [.032, -.014], [.048, .001], [.055, .019], [.056, .038],
    [.053, .038], [.052, .019], [.045, .003], [.029, -.012], [.021, -.02]];
  for (let i = 0; i < 7; i++) {
    const rings = Array.from({ length: 14 }, (_, j) => profile.map(([r, y]) => {
      const t = (i + j / 13) * Math.PI * 2 / 7;
      const a = t + y * (2 + 6 * Math.sin(t * 3));
      return v(r * Math.cos(a), y, r * Math.sin(a));
    }));
    c.shards.push(put(c, mesh(loft(rings))));
  }
  c.foot = dress(c, [[0, -.048], [.028, -.048], [.027, -.04], [.022, -.023], [.024, -.016], [0, -.014]]);
  c.handle = joint(c);
  lock(c.handle, [[.052, .023, 0], [.067, .034, 0], [.078, .019, 0], [.061, -.003, 0], [.039, -.009, 0]], .005, .004);
}
export function breakCup(c, k) {
  c.shards.forEach((s, i) => {
    const a = (i + .5) * Math.PI * 2 / c.shards.length;
    s.position.set(.03 * Math.cos(a), .016 * Math.sin(i * 5), .04 * Math.sin(a)).multiplyScalar(k);
    s.rotation.set(.88 * k * Math.sin(i * 6.7), .48 * k, .65 * k * Math.sin(i * 3.3));
  });
  c.foot.position.y = -.016 * k;
  c.handle.position.set(.027 * k, 0, 0);
  c.handle.rotation.z = .24 * k;
}
const carriage = flow([[1098, [405, 146, 410, 84]], [1102, [325, 142, 366, 88]],
  [1109, [267, 155, 322, 99]], [1117, [237, 165, 303, 108]],
  [1130, [228, 166, 297, 111]], [1148, [245, 164, 301, 101]], [1162, [252, 168, 312, 89]],
  [1169, [260, 169, 363, 73]], [1176, [280, 149, 442, 35]],
  [1183, [316, 152, 491, 16]], [1194, [393, 148, 588, 6]], [1208, [419, 132, 661, 5]],
  [1216, [470, 77, 762, 6]]]);
const offer = flow([[1098, [.063, 1.155, .36]], [1162, [.064, 1.148, .355]],
  [1173, [.114, 1.176, .31]], [1181, [.15, 1.228, .24]], [1193, [.155, 1.26, .281]],
  [1207, [.168, 1.251, .337]], [1215, [.16, 1.261, .394]], [1229, [.164, 1.288, .51]]]);
const follow = flow([[1184, [153, 222, 492]], [1195, [146, 214, 591]], [1206, [126, 201, 680]],
  [1213, [125, 185, 769]], [1216, [144, 166, 805]], [1218, [151, 185, 845]], [1221, [177, 270, 985]],
  [1225, [191, 379, 1143]], [1228, [194, 362, 1272]], [1232, [211, 300, 1330]],
  [1236, [231, 205, 1374]], [1243, [240, 98, 1411]], [1249, [241, 65, 1435]],
  [1254, [241, 91, 1473]], [1258, [242, 165, 1502]], [1263, [240, 298, 1520]], [1274, [232, 331, 1545]]]);
function model(f, n) {
  const a = f.remilia;
  const extend = smooth(prog(n, 1167, 1194)), beat = (n - 1108) * Math.PI / 13;
  const open = smooth(prog(n, 1213, 1220));
  const flap = smooth(prog(n, 1098, 1115));
  a.pose({ at: [18.584, 1.35 + .015 * Math.sin(beat) * flap, .013], rot: [0, -81, 0],
    back: [-5 * extend, 0, 0], gaze: [9 + 1 * extend, 52 * (1 - smooth(prog(n, 1098, 1114))) + 4 * extend, 2 * Math.cos(beat)],
    flap: 2 + flap * (4 * Math.cos(beat) - 5 + 6 * extend), fold: 36 - 32 * flap + 5 * Math.sin(beat) * flap,
    left: offer(n), leftPole: [.05 + .8 * extend, -.92, -.23], leftHand: [-90, 0, 0], leftCurl: .63 - .6 * open, spread: .13 + .32 * open,
    right: [-.054, 1.11 - .21 * extend, .339 - .281 * extend], rightPole: [0, -1, 0],
    rightHand: [-88 + 62 * extend, 14, 0], rightCurl: .45, hair: [4 * Math.sin(beat) - 6 * extend, 0, 0] });
  const thumb = a.left.wrist.digits[4].parts[0];
  thumb.rotation.set(-.31, .75, .56 + open * .34);
  a.left.wrist.rotation.set(-Math.PI / 2, 0, Math.PI / 2, 'ZXY');
  a.wings.forEach(w => w.rotateX(smooth(prog(n, 1098, 1111)) * (.42 + .12 * Math.sin(beat) - extend * .37)));
  return a.left.wrist.localToWorld(v(.002, -.078, .067));
}
export function fallingCup(f, n) {
  const dt = Math.max(0, n - 1216) / 30;
  const pivot = model(f, Math.min(n, 1216));
  if (dt) model(f, n);
  const c = f.cup;
  c.visible = true;
  c.position.copy(pivot).add(v(-.16 * dt, -.43 * dt - 2.96 * dt ** 2, 0));
  const [x, y, ppm, yaw] = carriage(n);
  const [u, w, scale] = follow(n);
  const k = smooth(prog(n, 1183, 1197));
  const spin = smooth(prog(n, 1225, 1253));
  const tip = smooth(prog(n, 1241, 1264));
  c.rotation.set(.025, (5 + 90 * (1 - spin)) * D, -.41 * tip, 'ZXY');
  breakCup(c, smooth(prog(n, 1263, 1277)));
  frame(f, world(f.remilia.head).lerp(c.position, k), x + (u - x) * k, y + (w - y) * k,
    ppm + (scale - ppm) * k, yaw, 0, 0, 23);
}
const settings = { groundY: undefined, shutter: 1 / 55, btsAngle: 1.9 };
export const scene = {
  setup, cuts: [1262.5 / 30],
  shots: [shot('tea', 1098, 1263, 0, f => f.cup.position, fallingCup, settings),
    shot('porcelain', 1263, 1274, 1, f => f.cup.position, fallingCup, settings)],
};
