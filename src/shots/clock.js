import * as T from 'three';
import { Figure, D, sides, v, register, shot, world, frame, joint, dress, lock, ball, bow, lab, put } from '../characters/body.js';
import { flow, smooth, prog } from '../core/timeline.js';
import { fallingCup } from './tea.js';
import { loft, mesh } from '../core/geo.js';

class Sakuya extends Figure {
  constructor() {
    super({ length: .143, volume: .94, puff: .082, flare: .337, hem: .308, waist: .112 });
    this.sash = bow(this.skirt, 0, .009, -.142, 1.26);
    dress(this.spine, [[.066, .404], [.097, .461], [.057, .487]], 1, .085);
    bow(this.spine, 0, .411, .092, .49);
    for (let i = -4; i <= 4; i++) {
      const petal = joint(this.head, 0, .132, .083);
      petal.rotation.z = i * .287;
      ball(petal, 0, .16, 0, .036, .037 + .008 * Math.cos(i * 3), .018).rotation.y = i * .3;
    }
    this.braids = sides.map(s => {
      const a = s > 0 ? this.left : this.right;
      dress(a.lower, [[.029, -.27], [.064, -.271], [.044, -.235], [.044, -.203], [.03, -.197]], 1, .126, 8);
      dress(a.upper, [[.05, -.154], [.077, -.152], [.058, -.107]], 1, .084);
      dress(a.shin, [[.035, -.365], [.05, -.29], [.058, -.13], [.046, -.075]]);
      const side = joint(this.head, s * .126, .125, .079);
      for (let i = 0; i < 10; i++) {
        ball(side, s * .006 * (-1) ** i, -.018 * i, .005 * i, .016, .025, .017).rotation.z = .5 * (-1) ** i;
      }
      bow(side, 0, -.171, .049, .197);
      lock(side, [[0, -.168, .053], [s * .004, -.197, .057], [s * .014, -.216, .061]], .013);
      lock(this.sash, [[s * .03, 0, 0], [s * .134, -.126, -.067], [s * .192, -.298, -.108]], .031, .047, .3);
      return side;
    });
    dress(this.skirt, [[.335, -.60], [.269, -.51], [.18, -.148], [.143, -.002]], .98, .048, 15, 64);
  }
  style(p) {
    this.braids.forEach((b, i) => b.rotation.set(p.swing ?? 0, 0, i ? .036 : -.036));
    this.skirt.scale.set(p.flare ?? 1, 1, (p.drape ?? 1) * (p.flare ?? 1));
    this.sash.rotation.x = p.lift ?? 0;
  }
}
function setup(f) {
  register(f, 'sakuya', new Sakuya());
  const a = register(f, 'silver', new T.Group());
  dress(a, [[0, -.056], [.012, -.053], [.009, -.035], [.009, .055], [.012, .059], [0, .062]]);
  ball(a, 0, .056, 0, .043, .008, .012);
  put(a, mesh(loft([[.057, .012], [.189, .012], [.209, .009], [.246, .0003]].map(([h, r]) =>
    [v(-r, h, 0), v(0, h, r * .27), v(r, h, 0), v(0, h, -r * .27)]))));
}
const fragment = flow([[1273.5, [182, 206, 1615]], [1277, [146, 174, 1622]], [1282, [109, 112, 1690]],
  [1286, [80, 68, 1560]], [1290, [60, 53, 1450]], [1293, [67, 55, 1450]], [1298, [143, 95, 1540]],
  [1304, [214, 163, 1580]], [1309, [241, 192, 1630]], [1316, [246, 175, 1840]], [1324, [235, 181, 1950]]]);
const debris = flow([[1274, [0, 0, 0]], [1280, [.013, -.004, -.003]], [1286, [.012, -.021, -.004]],
  [1293, [.008, -.043, -.006]], [1301, [-.038, -.109, -.009]], [1323, [-.094, -.39, -.03]]]);
