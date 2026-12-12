import * as T from 'three';
import { lathe, mesh, ellipsoid, loft } from '../core/geo.js';
import { ink, paper, setPalette } from '../core/materials.js';

export const D = Math.PI / 180;
export const v = (x, y, z) => new T.Vector3(x, y, z);
export const world = o => o.getWorldPosition(v());
export const sides = [-1, 1];
export function put(parent, child, x = 0, y = 0, z = 0) {
  child.position.set(x, y, z);
  parent.add(child);
  return child;
}
export const joint = (p, ...xyz) => put(p, new T.Group(), ...xyz);
export const ball = (p, x, y, z, a, b = a, c = a, mat = ink) =>
  put(p, mesh(ellipsoid(a, b, c, 16, 12), mat), x, y, z);
export function dress(p, rings, depth = 1, fold = 0, count = 12, segments = 36) {
  return put(p, mesh(lathe(rings, {
    sz: depth, smooth: 2, segments,
    radial: (a, y) => 1 + fold * Math.cos(a * count + y * 2),
  })));
}
export function lock(p, points, r, tip = .001, flat = 1, mat = ink, segments = 10) {
  const curve = new T.CatmullRomCurve3(points.map(a => v(...a)));
  const g = new T.TubeGeometry(curve, segments, 1, 8, false);
  const a = g.attributes.position;
  for (let i = 0; i <= segments; i++) {
    const u = i / segments, c = curve.getPointAt(u);
    const size = tip + (r - tip) * (1 - u ** 1.65);
    for (let j = 0; j <= 8; j++) {
      const k = i * 9 + j;
      a.setXYZ(k, c.x + (a.getX(k) - c.x) * size, c.y + (a.getY(k) - c.y) * size,
        c.z + (a.getZ(k) - c.z) * size * flat);
    }
  }
  g.computeVertexNormals();
  return put(p, mesh(g, mat));
}
export function bow(p, x, y, z, scale = 1, tails = true) {
  const b = joint(p, x, y, z);
  b.scale.setScalar(scale);
  ball(b, 0, 0, 0, .044, .049, .034);
  for (const s of sides) {
    const lobe = joint(b);
    lobe.rotation.z = s * .18;
    const rings = [.01, .06, .13, .179, .19].map((w, j) =>
      Array.from({ length: 32 }, (_, i) => {
        const a = i * Math.PI / 16;
        const h = [.024, .053, .068, .071, .064][j];
        return v(s * (w + (j > 2 ? .004 * Math.cos(10 * a) : 0)),
          Math.sin(a) * h, Math.cos(a) * (.02 + .012 * Math.cos(8 * a)) - .08 * w);
      }));
    put(lobe, mesh(loft(rings)));
    if (tails) lock(b, [[0, 0, 0], [s * .079, -.043, 0], [s * .137, -.108, .012]], .031, .026, .46);
  }
  return b;
}

// The anchor lies on a plane perpendicular to the optical axis. Keep the
// perspective camera level in its own basis while trucking to compose it.
export function frame(f, anchor, px, py, ppm, yaw = 0, pitch = 0, roll = 0, fov = 30) {
  const c = f.camera;
  c.fov = fov;
  c.rotation.set(-pitch * D, yaw * D, roll * D, 'YXZ');
  c.position.copy(v((240 - px) / ppm, (py - 180) / ppm, 180 / ppm / Math.tan(D * fov / 2))
    .applyQuaternion(c.quaternion).add(anchor));
}
export function register(f, name, obj) {
  f[name] = obj;
  f.add(obj.root ?? obj);
  return obj;
}
export function lab(name, size = 1) {
  return (f, t) => {
    const a = f[name];
    a.pose({ left: [.39, .87, .21], right: [-.39, .87, .21] });
    frame(f, v(0, .9, 0), 240, 180, 161 / size, t * .8 / D, 6);
  };
}
export function shot(name, start, end, inv, target, action, settings = {}) {
  return {
    name, t0: (start - .5) / 30, t1: (end - .5) / 30,
    btsTarget: typeof target === 'function' ? target : () => v(...target),
    btsDist: 3.2, groundY: () => 0,
    apply(f, t) {
      setPalette(inv);
      action(f, t * 30);
    }, ...settings,
  };
}

