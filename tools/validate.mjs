#!/usr/bin/env node
import fs from 'node:fs';
import { parseArgs } from 'node:util';
import { source, fps, frameCount, span } from './span.mjs';
import { manifest, production, digest, hashFile, run, read, write } from './production.mjs';
import { clip, prepare, pin } from './review.mjs';
import { valid, renderRange } from './cache.mjs';
import { verifyDelivery } from './build.mjs';
import { checklist, checkEvidence, concerns, regressions, requirePredecessors, state } from './acceptance.mjs';

const options = { region: { type: 'string', multiple: true } };
for (const name of ['from', 'to', 'sequence', 'pad']) options[name] = { type: 'string' };
for (const name of ['help', 'reference', 'draft', 'status', 'accept', 'check', 'delivery']) options[name] = { type: 'boolean' };
const { values: opt } = parseArgs({ options });

function regions(entry) {
  const result = { ...entry?.regions };
  for (const value of opt.region ?? []) {
    const [name, coords] = value.split('=');
    result[name] = coords?.split(',').map(Number);
  }
  for (const [name, box] of Object.entries(result)) {
    if (name === 'full' || !/^[a-zA-Z0-9_-]+$/.test(name) || !Array.isArray(box) || box.length !== 4 ||
      !box.every(v => Number.isFinite(v) && v >= 0 && v <= 1) || box[0] >= box[2] || box[1] >= box[3]) {
      throw new Error('Use --region name=x0,y0,x1,y1 with increasing bounds in [0,1]');
    }
  }
  return result;
}

function takeId(project, entry, first, end, a, b, quality, boxes) {
  return digest(JSON.stringify([first, end, a, b, quality, project.reference,
    project.revision(a, b), entry && project.signature(entry), boxes]));
}

async function generate(project, entry, first, end) {
  const planHash = hashFile(manifest);
  const [a, b] = await span(first / fps, end / fps, opt.pad ?? 1);
  const boxes = regions(entry);
  const quality = opt.reference ? 'reference' : opt.draft ? 'draft' : 'full';
  const signature = entry ? project.signature(entry) : undefined;
  const revision = takeId(project, entry, first, end, a, b, quality, boxes);
  const dir = `tmp_out/validation/${first}-${end}-${quality}-${revision.slice(0, 12)}`;
  fs.mkdirSync(dir, { recursive: true });
  // A director can start the synchronized review while the independent
  // witness camera is still rendering. Both views must finish before scoring.
  const witness = opt.reference ? null :
    renderRange(project, a, b, 'bts', opt.draft).then(file => ({ file }), error => ({ error }));
  const record = await prepare(project, a, b, opt);
  console.log(`Sequence [${first}, ${end}), playback starts at frame ${a} (${a / fps}s)`);
  const prior = entry?.accepted;
  const best = !opt.draft && prior?.first === first && prior.end === end ? prior : null;
  const movie = (name, settings) => clip(record, { draft: opt.draft, ...settings, output: dir + '/' + name + '.mp4' });
  await movie('reference', { reference: true, draft: false });
  if (!opt.reference) {
    await Promise.all([movie('comparison', {}), movie('slow', { speed: .25 })]);
    console.log('Synchronized comparison and slow replay ready in', dir);
    const result = await witness;
    if (result.error) throw result.error;
    record.bts = result.file;
    await movie('witness-diff', { bts: true, diff: true });
    const film = best?.film ?? record.best;
    if (film && film !== record.current && valid(film, b - a)) {
      record.best = film;
      await movie('against-best', { against: 'best' });
    }
  }
  await run('.venv/bin/python', ['tools/py/validate.py', source, record.current ?? '-', dir,
    a, b, first, end, JSON.stringify(boxes)]);
  console.log(dir);
  if (opt.reference) return;
  const measures = read(dir + '/measurements.json');
  const drops = regressions(measures, best?.metrics, first);
  const flags = concerns(measures, drops);
  const { full } = measures;
  console.log(`Mean ${full.agreement}, median ${full.median}, foreground IoU ${full.fg_iou}, edge distance ${full.edge_px}`);
  console.log('Inspect frames', full.worst.join(', '));
  for (const flag of flags) console.log('Review:', flag);
  const metrics = Object.fromEntries(Object.entries(measures).map(([name, { worst, warnings, jumps, ...stats }]) => [name, stats]));
  const report = { first, end, quality, revision, signature, dir, metrics, flags,
    film: record.current, witness: record.bts, history: record.history, padded: [a, b] };
  write(dir + '/report.json', report);
  if (entry) {
    if (planHash !== hashFile(manifest) ||
        takeId(production(project.total), entry, first, end, a, b, quality, boxes) !== revision) {
      throw new Error('Scene or plan changed during review. Repeat validation.');
    }
    entry.latest = { quality, revision, dir, metrics };
    write(manifest, project.plan);
    if (!opt.draft) {
      const file = dir + '/assessment.json';
      if (!fs.existsSync(file)) write(file, checklist(revision, flags));
      console.log(`Record the independent findings and your decision in ${file}`);
    }
  }
}