function splinter(f, n) {
  fallingCup(f, n);
  const c = f.cup, s = c.shards[4], pivot = v(-.028, .009, -.036);
  const origin = s.localToWorld(pivot.clone());
  const [x, y, ppm] = fragment(n);
  const k = n - 1273.5;
  const z = (n - 1283.45) * .367;
  const rot = new T.Quaternion().setFromEuler(new T.Euler(-.33 * Math.cos(z), 2.14 + .913 * (1 - Math.cos(z)) + 1.03 * Math.sin(z), z + .23, 'ZXY'));
  s.quaternion.slerp(rot, smooth(prog(n, 1276, 1281)));
  const centre = origin.add(v(-.0048 * k, .00426 * k + .00024 * Math.max(0, k - 14) ** 2, 0));
  s.position.copy(c.worldToLocal(centre.clone()).sub(pivot.applyQuaternion(s.quaternion)));
  const drift = smooth(prog(n, 1274, 1288));
  for (const [i, piece] of c.shards.entries()) {
    if (i === 4) continue;
    piece.position.x += .004 * drift;
    piece.rotation.x += drift * 1.17 * Math.cos(i * 7.3);
    piece.rotation.z -= drift * .76;
  }
  c.handle.rotation.z -= drift * 1.19;
  c.handle.position.y -= drift * .042;
  s.position.z -= .116 * smooth(prog(n, 1275, 1282));
  const ease = smooth(prog(n, 1273.5, 1276));
  const eye = f.camera.position.clone();
  frame(f, centre, x, y, ppm, 6, 0, 0, 23);
  f.camera.position.lerp(eye, 1 - ease);
  // Stay with the much lighter chip as it is blown back past the lower pieces.
  const delta = v(...debris(n));
  c.foot.position.y += delta.y - .005 * k;
  for (const piece of [...c.shards, c.handle]) {
    if (piece !== s) piece.position.add(delta);
  }
}

const crane = flow([[1322, [237, 177, 115, 89]], [1332, [240, 181, 117, 89]], [1351, [240, 176, 142, 89]],
  [1358, [242, 170, 161, 88]], [1361, [240, 138, 194, 73]], [1364, [239, 89, 251, 57]],
  [1367, [228, 70, 281, 40]], [1371, [231, 103, 241, 8]], [1377, [229, 133, 211, 2]],
  [1385, [226, 130, 214, 1]], [1392, [235, 136, 219, 0]], [1401, [252, 123, 225, 0]],
  [1411, [253, 104, 234, 2]], [1419, [255, 112, 234, 1]], [1428, [256, 111, 235, 0]],
  [1435, [243, 103, 273, 1]], [1443, [233, 108, 348, 1]], [1448, [250, 96, 379, 2]],
  [1456, [311, 90, 395, 3]], [1467, [321, 88, 413, 2]], [1470, [316, 95, 413, 2]],
  [1471, [303, 108, 415, 2]], [1472, [277, 146, 418, 3]], [1475, [276, 141, 424, 4]], [1476, [335, 135, 428, 3]],
  [1478, [445, 151, 433, 1]], [1481, [630, 146, 453, 0]]]);
const azimuth = flow([[1362, 27], [1366, -36], [1373, -91], [1380, -104],
  [1392, -174], [1403, -231], [1414, -265], [1427, -271], [1434, -290], [1440, -337], [1445, -361],
  [1451, -372], [1468, -373], [1470, -370], [1471, -279], [1472, -276], [1482, -270]], { v0: -18 });
