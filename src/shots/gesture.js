import * as T from 'three';
import { Figure, D, v, dress, lock, bow, put, joint, register, frame, shot, world, lab, sides } from '../characters/body.js';
import { mesh } from '../core/geo.js';
import { flow, smooth, prog } from '../core/timeline.js';
import { fall } from './tower.js';
import { arrive, setupRemilia } from '../characters/remilia.js';

class Patchouli extends Figure {
  constructor() {
    super({ length: .847, volume: 1.105, hem: .163, flare: .267, waist: .154, puff: .079 });
    dress(this.skirt, [[0, -.762], [.261, -.782], [.255, -.749], [.18, -.101], [.161, .063]], .91, .027, 22, 88);
    const cap = joint(this.head, 0, .211, .009);
    dress(cap, [[0, -.028], [.197, -.052], [.18, .002], [.151, .079], [.111, .107], [0, .12]], 1, .023, 12);
    lock(cap, [[-.03, .171, .036], [-.086, .124, .103], [-.074, .041, .154], [.009, .021, .185]], .018, .003);
    for (const s of sides) {
      bow(cap, .146 * s, -.028, .129, .459).rotation.y = s * .68;
      const braid = joint(this.head, .099 * s, .074, .11);
      for (let j = -2; j < 3; j++) {
        const x = j * .008;
        lock(braid, [[x, 0, 0], [x, -.181, .042], [x, -.444, .051], [x, -.743 + .027 * j, .064 - .008 * j]], .014, .001);
      }
      bow(braid, 0, -.522, .05, .271);
      this[s > 0 ? 'l' : 'r'] = braid;
      const arm = s > 0 ? this.left : this.right;
      dress(arm.upper, [[0, -.32], [.068, -.285], [.079, -.084], [.067, .015], [0, .055]], 1, .026);
      arm.trim = dress(arm.lower, [[0, -.244], [.087, -.241], [.081, -.182], [.063, .011], [0, .047]], .89, .042);
    }
    for (const part of this.right.wrist.digits[0].parts) {
      const len = part.children.find(c => c.isGroup).position.y;
      dress(part, [[0, len - .006], [.008, len], [.009, len / 2], [.008, 0], [0, .003]], 1, 0, 1, 12);
    }
    this.cuff = joint(this.body);
    dress(this.cuff, [[0, -.161], [.057, -.149], [.058, .009], [0, .062]], .86, .032);
    this.book = joint(this.body);
    for (const z of [-.037, 0, .037]) put(this.book, mesh(new T.BoxGeometry(.256, .354, z ? .009 : .069)), 0, 0, z);
    lock(this.book, [[-.129, -.179, 0], [-.129, .18, 0]], .042, .042);
  }

  style(p) {
    this.l.rotation.x = this.r.rotation.x = (p.drift ?? 0) * D;
    const aside = p.aside ?? 0;
    this.book.visible = p.aside !== undefined;
    this.book.position.set(.131 + aside * .115, 1.175 - aside * .163, .193 - aside * .166);
    this.book.rotation.set(.04, -.24 - aside * 1.1, -.569 + aside * .52);
    if (p.book) {
      this.book.position.copy(p.book.position);
      this.book.quaternion.copy(p.book.rotation);
    }
    this.right.trim.position.y = .155 * (p.retract ?? 0) - .059 * (p.wrap ?? 0);
    this.cuff.position.copy(this.right.wrist.position).lerp(this.right.lower.position, .22 + .54 * (p.retract ?? 0) - .26 * (p.wrap ?? 0));
    this.cuff.rotation.x = (p.swing ?? 0) * D;
  }
}
function setup(f) {
  setupRemilia(f);
  register(f, 'patchouli', new Patchouli());
}

const falling = flow([[841, [325, 7, 1110]], [844, [338, 126, 1240]], [846.6, [333, 283, 1365]],
  [849, [311, 197, 1496]], [851, [275, 160, 1531]], [854, [246, 156, 1510]]]);
