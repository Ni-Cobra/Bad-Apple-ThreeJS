import * as T from 'three';
import { flow, smooth, prog } from '../core/timeline.js';
import { dress, lock, frame, v, world, register, shot, D } from '../characters/body.js';
import { walk } from './orbit.js';

export function fruit() {
  const apple = new T.Group();
  dress(apple, [[0, -.052], [.024, -.057], [.051, -.035], [.063, .007],
    [.059, .039], [.038, .058], [0, .051]], .98, .021, 5, 48);
  lock(apple, [[0, .047, 0], [0, .064, .002], [.003, .079, -.002]], .0039, .0026);
  return apple;
}
const lens = flow([
  [201, [237, 6, 335, 170]], [208, [274, 10, 403, 161]], [214, [319, -3, 444, 129]],
  [219, [350, -8, 491, 103]], [226, [347, 1, 464, 91]], [242, [330, 21, 432, 89]],
  [254, [330, 6, 456, 90]], [273, [349, -17, 537, 90]], [287, [356, -28, 578, 90]],
  [307, [354, -30, 580, 90]], [322, [341, -27, 581, 90]], [332, [323, -12, 585, 90]],
  [340, [333, 20, 574, 90]], [346, [422, 30, 624, 90]], [351, [479, -24, 653, 90]],
  [356, [488, -79, 602, 90]], [359, [456, 2, 634, 90]], [364, [523, 374, 663, 90]],
]);
const gesture = flow([
  [201, [.198, .734, .123, 0]], [210, [.17, .765, .222, -45]],
  [218, [.165, .896, .305, -79]], [224, [.165, 1.095, .317, -92]],
  [242, [.165, 1.183, .29, -106]], [257, [.164, 1.222, .261, -109]],
  [274, [.157, 1.301, .199, -116]], [285, [.154, 1.327, .161, -119]],
  [304, [.154, 1.323, .163, -119]], [322, [.16, 1.258, .204, -110]],
  [330, [.16, 1.141, .275, -93]], [341, [.164, .741, .167, -36]],
  [350, [.161, .718, -.092, -21]], [353, [.164, .779, .218, -54]],
  [355, [.167, 1.057, .482, -80]], [356, [.168, 1.19, .517, -96]],
  [357, [.17, 1.414, .505, -105]], [359, [.175, 1.652, .382, -154]],
  [362, [.167, 1.756, .164, -182]], [365, [.171, 1.785, .01, -192]],
]);
const nod = flow([[202, 3], [221, 12], [246, 17], [282, 14], [307, 14], [335, 29], [344, 39], [353, -15], [361, -47]]);
const follow = flow([[357, [134, -461, 612, -1]], [363, [190, -98, 682, 112]], [366, [204, -20, 699, 167]], [372, [232, 72, 814, 268]],
  [381, [257, 188, 967, 432]], [391, [265, 255, 1010, 610]], [401, [259, 203, 1040, 775]],
  [411, [250, 146, 1082, 954]], [422, [269, 172, 1137, 1146]], [432, [278, 197, 1150, 1291]], [442, [263, 200, 1111, 1440]]]);
