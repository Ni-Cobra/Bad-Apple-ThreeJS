import * as T from 'three';
import { Figure, D, sides, v, register, shot, world, frame, joint, dress, lock, ball, bow, lab, put } from '../characters/body.js';
import { flow, smooth, prog } from '../core/timeline.js';
import { mesh, loft } from '../core/geo.js';
import { paper } from '../core/materials.js';

// Curved bone with the ends of the ornaments seated on its lower edge.
const rail = [[0, 0, 0], [.117, .011, -.016], [.221, .002, -.032], [.321, .033, -.048],
  [.407, .099, -.062], [.46, .139, -.071], [.56, .046, -.07],
  [.698, -.019, -.066], [.834, -.057, -.045], [1.057, -.065, -.042]];
function wing(p, s) {
  const b = joint(p, s * .098, .351, -.094);
  const pts = rail.map(([x, y, z]) => [s * x, y, z]);
  lock(b, pts.slice(0, 6), .0136, .015);
  lock(b, pts.slice(5, -1), .016, .014, 1, undefined, 22);
  lock(b, [pts[8], [.951 * s, -.063, -.044], [1.01 * s, -.065, -.043], pts[9]], .014, .0003, 1, undefined, 18);
  ball(b, ...pts[5], .014);
  b.tip = joint(b, ...pts.at(-1));
  b.drops = Array.from({ length: 7 }, (_, i) => {
    const x = .173 + .118 * i - .02 * smooth(prog(i, 4, 6));
    const k = rail.findIndex(r => r[0] > x);
    const [u, y, z] = rail[k - 1], [w, a, c] = rail[k];
    const alpha = (x - u) / (w - u);
    const j = joint(b, s * x, y + alpha * (a - y), z + alpha * (c - z));
    ball(j, 0, -.014, 0, .013, .023, .013);
    put(j, mesh(loft([[.011, -.019], [.04, -.04], [.043, -.063], [.006, -.218], [.001, -.228]].map(([r, h]) =>
      Array.from({ length: 6 }, (_, index) => v(r * Math.cos(index * Math.PI / 3), h, r * Math.sin(index * Math.PI / 3)))))));
    return j;
  });
  return b;
}
class Flandre extends Figure {
  constructor() {
    super({ length: .155, volume: .94, flare: .348, hem: .374, waist: .126, puff: .063 });
    this.body.scale.x = .867;
    this.head.scale.set(1.176, .968, .954);
    this.wings = sides.map(s => wing(this.spine, s));
    for (const w of this.wings) w.scale.x = 1.159;
    this.hat = joint(this.head);
    dress(this.hat, [[0, .15], [.163, .142], [.167, .193], [.157, .267], [.115, .31], [.042, .321], [0, .314]], .97, .024);
    dress(this.hat, [[.155, .188], [.205, .116], [.215, .093], [.189, .102], [.147, .119]], .983, .044, 15, 60);
    for (const s of sides) {
      for (let i = 0; i < 4; i++) {
        const d = -.094 + .044 * i;
        lock(this.hair, [[s * .129, .168, d], [s * .159, .095, d], [s * .178, .045, d - .027],
          [s * (.18 + .014 * Math.cos(i * 8)), .021 * Math.cos(i * 5), d - .071]], .024);
      }
    }
    this.tail = joint(this.head, .148, .17, -.059);
    bow(this.tail, .018, .013, 0, .36).rotation.z = 1.18;
    ball(this.tail, .055, .029, 0, .049, .08, .056).rotation.z = .412;
    for (let i = -4; i <= 4; i++) {
      const u = i * .72;
      lock(this.tail, [[.027, .026, 0], [.067 + .017 * Math.cos(u), -.073, .027 * Math.sin(u)],
        [.081 + .027 * Math.cos(u), -.164, .034 * Math.sin(u)], [.074 + .042 * Math.cos(u), -.28 + .024 * Math.sin(2 * u), .046 * Math.sin(u)]], .03);
    }
    for (const a of [this.left, this.right]) {
      dress(a.upper, [[.052, -.14], [.074, -.126], [.064, -.088]], 1, .063);
      a.lower.scale.set(.83, 1, .85);
      a.wrist.scale.setScalar(1.17);
    }
    dress(this.spine, [[.146, .025], [.141, .074], [.149, .158], [.162, .236], [.184, .352], [.177, .412], [.109, .447]], .75, .018);
    bow(this.spine, 0, .398, .108, .39);
    dress(this.spine, [[.075, .415], [.086, .467], [.056, .482]], 1, .059);
    this.grin = joint(this.head, 0, .032, .15);
    for (const s of sides) lock(this.grin, [[0, 0, 0], [s * .018, .001, -.001], [s * .037, .011, -.009]], .0046, .0003, 1, paper);
  }
  style(p) {
    this.grin.scale.setScalar(p.smile ?? .0001);
    this.tail.rotation.set(p.toss ?? 0, 0, p.swing ?? 0);
    this.wings.forEach((b, i) => {
      const s = sides[i];
      b.rotation.set(p.bank ?? 0, s * (p.fold ?? 0), s * (p.flap ?? 0), 'YXZ');
      b.drops.forEach((j, k) => {
        j.rotation.set((p.sway ?? 0) - (p.bank ?? 0), s * .052 * k, s * ((p.wind?.[k] ?? 0) - (p.flap ?? 0)));
      });
    });
  }
}
function setup(f) {
  register(f, 'flandre', new Flandre());
  const sweep = register(f, 'sweep', new T.Group());
  const profile = [[0, -.046, .001], [.027, -.026, .016], [.108, -.012, .023], [.32, -.003, .019], [.535, .001, .017],
    [.685, .002, .013], [.82, .003, .008], [1.16, -.001, .008]];
  put(sweep, mesh(loft(profile.map(([x, y, r]) => [v(x, y + r, 0), v(x, y, r * .19), v(x, y - r, 0), v(x, y, -r * .19)])), paper));
}
const pull = flow([[1502, [254, 178, 1570]], [1504, [248, 177, 1528]], [1507, [81, 183, 1315]],
  [1510, [-48, 196, 1112]], [1513, [-83, 201, 856]], [1517, [-112, 218, 623]],
  [1522, [-120, 263, 475]], [1527, [-132, 261, 427]]]);
