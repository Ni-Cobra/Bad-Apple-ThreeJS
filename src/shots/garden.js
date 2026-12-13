import * as T from 'three';
import { Figure, D, v, register, shot, frame, joint, dress, lock, ball, bow, lab, put } from '../characters/body.js';
import { flow, smooth, prog, rng } from '../core/timeline.js';
import { mesh, loft, StrandBatch } from '../core/geo.js';
import { Yuyuko, mark, attend, blossoms, scatter, petal } from '../characters/yuyuko.js';

class Youmu extends Figure {
  constructor() {
    super({ length: .137, volume: 1.02, flare: .302, hem: .426, waist: .104, puff: .076 });
    this.head.scale.setScalar(.984);
    this.body.scale.x = .891;
    this.ribbon = bow(this.head, .046, .252, .114, .91);
    this.ribbon.rotation.set(.16, .77, .97);
    for (const a of [this.left, this.right]) {
      dress(a.upper, [[.05, -.13], [.08, -.115], [.064, -.061]], 1, .072);
      dress(a.shin, [[.033, -.344], [.054, -.226], [.059, -.139], [.054, -.123]]);
    }
    bow(this.spine, 0, .397, .105, .52);
    this.tie = joint(this.spine, 0, .396, .113);
    lock(this.tie, [[0, 0, 0], [.02, -.084, .041], [.017, -.209, .029]], .022, .017, .38);
  }
  style(p) {
    this.tie.rotation.x = p.lift ?? 0;
    this.ribbon.rotation.x = .16 + (p.flutter ?? 0);
    this.skirt.rotation.z += p.sway ?? 0;
  }
}
function gardenTree() {
  const tree = new T.Group(), random = rng(991);
  lock(tree, [[0, -.54, 0], [-.043, .421, 0], [.05, 1.01, -.02], [-.14, 1.63, 0], [-.29, 2.517, .03]], .143, .024);
  const twigs = [];
  function limb(origin, length, radius, angle, depth, count) {
    const points = [origin.clone()];
    for (let j = 0; j < 4; j++) {
      const th = angle + (random() - .5) * .46;
      points.push(points.at(-1).clone().add(v(Math.cos(th), Math.sin(th), depth + .31 * (random() - .5)).multiplyScalar(length / 4)));
    }
    twigs.push({ seg: 4, path: points, r0: radius, r1: radius * .254 });
    if (count) for (let j = 0; j < 3; j++) {
      limb(points[j === 2 ? 3 : 4], length * (.375 + .32 * random()), radius * .507,
        angle + (j - 1) * .38 + .29 * (random() - .46), depth + (random() - .5) * .54, count - 1);
    }
  }
  for (let i = 0; i < 9; i++) {
    const h = .944 + .155 * i;
    limb(v(.11 - h * .12, h, 0), .681 + .174 * random(), .062 - i * .002, .318 + .106 * i, random() * .41 - .179, 4);
  }
  const b = new StrandBatch(twigs, { radial: 4 });
  for (const t of twigs) t.path.forEach((point, i) => t.points[i].copy(point));
  b.commit();
  tree.add(b.mesh);
  for (const [x, y, z, r] of [[-.448, 1.53, 0, .76], [-1.115, 1.68, 0, .801], [-1.657, 1.411, .087, .54],
    [-.86, 2.228, .085, .762], [-.494, 2.663, .053, .64], [-.23, 3.038, .054, .462], [-1.388, 2.097, .083, .51]]) {
    ball(tree, x, y, z, r, r, r * .89);
    for (let i = 0; i < 28; i++) {
      const u = random() * Math.PI * 2, q = random() * 2 - 1;
      const w = Math.sqrt(1 - q * q) * r;
      ball(tree, x + w * Math.sin(u), y + r * q, z + .893 * w * Math.cos(u), .074 + .078 * random());
    }
  }
  return tree;
}
function setup(f) {
  register(f, 'youmu', new Youmu());
  register(f, 'yuyuko', new Yuyuko());
  register(f, 'drift', blossoms());
  const tree = register(f, 'cherry', gardenTree());
  const bough = register(f, 'bough', new T.Group());
  lock(bough, [[.055, -.13, 0], [.07, .16, 0], [.21, .416, 0]], .03, .014);
  for (let i = 0; i < 13; i++) {
    ball(bough, .081 * Math.sin(i * 3.14 / 5), .082 * Math.cos(i * 3.14 / 5), Math.sin(i * 3) * .039, .114);
  }
  bough.position.set(60.854, 1.378, .958);
  tree.scale.set(1.081, 1, .86);
  tree.position.set(57.28, 0, 1.5);
  const farTree = register(f, 'farTree', tree.clone());
  farTree.position.set(53.804, 0, -6.19);
  farTree.scale.set(.81, .825, .8);
  const ledge = register(f, 'ledge', new T.Group());
  ball(ledge, mark[0] - .41, -.014, mark[2], .769, .041, .442);
  const blade = register(f, 'moon', new T.Group());
  const rings = Array.from({ length: 28 }, (_, i) => {
    const t = i / 27, x = .056 + .935 * t, y = .042 * t ** 3;
    const r = i === 27 ? .001 : .018 * (1 - .25 * t ** 5);
    return [v(x, y + r, 0), v(x, y, r * .3), v(x, y - r, 0), v(x, y, -r * .3)];
  });
  put(blade, mesh(loft(rings)));
  ball(blade, .056, 0, 0, .009, .049, .045);
  lock(blade, [[.062, 0, 0], [-.09, 0, 0], [-.271, 0, 0]], .013, .013);
  blade.cord = joint(blade, -.267, 0, 0);
  lock(blade.cord, [[0, 0, 0], [-.03, .025, 0], [-.091, .037, .01], [-.118, .019, -.011]], .017);
  const sheath = register(f, 'sheath', new T.Group());
  lock(sheath, [[.341, 0, 0], [-.074, -.011, 0], [-.372, .005, 0], [-.596, .035, 0]], .023, .017);
  ball(sheath, .336, 0, 0, .011, .026, .024);
  lock(sheath, [[-.504, -.018, 0], [-.511, .064, 0], [-.494, .101, 0]], .005, .002);
  for (let i = 0; i < 5; i++) ball(sheath, -.49 + .019 * Math.cos(i * 1.257), .102 + .019 * Math.sin(i * 1.257), 0, .012);
  const short = register(f, 'short', new T.Group());
  lock(short, [[-.491, 0, 0], [-.238, 0, 0], [.148, .004, 0], [.47, .049, 0]], .015, .014);
  ball(short, -.278, 0, 0, .008, .041, .034);
  const wisp = register(f, 'wisp', new T.Group());
  ball(wisp, 0, 0, 0, .145, .137, .134);
  const tail = new StrandBatch([{ seg: 16, r0: .077, r1: .006 }]);
  wisp.add(tail.mesh);
  wisp.tail = tail;
  // The spinning edge sweeps out a fading, slightly twisted ribbon.
  const trail = loft(Array.from({ length: 49 }, () => [v(), v(), v(), v()]));
  const rgba = new T.BufferAttribute(new Float32Array(trail.attributes.position.count * 4), 4);
  for (let i = 0; i < rgba.count; i++) rgba.setXYZW(i, 1, 1, 1, Math.max(0, 1 - Math.floor(i / 4) / 48));
  trail.setAttribute('color', rgba);
  register(f, 'glints', mesh(trail, new T.MeshBasicMaterial({
    vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide,
  })));
  const gust = register(f, 'gust', petal());
  gust.scale.setScalar(.247);
}
const reach = flow([[1739, [-.151, 1.499, .183]], [1790, [-.156, 1.494, .188]], [1796, [-.18, 1.405, .252]],
  [1804, [-.297, 1.307, .279]], [1812, [-.322, 1.325, .211]], [1816, [-.327, 1.319, .172]],
  [1820, [-.478, 1.043, .174]], [1827, [-.421, 1.064, .14]], [1833, [-.497, 1.184, .173]],
  [1838, [-.606, 1.375, .127]], [1842, [-.659, 1.456, .178]], [1851, [-.647, 1.482, .089]],
  [1860, [-.524, 1.291, .021]], [1872, [-.359, 1.115, .101]], [1880, [-.324, 1.089, .096]]]);