function unspool(f, n) {
  fall(f, n);
  const [x, y, ppm] = falling(n);
  f.core.rotation.z = flow([[840, 12.13], [844.7, 14.19], [848, 15.71], [854, 17.27]])(n);
  frame(f, f.core.position, x, y, ppm, 179, -17.6, 0, 23);
}
const float = flow([[854, [241, 150, 117, 78, 71]], [857, [202, 152, 112, 78, 51]],
  [862, [146, 192, 113, 55, 20]], [868, [123, 221, 130, 23, 5]],
  [874, [102, 222, 143, 9, 0]], [880, [96, 222, 163, -4, 0]],
  [891, [121, 218, 210, -26, 0]], [905, [182, 221, 218, -36, 0]],
  [917, [238, 221, 217, -37, 0]], [930, [270, 218, 215, -23, 0]],
  [944, [285, 222, 228, 5, 0]], [954, [291, 220, 246, 36, 0]],
  [961, [293, 249, 272, 71, 0]], [970, [307, 271, 280, 93, 0]],
  [980, [305, 288, 290, 98, 0]], [993, [306, 290, 295, 92, 0]],
  [1004, [312, 293, 301, 87, 0]], [1013, [336, 312, 339, 85, 0]],
  [1019, [375, 357, 398, 91, 0]], [1026, [441, 608, 760, 84, 0]]]);
const sweep = flow([[854, [-.152, .953, -.126]], [862, [-.258, 1.044, .111]], [867, [-.31, .931, .174]], [873, [-.235, .794, .166]],
  [887, [-.26, .791, .212]], [901, [-.211, .788, .192]], [913, [-.081, .816, .23]],
  [922, [.125, 1.015, .35]], [928, [.215, 1.169, .387]], [935, [-.074, 1.238, .425]],
  [942, [-.385, 1.249, .324]], [948, [-.474, 1.271, .209]], [955, [-.624, 1.263, .276]],
  [960, [-.371, 1.249, .511]], [966, [-.226, 1.097, .355]], [973, [-.221, .805, .086]],
  [979, [-.204, .789, .132]], [986, [-.166, .939, .354]], [992, [-.169, 1.06, .48]], [1001, [-.11, 1.232, .55]],
  [1007, [-.092, 1.383, .499]], [1013, [-.057, 1.616, .399]], [1019, [-.083, 1.345, .418]], [1022, [-.065, 1.287, .36]],
  [1025, [-.052, 1.295, .304]], [1036, [-.063, 1.313, .303]], [1049, [-.04, 1.306, .303]],
  [1057, [-.054, 1.268, .318]], [1066, [-.088, 1.253, .429]], [1084, [-.111, 1.222, .438]], [1098, [-.148, 1.238, .533]]]);
const wave = flow([[1012, 0], [1017, 11], [1023, -28], [1029, 27], [1035, -23], [1042, 35],
  [1048, -23], [1055, 35], [1061, -24], [1069, 40], [1073.5, -26], [1078, 24], [1083, 49], [1090, 55], [1094, 10]]);
const handView = flow([[1018, [217, 232, 466]], [1023, [193, 259, 713]], [1029, [170, 275, 864]],
  [1035, [168, 275, 889]], [1042, [165, 272, 918]], [1048, [169, 274, 920]],
  [1055, [190, 295, 1167]], [1061, [225, 304, 1520]], [1065, [235, 320, 1707]],
  [1069, [258, 310, 1704]], [1074, [239, 322, 1720]], [1082, [306, 302, 1710]],
  [1089, [301, 302, 1711]], [1093, [269, 332, 1222]], [1097, [261, 309, 1061]]]);