const crane = flow([[1516, [574, 45, 654, 180]], [1520, [476, 69, 539, 180]], [1524, [371, 97, 435, 180]],
  [1529, [322, 103, 387, 180]], [1544, [316, 106, 388, 179]], [1556, [302, 94, 367, 183]],
  [1573, [280, 93, 341, 187]], [1579, [245, 82, 336, 159]], [1583, [222, 83, 319, 92]],
  [1586, [229, 85, 312, 31]], [1594, [238, 102, 310, 3]], [1610, [239, 102, 325, 0]],
  [1637, [241, 99, 339, 0]], [1653, [239, 93, 353, 0]], [1681, [240, 82, 377, 0]],
  [1686, [239, 84, 385, 0]], [1693, [239, 78, 397, 0]], [1702, [239, 54, 444, 0]],
  [1711, [239, 9, 536, 0]], [1721, [240, -70, 739, 0]], [1731, [239, -201, 1114, 0]], [1741, [240, -469, 1815, 0]]]);
const head = flow([[1544, [0, 0, 0]], [1553, [-3, 51, -1]], [1559, [-7, 83, 1]],
  [1574, [-6, 80, 0]], [1583, [0, -40, 0]], [1593, [8, 0, -2]],
  [1634, [6, 0, 1]], [1659, [6, 0, -1]], [1680, [6, 0, 0]], [1687, [7, -4, -15]], [1699, [8, -4, -9]]]);
const arm = flow([[-8, [.251, .749, .026]], [-2, [.263, .747, .045]], [0, [.321, .823, .133]],
  [3, [.404, .968, .147]], [6, [.425, .94, .106]], [12, [.43, .896, .062]], [20, [.429, .898, .058]]]);
