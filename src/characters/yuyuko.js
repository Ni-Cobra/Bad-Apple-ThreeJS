import * as T from 'three';
import { Figure, sides, v, joint, dress, ball, bow, lock, put } from './body.js';
import { mesh, loft } from '../core/geo.js';
import { rng } from '../core/timeline.js';

export const mark = [55.84, 0, -4.1];
export class Yuyuko extends Figure {
  constructor() {
    super({ length: .231, volume: 1.05, hem: .081, flare: .293, sleeve: .109, waist: .112 });
    dress(this.hair, [[0, .173], [.173, .144], [.174, .215], [.132, .293], [.076, .31], [0, .306]], 1, .034);
    dress(this.hair, [[.153, .19], [.193, .163], [.205, .124], [.188, .117], [.157, .139]], 1, .047);
    dress(this.hair, [[.177, .139], [.18, .199]], 1);
    put(this.hair, mesh(loft([[.129, .072], [.16, .066], [.291, .006]].map(([y, w]) =>
      [v(-w, y, .154), v(0, y, .19), v(w, y, .154), v(0, y, .128)]))));
    for (const s of sides) {
      lock(this.hair, [[.087 * s, .164, .054], [.137 * s, .067, .092],
        [.129 * s, -.028, .079], [.154 * s, -.108, .134]], .044, .002);
      lock(this.hair, [[.098 * s, .194, .02], [.158 * s, .072, .023],
        [.142 * s, -.039, .026], [.146 * s, -.132, .011]], .046, .001);
    }
    this.knot = bow(this.hair, 0, .153, -.161, .597);
    this.ties = sides.map(s => {
      const t = joint(this.hair, s * .044, .147, -.186);
      lock(t, [[0, 0, 0], [s * .047, -.086, -.037], [s * .06, -.131, -.096], [s * .093, -.14, -.155]], .027, .046, .37);
      return t;
    });
    dress(this.spine, [[.132, .067], [.138, .164]], .798);
    bow(this.spine, 0, .114, -.097, .76);
    for (const [i, a] of [this.right, this.left].entries()) {
      dress(a.upper, [[.071, -.271], [.068, -.151], [.101, -.038], [.081, .025], [0, .051]], .97, .059);
      dress(a.lower, [[.123, -.256], [.102, -.118], [.066, .015]], .94, .04);
      lock(this.spine, [[sides[i] * .068, .463, .032], [sides[i] * .044, .361, .107], [sides[1 - i] * .07, .197, .098]], .023, .017);
    }
    ball(this.spine, 0, .29, .137, .029);
  }
  style(p) {
    this.ties.forEach((t, i) => t.rotation.x = (p.breeze ?? 0) * (1 + i * .26));
  }
}
export function attend(a, n) {
  a.pose({ at: mark, rot: [0, 96, 0], gaze: [3, -9, 0], left: [.198, .754, .08], right: [-.223, .756, .079],
    breeze: .12 * Math.sin(n * .163), hair: [4 * Math.cos(n * .16), 0, 0] });
}
export function petal() {
  const section = [[0, .02], [.22, .28], [.59, .38], [.92, .237], [1, .031]];
  return mesh(loft(section.map(([u, w]) => Array.from({ length: 10 }, (_, j) => {
    const a = j * Math.PI / 5;
    return v(Math.cos(a) * w, u - .5, (u - .44) ** 2 * .33 + w * (.065 * Math.sin(a) + .21 * Math.cos(a) ** 2));
  }))));
}
export function blossoms() {
  const g = new T.Group(), r = rng(514);
  const flake = petal();
  for (let i = 0; i < 245; i++) {
    const p = put(g, flake.clone());
    p.phase = r() * 9;
    p.speed = .3 + r();
    p.home = v(r() * 9, r() * 5, r() * 6 - 4.7);
    p.scale.setScalar(.018 + .035 * r() ** 3);
  }
  return g;
}
export function scatter(g, n) {
  g.visible = true;
  const dt = (n - 1799) / 30;
  g.children.forEach(p => {
    const t = p.phase + p.speed * dt;
    p.rotation.set(3.13 * t, 3 * t, 5.29 * t);
    p.position.set(53.8 + (p.home.x + dt * p.speed + .15 * Math.cos(t) + 18) % 9,
      -.29 + (p.home.y - dt * p.speed * .51 + .19 * Math.sin(t * 3) + 15) % 5,
      p.home.z + .2 * Math.cos(t * 4));
  });
}
