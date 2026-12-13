import * as T from 'three';
import { D, v, register, shot, frame, put, lock, ball, world, joint, bow, dress } from '../characters/body.js';
import { flow, smooth, prog, rng } from '../core/timeline.js';
import { loft, mesh } from '../core/geo.js';
import { mark, scatter, petal } from '../characters/yuyuko.js';

const pleats = 16;
function foldingFan() {
  const fan = new T.Group();
  ball(fan, 0, 0, 0, .013, .013, .029);
  fan.ribs = Array.from({ length: pleats + 1 }, (_, i) => {
    const rib = put(fan, new T.Group());
    const border = i === 0 || i === pleats;
    lock(rib, [[0, -.024, 0], [0, .129, 0], [0, .353, 0]], border ? .008 : .004, .003);
    return rib;
  });
  const panels = Array.from({ length: pleats * 2 + 1 }, () => [v(), v(), v(), v()]);
  const silk = put(fan, mesh(loft(panels)));
  fan.open = degrees => {
    const arc = degrees * D;
    const fold = .022 * Math.sqrt(Math.max(0, 1 - (degrees / 145) ** 2));
    const pos = silk.geometry.attributes.position;
    for (let i = 0; i <= 2 * pleats; i++) {
      const t = i / (2 * pleats) - .5;
      const a = t * arc;
      const z = .037 * t;
      if (!(i % 2)) {
        const rib = fan.ribs[i / 2];
        rib.rotation.z = a;
        rib.position.z = z;
      }
      for (let j = 0; j < 4; j++) {
        const r = j === 1 || j === 2 ? .352 : .092;
        pos.setXYZ(4 * i + j, -r * Math.sin(a), r * Math.cos(a),
          z + (j < 2 ? .001 : -.001) + (i % 2) * fold * r / .352);
      }
    }
    for (const s of [-1, 1]) {
      pos.setXYZ(pos.count - (s < 0 ? 2 : 1), -.222 * Math.sin(s * arc / 2), .222 * Math.cos(arc / 2), .0185 * s);
    }
    pos.needsUpdate = true;
    silk.geometry.computeVertexNormals();
  };
  return fan;
}

