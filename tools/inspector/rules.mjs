// Zynt's own rules. Pure functions: they read a map of files and return problems.
import path from 'node:path';
import ts from 'typescript';
import { rawValuesOf } from './raw-values.mjs';

const CODE = /\.(ts|tsx)$/;
const TEST = /\.test\.(ts|tsx)$/;
const COLOR = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3})(?![0-9a-z])|\b(?:rgb|hsl)a?\(/i;
const BYPASS = /eslint-disable|@ts-ignore|@ts-expect-error|@ts-nocheck/;

export const isTest = (file) => TEST.test(file);
export const isGenerated = (file) => file.endsWith('/generated.ts');
export const tokensOf = (text) => Math.ceil(text.length / 4);

/** Where a file lives decides which rules apply to it. */
export function zoneOf(file) {
  const p = file.split('/');
  if (p[0] === 'packages') return { zone: p[1] };
  if (p[0] !== 'products') return { zone: 'other' };
  const product = p[1];
  if (p[2] === 'app') return { zone: 'route', product };
  if (p[2] === 'features') return { zone: 'feature', product, feature: p[3] };
  if (p[2] === 'shared') return { zone: 'shared', product };
  return { zone: 'config', product };
}
const isProduct = (z) => Boolean(z.product);
const isScreenCode = (z) => isProduct(z) || z.zone === 'blocks';

export function parse(file, text) {
  return ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
}
function walk(node, visit) {
  visit(node);
  ts.forEachChild(node, (child) => walk(child, visit));
}

/** Every way to pull code in: import, export from, import(), require(). */
export function importsOf(source) {
  const found = [];
  const add = (node, spec, names, typeOnly = false) => found.push({ spec, names, typeOnly, line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1 });
  walk(source, (n) => {
    if (ts.isImportDeclaration(n) && ts.isStringLiteral(n.moduleSpecifier)) {
      const c = n.importClause;
      const names = [];
      if (c?.name) names.push('*');
      if (c?.namedBindings) {
        if (ts.isNamespaceImport(c.namedBindings)) names.push('*');
        else names.push(...c.namedBindings.elements.map((e) => (e.propertyName ?? e.name).text));
      }
      add(n, n.moduleSpecifier.text, names, Boolean(c?.isTypeOnly));
    } else if (ts.isExportDeclaration(n) && n.moduleSpecifier && ts.isStringLiteral(n.moduleSpecifier)) {
      const names = n.exportClause && ts.isNamedExports(n.exportClause) ? n.exportClause.elements.map((e) => (e.propertyName ?? e.name).text) : ['*'];
      add(n, n.moduleSpecifier.text, names);
    } else if (ts.isCallExpression(n) && n.arguments[0] && ts.isStringLiteralLike(n.arguments[0])) {
      const dynamic = n.expression.kind === ts.SyntaxKind.ImportKeyword;
      const required = ts.isIdentifier(n.expression) && n.expression.text === 'require';
      if (dynamic || required) add(n, n.arguments[0].text, ['*']);
    }
  });
  return found;
}

const PACKAGE_ENTRY = { '@lab/tokens': 'packages/tokens/src/index.ts', '@lab/kit': 'packages/kit/src/index.ts', '@zynt/blocks': 'packages/blocks/src/index.ts' };
export function resolveImport(from, spec, files) {
  if (PACKAGE_ENTRY[spec]) return PACKAGE_ENTRY[spec];
  if (!spec.startsWith('.')) return null;
  const base = path.posix.join(path.posix.dirname(from), spec);
  const tries = [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`, `${base}/index.tsx`];
  return tries.find((t) => files.has(t)) ?? base;
}
const allowed = (spec, list) => list.some((a) => spec === a || spec.startsWith(`${a}/`));

function checkImports(ctx, file, source, z) {
  const { files, config, report } = ctx;
  for (const { spec, names, typeOnly, line } of importsOf(source)) {
    const at = (rule, message) => report(rule, file, message, line);
    const target = resolveImport(file, spec, files);
    const local = spec.startsWith('.');

    if (isScreenCode(z)) {
      if (spec === 'react-native') {
        const bad = names.filter((n) => !config.reactNativeAllowed.includes(n));
        if (bad.length) at('raw-ui', `${bad.join(', ')} from react-native. UI comes from @lab/kit. Missing a piece? Run pnpm add-component.`);
        continue;
      }
      if (!local) {
        const list = [...config.allowedPackages[isProduct(z) ? 'products' : 'blocks'], ...(isTest(file) ? config.allowedPackages.tests : [])];
        if (!allowed(spec, list)) at('unknown-package', `"${spec}" is not an approved package. Ask before adding it to zynt.config.json.`);
        else if (/^@(lab|zynt)\/[^/]+\//.test(spec)) at('import-direction', `Import from "${spec.split('/').slice(0, 2).join('/')}", not from its inside.`);
      }
    }
    if (!isScreenCode(z) && /^@(lab|zynt)\//.test(spec)) {
      const ok = { tokens: [], kit: ['@lab/tokens'] }[z.zone] ?? [];
      if (!ok.includes(spec)) at('import-direction', `${z.zone} cannot import ${spec}. Imports only point down: products, blocks, kit, tokens.`);
    }
    if (!local) continue;

    const t = zoneOf(target);
    const samePackage = !isProduct(z) && !isProduct(t) && t.zone === z.zone;
    if (samePackage) continue;
    if (!isProduct(z) || !isProduct(t)) at('import-direction', `"${spec}" leaves its package. Import by package name.`);
    else if (t.product !== z.product) at('import-direction', `Products never import each other. Shared code belongs in packages/blocks.`);
    else if (t.zone === 'feature' && (z.zone !== 'feature' || t.feature !== z.feature)) {
      if (z.zone === 'feature') at('import-direction', `Features never import each other. Compose them in app/, or move pure logic to shared/.`);
      else if (z.zone === 'shared') at('import-direction', `shared/ cannot import a feature.`);
      else if (target !== `products/${t.product}/features/${t.feature}/index.ts`) at('import-direction', `Import the feature from its index: features/${t.feature}.`);
    } else if (z.zone === 'feature' && t.zone === 'route') at('import-direction', `A feature cannot import a route.`);

    if (z.zone === 'feature' && !isTest(file) && !typeOnly) {
      const layer = target.match(/\.(source|adapter)\.ts$/)?.[1];
      if (layer && file.endsWith('.tsx')) at('data-path', `Screens read data through their hook, not from the ${layer}. Path: source, adapter, hook, screen.`);
      if (layer === 'source' && file.endsWith('.adapter.ts')) at('data-path', `Adapters are pure. Import only types from the source.`);
    }
  }
}

function checkSyntax(ctx, file, source, z) {
  const lineOf = (n) => source.getLineAndCharacterOfPosition(n.getStart(source)).line + 1;
  walk(source, (n) => {
    if (isScreenCode(z)) {
      if (ts.isJsxAttribute(n)) {
        const name = n.name.getText(source);
        const word = n.initializer && ts.isStringLiteral(n.initializer); // style="auto" on expo-status-bar is a setting, not a look
        if (name === 'className' || (/style$/i.test(name) && !word)) ctx.report('no-style', file, `"${name}" on a component. Use a kit prop, or change the kit.`, lineOf(n));
      }
      if ((ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)) && /^[a-z]/.test(n.tagName.getText(source))) {
        ctx.report('raw-ui', file, `<${n.tagName.getText(source)}> is raw UI. Use @lab/kit.`, lineOf(n));
      }
    }
    const literal = ts.isStringLiteralLike(n) || ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n);
    if (literal && z.zone !== 'tokens' && COLOR.test(n.text)) ctx.report('no-raw-color', file, `Hardcoded color "${n.text}". Colors live in packages/tokens.`, lineOf(n));
    if (!isTest(file) && (z.zone === 'kit' || isScreenCode(z))) {
      for (const raw of rawValuesOf(n, z.zone === 'kit')) ctx.report(raw.rule, file, raw.message, lineOf(raw.node));
    }
    if (isTest(file) && ts.isPropertyAccessExpression(n) && ['skip', 'only', 'todo'].includes(n.name.text) && /^(it|test|describe)$/.test(n.expression.getText(source))) {
      ctx.report('no-bypass', file, `${n.getText(source)} turns tests off.`, lineOf(n));
    }
  });
}

function checkFile(ctx, file, text) {
  const z = zoneOf(file);
  if (z.zone === 'other' || isGenerated(file)) return;
  const lines = text.split('\n');
  const max = ctx.config.limits.maxLinesPerFile;
  if (lines.length > max + 1) ctx.report('file-size', file, `${lines.length} lines, the limit is ${max}. Split it.`);
  lines.forEach((l, i) => BYPASS.test(l) && ctx.report('no-bypass', file, `"${l.match(BYPASS)[0]}" hides a problem. Fix the cause.`, i + 1));
  if (z.zone === 'shared' && file.endsWith('.tsx')) ctx.report('raw-ui', file, 'shared/ holds pure logic only. UI goes in the kit, a block or a feature.');
  const source = parse(file, text);
  checkImports(ctx, file, source, z);
  checkSyntax(ctx, file, source, z);
  if (isTest(file) && !/\bexpect\(/.test(text)) ctx.report('missing-test', file, 'This test checks nothing. Add an expect().');
}

function checkTests(ctx) {
  for (const file of ctx.files.keys()) {
    if (!CODE.test(file) || isTest(file)) continue;
    const z = zoneOf(file);
    const needs =
      (z.zone === 'feature' && /(\.adapter\.ts|Screen\.tsx)$/.test(file)) ||
      (z.zone === 'shared' && file.endsWith('.ts')) ||
      ((z.zone === 'kit' || z.zone === 'blocks') && file.endsWith('.tsx') && !file.includes('/internal/'));
    if (needs && !ctx.files.has(file.replace(/\.(tsx?)$/, '.test.$1'))) ctx.report('missing-test', file, `Needs ${path.posix.basename(file).replace(/\.(tsx?)$/, '.test.$1')} beside it.`);
  }
}

export function registeredFeatures(text) {
  let names = null;
  walk(parse('product.config.ts', text), (n) => {
    if (ts.isPropertyAssignment(n) && n.name.getText() === 'features' && ts.isArrayLiteralExpression(n.initializer)) {
      names = n.initializer.elements.filter(ts.isStringLiteral).map((e) => e.text);
    }
  });
  return names;
}

function checkProducts(ctx) {
  const products = new Map();
  const components = new Map();
  for (const [file, text] of ctx.files) {
    const z = zoneOf(file);
    if (!z.product) continue;
    const p = products.get(z.product) ?? products.set(z.product, new Map()).get(z.product);
    if (z.zone !== 'feature' || !file.split('/')[4]) continue;
    p.set(z.feature, (p.get(z.feature) ?? 0) + (isTest(file) || !CODE.test(file) ? 0 : tokensOf(text)));
    if (file.endsWith('.tsx') && !isTest(file)) {
      const name = path.posix.basename(file, '.tsx');
      const list = components.get(name) ?? components.set(name, []).get(name);
      list.push(file);
    }
  }
  for (const [name, list] of components) {
    if (list.length < 2 || name.endsWith('Screen')) continue;
    ctx.report('promote-on-second-use', list[1], `${name} already exists in ${list[0]}. Second use: move it to packages/blocks or the kit.`);
  }
  for (const [product, features] of products) {
    const configFile = `products/${product}/product.config.ts`;
    const specFile = `products/${product}/SPEC.md`;
    const listed = ctx.files.has(configFile) ? registeredFeatures(ctx.files.get(configFile)) : null;
    if (!listed) ctx.report('product-shape', configFile, 'Missing, or has no features list. Create products with pnpm new-product.');
    for (const [feature, size] of features) {
      if (listed && !listed.includes(feature)) ctx.report('product-shape', configFile, `Feature "${feature}" exists but is not listed.`);
      if (!ctx.files.has(`products/${product}/features/${feature}/index.ts`)) ctx.report('product-shape', `products/${product}/features/${feature}/index.ts`, 'Every feature has one public index.ts.');
      const cap = ctx.config.limits.maxTokensPerFeature;
      if (size > cap) ctx.report('feature-size', `products/${product}/features/${feature}`, `~${size} tokens, the limit is ${cap}. Split the feature.`);
    }
    for (const f of listed ?? []) if (!features.has(f)) ctx.report('product-shape', configFile, `Feature "${f}" is listed but does not exist.`);
    if (!ctx.files.has(specFile)) ctx.report('spec-first', specFile, 'Every product starts with a spec.');
    else if (features.size > 1 && /TODO/.test(ctx.files.get(specFile))) ctx.report('spec-first', specFile, 'Finish the spec before building past the first feature.');
    checkFeatureSpecs(ctx, product, features);
  }
}

/** A feature's SPEC.md says how it works today. Each rule (R1, R2...) has a test named after it. */
function checkFeatureSpecs(ctx, product, features) {
  for (const feature of features.keys()) {
    const dir = `products/${product}/features/${feature}/`;
    const file = `${dir}SPEC.md`;
    const text = ctx.files.get(file);
    if (!text) {
      ctx.report('spec-first', file, 'Every feature has a spec.');
      continue;
    }
    if (features.size > 1 && /TODO/.test(text)) ctx.report('spec-first', file, 'Finish the spec of this feature. It still says TODO.');
    const rules = [...text.matchAll(/^- (R\d+):/gm)].map((m) => m[1]);
    const tests = [...ctx.files].filter(([f]) => f.startsWith(dir) && isTest(f)).map(([, t]) => t).join('\n');
    const tested = new Set([...tests.matchAll(/['"`](R\d+):/g)].map((m) => m[1]));
    if (!rules.length) ctx.report('spec-tests', file, 'It has no rules. Write them as "- R1: When..., ...".');
    rules.forEach((r, i) => {
      if (rules.indexOf(r) !== i) ctx.report('spec-tests', file, `${r} is there twice. Keep only how it works today.`);
      else if (!tested.has(r)) ctx.report('spec-tests', file, `${r} has no test. Name one '${r}: ...'.`);
    });
    for (const r of tested) if (!rules.includes(r)) ctx.report('spec-tests', file, `A test names ${r}, but the spec does not have it.`);
  }
}