const wrist = flow([[-4, [0, -90, 0]], [1, [-53, -49, -13]], [4, [-115, 73, 1]], [11, [-77, 91, -29]], [24, [-75, 90, -28]]]);
function devil(f, n) {
  const a = f.flandre;
  const [x, y, ppm, yaw] = crane(n);
  const turn = smooth(prog(n, 1574, 1586));
  const open = smooth(prog(n, 1679, 1687));
  const l = [...arm(n - 1624)], r = [...arm(n - 1598)];
  const trail = Math.sin(Math.PI * prog(n, 1573, 1590));
  r[2] += .24 * trail;
  l[2] -= .173 * trail;
  const lift = .042 * Math.sin(Math.PI * prog(n, 1674, 1686));
  const [lp, ly, lz] = wrist(n - 1624), [rp, ry, rz] = wrist(n - 1598);
  const beat = (n - 1598) * .241;
  const wind = Array.from({ length: 7 }, (_, i) => {
    const time = n - i * .61;
    return 1.39 * smooth(prog(time, 1573, 1586)) * (1 - smooth(prog(time, 1588, 1606))) +
      (.14 + .47 * (1 - smooth(prog(time, 1602, 1638)))) * Math.sin(beat - i * .51) * smooth(prog(time, 1595, 1608)) - .44 * Math.sin(Math.PI * prog(time, 1681, 1701));
  });
  a.pose({ at: [50, 0, 0], gaze: head(n), swing: -.116 * Math.sin(beat) + .21 * Math.sin(Math.PI * prog(n, 1682, 1700)) - .15 * Math.sin(Math.PI * prog(n, 1547, 1578)),
    toss: .4 * Math.sin(Math.PI * turn) + .73 * Math.sin(Math.PI * prog(n, 1547, 1567)), hair: [15 * Math.sin(Math.PI * prog(n, 1546, 1575)), 7 * Math.sin(beat), 0],
    bank: -.92 * (1 - smooth(prog(n, 1508, 1525))), smile: .001 + .94 * smooth(prog(n, 1654, 1664)), wind,
    flap: -.015 * smooth(prog(n, 1520, 1532)) + .02 * smooth(prog(n, 1546, 1560)) - .004 * turn + .138 * smooth(prog(n, 1680, 1686)) + .065 * smooth(prog(n, 1696, 1710)) - .046 * Math.sin(Math.PI * prog(n, 1576, 1588)),
    fold: -.05 * Math.sin(Math.PI * turn) + .399 * smooth(prog(n, 1681, 1709)), sway: -.84 * Math.sin(Math.PI * turn),
    left: [l[0] - .009 * open, l[1] + .006 * open + lift, l[2] + .079 * open],
    right: [-r[0] + .009 * open, r[1] + .006 * open + lift, r[2] + .079 * open],
    leftHand: [lp, ly, lz + 29 * open], rightHand: [rp, -ry, -rz - 29 * open],
    leftCurl: .51 * (1 - smooth(prog(n, 1624, 1633))) + .225 + .37 * open,
    rightCurl: .51 * (1 - smooth(prog(n, 1598, 1607))) + .225 + .37 * open, spread: 1.2 + open,
    leftPole: [.075 - (.55 + .67 * open) * smooth(prog(n, 1624, 1629)), -.46, -.77], rightPole: [-.075 + (.55 + .67 * open) * smooth(prog(n, 1598, 1603)), -.46, -.77] });
  for (const [i, arm] of [a.right, a.left].entries()) {
    const k = smooth(prog(n, 1597 + i * 26, 1604 + i * 26));
    const s = sides[i], base = arm.wrist.digits[4].parts[0];
    base.rotation.set(-1.01 * k, -.29 * s, -s * (.83 + .96 * k));
    base.rotateZ(s * k * .14);
    base.rotateX(-.19 * open);
    arm.wrist.digits[4].parts[1].rotation.x -= .58 * k;
  }
  const w = a.wings[1];
  frame(f, world(w.tip), ...pull(n), 180, 0, 0, 23);
  const eye = f.camera.position.clone();
  frame(f, a.head.localToWorld(v(0, .136, 0)), x, y, ppm, yaw, 18 * Math.sin(Math.PI * prog(n, 1576, 1589)), 0, 23 - 13 * smooth(prog(n, 1702, 1739)));
  f.camera.position.lerp(eye, 1 - smooth(prog(n, 1517, 1527)));
  if (n >= 1711.35) {
    const s = f.sweep;
    s.visible = true;
    const [u, h, magnification] = crossing(n);
    s.position.copy(v((u - 240) / magnification, (180 - h) / magnification, -180 / magnification / Math.tan(D * f.camera.fov / 2)).add(f.camera.position));
  }
}
const crossing = flow([[1711, [471, 187, 690]], [1713, [188, 194, 735]], [1716, [-64, 202, 891]],
  [1720, [-276, 204, 1072]], [1731, [-971, 203, 1516]], [1740, [-1830, 205, 2223]]]);
export const scene = {
  setup, labs: { flandre: lab('flandre') }, cuts: [1685.5 / 30],
  shots: [shot('pendants', 1503, 1686, 1, [50, 1.2, 0], devil, { shutter: 1 / 65 }),
    shot('smile', 1686, 1739, 0, [50, 1.2, 0], devil, { shutter: 1 / 127 })],
};