const angle = flow([[1739, 179], [1748, 180], [1788, 179], [1796, 159], [1806, 137], [1815, 135],
  [1819, -41], [1827, -43], [1830, -48], [1833, -134], [1836, -287], [1839, -428], [1841, -496],
  [1846, -506], [1866, -511], [1879, -512]]);
const turn = flow([[1788, -90], [1796, -128], [1805, -148], [1813, -163], [1819, -174],
  [1827, -165], [1844, -201], [1856, -202], [1876, -196]]);
const rig = flow([[1738, [697, 182, 978]], [1745, [464, 179, 705]], [1753, [352, 171, 422]],
  [1758, [304, 166, 326]], [1766, [261, 161, 248]], [1773, [255, 157, 188]], [1789, [254, 154, 151]]]);
const dolly = flow([[1766, [349, 156, 248]], [1772, [316, 153, 193]], [1787, [286, 162, 162]],
  [1794, [277, 158, 163]], [1799, [236, 126, 169]], [1806, [201, 97, 184]],
  [1812, [191, 94, 183]], [1820, [228, 90, 187]], [1825, [231, 100, 183]],
  [1832, [213, 93, 189]], [1841, [212, 90, 205]], [1850, [225, 95, 250]],
  [1860, [237, 86, 308]], [1870, [231, 82, 326]], [1879, [215, 83, 344]], [1883, [169, 102, 361]]]);