export function graphFrom(entries, files) {
  const seen = new Set();
  const queue = entries.filter((e) => files.has(e));
  while (queue.length) {
    const file = queue.pop();
    if (seen.has(file)) continue;
    seen.add(file);
    for (const { spec } of importsOf(parse(file, files.get(file)))) {
      const target = resolveImport(file, spec, files);
      if (target && files.has(target)) queue.push(target);
    }
  }
  return seen;
}

function checkDeadFiles(ctx) {
  const code = [...ctx.files.keys()].filter((f) => CODE.test(f) && !isTest(f) && zoneOf(f).zone !== 'other');
  const entries = code.filter((f) => ['route', 'config'].includes(zoneOf(f).zone) || /^packages\/[^/]+\/src\/index\.ts$/.test(f));
  const alive = graphFrom(entries, ctx.files);
  for (const f of code) if (!alive.has(f)) ctx.report('dead-code', f, 'Nothing uses this file. Wire it in or delete it.');
}

function checkGuides(ctx) {
  const max = ctx.config.limits.maxLinesPerGuide;
  for (const [file, text] of ctx.files) {
    if (path.posix.basename(file) !== 'AGENTS.md') continue;
    const n = text.trimEnd().split('\n').length;
    if (n > max) ctx.report('guide-size', file, `${n} lines, the limit is ${max}. If a tool can check it, make it a rule. If it is a procedure, make it a skill.`);
  }
}

/** Runs every rule. files: Map of repo path to text. Returns { problems, exceptions }. */
export function inspect({ files, config }) {
  const all = [];
  const report = (rule, file, message, line) => all.push({ rule, file, line, message });
  const ctx = { files, config, report };
  for (const [file, text] of files) if (CODE.test(file)) checkFile(ctx, file, text);
  checkTests(ctx);
  checkProducts(ctx);
  checkDeadFiles(ctx);
  checkGuides(ctx);

  const used = new Set();
  const problems = all.filter((p) => {
    const i = config.exceptions.findIndex((e) => e.rule === p.rule && e.file === p.file && e.reason);
    if (i < 0) return true;
    used.add(i);
    return false;
  });
  config.exceptions.forEach((e, i) => {
    if (!e.reason) problems.push({ rule: 'exceptions', file: 'zynt.config.json', message: `The exception for ${e.file} has no reason.` });
    else if (!used.has(i)) problems.push({ rule: 'exceptions', file: 'zynt.config.json', message: `The exception for ${e.file} (${e.rule}) is no longer needed. Remove it.` });
  });
  return { problems, exceptions: used.size };
}
