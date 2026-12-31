// Each test breaks a rule on purpose and checks that the inspector notices.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { featureFiles, productFiles } from '../templates.mjs';
import { inspect } from './rules.mjs';

const config = { ...JSON.parse(readFileSync(new URL('../../zynt.config.json', import.meta.url), 'utf8')), exceptions: [] };
const HOME = 'products/demo/features/home/HomeScreen.tsx';
const base = () => new Map(Object.entries({
  'packages/tokens/src/index.ts': 'export const space = 1;',
  'packages/kit/src/index.ts': 'export const Screen = 1;',
  'packages/blocks/src/index.ts': 'export {};',
  ...productFiles({ slug: 'demo', name: 'Demo', today: '2026-01-01', theme: 'lab' }),
  ...featureFiles({ product: 'demo', feature: 'home', Pascal: 'Home', camel: 'home' }),
}));
const rulesIn = (change, extra = {}) => {
  const files = base();
  change(files);
  return inspect({ files, config: { ...config, ...extra } }).problems.map((p) => p.rule);
};
const prepend = (file, line) => (files) => files.set(file, `${line}\n${files.get(file)}`);
const caught = (name, rule, change, extra) => test(name, () => assert.ok(rulesIn(change, extra).includes(rule), `expected ${rule}`));
const fine = (name, change) => test(name, () => assert.deepEqual(rulesIn(change), []));

fine('a freshly generated product is clean', () => {});
fine('Platform is allowed', prepend(HOME, "import { Platform } from 'react-native';\nexport const os = Platform.OS;"));
fine('a screen may use the types of its adapter', prepend(HOME, "import type { HomeView } from './home.adapter';"));