async function accept(project, entry) {
  const planHash = hashFile(manifest);
  requirePredecessors(project, entry);
  if (entry.latest?.quality !== 'full') throw new Error('Run full sequence validation first');
  const dir = entry.latest.dir;
  const report = read(dir + '/report.json');
  const { first, end, revision, padded: [a, b], film, witness, history, flags } = report;
  const expected = takeId(project, entry, entry.first, entry.end, a, b, 'full', regions(entry));
  if (revision !== expected || revision !== entry.latest.revision || report.quality !== 'full' ||
      first !== entry.first || end !== entry.end || !valid(film, b - a) || !valid(witness, b - a)) {
    throw new Error('Stale or incomplete review. Repeat full validation.');
  }
  const required = ['metrics.csv', 'motion.csv', 'measurements.json'];
  for (let frame = a; frame < b; frame += 20) required.push(`pairs-${String(frame).padStart(5, '0')}.png`);
  for (const name of required) {
    if (!fs.statSync(dir + '/' + name).size) throw new Error('Incomplete review package');
  }
  await Promise.all(['reference', 'comparison', 'slow', 'witness-diff'].map(async name => {
    const frames = await frameCount(dir + '/' + name + '.mp4', name === 'slow' ? fps / 4 : fps);
    if (frames !== b - a) throw new Error(`Incomplete ${name} playback`);
  }));
  if (hashFile(manifest) !== planHash) throw new Error('Plan changed during acceptance. Check status and retry.');
  const review = read(dir + '/assessment.json');
  checkEvidence(entry, review, revision, flags);
  pin({ history, current: film });
  entry.accepted = { ...report, review };
  write(manifest, project.plan);
  console.log(`Accepted ${entry.id}. Commit the sequence, manifest and review notes.`);
}

async function main() {
  if (opt.help) {
    console.log(`node tools/validate.mjs --from A --to B [--pad 1] [--reference | --draft] [--region name=x0,y0,x1,y1]
node tools/validate.mjs --sequence ID [--reference | --draft | --accept]
node tools/validate.mjs --status | --check | --delivery  [--to SECONDS]`);
    return;
  }
  // An explicit commission can end before the source. Never infer that
  // endpoint from an unfinished plan or from an existing preview.
  const scoped = (opt.status || opt.check || opt.delivery) && opt.to !== undefined;
  const project = production(scoped ? (await span(0, opt.to))[1] : await frameCount(source));
  const { plan, covered, total } = project;
  if ([opt.status, opt.check, opt.delivery, opt.reference, opt.draft, opt.accept].filter(Boolean).length > 1) {
    throw new Error('Choose a single mode. See --help.');
  }
  if (opt.status || opt.check || opt.delivery) {
    const score = take => take ? `${take.quality} ${take.metrics.full.agreement}/${take.metrics.full.median}` : 'none';
    for (const s of plan.sequences) {
      console.log(`${s.id} [${s.first}, ${s.end}) ${state(project, s)}  latest ${score(s.latest)}  best ${score(s.accepted)}`);
    }
    console.log(`Planned ${covered}/${total} frames`);
    if (opt.status) return;
    if (covered !== total) throw new Error('Plan must cover the complete reference');
    requirePredecessors(project);
    if (opt.delivery) {
      verifyDelivery(project);
      await run('.venv/bin/python', ['tools/py/check_delivery.py', source, manifest, total]);
    }
    return;
  }
  if (opt.sequence) {
    if (opt.region || opt.from !== undefined || opt.to !== undefined || opt.pad !== undefined) throw new Error('Use manifest boundaries and regions for a named sequence');
    const entry = plan.sequences.find(s => s.id === opt.sequence);
    if (!entry) throw new Error(`Unknown sequence ${opt.sequence}`);
    if (opt.accept) return accept(project, entry);
    return generate(project, entry, entry.first, entry.end);
  }
  if (opt.accept || opt.from === undefined || opt.to === undefined) throw new Error('Specify --sequence or --from and --to');
  return generate(project, null, ...await span(opt.from, opt.to));
}

main().catch(e => {
  console.error(e.message);
  process.exitCode = 1;
});