const near = flow([[1322, [.434, .911, .12]], [1329, [.713, 1.26, 0]], [1363, [.716, 1.27, 0]], [1368, [.55, 1.126, .141]], [1375, [.232, .912, .353]],
  [1384, [.132, 1.086, .311]], [1392, [.259, 1.265, .28]], [1397, [.215, 1.194, .304]], [1402, [.194, 1.063, .343]],
  [1410, [.178, 1.301, .414]], [1416, [.176, 1.435, .38]], [1424, [.146, 1.514, .302]],
  [1429, [.135, 1.499, .285]], [1435, [.119, 1.281, .163]], [1439, [.001, 1.094, .124]],
  [1443, [.256, 1.199, .036]], [1448, [.351, 1.36, -.165]], [1452, [.354, 1.425, -.131]],
  [1463, [.351, 1.433, -.139]], [1469, [.395, 1.418, -.126]], [1470, [.374, 1.391, -.136]],
  [1471, [.129, 1.213, .395]], [1472, [.188, 1.395, .68]], [1473, [-.072, 1.197, .368]], [1474, [-.14, 1.106, .088]],
  [1476, [-.222, 1.09, -.175]], [1481, [-.352, .947, -.192]]]);
const far = flow([[1322, [-.434, .911, .12]], [1329, [-.713, 1.27, 0]], [1363, [-.716, 1.26, 0]], [1367, [-.601, 1.084, .125]], [1373, [-.251, .955, .197]], [1380, [-.18, 1.028, .267]],
  [1392, [-.121, .948, .176]], [1397, [-.043, 1.007, .235]], [1407, [-.045, 1.231, .171]],
  [1429, [.026, 1.343, .144]], [1438, [-.104, 1.163, .166]], [1446, [.163, .996, .109]],
  [1468, [.156, .988, .115]], [1472, [-.236, .995, -.206]], [1473.91, [-.133, .896, -.116]], [1475.4, [-.237, 1.453, -.41]], [1481, [-.592, 1.319, -.28]]]);
const wrist = flow([[1363, [0, 0, 90]], [1374, [-22, -85, -28]], [1389, [-40, -86, -44]],
  [1402, [-84, 0, 0]], [1411, [-98, 0, 0]], [1416, [-138, -7, 0]], [1422, [-164, 3, 0]],
  [1433, [-155, 0, 0]], [1439, [-71, 0, 0]], [1444, [-153, 21, 21]], [1449, [-175, 28, 2]],
  [1462, [-178, 30, 2]], [1469, [-176, 27, -4]], [1471, [-141, 0, 27]], [1472, [-90, 0, 0]],
  [1474, [-86, -40, 45]], [1478, [17, 24, 21]]]);
const posture = flow([[1360, [0, 0, 0, 0]], [1378, [2, 4, 0, -5]], [1394, [-3, -8, 2, -11]],
  [1411, [-16, 0, 0, 8]], [1427, [-19, 0, 0, 7]], [1439, [-4, -2, 0, -37]],
  [1448, [0, -41, 5, -44]], [1469, [1, -42, 5, -45]], [1472, [18, -8, 10, 4]],
  [1476, [29, 21, 6, -16]], [1482, [22, 33, 5, -24]]]);
