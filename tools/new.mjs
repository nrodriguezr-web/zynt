// pnpm new-product <slug> "<Name>"   pnpm new-feature <product> <feature>   pnpm add-component <Name> "<what it is for>"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { root } from './files.mjs';
import { componentFiles, featureFiles, productFiles, themeFile } from './templates.mjs';

const [kind, ...args] = process.argv.slice(2);
const at = (p) => path.join(root, p);
const stop = (message) => {
  console.error(message);
  process.exit(1);
};
const camel = (s) => s.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
const pascal = (s) => camel(s).replace(/^./, (c) => c.toUpperCase());
const KEBAB = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/;

function write(files) {
  for (const f of Object.keys(files)) if (existsSync(at(f))) stop(`${f} already exists. Nothing was written.`);
  for (const [f, text] of Object.entries(files)) {
    mkdirSync(path.dirname(at(f)), { recursive: true });
    writeFileSync(at(f), text);
    console.log(`  + ${f}`);
  }
}
function edit(file, change) {
  const before = readFileSync(at(file), 'utf8');
  const after = change(before);
  if (after === before) stop(`Could not update ${file}. Update it by hand.`);
  writeFileSync(at(file), after);
  console.log(`  ~ ${file}`);
}
const names = (feature) => ({ feature, Pascal: pascal(feature), camel: camel(feature) });

if (kind === 'product') {
  const [slug, name] = args;
  if (!KEBAB.test(slug ?? '') || !name) stop('Usage: pnpm new-product <slug> "<Name>"   e.g. pnpm new-product mentu "Mentu"');
  if (existsSync(at(`products/${slug}`))) stop(`products/${slug} already exists.`);
  const today = new Date().toLocaleDateString('sv-SE');
  const theme = `packages/tokens/src/themes/${slug}.ts`;
  const newTheme = !existsSync(at(theme));
  write({ ...productFiles({ slug, name, today, theme: camel(slug) }), ...featureFiles({ product: slug, ...names('home') }), ...(newTheme ? { [theme]: themeFile(camel(slug)) } : {}) });
  if (newTheme) {
    edit('packages/tokens/src/themes/index.ts', (t) =>
      t.replace(/(import .*;\n)(?!import)/, `$1import { ${camel(slug)} } from './${slug}';\n`).replace(/\n};/, `\n  ${camel(slug)},\n};`));
  }
  console.log(`\nNext: pnpm install, then write products/${slug}/SPEC.md before any code.`);
} else if (kind === 'feature') {
  const [product, feature] = args;
  if (!KEBAB.test(product ?? '') || !KEBAB.test(feature ?? '')) stop('Usage: pnpm new-feature <product> <feature>   e.g. pnpm new-feature plata budgets');
  const config = `products/${product}/product.config.ts`;
  if (!existsSync(at(config))) stop(`There is no product "${product}".`);
  if (/TODO/.test(readFileSync(at(`products/${product}/SPEC.md`), 'utf8'))) stop(`Finish products/${product}/SPEC.md first. It still says TODO.`);
  const n = names(feature);
  write({
    ...featureFiles({ product, ...n }),
    [`products/${product}/app/${feature}.tsx`]: `import { ${n.Pascal}Screen } from '../features/${feature}';\n\nexport default ${n.Pascal}Screen;\n`,
  });
  edit(config, (t) => t.replace(/features: \[([^\]]*)\]/, (_, list) => `features: [${list.trim().replace(/,$/, '')}, '${feature}']`));
} else if (kind === 'component') {
  const [name, about] = args;
  if (!/^[A-Z][A-Za-z0-9]+$/.test(name ?? '') || !about) stop('Usage: pnpm add-component <Name> "<what it is for>"   e.g. pnpm add-component Stat "One number with its label."');
  if (existsSync(at(`packages/kit/src/${name}`))) stop(`${name} is already in the kit.`);
  write(componentFiles({ name, about }));
  edit('packages/kit/src/index.ts', (t) => {
    const lines = t.split('\n');
    const stars = [...lines.filter((l) => l.startsWith('export * from')), `export * from './${name}/${name}';`].sort();
    const rest = lines.filter((l) => !l.startsWith('export * from'));
    return [rest[0], ...stars, ...rest.slice(1)].join('\n');
  });
  spawnSync(process.execPath, [at('tools/catalog.mjs')], { stdio: 'inherit' });
} else stop('Use pnpm new-product, pnpm new-feature or pnpm add-component.');
