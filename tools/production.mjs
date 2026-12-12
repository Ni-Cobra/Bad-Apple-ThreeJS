// Timeline and content keys shared by review, acceptance and delivery.
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { fps, source } from './span.mjs';

export const manifest = 'docs/sequences.json';
export const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
export const digest = data => createHash('sha256').update(data).digest('hex');
export const hashFile = file => digest(fs.readFileSync(file));

export function write(file, data) {
  const temp = file + '.' + process.pid + '.tmp';
  fs.writeFileSync(temp, JSON.stringify(data, null, 2) + '\n');
  fs.renameSync(temp, file);
}

export function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args.map(String), { stdio: 'inherit' });
    child.on('error', reject);
    child.on('close', (code, signal) => code === 0 ? resolve() :
      reject(new Error(`${command} exited with ${signal ?? code}`)));
  });
}

export function checkPlan(plan, total) {
  if (plan.fps !== fps || !Array.isArray(plan.sequences)) throw new Error('Expected fps 30 and sequences[]');
  let next = 0;
  const ids = new Set();
  for (const s of plan.sequences) {
    if (typeof s.id !== 'string' || !/^[a-z0-9][a-z0-9_-]*$/.test(s.id) || ids.has(s.id)) {
      throw new Error(`Invalid or duplicate sequence id ${s.id}`);
    }
    ids.add(s.id);
    if (s.first !== next || !Number.isInteger(s.end) || s.end <= next || s.end > total) {
      throw new Error(`${s.id} must start at frame ${next} and have an exclusive end through ${total}`);
    }
    if (!Array.isArray(s.dependencies) || !Array.isArray(s.issues)) {
      throw new Error(`${s.id} needs dependencies[] and issues[]`);
    }
    next = s.end;
  }
  return next;
}

// Files belong to every sequence unless explicitly scoped in the plan.
// A shared character belongs in every sequence that uses it.
export function production(total) {
  const plan = read(manifest);
  const covered = checkPlan(plan, total);
  const files = ['index.html', 'package-lock.json', 'tools/render.mjs',
    ...fs.readdirSync('src', { recursive: true }).sort().map(f => 'src/' + f).filter(f => fs.statSync(f).isFile())];
  const hashes = new Map(files.map(f => [f, hashFile(f)]));
  const scoped = new Set(plan.sequences.flatMap(s => s.dependencies));
  for (const f of scoped) {
    if (!hashes.has(f) || !f.startsWith('src/')) throw new Error(`Unknown src dependency ${f}`);
  }
  const common = digest(JSON.stringify([...hashes].filter(([p]) => !scoped.has(p))));
  const reference = hashFile(source);
  function revision(first, end) {
    const used = new Set(plan.sequences.filter(s => s.first < end && s.end > first).flatMap(s => s.dependencies));
    return digest(JSON.stringify([common, ...[...used].sort().map(f => [f, hashes.get(f)])]));
  }
  // Each sequence owns the join from its predecessor. Future work on the
  // next sequence must not invalidate the entire prefix.
  function signature(s) {
    return digest(JSON.stringify([s.id, s.first, s.end, s.interpretation, s.regions ?? {},
      reference, revision(Math.max(0, s.first - fps), s.end)]));
  }
  return { plan, covered, total, reference, revision, signature };
}
