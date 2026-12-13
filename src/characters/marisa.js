import * as T from 'three';
import { rng, flow, smooth, prog } from '../core/timeline.js';
import { Figure, ball, bow, dress, joint, lock, v, register, world, D } from './body.js';
import { ink } from '../core/materials.js';
import { mesh, loft } from '../core/geo.js';

class Marisa extends Figure {
  constructor() {
    super({ length: .395, hem: .47, flare: .376, puff: .092 });
    const h = this.hat = joint(this.head, 0, .195, 0);
    dress(h, [[0, 0], [.345, -.023], [.423, -.018], [.404, .004], [.229, .029], [0, .029]], 1, .014, 16, 64);
    for (let j = 0; j < 52; j++) {
      const t = j * Math.PI / 26;
      ball(h, .405 * Math.cos(t), -.01 + .006 * Math.sin(t * 15), .405 * Math.sin(t), .032, .021, .034);
    }
    const cone = [[0, .016, .217], [-.012, .188, .194], [-.084, .315, .128],
      [-.194, .346, .09], [-.333, .323, .048], [-.452, .284, .005]];
    putCone(h, cone);
    dress(h, [[.228, .015], [.216, .097]], 1);
    const ribbon = this.ribbon = bow(h, .064, .073, .246, .67);
    ribbon.rotation.y = 1.07;
    bow(this.spine, 0, .337, .129, .35);
    bow(this.spine, 0, .052, -.13, .86);
    bow(this.body, 0, 1.016, -.256, 1.04).rotation.y = 1.17;
    // Pleated overskirt folded over the knees in the saddle.
    const apron = joint(this.body, 0, .825, .157);
    apron.rotation.x = .29;
    const folds = dress(apron, [[0, -.125], [.211, -.139], [.224, -.107],
      [.217, -.041], [.183, .058], [.106, .106], [0, .119]], .84, .046);
    folds.rotation.z = .046;
    this.apron = apron;
    for (let i = 0; i < 10; i++) {
      const t = i / 10;
      ball(this.head, -.116, .11 - t * .45, .076 - t * .19, .035 + .004 * Math.sin(i * 3), .044, .035);
    }
    const wind = rng(892);
    this.fan = joint(this.head);
    for (let i = 0; i < 29; i++) {
      const x = (wind() - .5) * .248, y = wind() * .28 - .13;
      lock(this.fan, [[x, .145, -.033], [x, .078 + y * .5, -.177], [x * .88, y, -.316],
        [x, y + wind() * .05, -.39 - .151 * wind()]], .039);
    }
    for (const s of [-1, 1]) {
      lock(this.spine, [[0, .039, -.1], [s * .063, 0, -.26], [s * .08, -.173, -.61]], .022, .017);
    }
  }