const spirit = flow([[1756, [660, -192, 166, 21]], [1768, [521, 31, 99, -25]], [1773, [433, 58, 96, -49]],
  [1775, [404, 51, 96, -172]], [1778, [365, 26, 96, -204]], [1785, [279, -18, 102, -216]], [1794, [257, -31, 97, -217]],
  [1802, [292, 9, 77, -174]], [1808, [356, -8, 73, 3]], [1814, [403, 36, 78, 4]],
  [1822, [379, 17, 72, -15]], [1830, [346, 42, 67, -25]], [1836, [305, -34, 72, -143]],
  [1844, [343, -36, 86, -189]], [1856, [427, -121, 104, -187]], [1876, [479, -330, 129, -74]]]);
function haunt(f, n) {
  const w = f.wisp, [x, y, size, a] = spirit(n);
  w.visible = true;
  const scale = size / .284;
  w.position.copy(v((x - 240) / scale, (180 - y) / scale, -180 / scale / Math.tan(D * f.camera.fov / 2))
    .applyQuaternion(f.camera.quaternion).add(f.camera.position));
  w.rotation.copy(f.camera.rotation);
  w.rotateZ(a * D);
  w.tail.specs[0].points.forEach((p, i) => {
    const u = i / 16;
    p.set(-(.538 - .32 * Math.sin(Math.PI * prog(n, 1771, 1782))) * u, .057 * Math.sin(u * 5 + n * .327) * u + .019 * u ** 2, .058 * Math.sin(u * 5 + n * .18));
  });
  w.tail.commit();
}
function dancer(f, n) {
  const a = f.youmu, blade = f.moon, sheath = f.sheath;
  const rotation = turn(n), spin = smooth(prog(n, 1793, 1819));
  const sway = Math.sin(Math.PI * spin), flick = smooth(prog(n, 1830, 1844));
  const seat = smooth(prog(n, 1844, 1877));
  const roll = flow([[1739, 21], [1796, 29], [1806, 13], [1820, 6], [1834, 12], [1843, 34], [1879, 28]])(n);
  sheath.visible = f.short.visible = blade.visible = true;
  const waist = v(60, .913, .133);
  sheath.rotation.z = roll * D;
  f.short.position.copy(waist).add(v(0, .026, -.223));
  f.short.rotation.z = -(23 - 13 * sway + seat * 5) * D;
  const lift = smooth(prog(n, 1793, 1802));
  const hand = [-81 + 73 * lift - 78 * flick + 34 * seat, 0, 0];
  // Step around a planted foot. Keep each sole stationary during weight bearing.
  const l = smooth(prog(n, 1790, 1800)), r = smooth(prog(n, 1800, 1810));
  const aScale = a.body.scale.x;
  const stance = (side, u) => {
    const a = (-90 - 42 * u - rotation) * D;
    return [side * (.096 * Math.cos(a) + .193 * Math.sin(a)) / aScale,
      .077 + .059 * Math.sin(Math.PI * u), side * (.193 * Math.cos(a) - .096 * Math.sin(a))];
  };
  const release = smooth(prog(n, 1813, 1819)) * (1 - smooth(prog(n, 1823, 1833)));
  const pose = { at: [60, 0, 0], rot: [0, rotation, 0], shift: [0, -.025, 0],
    back: [6 * sway - 7 * flick + 9 * seat, 6 * sway, 0], gaze: [5 + 9 * sway - 8 * flick + 9 * seat, 12 * sway - 21 * seat, 0],
    right: reach(n), rightPole: [-.85 + .34 * seat, -.47 - .71 * seat, -.25 + .13 * seat], rightHand: hand, rightCurl: .81,
    leftHand: [0, -21, 45 * release], leftPole: [.65 - .53 * release, -.66 - .29 * release, -.32 + .22 * flick], leftCurl: .79 - .733 * release, spread: 1 + release,
    leftFoot: stance(1, l), rightFoot: stance(-1, r),
    leftShoe: [0, -71 - 72 * l - rotation, 0], rightShoe: [0, -103 - 72 * r - rotation, 0],
    lift: -.2 - 1.14 * sway, flutter: .29 * Math.sin(n * .26), hair: [sway * 21, 12 * sway, 0],
    sway: -.37 * Math.sin(spin * 2 * Math.PI) - .218 * Math.sin(Math.PI * prog(n, 1815, 1834)), skirt: [0, -28 * sway, 0] };
  a.pose(pose);
  const offset = v(0, -.073, .027);
  const pivot = a.right.wrist.localToWorld(offset.clone());
  const dock = v(Math.cos(roll * D), Math.sin(roll * D), 0);
  const guide = pivot.clone().addScaledVector(dock, -.91 + seat * .476);
  sheath.position.copy(waist).lerp(guide, smooth(prog(n, 1838, 1843)));
  const target = a.body.worldToLocal(sheath.position.clone()).sub(offset.clone().applyQuaternion(a.left.wrist.quaternion));
  pose.left = target.lerp(v(.393, .916, .032), release).toArray();
  a.pose(pose);
  sheath.position.lerp(a.left.wrist.localToWorld(offset.clone()), 1 - release);
  blade.position.copy(pivot);
  const arc = time => new T.Euler(0, .107 * Math.sin(time - 1831) * Math.sin(Math.PI * prog(time, 1830, 1842)),
    angle(time) * D, 'YZX');
  blade.rotation.copy(arc(n));
  blade.rotateY(1.54 * Math.sin(Math.PI * prog(n, 1815, 1819)));
  blade.cord.rotation.z = 1.14 * Math.cos(n * .463) * (1 - flick) - 1.42 * seat;
  const trail = f.glints;
  trail.visible = n >= 1830 && n <= 1845;
  if (trail.visible) {
    trail.position.copy(pivot);
    trail.material.opacity = .24 * smooth(prog(n, 1830, 1832)) * (1 - smooth(prog(n, 1840, 1845)));
    const points = trail.geometry.attributes.position;
    for (let i = 0; i <= 48; i++) {
      const rot = arc(n - i * .061);
      for (let j = 0; j < 4; j++) {
        const p = v(j === 1 || j === 2 ? .99 : .068, j === 1 || j === 2 ? .041 : 0, j < 2 ? -.004 : .004).applyEuler(rot);
        points.setXYZ(4 * i + j, p.x, p.y, p.z);
      }
    }
    for (const i of [0, 48]) {
      const p = v(.53, .02, 0).applyEuler(arc(n - i * .061));
      points.setXYZ(i ? 197 : 196, p.x, p.y, p.z);
    }
    points.needsUpdate = true;
    trail.geometry.computeVertexNormals();
  }
}
function duel(f, n) {
  dancer(f, n);
  attend(f.yuyuko, n);
  f.ledge.visible = n > 1768;
  const head = f.youmu.head.localToWorld(v(0, .122, 0));
  const [x, y, ppm] = dolly(n);
  const [u, h, s] = rig(n);
  const k = smooth(prog(n, 1763, 1776));
  const pivot = f.moon.localToWorld(v(.056, 0, 0)).lerp(head, k);
  let yaw = 0, pitch = 0;
  for (let i = 0; i < 4; i++) {
    frame(f, pivot, u + k * (x - u), h + k * (y - h), s + k * (ppm - s), yaw, pitch, 0, 38);
    f.camera.updateProjectionMatrix();
    f.camera.updateMatrixWorld();
    const far = v(mark[0], .881, mark[2]).project(f.camera);
    const aim = smooth(prog(n, 1758, 1768));
    yaw += aim * ((-36 + 106 * smooth(prog(n, 1768, 1786)) - 19 * smooth(prog(n, 1830, 1870))) - (240 + 240 * far.x)) * .145;
    pitch -= aim * (191 + 19 * smooth(prog(n, 1830, 1870)) - (180 - 180 * far.y)) * .15;
  }
  haunt(f, n);
  if (n > 1878) {
    const k = prog(n, 1878, 1882);
    f.bough.visible = true;
    const axis = v(0, 1, 0), swing = .129 * k * k;
    f.camera.position.sub(head).applyAxisAngle(axis, swing).add(head);
    f.camera.rotateOnWorldAxis(axis, swing);
  }
  if (n >= 1788 && n <= 1811) {
    const t = (n - 1799) / 30;
    f.gust.visible = true;
    f.gust.position.set(60.033 - t * 1.58, 1.646 - 2.45 * t, 1.439 - t * 1.22);
    f.gust.rotation.set(.51 + t * 2, t * 6, 1.01 - 2 * t);
  }
  if (n > 1786) scatter(f.drift, n);
}
const orchard = flow([[1879, [1190, 328, 346, -90]], [1881, [741, 271, 296, -77]], [1882, [576, 255, 263, -73]], [1885, [376, 260, 159, -58]],
  [1889, [271, 275, 106, -40]], [1894, [278, 271, 96, -28]], [1901, [294, 273, 99, -19]],
  [1906, [262, 318, 121, -5]], [1910, [137, 348, 177, 14]], [1913, [-94, 358, 230, 15]]]);
