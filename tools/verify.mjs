// One command that says whether the work is done. Same checks for you, Claude and CI.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { installed, readConfig, readRepo, root } from './files.mjs';

const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7);
const ifChanged = process.argv.includes('--if-changed');
const stamp = path.join(root, 'node_modules', '.cache', 'zynt-verified');

if (!installed()) {
  console.error('Run pnpm install first.');
  process.exit(1);
}
const { inspect } = await import('./inspector/rules.mjs');
const { buildCatalog, CATALOG } = await import('./catalog.mjs');
const { buildTokens, TOKENS_IN, TOKENS_OUT } = await import('./build-tokens.mjs');

const files = readRepo();
const hash = createHash('sha256').update([...files].map(([f, t]) => `${f}\0${t}`).join('\0')).digest('hex');
if (ifChanged && existsSync(stamp) && readFileSync(stamp, 'utf8') === hash) process.exit(0);

function run(command, args) {
  const r = spawnSync(command, args, { cwd: root, encoding: 'utf8', shell: process.platform === 'win32' });
  return { ok: r.status === 0, detail: r.error ? r.error.message : `${r.stdout}${r.stderr}`.trim() };
}
const bin = (name, args) => run(path.join(root, 'node_modules', '.bin', name), args);

const steps = {
  inspect: ['Zynt rules', () => {
    const { problems, exceptions } = inspect({ files, config: readConfig() });
    const detail = problems.map((p) => `${p.file}${p.line ? `:${p.line}` : ''}  [${p.rule}]\n    ${p.message}`).join('\n');
    return { ok: !problems.length, detail, note: exceptions ? `${exceptions} exception(s)` : '' };
  }],
  generated: ['Generated files', () => {
    const catalog = buildCatalog(files);
    const bad = [];
    if (catalog.missing.length) bad.push(`No description above: ${catalog.missing.join(', ')}`);
    if (files.get(CATALOG) !== catalog.text) bad.push('The kit changed. Run pnpm catalog');
    if (files.get(TOKENS_OUT) !== buildTokens(JSON.parse(files.get(TOKENS_IN)))) bad.push('The tokens changed. Run pnpm tokens');
    return { ok: !bad.length, detail: bad.join('\n') };
  }],
  tools: ['Zynt tools', () => run(process.execPath, ['--test', 'tools/inspector/rules.test.mjs'])],
  types: ['Types', () => bin('tsc', ['--noEmit', '-p', 'tsconfig.json'])],
  lint: ['Lint', () => bin('eslint', ['packages', 'products', '--max-warnings=0'])],
  tests: ['Tests', () => bin('jest', ['--ci'])],
};

if (only && !steps[only]) {
  console.error(`No step "${only}". Steps: ${Object.keys(steps).join(', ')}`);
  process.exit(1);
}
let failed = 0;
for (const [key, [label, step]] of Object.entries(steps)) {
  if (only && key !== only) continue;
  const { ok, detail, note } = step();
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${note ? `  (${note})` : ''}`);
  if (!ok) {
    failed += 1;
    console.log(detail.split('\n').slice(-80).map((l) => `      ${l}`).join('\n'));
  }
}
if (failed) {
  console.log(`\n${failed} check(s) failed. The work is not done.`);
  process.exit(1);
}
if (!only) {
  mkdirSync(path.dirname(stamp), { recursive: true });
  writeFileSync(stamp, hash);
}
console.log('\nAll good.');