function play(f, n) {
  const actor = f.reimu;
  const [x, y, ppm, yaw] = lens(n);
  const [wx, wy, wz, angle] = gesture(n);
  const k = smooth(prog(n, 201.5, 219));
  const z = .012 * Math.min(n - 202, 8);
  const drop = flow([[218, 0], [226, .061], [243, .074], [285, .1], [324, .027], [337, 0], [355, 0]])(n);
  const reach = flow([[218, 0], [240, .046], [285, .094], [323, -.001], [337, 0]])(n);
  const pose = {
    at: [0, 0, z], lift: k, gaze: [nod(n), 0, 0], back: [2, 0, 0],
    hair: [-nod(n) * .934, 0, 0], left: [wx, wy - drop * 1.22, wz + reach * .8], leftHand: [angle, -17, 0],
    leftPole: [.56, -1, -.11], leftCurl: .76 * (1 - smooth(prog(n, 356, 359))),
    right: [-.196, .739, .036], rightFoot: [-.092, .077, .074], leftFoot: [.092, .077, -.096],
  };
  if (k < 1) {
    // Carry the last stride through the turn. Interpolate targets and poles
    // before solving the arms, so both elbows keep their incoming velocity.
    walk(f, n);
    const ease = smooth(prog(n, 201.5, 212));
    const angles = object => object.rotation.toArray().slice(0, 3).map(x => x / D);
    const blend = (from, to, w = ease) => from.map((x, i) => x + (to[i] - x) * w);
    pose.shift = blend(actor.body.position.toArray(), [0, 0, 0]);
    pose.left = blend(actor.left.wrist.position.toArray(), pose.left, k);
    pose.right = blend(actor.right.wrist.position.toArray(), pose.right);
    pose.leftHand = blend(angles(actor.left.wrist), pose.leftHand, k);
    pose.leftPole = blend([.45, -.48, -1], pose.leftPole);
    pose.back = blend(angles(actor.spine), pose.back);
    pose.hair = blend(angles(actor.hair), pose.hair);
    pose.gaze = blend(angles(actor.head), pose.gaze);
    pose.skirt = blend(angles(actor.skirt), [0, 0, 0]);
    pose.tilt = actor.ribbon.rotation.z / D * (1 - ease);
    for (const side of ['left', 'right']) {
      const foot = actor[side].foot.position.clone().add(actor.body.position);
      pose[side + 'Foot'] = blend(foot.toArray(), pose[side + 'Foot']);
    }
  }
  actor.pose(pose);
  frame(f, v(0, 1.73, z), x, y, ppm, yaw, 0, 0, 23);
  const wrist = actor.left.wrist;
  f.tresses.visible = true;
  f.tresses.position.copy(world(actor.head));
  f.tresses.quaternion.copy(actor.head.getWorldQuaternion(new T.Quaternion()));
  f.tresses.scale.setScalar(Math.max(.001, k));
  f.tresses.rotateX(D * (nod(n) * -.75 + 8 - 32 * smooth(prog(n, 315, 333)) * (1 - smooth(prog(n, 343, 353)))));
  const sleeve = f.drape;
  sleeve.visible = n < 364.5;
  sleeve.position.copy(world(actor.left.lower)).lerp(world(wrist), .645 - .145 * smooth(prog(n, 348, 355)));
  sleeve.scale.set(.01 + .99 * k, .2 + .8 * k, .01 + .99 * k);
  sleeve.rotation.x = (angle + 90) * .003 + smooth(prog(n, 356, 361)) * -.5;
  const apple = f.apple;
  apple.visible = true;
  apple.position.copy(wrist.localToWorld(v(0, -.074, .076)));
  apple.rotation.set((angle + 104) * D, 0, 0);
  if (n > 357) {
    const dt = (n - 357) / 30;
    apple.position.set(.155, 1.507 + 6.42 * dt - 2.26 * dt * dt, .651 + .31 * dt);
    const [u, w, size, spin] = follow(n);
    const tumble = flow([[357, 0], [369, .26], [374, 1.29], [383, .2], [407, .11],
      [420, .3], [426, 1.34], [435, .33], [438, .82], [442, 0]])(n);
    apple.rotation.set(D * spin, dt * 1.83, tumble, 'XZY');
    if (n >= 363.5) {
      f.tresses.visible = actor.root.visible = sleeve.visible = false;
      frame(f, apple.position, u, w, size, 90, 0, 0, 23);
      if (n > 435) {
        f.shaft.visible = true;
        f.shaft.rotation.x = Math.PI / 2 - .064;
        f.shaft.position.copy(apple.position).add(v(-.14, .23 - (n - 438) * .014, -.069));
      }
    }
  }
}
export const scene = {
  setup(f) {
    // The ribbons trail forward as she comes to rest. Restore the walking
    // rig on any seek back to the opening, including lab views.
    const actor = f.reimu;
    const base = actor.style.bind(actor);
    actor.style = p => {
      base(p);
      const lift = p.lift ?? 0;
      for (const arm of [actor.left, actor.right]) arm.cuff.scale.y = 1 - .28 * lift;
      actor.ribbon.rotation.x = lift * .74;
      actor.ribbon.rotation.y = lift * .14;
      actor.ribbon.position.set(0, .207 + lift * .058, -.149 + lift * .118);
      for (const tail of actor.hair.children.slice(-8)) tail.rotation.x = -.235 * lift;
      actor.left.lower.scale.set(1 - .27 * lift, 1, 1 - .25 * lift);
    };
    register(f, 'apple', fruit());
    register(f, 'shaft', dress(new T.Group(), [[0, -1.03], [.016, -1.03], [.016, 1.03], [0, 1.03]]));
    const locks = register(f, 'tresses', new T.Group());
    for (const s of [-1, 1]) lock(locks, [[s * .122, .16, .046], [s * .11, -.04, .121], [s * .107, -.168, .139], [s * .104, -.253, .128]], .031, .001);
    for (const s of [-1, 1]) lock(locks, [[s * .084, .115, .052], [s * .086, 0, .063], [s * .079, -.101, .053]], .047, .009);
    const sleeve = register(f, 'drape', new T.Group());
    dress(sleeve, [[0, -.301], [.131, -.298], [.142, -.25], [.133, -.093], [.122, 0], [0, .049]], 1, .046).scale.x = .55;
  },
  cuts: [363.5 / 30],
  shots: [shot('offering', 202, 441, 0, (f, t) => v(0, 1.27, .096).lerp(f.apple.position, smooth(prog(t * 30, 356, 369))), play,
    { shutter: t => t > 11.7 && t < 12.18 ? 1 / 42 : 1 / 48, fast: [[11.75, 12.1]], btsAngle: 2.53 })],
};