  style(p) {
    this.skirt.scale.setScalar(1);
    this.apron.visible = !!p.at;
    this.hat.rotation.x = (p.hat ?? 0) * D;
    this.fan.rotation.x = (p.wind ?? -39) * D;
    this.ribbon.rotation.x = (p.flutter ?? 0) * D;
  }
}
function putCone(h, rings) {
  h.add(mesh(loft(rings.map(([z, y, r], i) => Array.from({ length: 36 }, (_, j) => {
    const a = j * Math.PI / 18, tilt = i * .305;
    return v(Math.sin(a) * r, y + Math.cos(a) * r * Math.sin(tilt), z + Math.cos(a) * r * Math.cos(tilt));
  })))));
}
function broom() {
  const b = new T.Group();
  const rod = dress(b, [[0, -1.02], [.025, -.98], [.04, 1.19], [.046, 1.284], [0, 1.302]]);
  rod.rotation.x = Math.PI / 2;
  const brush = dress(b, [[0, -.628], [.137, -.609], [.169, -.524], [.179, -.31], [.098, .035], [0, .062]], 1, .045);
  brush.rotation.x = Math.PI / 2;
  brush.position.z = -.505;
  const random = rng(172);
  for (let i = 0; i < 136; i++) {
    const a = i * 2.4, r = .083 + .124 * random(), x = Math.sin(a) * r, y = Math.cos(a) * r;
    lock(b, [[.2 * x, .2 * y, -.552], [.85 * x, .89 * y, -.948],
      [x, y, -1.134], [1.13 * x, y * 1.03 + .055 * (random() - .5), -1.173 - random() * .192]], .018, .001, 1, ink, 5);
  }
  for (const s of [-1, 1]) lock(b, [[0, 0, 1.065], [s * .033, -.047, .978], [s * .062, -.1, .715]], .014, .01);
  return b;
}
function stars() {
  const random = rng(911);
  const cloud = new T.InstancedMesh(new T.OctahedronGeometry(1), ink, 2100);
  for (let i = 0; i < cloud.count; i++) {
    const s = .004 + random() * .015;
    cloud.setMatrixAt(i, new T.Matrix4().makeScale(s, s, s).setPosition(-3 - random() * 12,
      -7 + random() * 21, -19 + random() * 55));
  }
  return cloud;
}
export function setupSky(f) {
  register(f, 'marisa', new Marisa());
  register(f, 'broom', broom());
  register(f, 'stars', stars());
}
const arm = flow([
  [441, [.196, .716, .405, 43]], [458, [.196, .716, .405, 43]],
  [468, [.229, .987, .601, -68]], [480, [.205, 1.234, .467, -112]],
  [488, [.193, 1.26, .442, -119]], [501, [.169, 1.21, .475, -135]],
  [510, [.145, 1.242, .364, -145]], [528, [.166, 1.225, .521, -127]],
  [550, [.178, 1.218, .501, -128]],
]);
export function fly(f, n, custom = {}) {
  const phase = (Math.max(458, n) - 551) * Math.PI / 39;
  const air = smooth(prog(n, 458, 490));
  const z = 1.24 + Math.max(0, n - 457) * .054;
  const pos = [-.065, .76 + .83 * air + .101 * air * Math.sin(phase), z];
  const [x, y, depth, angle] = arm(n);
  const k = smooth(prog(n, 503, 528));
  const bite = flow([[496, 0], [506, 1], [513, 1], [526, 0], [561, 0],
    [577, 1], [584, 1], [596, 0], [620, 0], [641, 1], [647, 1], [664, 0]])(n);
  const pose = {
    at: pos, back: [26 - air * 6 + k * 1.5, -6, 0], gaze: [3 + 10 * bite + 4 * Math.sin(phase) * k, 0, 0],
    hat: -46 + 6 * k - 4 * bite + 5 * Math.sin(phase), wind: -23 + 3 * Math.sin(phase * 2), flutter: 18 * Math.sin(Math.max(458, n) * .32),
    skirt: [36 + 25 * air - 42 * k, 0, 0], left: [x, y, depth], leftHand: [angle, 0, 0], leftCurl: .76,
    leftPole: [.35, -1, -.5], right: [-.041, .876, .326], rightPole: [-.41, -.7, .4],
    rightHand: [5, 76, 0], rightCurl: 1.1,
    leftFoot: [.142, .477, -.485 + .476 * k], rightFoot: [-.159, .489, -.497 + .344 * k],
    leftShoe: [35, 10, 0], rightShoe: [37, -5, 0], ...custom,
  };
  const a = f.marisa;
  a.pose(pose);
  if (bite > 0) {
    // Solve the wrist from the mouth contact in body space. Forearm and
    // elbow remain on the same IK branch through approach and withdrawal.
    const lip = a.root.worldToLocal(a.head.localToWorld(v(0, .038, .132)));
    const hold = v(0, -.081, .067).applyQuaternion(a.left.wrist.quaternion);
    const target = lip.add(v(.01, -.037, .047)).sub(hold);
    a.pose({ ...pose, left: v(...pose.left).lerp(target, bite).toArray() });
  }
  a.skirt.scale.set(1, .81 - k * .255, 1 + .31 * k);
  const broom = f.broom;
  broom.visible = true;
  broom.position.copy(a.root.localToWorld(v(0, .812, 0)));
  broom.quaternion.copy(a.root.quaternion);
  broom.rotateX(-.07);
  f.stars.visible = n > 458;
  f.stars.position.z = Math.min(0, 627 - n) ** 2 * -.0042;
  const palm = a.left.wrist.localToWorld(v(0, -.081, .067));
  return palm;
}