// Arms and legs are solved in pelvis space. The pole gives the plane
// of flexion, with separate upper and lower pivots for hanging cloth.
const down = v(0, -1, 0);
function solve(upper, lower, end, goal, pole, a, b) {
  const d = goal.clone().sub(upper.position);
  const l = T.MathUtils.clamp(d.length(), Math.abs(a - b) + .0001, a + b - .0001);
  d.normalize();
  const along = (a * a + l * l - b * b) / (2 * l);
  const off = pole.addScaledVector(d, -pole.dot(d)).normalize().multiplyScalar(Math.sqrt(Math.max(0, a * a - along * along)));
  const elbow = d.clone().multiplyScalar(along).add(off);
  upper.quaternion.setFromUnitVectors(down, elbow.clone().normalize());
  lower.position.copy(upper.position).add(elbow);
  end.position.copy(upper.position).addScaledVector(d, l);
  lower.quaternion.setFromUnitVectors(down, end.position.clone().sub(lower.position).normalize());
}
export function hand(p, s) {
  const wrist = joint(p);
  ball(wrist, 0, -.041, 0, .036, .056, .022);
  wrist.digits = [];
  for (let i = 0; i < 5; i++) {
    const thumb = i === 4;
    const root = joint(wrist, s * (thumb ? -.027 : (i - 1.5) * .0165), thumb ? -.028 : -.078, thumb ? .004 : 0);
    const length = [.078, .086, .08, .061, .07][i];
    let j = root;
    const parts = [];
    for (const frac of [.43, .32, .25]) {
      const h = length * frac, r = (thumb ? .0115 : .0086) * (.8 + .5 * frac);
      ball(j, 0, -h / 2, 0, r, h / 2 + r * .8, r);
      parts.push(j);
      j = joint(j, 0, -h, 0);
    }
    wrist.digits.push({ parts, tip: j });
  }
  wrist.flex = (curl = .28, spread = 1) => {
    wrist.digits.forEach(({ parts }, i) => {
      const k = typeof curl === 'number' ? curl : curl[i];
      parts[0].rotation.set(-k, i === 4 ? -s * .7 : 0, s * (i === 4 ? -.8 + k * .5 : (i - 1.5) * .1 * spread), 'ZYX');
      parts[1].rotation.x = -k * 1.3;
      parts[2].rotation.x = -k * .72;
    });
  };
  return wrist;
}
function face(head) {
  ball(head, 0, .124, 0, .132, .144, .133);
  ball(head, 0, .071, .046, .105, .092, .092);
  ball(head, 0, .011, .098, .049, .036, .037);
  lock(head, [[0, .11, .129], [0, .073, .149], [0, .061, .159]], .015, .003);
  ball(head, 0, .038, .132, .026, .009, .01);
  ball(head, 0, .025, .131, .023, .008, .008);
  for (const s of sides) {
    ball(head, s * .119, .078, .002, .023, .037, .017);
    ball(head, s * .056, .089, .122, .025, .014, .009).rotation.y = s * .41;
    lock(head, [[s * .026, .112, .135], [s * .061, .12, .121], [s * .083, .115, .1]], .004);
  }
}
function hair(head, length, volume) {
  const cap = joint(head);
  ball(cap, 0, .16, -.013, .152, .145, .154);
  for (let i = -7; i <= 7; i++) {
    const u = i / 7, a = u * 1.53;
    const x = Math.sin(a) * .131, z = -Math.cos(a) * .138;
    const l = length * (.93 + .14 * Math.sin(i * 7.7) - .16 * u * u);
    lock(cap, [[x * .66, .235, z * .7], [x, .113, z], [x * volume, .114 - l * .68, z * 1.07 - .025],
      [x * volume * 1.13 + .009 * Math.sin(i), .104 - l, z - .05 - l * .14]], .045, .0005, .88);
  }
  for (let i = -5; i <= 5; i++) {
    const u = i / 5, a = u * 1.2;
    const x = .134 * Math.sin(a), z = .15 * Math.cos(a);
    lock(cap, [[x * .6, .257, z * .4], [x, .181, z * .96],
      [x - .008, .134, z * 1.06], [x + .016 * Math.sin(i * 3.7), .091 + .024 * Math.cos(i * 4) - u ** 4 * .103, z * .98]], .032, .0003, .71);
  }
  return cap;
}
const rotate = (o, angles = [0, 0, 0]) => o.rotation.set(...angles.map(n => n * D), 'YXZ');
export class Figure {
  constructor({ length = .32, volume = 1, hem = .43, flare = .35, waist = .126, puff = 0, sleeve = 0 } = {}) {
    this.root = new T.Group();
    this.body = joint(this.root);
    this.spine = joint(this.body, 0, .865, 0);
    dress(this.spine, [[0, -.067], [.145, -.04], [waist, .085], [.143, .226], [.173, .35], [.175, .419], [.071, .465], [0, .47]], .72);
    for (const s of sides) ball(this.spine, s * .065, .32, .067, .083, .092, .058);
    dress(this.spine, [[.056, .421], [.052, .55]], .9);
    this.head = joint(this.spine, 0, .528, .009);
    face(this.head);
    this.hair = hair(this.head, length, volume);
    this.skirt = joint(this.body, 0, .924, 0);
    const h = .924 - hem;
    dress(this.skirt, [[0, -h + .022], [flare, -h], [flare * .974, -h + .049], [.175, -.114], [waist, .025], [0, .031]], .89, .042, 15, 72);
    dress(this.skirt, [[0, -h + .034], [flare * .964, -h - .015], [flare * .88, -h + .057]], .89, .056, 26, 104);
    dress(this.skirt, [[.148, -.018], [.145, .037]], .78);
    for (const s of sides) {
      const upper = joint(this.body), lower = joint(this.body);
      const wrist = hand(this.body, s);
      dress(upper, [[0, -.308], [.038, -.29], [.052, -.13], [.059, -.031], [.043, .033], [0, .048]], .95, 0, 1, 16);
      dress(lower, [[0, -.277], [.028, -.255], [.048, -.084], [.042, 0], [0, .028]], .96, 0, 1, 16);
      if (puff) ball(upper, 0, -.041, 0, puff, puff * 1.08, puff);
      if (sleeve) dress(lower, [[0, -.267], [sleeve, -.268], [sleeve * .89, -.225], [.062, .08], [0, .085]], 1, .035);
      const thigh = joint(this.body, .084 * s, .846, 0), shin = joint(this.body), foot = joint(this.body);
      dress(thigh, [[0, -.413], [.053, -.38], [.079, -.128], [.081, 0], [0, .04]], 1.09, 0, 1, 20);
      dress(shin, [[0, -.394], [.033, -.372], [.056, -.15], [.049, 0], [0, .035]], 1.12, 0, 1, 20);
      ball(foot, 0, -.028, .047, .052, .047, .115);
      ball(foot, 0, -.056, .049, .054, .021, .119);
      ball(foot, 0, -.007, -.01, .046, .045, .049);
      const sole = joint(foot, 0, -.077, .048);
      this[s > 0 ? 'left' : 'right'] = { upper, lower, wrist, thigh, shin, foot, sole };
    }
  }