// A cupped blossom with a fork at the broad end and a tapered stalk.
function cherryPetal() {
  const slices = Array.from({ length: 65 }, (_, i) => {
    const u = i / 32 - 1, x = u * .245;
    const h = Math.sqrt(1 - u * u);
    const top = .153 + .356 * h - .133 * Math.exp(-34 * u * u);
    const bottom = .153 - .653 * h + .207 * Math.abs(u) * h;
    return Array.from({ length: 48 }, (_, j) => {
      const t = Math.PI * j / 24;
      const y = bottom + .5 * (top - bottom) * (1 - Math.cos(t));
      const z = .98 * x * x + .21 * (y - .02) ** 2 + .088 * x * y;
      return v(x, y, z + .009 * Math.sin(t) * h);
    });
  });
  const bloom = mesh(loft(slices));
  bloom.scale.setScalar(.047);
  return bloom;
}
function setup(f) {
  register(f, 'fan', foldingFan());
  register(f, 'blossom', cherryPetal());
  register(f, 'passing', petal()).scale.setScalar(.121);
  const collar = register(f, 'collar', new T.Group());
  dress(collar, [[.085, .458], [.161, .428], [.186, .394], [.183, .346], [.153, .24], [.135, .154]], .98, .037);
  dress(collar, [[.113, .456], [.201, .414], [.203, .404], [.194, .399]], .895, .038);
  for (const sign of [-1, 1]) {
    lock(collar, [[.064 * sign, .45, .071], [.082 * sign, .387, .154],
      [.012 * sign, .251, .151], [-.043 * sign, .193, .122]], .02, .014);
  }
  const robe = register(f, 'robe', new T.Group());
  const sections = [[0, .04, 0], [.145, .034, .006], [.191, -.1, .011], [.224, -.24, .038],
    [.258, -.431, .078], [.31, -.764, .054], [.32, -.848, .053], [.29, -.836, .053]];
  put(robe, mesh(loft(sections.map(([r, y, z]) => Array.from({ length: 92 }, (_, j) => {
    const a = j * Math.PI / 46, w = r * (1 + .044 * Math.sin(17 * a - 2 * y));
    return v(Math.cos(a) * w, y, z + Math.sin(a) * w * .956);
  })))));
  const air = register(f, 'air', new T.Group());
  const random = rng(53);
  const flake = petal();
  for (let i = 0; i < 128; i++) {
    const p = put(air, flake.clone());
    p.anchor = v(random() * 5 - 2, random() * 3.2, -random() * 2.3);
    p.phase = random() * 17;
    p.scale.setScalar(.011 + .026 * random() ** 3);
  }
  const cheek = register(f, 'cheek', new T.Group());
  ball(cheek, 0, .027, .099, .079, .062, .057);
  ball(cheek, 0, -.006, .111, .049, .033, .035);
  const hat = register(f, 'festival', new T.Group());
  ball(hat, 0, .176, -.008, .184, .151, .186);
  const tie = bow(hat, -.147, .131, -.04, .491, false);
  tie.rotation.set(0, .21, -.16);
  lock(tie, [[0, 0, 0], [.063, -.049, .004], [.084, -.095, -.026]], .026, .004, .45);
  const loop = bow(hat, .017, .154, .194, .417, false);
  loop.rotation.set(.18, -1.04, .35);
  ball(hat, 0, .203, .054, .15, .12, .106);
  ball(hat, 0, .182, -.036, .168, .143, .159);
  ball(hat, 0, .201, .023, .149, .124, .148);
  lock(hat, [[0, .222, .119], [.012, .133, .143], [.021, .081, .159], [.017, .045, .161]], .046, .003);
  ball(hat, 0, .144, .156, .073, .045, .046);
  ball(hat, 0, .152, .192, .032, .023, .029);
  for (const sign of [-1, 1]) {
    const top = joint(hat, sign * .018, .152, .166);
    lock(top, [[0, 0, 0], [.02 * sign, -.057, .011], [.029 * sign, -.089, -.013]], .026, .003);
    lock(hat, [[.112 * sign, .144, -.098], [.116 * sign, .023, -.151],
      [.11 * sign, -.093, -.166], [.107 * sign, -.169, -.181]], .03, .012);
    ball(hat, .107 * sign, -.168, -.181, .014, .02, .014);
  }
  lock(loop, [[0, 0, 0], [.016, -.07, .007], [.024, -.092, -.031]], .019, .003);
  hat.locks = [-1, 1].map(s => {
    const fringe = joint(hat, .109 * s, .135, -.02);
    for (let j = -2; j <= 2; j++) {
      const z = .047 * j;
      lock(fringe, [[0, 0, z], [.013 * s, -.116, z], [.024 * s, -.211, z - .007],
        [.057 * s, -.258 - .015 * Math.cos(j * 3.2), z + .02]], .047, .003);
    }
    return fringe;
  });
  const crest = register(f, 'crest', new T.Group());
  put(crest, mesh(loft([[.181, .088, .174], [.234, .076, .164], [.299, .046, .108], [.344, .019, .08],
    [.373, .003, .071]].map(([y, w, z]) =>
    [v(-w, y, z), v(0, y, z + w * .84), v(w, y, z), v(0, y, z - .91 * w)]))));
}

const composition = flow([[1914, [163, 143, 441]], [1916, [128, 129, 441]], [1919, [133, 125, 439]],
  [1925, [105, 101, 448]], [1930, [90, 103, 452]], [1936, [121, 97, 442]],
  [1944, [139, 120, 440]], [1954, [186, 103, 448]], [1960, [161, 96, 446]],
  [1969, [132, 124, 441]], [1981, [89, 109, 444]], [1987, [117, 103, 443]],
  [1996, [140, 124, 443]], [2006, [187, 103, 448]], [2013, [150, 100, 449]],
  [2023, [118, 114, 444]], [2033, [80, 105, 441]], [2040, [109, 105, 442]],
  [2047, [136, 122, 441]], [2059, [159, 107, 442]], [2067, [128, 101, 445]],
  [2074, [111, 121, 445]], [2080, [77, 107, 454]], [2086, [32, 111, 507]],
  [2092, [3, 113, 584]], [2098, [-22, 135, 691]], [2105, [-65, 159, 799]],
  [2111, [-146, 198, 917]], [2115, [-322, 235, 1065]], [2130, [-462, 298, 1430]]]);
