// The three numbers that say whether Zynt is working: speed, reuse, exceptions.
import { graphFrom, importsOf, isTest, parse, tokensOf, zoneOf } from './inspector/rules.mjs';
import { readConfig, readRepo } from './files.mjs';

const files = readRepo();
const config = readConfig();
const code = [...files.keys()].filter((f) => /\.tsx?$/.test(f) && !isTest(f));
const size = (list) => list.reduce((n, f) => n + tokensOf(files.get(f)), 0);
const products = [...new Set(code.map((f) => zoneOf(f).product).filter(Boolean))].sort();
const usedBy = new Map();

console.log('Product          Days to first user   Code from the shelf   Biggest feature');
for (const p of products) {
  const own = code.filter((f) => zoneOf(f).product === p);
  // Only the kit parts this product really uses, plus what those parts need.
  const wanted = new Set(own.flatMap((f) => importsOf(parse(f, files.get(f))).filter((i) => i.spec === '@lab/kit').flatMap((i) => i.names)));
  const parts = code.filter((f) => /^packages\/kit\/src\//.test(f) && [...wanted].some((n) => new RegExp(`export (?:function|const) ${n}\\b`).test(files.get(f))));
  for (const f of parts) for (const n of wanted) if (new RegExp(`export function ${n}\\b`).test(files.get(f))) usedBy.set(n, (usedBy.get(n) ?? 0) + 1);
  const shelf = [...graphFrom(parts, files)].filter((f) => f.startsWith('packages/') && !f.endsWith('generated.ts') && !f.endsWith('glyphs.ts'));
  const reuse = Math.round((size(shelf) / (size(shelf) + size(own))) * 100);
  const spec = files.get(`products/${p}/SPEC.md`) ?? '';
  const date = (label) => spec.match(new RegExp(`- ${label}: (\\d{4}-\\d{2}-\\d{2})`))?.[1];
  const [start, first] = [date('Started'), date('First real user')];
  const days = start && first ? `${Math.round((Date.parse(first) - Date.parse(start)) / 864e5)}` : 'not yet';
  const features = Map.groupBy(own.filter((f) => zoneOf(f).feature), (f) => zoneOf(f).feature);
  const biggest = [...features].map(([n, l]) => [n, size(l)]).sort((a, b) => b[1] - a[1])[0];
  console.log(`${p.padEnd(17)}${days.padEnd(21)}${`${reuse}%`.padEnd(22)}${biggest ? `${biggest[0]} ~${biggest[1]} of ${config.limits.maxTokensPerFeature} tokens` : '-'}`);
}
console.log(`\nRules bypassed: ${config.exceptions.length}`);
const all = code.filter((f) => /^packages\/kit\/src\/[A-Z]/.test(f)).flatMap((f) => [...files.get(f).matchAll(/export function ([A-Z]\w+)/g)].map((m) => m[1]));
const idle = all.filter((n) => !usedBy.has(n));
console.log(`Kit parts no product uses yet: ${idle.length ? idle.join(', ') : 'none'}`);