  pose(p = {}) {
    this.root.visible = true;
    this.root.position.set(...(p.at ?? [0, 0, 0]));
    this.root.scale.setScalar(p.scale ?? 1);
    rotate(this.root, p.rot);
    this.body.position.set(...(p.shift ?? [0, 0, 0]));
    rotate(this.spine, p.back);
    rotate(this.head, p.gaze);
    rotate(this.hair, p.hair);
    rotate(this.skirt, p.skirt);
    for (const s of sides) {
      const name = s > 0 ? 'left' : 'right';
      const { upper, lower, wrist, thigh, shin, foot } = this[name];
      upper.position.set(.168 * s, .398, 0).applyQuaternion(this.spine.quaternion).add(this.spine.position);
      solve(upper, lower, wrist, v(...(p[name] ?? [s * .22, .734, .058])),
        v(...(p[name + 'Pole'] ?? [.45 * s, -.48, -1])), .289, .262);
      rotate(wrist, p[name + 'Hand'] ?? [0, -s * 70, 0]);
      wrist.flex(p[name + 'Curl'], p.spread);
      solve(thigh, shin, foot, v(...(p[name + 'Foot'] ?? [s * .094, .077, 0])).sub(this.body.position),
        v(0, 0, 1), .399, .397);
      rotate(foot, p[name + 'Shoe'] ?? [0, s * 9, 0]);
    }
    this.style?.(p);
  }
}