function perform(f, n) {
  const a = f.patchouli;
  const [x, y, ppm, yaw, roll] = float(n);
  const unfold = smooth(prog(n, 854, 875));
  const open = smooth(prog(n, 1010, 1019));
  const aside = smooth(prog(n, 1081, 1089));
  const lower = smooth(prog(n, 953, 975));
  const bookRotation = new T.Quaternion().setFromEuler(new T.Euler(.04, -.24 - lower * 1.1, -.569 + lower * .52));
  const bookPosition = v(.131 + lower * .115, 1.175 - lower * .163, .193 - lower * .166);
  const tilt = new T.Quaternion().setFromAxisAngle(v(1, 0, 0), -38 * (1 - unfold) * D);
  bookPosition.sub(a.spine.position).applyQuaternion(tilt).add(a.spine.position);
  bookRotation.premultiply(tilt);
  const grasp = v(.078, -.08, .061).applyQuaternion(bookRotation).add(bookPosition);
  const palm = bookRotation.clone().multiply(new T.Quaternion().setFromAxisAngle(v(1, 0, 0), -160 * D));
  grasp.sub(v(0, -.045, .019).applyQuaternion(palm));
  a.pose({ book: { rotation: bookRotation, position: bookPosition }, aside: lower, retract: smooth(prog(n, 1010, 1026)), at: [20, 1.3, 0], rot: [0, 0, 0], back: [-(1 - unfold) * 39 + 3 * Math.sin(n * .107) + 2 * open - 4 * Math.sin(Math.PI * prog(n, 994, 1019)), 0, 0],
    gaze: [3 + 5 * Math.sin(n * .125) + 8 * open - 20 * Math.sin(Math.PI * prog(n, 1000, 1019)) + 13 * (1 - unfold), 0, 0], drift: 6 * Math.sin(n * .14) - 5.5 * open + 17 * Math.sin(Math.PI * prog(n, 993, 1019)), hair: [-13 - 3 * Math.sin(n * .09), 0, 0],
    skirt: [8 * (1 - unfold), 0, 2 * Math.sin(.122 * n)],
    rightFoot: [-.098, .078, -.114 + .079 * unfold], leftFoot: [.096, .07, .083 - .036 * unfold], rightShoe: [32, 0, 0], leftShoe: [13, 0, 0],
    left: grasp.toArray(), leftPole: [.75, -.77, 0], leftHand: [-146, 0, 0], leftCurl: .44,
    right: sweep(n), rightPole: [-.13 + .59 * open - .53 * smooth(prog(n, 1052, 1066)), -1, -.32],
    rightHand: flow([[910, [0, 76, 0]], [928, [-96, 7, 37]], [937, [-27, 24, -45]], [950, [-59, 17, -45]], [955, [-93, 14, -58]], [961, [-99, 0, 0]],
      [975, [0, 60, 0]], [992, [-19, 0, 0]], [1001, [-68, 0, 0]], [1006, [-95, 0, 0]], [1012, [-150, 0, 0]]])(n),
    rightCurl: [.19 - open * .19 + .56 * smooth(prog(n, 1091, 1095)), .26 + open * .84, .33 + open * .74, .39 + open * .62, .28 + open * .39 - aside * .54],
    swing: 15 * Math.sin(n * .14), wrap: smooth(prog(n, 928, 945)) * (1 - smooth(prog(n, 957, 969))) });
  a.left.wrist.quaternion.copy(palm);
  const w = a.right.wrist;
  if (n < 971) w.flex(.17 + .64 * smooth(prog(n, 931, 938)) * (1 - smooth(prog(n, 947, 955))));
  const q = new T.Quaternion().setFromEuler(new T.Euler(wave(n) * D * (1.2 - .18 * smooth(prog(n, 1055, 1079))), -Math.PI / 2, Math.PI, 'XYZ'));
  w.quaternion.slerp(q, open);
  w.digits[0].parts[0].rotation.z *= 1 - open;
  const thumb = w.digits[4].parts[0];
  const direction = v(-.63 + aside * 1.28, -.65, .48 - aside * .39).normalize();
  thumb.quaternion.slerp(new T.Quaternion().setFromUnitVectors(v(0, -1, 0), direction), open);
  for (const part of w.digits[4].parts.slice(1)) part.rotation.x *= 1 - .9 * open;
  const com = a.root.localToWorld(v(0, .885, 0));
  const k = smooth(prog(n, 1016, 1026));
  const hc = handView(n);
  frame(f, com.lerp(world(w), k), x + (hc[0] - x) * k, y + (hc[1] - y) * k, ppm + (hc[2] - ppm) * k, yaw, 0, roll, 23);
  if (n >= 1090) {
    // Match the incoming wing through the foreground hand. Both figures
    // are present during the overlap, with the wing behind the fingers.
    const save = f.camera.clone();
    arrive(f, n);
    const r = f.remilia.root;
    r.position.sub(f.camera.position).applyQuaternion(save.quaternion).add(save.position);
    r.quaternion.premultiply(save.quaternion);
    f.camera.copy(save);
  }
}
export const scene = {
  setup, labs: { patchouli: lab('patchouli'), remilia: lab('remilia') },
  shots: [shot('unspool', 841, 854, 0, f => f.core.position, unspool, { groundY: undefined }),
    shot('incantation', 854, 1098, 0, f => world(f.patchouli.right.wrist), perform, { shutter: 1 / 59 })],
};
