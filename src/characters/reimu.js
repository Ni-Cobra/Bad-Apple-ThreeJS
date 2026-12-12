import { Figure, bow, dress, lock, D } from './body.js';

export class Reimu extends Figure {
  constructor() {
    super({ length: .394, hem: .408, flare: .305 });
    this.ribbon = bow(this.head, 0, .207, -.149, 1.055);
    this.ribbon.children.slice(1).forEach(o => { o.rotation.z *= .49; });
    dress(this.spine, [[.153, .424], [.187, .459], [.108, .462], [.056, .45]], .82);
    bow(this.spine, 0, .358, .143, .46);
    bow(this.spine, 0, .03, -.119, .72);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const x = s * (.025 + .011 * i);
        lock(this.hair, [[x, .14, -.115], [x, -.2, -.148], [x * 1.48, -.49, -.201], [x * 1.28, -.817 + .025 * i, -.24]], .027, .005);
      }
      const arm = s > 0 ? this.left : this.right;
      dress(arm.upper, [[.061, -.266], [.061, -.171], [.078, -.137], [.057, -.13]], 1, .034);
      arm.bell = dress(arm.lower, [[0, -.301], [.069, -.308], [.088, -.235], [.069, -.079], [.059, .099], [0, .104]], .68, .046);
      dress(arm.lower, [[.067, -.303], [.075, -.322], [.081, -.29]], .75, .043);
      lock(this.head, [[s * .114, .141, -.069], [s * .157, .058, -.081], [s * .161, -.133, -.066], [s * .151, -.243, -.052]], .015);
      arm.cuff = dress(arm.lower, [[0, -.391], [.039, -.371], [.061, -.304], [.068, -.274]], .73);
      const braid = lock(this.head, [[s * .129, .151, .058], [s * .134, .037, .082], [s * .126, -.076, .109], [s * .13, -.208, .133]], .026, .006);
      const band = dress(braid, [[.032, -.127], [.026, -.083], [.033, -.047]], .98);
      band.position.set(s * .127, 0, .107);
    }
  }
  style(p) {
    this.ribbon.rotation.z = D * (p.tilt ?? 0);
    for (const arm of [this.left, this.right]) arm.cuff.scale.y = p.lift ? .72 : 1;
  }
}
