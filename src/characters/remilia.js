import * as T from 'three';
import { Figure, dress, ball, joint, lock, bow, sides, v, register, put, frame, D, world } from './body.js';
import { loft, mesh } from '../core/geo.js';
import { flow, smooth, prog } from '../core/timeline.js';

function wing(root, s) {
  const b = joint(root, s * .114, .324, -.089);
  const fingers = [[.1, -.095], [.294, -.166], [.45, -.143], [.704, -.109]];
  const knuckle = [.451, .139];
  const xyz = (x, y, z = 0) => [s * x, y, -.06 * Math.sin(x * 4.1) + z];
  lock(b, [xyz(0, 0), xyz(.19, -.04), xyz(...knuckle)], .034, .019);
  lock(b, [xyz(.391, .098), xyz(.425, .155), xyz(.46, .187)], .019);
  for (const [x, y] of fingers) lock(b, [xyz(...knuckle), xyz((.451 + x) / 2 - (x > .7 ? .044 : 0), (y + .146) / 2 - (x > .7 ? .043 : 0)), xyz(x, y)], .013);
  const edge = [[.176, -.042], ...fingers];
  for (let i = 1; i < edge.length; i++) {
    const [x0, y0] = edge[i - 1], [x1, y1] = edge[i];
    const rings = Array.from({ length: 10 }, (_, j) => {
      const t = (j + .02) / 9.02;
      return Array.from({ length: 26 }, (_, k) => {
        const a = k * Math.PI / 13, u = (1 - Math.cos(a)) / 2;
        const bend = i === 4 ? .088 * Math.sin(t * Math.PI) * u : 0;
        const x = .451 + (x0 + (x1 - x0) * u - .451) * t - bend * .51;
        const y = .139 + (y0 + (y1 - y0) * u - .139 + (i === 1 ? .014 : .064) * Math.sin(Math.PI * u)) * t - bend * .49;
        return v(...xyz(x, y, .008 * Math.sin(a) - .008 * Math.sin(Math.PI * u) * t));
      });
    });
    const g = loft(rings);
    // Stitch the two faces along their scalloped rim. A triangle fan
    // would span the hollow instead of following the curve.
    const index = Array.from(g.index.array).slice(0, -26 * 6);
    for (const base of [0, 9 * 26]) {
      for (let j = 0; j < 13; j++) {
        const a = base + j, b = base + (26 - j) % 26, c = base + j + 1, d = base + 25 - j;
        index.push(a, b, d, d, c, a);
      }
    }
    g.setIndex(index);
    g.computeVertexNormals();
    put(b, mesh(g));
  }
  return b;
}

class Remilia extends Figure {
  constructor() {
    super({ length: .155, volume: 1.1, hem: .433, flare: .387, puff: .086 });
    const h = this.cap = joint(this.head, 0, .224);
    dress(h, [[0, 0], [.218, -.051], [.187, .028], [.162, .101], [.103, .142], [0, .144]], .98, .023, 18);
    bow(h, -.186, .061, -.068, .846).rotation.y = -.32;
    for (let j = 0; j < 42; j++) {
      const t = Math.PI * j / 21;
      ball(h, .204 * Math.sin(t), -.045, .211 * Math.cos(t), .021, .016, .029);
    }
    for (let i = 0; i < 21; i++) {
      const t = i * .151 - 1.51;
      const x = .147 * Math.sin(t), z = -.144 * Math.cos(t);
      lock(this.head, [[x * .81, .146, z * .7], [x, .079, z], [x * 1.16, .025, z * 1.08],
        [x * 1.26 + .008 * Math.cos(t * 36), -.007 - .028 * Math.cos(t * 17), z * 1.21 - .013]], .031);
    }
    for (const s of sides) {
      lock(this.head, [[.102 * s, .106, 0], [.146 * s, .101, .007], [.202 * s, .157, -.036]], .034);
      for (let i = 0; i < 9; i++) {
        const z = i * .026 - .117;
        lock(this.head, [[.086 * s, .185, z], [.129 * s, .065, z - .02],
          [s * (.188 + .017 * Math.sin(i)), -.002 - .026 * Math.cos(5 * i), z - .049]], .034);
      }
    }
    bow(this.spine, 0, .382, .133, .49);
    bow(this.spine, 0, .07, -.132, .9);
    this.wings = sides.map(s => wing(this.spine, s));
  }
  style(p) {
    this.wings.forEach((w, i) => {
      const s = sides[i];
      w.rotation.set(0, s * D * (p.fold ?? 7), s * D * (p.flap ?? 0), 'YXZ');
    });
    this.cap.rotation.set(.206, -.03, .043);
  }
}
export function setupRemilia(f) {
  register(f, 'remilia', new Remilia());
}
export function arrive(f, n) {
  const a = f.remilia;
  a.pose({ at: [30, 0, 0], gaze: [8, 52, 2], rot: [0, -165, 0],
    right: [-.054, 1.11, .339], left: [.063, 1.155, .36], flap: 2, fold: 26 + 10 * smooth(prog(n, 1094, 1098)) });
  const [x, y, scale] = flow([[1090, [962, 120, 574]], [1093, [615, 148, 492]],
    [1096, [463, 133, 449]], [1098, [405, 146, 410]], [1102, [332, 114, 455]]])(n);
  frame(f, world(a.head), x, y, scale, 0, 0, 0, 23);
}
