// Claude cannot end its turn while verify fails. After 4 tries it stops and tells you.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const MAX = 4;
const input = JSON.parse(readFileSync(0, 'utf8') || '{}');
const root = path.resolve(import.meta.dirname, '../..');
if (!existsSync(path.join(root, 'node_modules'))) process.exit(0);

const counter = path.join(tmpdir(), `zynt-stop-${String(input.session_id ?? 'x').replace(/\W/g, '')}`);
const result = spawnSync(process.execPath, ['tools/verify.mjs', '--if-changed'], { cwd: root, encoding: 'utf8' });
if (result.status === 0) {
  rmSync(counter, { force: true });
  process.exit(0);
}
const tries = existsSync(counter) ? Number(readFileSync(counter, 'utf8')) + 1 : 1;
if (tries > MAX) {
  rmSync(counter, { force: true });
  console.log(JSON.stringify({ systemMessage: `verify still fails after ${MAX} tries. The work is NOT done. Run pnpm verify to see why.` }));
  process.exit(0);
}
writeFileSync(counter, String(tries));
console.error(`pnpm verify failed (try ${tries} of ${MAX}). Fix the cause. Do not loosen a rule or add an exception.\n\n${result.stdout}${result.stderr}`);
process.exit(2);