caught('raw View in a screen', 'raw-ui', prepend(HOME, "import { View } from 'react-native';"));
caught('renamed View', 'raw-ui', prepend(HOME, "import { View as Box } from 'react-native';"));
caught('whole react-native', 'raw-ui', prepend(HOME, "import * as RN from 'react-native';"));
caught('View through require', 'raw-ui', prepend(HOME, "const { View } = require('react-native');"));
caught('View through re-export', 'raw-ui', prepend(HOME, "export { View } from 'react-native';"));
caught('an HTML tag', 'raw-ui', prepend(HOME, 'export const X = () => <div />;'));
caught('UI hidden in shared/', 'raw-ui', (f) => f.set('products/demo/shared/Box.tsx', 'export const Box = 1;'));
caught('another UI library', 'unknown-package', prepend(HOME, "import { Card } from 'react-native-paper';"));
caught('an inline style', 'no-style', (f) => f.set(HOME, f.get(HOME).replace('<AppCard>', '<AppCard style={{ padding: 13 }}>')));
caught('a hardcoded color', 'no-raw-color', prepend(HOME, "export const pink = '#ff00aa';"));
const KIT = 'packages/kit/src/index.ts';
for (const [what, line] of [
  ['padding', 'export const s = { padding: 13 };'],
  ['spacing that equals a token', 'export const s = { gap: 16 };'],
  ['a negative margin', 'export const s = { marginTop: -13 };'],
  ['a corner', 'export const s = { borderTopLeftRadius: 11 };'],
  ['a border', 'export const s = { borderWidth: 3 };'],
  ['a font size', 'export const s = (big: boolean) => ({ fontSize: big ? 26 : 0 });'],
  ['a line height', 'export const s = { lineHeight: 23 };'],
  ['a font weight', "export const s = { fontWeight: '600' };"],
  ['a height', 'export const s = { minHeight: 50 };'],
  ['a size added to a token', 'export const s = { paddingLeft: space.base + 20 };'],
  ['a size made by multiplying', 'export const s = { width: 8 * 2 };'],
  ['a size in px', "export const s = { width: '13px' };"],
  ['a shadow', "export const s = { boxShadow: '0 4px 9px black' };"],
  ['an animation time', 'export const s = { duration: 333 };'],
  ['a press effect', 'export const s = { scale: 0.9 };'],
  ['a default icon size', 'export const f = ({ size = 25 }) => size;'],
]) caught(`${what} typed by hand`, 'no-raw-size', prepend(KIT, line));
caught('an icon size typed by hand', 'no-raw-size', (f) => f.set('packages/kit/src/Box/Box.tsx', 'export const Box = () => <Icon size={17} />;'));
caught('an icon size typed in a screen', 'no-raw-size', prepend(HOME, 'export const X = () => <Icon size={17} />;'));
caught('a named color', 'no-raw-color', prepend(KIT, "export const s = { backgroundColor: 'red' };"));
caught('a named color on a drawing', 'no-raw-color', (f) => f.set('packages/kit/src/Box/Box.tsx', 'export const Box = () => <Path fill="red" />;'));
fine('tokens, zero, percentages, ratios and named constants', prepend(KIT, [
  'const PHOTO = 96;',
  "export const s = { padding: 0, margin: -space.base, gap: space.xl * 2, width: PHOTO, height: '88%', borderRadius: radius.sm, scale: 1, color: 'transparent', flex: 1, opacity: 0.5 };",
  'export const t = (i: number, w: number) => ({ maxWidth: Math.min(w * 0.44, space.column), height: i > 3 ? space.size40 : space.size56, boxShadow: `inset 0 0 0 ${line.thin}px ${s.color}` });',
].join('\n')));
fine('numbers in a screen that are not looks', prepend(HOME, 'export const box = { width: 30, duration: 45 };'));
caught('reading data from a screen', 'data-path', prepend(HOME, "import { loadHome } from './home.source';"));
caught('an adapter that loads data', 'data-path', prepend('products/demo/features/home/home.adapter.ts', "import { loadHome } from './home.source';"));
caught('reaching inside the kit', 'import-direction', prepend(HOME, "import { useTheme } from '@lab/kit/src/internal/theme';"));
caught('reaching the kit by path', 'import-direction', prepend(HOME, "import { useTheme } from '../../../../packages/kit/src/internal/theme';"));
caught('the kit importing a block', 'import-direction', prepend('packages/kit/src/index.ts', "import '@zynt/blocks';"));
caught('one feature importing another', 'import-direction', (f) => {
  for (const [k, v] of Object.entries(featureFiles({ product: 'demo', feature: 'budgets', Pascal: 'Budgets', camel: 'budgets' }))) f.set(k, v);
  prepend(HOME, "import { BudgetsScreen } from '../budgets';")(f);
});
caught('one product importing another', 'import-direction', (f) => {
  for (const [k, v] of Object.entries(featureFiles({ product: 'other', feature: 'home', Pascal: 'Home', camel: 'home' }))) f.set(k, v);
  prepend(HOME, "import { HomeScreen as Other } from '../../../other/features/home';")(f);
});
caught('a screen without a test', 'missing-test', (f) => f.delete(HOME.replace('.tsx', '.test.tsx')));
caught('a test that checks nothing', 'missing-test', (f) => f.set(HOME.replace('.tsx', '.test.tsx'), "it('works', () => {});"));
caught('a skipped test', 'no-bypass', prepend(HOME.replace('.tsx', '.test.tsx'), "it.skip('later', () => {});"));
caught('a lint rule switched off', 'no-bypass', prepend(HOME, '// eslint-disable-next-line'));
caught('a hidden type error', 'no-bypass', prepend(HOME, '// @ts-ignore'));
caught('a file that is too long', 'file-size', (f) => f.set(HOME, f.get(HOME) + '\n'.repeat(210)));
caught('a feature that is too big', 'feature-size', prepend('products/demo/features/home/use-home.ts', `// ${'x'.repeat(130_000)}`));
caught('a file nobody uses', 'dead-code', (f) => f.set('products/demo/features/home/old.ts', 'export const old = 1;'));
caught('a feature that is not listed', 'product-shape', (f) => {
  for (const [k, v] of Object.entries(featureFiles({ product: 'demo', feature: 'budgets', Pascal: 'Budgets', camel: 'budgets' }))) f.set(k, v);
});
caught('building on an unfinished spec', 'spec-first', (f) => {
  for (const [k, v] of Object.entries(featureFiles({ product: 'demo', feature: 'budgets', Pascal: 'Budgets', camel: 'budgets' }))) f.set(k, v);
});
const SPEC = 'products/demo/features/home/SPEC.md';
caught('a feature without a spec', 'spec-first', (f) => f.delete(SPEC));
caught('a second feature with an unfinished spec', 'spec-first', (f) => {
  f.set('products/demo/SPEC.md', '# Demo');
  for (const [k, v] of Object.entries(featureFiles({ product: 'demo', feature: 'budgets', Pascal: 'Budgets', camel: 'budgets' }))) f.set(k, v);
});
caught('a spec without rules', 'spec-tests', (f) => f.set(SPEC, '# Home'));
caught('a rule without a test', 'spec-tests', (f) => f.set(SPEC, f.get(SPEC).replace('- R2', '- R3: When it rains, it says so.\n- R2')));
caught('the same rule twice', 'spec-tests', (f) => f.set(SPEC, f.get(SPEC).replace('- R2', '- R1: An older version.\n- R2')));
caught('a test for a rule that is gone', 'spec-tests', (f) => f.set(SPEC, f.get(SPEC).replace(/- R2.*\n/, '')));
caught('the same component in two features', 'promote-on-second-use', (f) => {
  f.set('products/demo/features/home/Badge.tsx', 'export const Badge = 1;');
  f.set('products/demo/features/budgets/Badge.tsx', 'export const Badge = 1;');
});
caught('a guide that grows', 'guide-size', (f) => f.set('AGENTS.md', 'line\n'.repeat(61)));
caught('an exception without a reason', 'exceptions', () => {}, { exceptions: [{ rule: 'raw-ui', file: HOME }] });
caught('an exception nobody needs', 'exceptions', () => {}, { exceptions: [{ rule: 'raw-ui', file: HOME, reason: 'old' }] });
test('an exception with a reason is honored and counted', () => {
  const files = base();
  prepend(HOME, "import { View } from 'react-native';")(files);
  const r = inspect({ files, config: { ...config, exceptions: [{ rule: 'raw-ui', file: HOME, reason: 'Map library needs it' }] } });
  assert.deepEqual([r.problems.length, r.exceptions], [0, 1]);
});