const raise = flow([[1960, 0], [1963, .26], [1964, .55], [1966, .98], [1969, 1], [1983, 1]]);
const spread = flow([[1969, 10], [1972, 15], [1975, 37], [1979, 87], [1983, 134], [1986, 141]]);
const peak = flow([[1982, 0], [1991, 1], [1996, 0], [2000, .09], [2005, 1],
  [2011, 0], [2013, .025], [2018, 1], [2022, 0], [2026, .02], [2031, 1],
  [2036, 0], [2039, .017], [2044, 1], [2049, 0], [2052, .024], [2057, 1],
  [2062, 0], [2065, .012], [2070, 1], [2074, 0], [2077, .018], [2083, 1],
  [2086, .015], [2090, .16], [2096, 1]]);
const progress = n => smooth(prog(n, 2011, 2026));
const gait = n => (n - 1930) * Math.PI / 26;
function perform(f, n) {
  const a = f.yuyuko, fan = f.fan;
  const phase = gait(n), travel = Math.max(0, n - 1915) / 26;
  const start = smooth(prog(n, 1914, 1925)), turn = progress(n);
  const yaw = 96 - 56 * start + 39 * turn;
  const yawHead = 87 - 66 * smooth(prog(n, 1914, 1921)) + 72 * turn + (10 - 7 * turn) * Math.cos(phase) * start;
  const walk = v(Math.sin(54 * D), 0, Math.cos(54 * D));
  const at = v(...mark).addScaledVector(walk, .224 * travel);
  const stance = (side, k) => {
    const cycle = (travel + k) % 2;
    const reach = 2 * smooth(prog(cycle, 1, 2)) + .5 - cycle;
    const foot = v(side * .101, .077 + .052 * Math.sin(Math.PI * prog(cycle, 1, 2)), reach * .224);
    return foot.applyAxisAngle(v(0, 1, 0), (54 - yaw) * D).toArray();
  };
  const raised = raise(n), tilt = peak(n);
  const step = .5 * (1 - Math.cos(phase * 2));
  const breath = Math.sin(phase - .52);
  const pose = {
    at: at.toArray(), rot: [0, yaw, 0],
    shift: [.035 * start * Math.cos(phase), -.028 * step, .002],
    leftFoot: stance(1, 0), rightFoot: stance(-1, 1),
    leftShoe: [0, 59 - yaw, 0], rightShoe: [0, 49 - yaw, 0],
    back: [1 + step * 2, breath * 9, 4 * Math.cos(phase)],
    gaze: [-1 - 2 * start - 10 * turn + 2 * step, yawHead - yaw - breath * 9, -4 * Math.cos(phase)],
    breeze: .12 * Math.sin(n * .163) - 1.26 * start + .16 * Math.sin(phase * 2 - .5) * turn, hair: [2.1 * Math.cos(n * .16) + 7 * turn, -5 * breath, .3],
    right: [-.195, .756 + .031 * step, .079 + .106 * start * breath],
    rightPole: [-.23, -.41, -.91], rightHand: [9, 62, -5], rightCurl: .28,
    left: [.198 - .046 * turn, .754 + .133 * raised - tilt * .022 - .004 * turn - .084 * smooth(prog(n, 2085, 2095)),
      .08 + .144 * raised + .012 * breath + .108 * turn],
    leftPole: [.32, -.41, -.68], leftHand: [-79 * raised + 28 * tilt, -16, -16 * raised],
    leftCurl: [.61, .83, .91, .99, .61], skirt: [3 * breath, 6 * breath, -3 * Math.cos(phase)],
  };
  a.pose(pose);
  f.collar.visible = true;
  f.collar.position.copy(world(a.spine));
  a.spine.getWorldQuaternion(f.collar.quaternion);
  f.robe.visible = true;
  f.robe.position.copy(world(a.skirt));
  a.skirt.getWorldQuaternion(f.robe.quaternion);
  f.cheek.visible = true;
  f.cheek.position.copy(world(a.head));
  a.head.getWorldQuaternion(f.cheek.quaternion);
  const c = f.crest;
  c.visible = true;
  c.position.copy(world(a.hair));
  a.hair.getWorldQuaternion(c.quaternion);
  const hat = f.festival;
  hat.visible = true;
  hat.position.copy(c.position);
  hat.quaternion.copy(c.quaternion);
  hat.locks.forEach((g, i) => {
    g.rotation.set(.07 - .035 * turn + .124 * Math.cos(phase * 2 + i * .44), 0,
      (i ? 1 : -1) * (.19 - .251 * turn) + .275 * Math.sin(phase * 2 + .47));
  });
  c.rotateX(-.036 * (1 - start));
  c.position.y -= .068 * (1 - smooth(prog(n, 1919, 1927)));
  fan.visible = true;
  fan.open(spread(n));
  fan.position.copy(a.left.wrist.localToWorld(v(0, -.069, .026)));
  fan.rotation.set((43 * tilt + 1 + 2 * breath + 95 * (1 - raised)) * D, D * (3 - turn * 9),
    D * (-9 - 3 * Math.sin(phase) - 5 * turn), 'YXZ');
}

