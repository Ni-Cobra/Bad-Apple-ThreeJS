// The director supplies observations and a decision. A score alone cannot
// approve a sequence. The last explicitly accepted take is the best baseline.
export const evidenceFields = [
  'sourceAndStaging', 'modelsAndTurntables', 'motionAndAudio', 'contacts',
  'joinsAndWitness', 'independentReview', 'resolution', 'directorDecision',
];
const limits = { agreement: .005, median: .005, fg_iou: .02, edge_px: -.5, motion_error: -.005 };

export function regressions(current, best, first) {
  const findings = [];
  if (!best) return findings;
  for (const [region, now] of Object.entries(current)) {
    const old = best[region];
    if (!old) continue;
    for (const [field, limit] of Object.entries(limits)) {
      if (now[field] == null || old[field] == null) continue;
      if ((old[field] - now[field]) / limit > 1 + 1e-9) {
        findings.push(`${region} ${field} regressed from ${old[field]} to ${now[field]}`);
      }
    }
  }
  for (const [i, value] of current.full.windows.entries()) {
    if (best.full.windows[i] - value > .02 + 1e-9) findings.push(`agreement down over .02 at frame ${first + i * 15}`);
  }
  return findings;
}

export function concerns(measures, drops) {
  const flags = [...drops];
  if (measures.full.agreement < .85) flags.push('Sequence mean below .85');
  for (const [a, b] of measures.full.below80) flags.push(`Rolling half-second below .80 in [${a}, ${b})`);
  for (const [name, m] of Object.entries(measures)) {
    flags.push(...m.warnings.map(w => name + ' ' + w));
  }
  for (const j of measures.full.jumps) flags.push(`Check frame ${j.frame} for a pop (${j.current} vs ${j.reference})`);
  return flags;
}

export function checklist(revision, flags) {
  const result = { revision };
  for (const field of evidenceFields) result[field] = '';
  if (flags.length) result.investigation = '';
  return result;
}

function filled(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

export function checkEvidence(entry, review, revision, flags) {
  if (!filled(entry.interpretation)) throw new Error(`${entry.id} needs a reference interpretation`);
  if (entry.issues.length) throw new Error(`${entry.id} has open issues`);
  if (!revision || review?.revision !== revision) throw new Error('Review is for a different revision');
  for (const field of Object.keys(checklist(revision, flags))) {
    if (!filled(review[field])) throw new Error(`Missing review evidence for ${field}`);
  }
  if (review.directorDecision !== 'accept') throw new Error('Director has not accepted this revision');
}

export function state(project, entry) {
  if (entry.issues.length) return 'open issues';
  if (!entry.accepted) return entry.latest ? 'in review' : 'planned';
  const { signature, review, revision, flags, metrics } = entry.accepted;
  if (signature !== project.signature(entry)) return 'stale';
  if (!Array.isArray(flags) || !Number.isFinite(metrics?.full?.agreement) ||
      !Number.isFinite(metrics.full.median) || metrics.full.windows?.length !== Math.ceil((entry.end - entry.first) / 15)) {
    throw new Error(`${entry.id} has an incomplete acceptance record`);
  }
  checkEvidence(entry, review, revision, flags);
  return 'accepted';
}

export function requirePredecessors(project, entry) {
  for (const prior of project.plan.sequences) {
    if (prior === entry) break;
    const status = state(project, prior);
    if (status !== 'accepted') throw new Error(`Resolve ${prior.id} first (${status})`);
  }
}