export function grove(f, n) {
  dancer(f, 1879);
  attend(f.yuyuko, n);
  scatter(f.drift, n);
  const tree = f.cherry;
  tree.visible = true;
  const [x, y, ppm, yaw] = orchard(n);
  const early = 1 - smooth(prog(n, 1882.3, 1886.7));
  const eye = tree.position.clone().add(v(0, 1, 0));
  const opening = f.youmu.head.localToWorld(v(0, .122, 0));
  const whip = Math.sin(Math.PI * prog(n, 1881, 1886.1));
  frame(f, eye.lerp(opening, early), x + (212 - x) * early + 94 * whip, y + (85 - y) * early + 53 * whip,
    ppm, yaw, -6 + 2.26 * early, 0, 20 - 11 * early);
  f.wisp.visible = true;
  f.wisp.position.set(59.49, 1.386 + .136 * Math.sin(n * .4), -.1);
  f.wisp.rotation.set(0, 0, n * .174);
  f.wisp.tail.specs[0].points.forEach((p, i) => p.set(-.028 * i, Math.sin(n * .4 + i * .25) * .041, 0));
  f.wisp.tail.commit();
}
export function approach(f, n) {
  attend(f.yuyuko, n);
  scatter(f.drift, n);
  f.farTree.visible = true;
  const k = smooth(prog(n, 1910.1, 1915));
  frame(f, f.yuyuko.head.localToWorld(v(0, .14, 0)), -66 + 257 * k, 205 - 71 * k, 393 + 52 * k, 43 * (1 - k), 0, 0, 23);
}
export const scene = {
  setup, labs: { youmu: lab('youmu'), yuyuko: lab('yuyuko') }, cuts: [1738.5 / 30],
  shots: [shot('garden', 1739, 1882, 1, [60, 1, 0], duel, { shutter: 1 / 76 }),
    shot('cherry', 1882, 1911, 1, [57.28, 1.58, 1.5], grove, { shutter: 1 / 124, btsDist: 8 }),
    shot('pass', 1911, 1915, 1, [...mark], approach, { shutter: 1 / 360 })],
};