const wind = flow([[1962, [52, 33, 680]], [1973, [165, 61, 519]], [1981, [266, 136, 481]],
  [1987, [338, 133, 497]], [1993, [368, 165, 502]], [2008, [337, 126, 501]],
  [2024, [342, 177, 531]], [2034, [336, 156, 509]], [2056, [323, 134, 521]], [2060, [271, 147, 538]], [2064, [299, 159, 491]],
  [2068, [308, 148, 534]], [2076, [296, 150, 555]], [2086, [267, 123, 624]],
  [2092, [242, 138, 711]], [2101, [237, 130, 856]], [2106, [235, 132, 964]],
  [2110, [231, 154, 1520]], [2116, [229, 188, 2190]], [2123, [231, 181, 3030]], [2130, [238, 186, 3780]]]);
const roll = flow([[2066, 872], [2075, 944], [2086, 1067], [2094, 1099], [2106, 1128],
  [2113, 1116], [2117, 1113], [2120, 1132], [2124, 1171], [2130, 1223]]);
const twist = flow([[2066, 0], [2077, 109], [2086, 158], [2095, 262], [2099, 277],
  [2105, 338], [2108, 456], [2112, 478], [2114.5, 463], [2116, 451], [2119, 391], [2122, 375], [2130, 372]]);
function breeze(f, n) {
  const bloom = f.blossom;
  bloom.visible = n > 1958;
  const [x, y, size] = wind(n);
  f.air.visible = true;
  const seconds = (n - 1915) / 30;
  for (const p of f.air.children) {
    const t = seconds + p.phase;
    p.position.copy(p.anchor).add(v(mark[0] + .367 * seconds + .205 * Math.sin(t * 3),
      1.42 - .42 * seconds - 1.82 * smooth(prog(n, 2085, 2115)) + .125 * Math.cos(t * 3.23), mark[2] + .16 * Math.cos(t)));
    p.rotation.set(3.21 * t, 3 * t, 4.1 * t);
  }
  const p = f.camera.position;
  const focal = 180 / Math.tan(D * f.camera.fov / 2);
  bloom.position.set((x - 240) / size, (180 - y) / size, -focal / size)
    .applyQuaternion(f.camera.quaternion).add(p);
  bloom.rotation.set(.16 * Math.sin(n * .51), D * (twist(n) + Math.min(0, n - 2066) * 9.5),
    D * (roll(n) + Math.min(0, n - 2066) * 8.3), 'ZXY');
  if (n <= 1919) {
    const t = (n - 1915) / 30;
    f.passing.visible = true;
    f.passing.position.set(mark[0] + .312 + t * 5.6, 1.192 - t * 1.89, mark[2] + .746);
    f.passing.rotation.set(.3, .07 + 13 * t, -.53);
  }
}
function dance(f, n) {
  perform(f, n);
  scatter(f.drift, n);
  const gust = smooth(prog(n, 2068, 2106));
  for (const p of f.drift.children) p.position.y -= (2.5 + 2 * smooth(prog(n, 2095, 2113))) * gust;
  // A crosswind carries the closest petals out before the macro shot.
  for (const p of f.drift.children) p.position.x += .64 * gust;
  const [x, y, scale] = composition(n);
  const dive = smooth(prog(n, 2081, 2113));
  frame(f, f.yuyuko.head.localToWorld(v(0, .139, 0)), x + 4 * progress(n) - dive * 23,
    y + 10 * progress(n) + 35 * dive, scale, 0, -21 * dive, 0, 23);
  f.camera.position.y -= .26 * smooth(prog(n, 2111, 2130));
  breeze(f, n);
}
export const scene = {
  setup,
  labs: {
    fan(f, t) {
      perform(f, 1982);
      frame(f, f.yuyuko.body.localToWorld(v(0, .89, 0)), 240, 180, 161, t * .8 / D, 7);
    },
  },
  shots: [shot('fan', 1915, 2130, 1, (f, t) => world(f.yuyuko.head).lerp(f.blossom.position, smooth(prog(t, 70, 71))),
    dance, { shutter: 1 / 117, btsDist: 2.67 })],
};
