import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKIP = new Set(['node_modules', '.git', '.expo', 'dist', 'ios', 'android']);
const KEEP = /\.(ts|tsx|md|json|mjs|cjs|yaml)$/;

/** Every source file in the repo, as a map of posix path to text. */
export function readRepo(base = root) {
  const files = new Map();
  const visit = (dir) => {
    for (const e of readdirSync(path.join(base, dir), { withFileTypes: true })) {
      const rel = dir ? `${dir}/${e.name}` : e.name;
      if (e.isDirectory()) SKIP.has(e.name) || visit(rel);
      else if (KEEP.test(e.name) && e.name !== 'pnpm-lock.yaml') files.set(rel, readFileSync(path.join(base, rel), 'utf8'));
    }
  };
  visit('');
  return files;
}
export const readConfig = () => JSON.parse(readFileSync(path.join(root, 'zynt.config.json'), 'utf8'));
export const installed = () => existsSync(path.join(root, 'node_modules', '.modules.yaml')) || existsSync(path.join(root, 'node_modules', 'typescript'));