function maid(f, n) {
  const a = f.sakuya;
  const [lean, twist, bend, gaze] = posture(n);
  const open = smooth(prog(n, 1398, 1405)), curl = smooth(prog(n, 1414, 1425));
  const hit = smooth(prog(n, 1471, 1473));
  a.pose({ at: [40, 0, 0], flare: 1 + .274 * (1 - smooth(prog(n, 1365, 1374))), drape: 1 - .241 * smooth(prog(n, 1363, 1372)), back: [lean, twist, bend], gaze: [4 - lean * .6 + hit * 4, gaze, -2],
    left: near(n), right: far(n), leftPole: [.55 + 2.75 * Math.exp(-(((n - 1393) / 5.4) ** 2)) - 1.35 * smooth(prog(n, 1435, 1445)) + hit * .74, -1, -.25 + .41 * smooth(prog(n, 1435, 1445)) - hit * 1.23], rightPole: [-.85 + .67 * smooth(prog(n, 1433, 1447)) - hit * .7, -.75, -.24],
    leftHand: wrist(n), rightHand: [0, 0, -90 + 75 * smooth(prog(n, 1363, 1376)) - 55 * open],
    leftCurl: .03 + .38 * smooth(prog(n, 1366, 1376)) - .38 * open + .91 * curl - .9 * hit,
    rightCurl: .12 + .51 * smooth(prog(n, 1375, 1393)), spread: 2.67 - smooth(prog(n, 1362, 1373)) - curl,
    hair: [smooth(prog(n, 1470, 1472)) * 38, 6 * Math.sin(n * .27), 0], swing: .14 * Math.sin(n * .321) + .39 * smooth(prog(n, 1434, 1445)) + .23 * hit,
    lift: -.19 * Math.sin(n * .185) + hit, skirt: [0, 8 * Math.sin(n * .18) + 37 * smooth(prog(n, 1438, 1447)) - 39 * hit, 0] });
  const flick = smooth(prog(n, 1416, 1421)) * (1 - smooth(prog(n, 1424, 1429)));
  for (const [i, digit] of a.left.wrist.digits.entries()) {
    digit.parts[0].rotateX(flick * [.62, .46, .22, .02, -.24][i]);
  }
  for (const hand of [a.left.wrist, a.right.wrist]) hand.rotateY(1.43 * (1 - smooth(prog(n, 1366, 1375))));
  const [x, y, ppm, pitch] = crane(n);
  const yaw = n < 1362 ? 27 + (1362 - n) * 18 + 15 * Math.exp(-(((n - 1340) / 5.5) ** 2)) : azimuth(n);
  frame(f, a.head.localToWorld(v(0, .136, 0)), x, y, ppm, yaw, pitch, 0, 26);
  const prop = f.silver;
  prop.visible = n >= 1444;
  prop.position.copy(a.left.wrist.localToWorld(v(0, -.079, .032)));
  prop.rotation.set(0, -7 * D, D * (6 + smooth(prog(n, 1461, 1468)) * 9), 'YXZ');
  prop.rotation.z *= 1 - smooth(prog(n, 1470, 1472));
  prop.rotation.y *= 1 - smooth(prog(n, 1470, 1472));
  prop.rotateX(smooth(prog(n, 1471, 1472)) * Math.PI / 2);
  prop.rotateZ(-1.51 * Math.sin(Math.PI * prog(n, 1470, 1472)));
  if (n < 1448) prop.rotateX(-1.6 * (1 - smooth(prog(n, 1444, 1448))));
}
const travel = flow([[1478, [-242, 202, 451]], [1480, [-117, 202, 451]], [1482, [8, 202, 460]], [1484, [76, 202, 451]],
  [1489, [142, 202, 512]], [1492, [162, 200, 587]], [1496, [176, 189, 823]],
  [1499, [195, 182, 1196]], [1500, [225, 181, 1268]], [1503, [263, 178, 1496]]]);
export function silverFlight(f, n) {
  maid(f, Math.min(1472, n));
  const prop = f.silver, start = prop.position.clone();
  maid(f, n);
  const k = n - 1472;
  prop.position.copy(start).add(v(0, .009 * k - .0003 * k ** 2, .284 * k));
  prop.rotation.set(Math.PI / 2, Math.PI / 2, 0, 'XYZ');
  if (n >= 1476) {
    const eye = f.camera.position.clone(), rotation = f.camera.quaternion.clone();
    frame(f, prop.localToWorld(v(0, .246, 0)), ...travel(n), 90, 0, 0, 26);
    const swipe = prog(n, 1476, 1480) ** 3;
    f.camera.position.lerp(eye, 1 - swipe);
    f.camera.quaternion.slerp(rotation, 1 - swipe);
  }
}
export const scene = {
  setup, labs: { sakuya: lab('sakuya') },
  cuts: [1322.5 / 30],
  shots: [shot('splinter', 1274, 1323, 1, f => f.cup.position, splinter, { groundY: undefined, btsAngle: 1.9, shutter: 1 / 64 }),
    shot('clock', 1323, 1472, 1, [40, 1, 0], maid, { shutter: t => t * 30 > 1470 ? 1 / 136 : 1 / 55 }),
    shot('silver', 1472, 1503, 1, f => f.silver.position, silverFlight, { shutter: t => t * 30 < 1473 ? 1 / 216 : 1 / 55 })],
};
