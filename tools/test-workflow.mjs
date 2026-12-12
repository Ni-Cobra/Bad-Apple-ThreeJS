import assert from 'node:assert/strict';
import test from 'node:test';
import { checkPlan } from './production.mjs';
import { ranges } from './build.mjs';
import {
  checklist, checkEvidence, concerns, regressions, requirePredecessors, state,
} from './acceptance.mjs';

const sequence = (id, first, end) => ({ id, first, end, interpretation: 'fixture', dependencies: [], issues: [] });

test('plans allow a prefix but reject gaps, overlaps, duplicate ids and overruns', () => {
  const opening = sequence('open', 0, 15);
  const end = sequence('end', 15, 30);
  const plan = (...sequences) => checkPlan({ fps: 30, sequences }, 30);
  assert.equal(plan(), 0);
  assert.equal(plan(opening), 15);
  assert.equal(plan(opening, end), 30);
  for (const change of [{ first: 14 }, { first: 16 }, { id: 'open' }, { end: 15 }, { end: 31 }, { end: 16.5 }]) {
    assert.throws(() => plan(opening, { ...end, ...change }));
  }
});

test('chunks stop at sequences, partial build endpoints and the final frame', () => {
  const plan = [{ end: 6 }, { end: 15 }];
  assert.deepEqual(ranges(plan, 15, 4), [[0, 4], [4, 6], [6, 10], [10, 14], [14, 15]]);
  assert.deepEqual(ranges(plan, 7, 4), [[0, 4], [4, 6], [6, 7]]);
  assert.throws(() => ranges([], 15, 0));
});

function evidence(revision, flags) {
  const result = checklist(revision, flags);
  for (const field of Object.keys(result)) if (!result[field]) result[field] = 'test';
  return { ...result, directorDecision: 'accept' };
}

test('open issues, outdated evidence and missing critique or investigation block approval', () => {
  const entry = sequence('start', 0, 15);
  const flags = ['low score'];
  const review = evidence('v1', flags);
  const check = changes => checkEvidence(entry, { ...review, ...changes }, 'v1', flags);
  check({});
  for (const field of ['independentReview', 'investigation', 'contacts', 'directorDecision']) {
    assert.throws(() => check({ [field]: ' ' }), new RegExp(field));
  }
  assert.throws(() => check({ directorDecision: 'pending' }), /not accepted/);
  assert.throws(() => check({ revision: 'v0' }), /different revision/);
  entry.issues.push('missing contact');
  assert.throws(() => check({}), /open issues/);
});

test('acceptance requires current predecessors and a complete baseline', () => {
  const opening = sequence('opening', 0, 15);
  const next = sequence('next', 15, 30);
  const project = { plan: { sequences: [opening, next] }, signature: () => 'current' };
  const requireFirst = () => requirePredecessors(project, next);
  assert.throws(requireFirst, /planned/);
  opening.latest = {};
  assert.equal(state(project, opening), 'in review');
  opening.accepted = { signature: 'old', revision: 'v1', flags: [], review: evidence('v1', []) };
  assert.throws(requireFirst, /stale/);
  opening.accepted.signature = 'current';
  assert.throws(requireFirst, /incomplete/);
  opening.accepted.metrics = { full: { agreement: .9, median: .91, windows: [.9] } };
  requireFirst();
  assert.throws(() => requirePredecessors(project), /next/);
  opening.issues.push('timing');
  assert.throws(requireFirst, /open issues/);
});

test('compare every metric in the right direction, including region and local regressions', () => {
  const old = { full: { agreement: .90, median: .91, windows: [.92, .88] },
    prop: { fg_iou: .7, edge_px: 2, motion_error: .01 } };
  const now = { full: { agreement: .89, median: .90, windows: [.93, .85] },
    prop: { fg_iou: .6, edge_px: 3, motion_error: .02 } };
  const warnings = regressions(now, old, 60);
  assert.equal(warnings.length, 6);
  assert.match(warnings.at(-1), /frame 75/);
  assert.deepEqual(regressions(old, now, 60), []);
  assert.deepEqual(regressions({ full: { agreement: .895, windows: [.90] } }, old, 60), []);
});

test('low means, weak intervals, motion alerts and jumps trigger manual investigation', () => {
  const full = { agreement: .85, warnings: [], below80: [], jumps: [] };
  assert.deepEqual(concerns({ full }, []), []);
  const flags = concerns({ full: { ...full, agreement: .849, below80: [[10, 25]], jumps: [{ frame: 2 }] },
    hand: { warnings: ['missing-motion'] } }, ['regression']);
  assert.equal(flags.length, 5);
  assert.equal(checklist('v1', flags).investigation, '');
});
