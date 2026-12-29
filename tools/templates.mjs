// What the generators write. Every screen is born with a test and without a style file.
const json = (v) => `${JSON.stringify(v, null, 2)}\n`;

export const themeFile = (name) => `import { createTheme } from '../create-theme';

// Change only what makes this brand different. The theme test checks that text stays readable.
export const ${name} = createTheme({
  light: {},
  dark: {},
});
`;

export function featureFiles({ product, feature, Pascal, camel }) {
  const dir = `products/${product}/features/${feature}`;
  return {
    [`${dir}/SPEC.md`]: `# ${Pascal.replace(/([a-z])([A-Z])/g, '$1 $2')}

Purpose: TODO: what people can do here, and why it matters.

## Rules

- R1: When there are items, each one is a row.
- R2: When there are no items, the list is empty.

## Out

- TODO: what this feature does not do.

## Decisions

None yet.
`,
    [`${dir}/index.ts`]: `export { ${Pascal}Screen } from './${Pascal}Screen';\n`,
    [`${dir}/${feature}.source.ts`]: `// Where the data comes from. Sample data until the prototype is approved.
export interface ${Pascal}Data {
  items: { id: string; name: string; amount: number }[];
}

export function load${Pascal}(): ${Pascal}Data {
  return { items: [{ id: '1', name: 'Ejemplo', amount: 3 }] };
}
`,
    [`${dir}/${feature}.adapter.ts`]: `import type { ${Pascal}Data } from './${feature}.source';

export interface ${Pascal}View {
  rows: { id: string; title: string; end: string }[];
}

/** Turns raw data into what the screen shows. Pure: same input, same output. */
export function to${Pascal}View(data: ${Pascal}Data): ${Pascal}View {
  return { rows: data.items.map((item) => ({ id: item.id, title: item.name, end: String(item.amount) })) };
}
`,
    [`${dir}/${feature}.adapter.test.ts`]: `import { to${Pascal}View } from './${feature}.adapter';

it('R1: turns each item into a row', () => {
  const view = to${Pascal}View({ items: [{ id: '1', name: 'Uno', amount: 7 }] });
  expect(view.rows).toEqual([{ id: '1', title: 'Uno', end: '7' }]);
});

it('R2: handles no items', () => {
  expect(to${Pascal}View({ items: [] }).rows).toEqual([]);
});
`,
    [`${dir}/use-${feature}.ts`]: `import { useMemo } from 'react';

import { to${Pascal}View } from './${feature}.adapter';
import { load${Pascal} } from './${feature}.source';

export function use${Pascal}() {
  return useMemo(() => to${Pascal}View(load${Pascal}()), []);
}
`,
    [`${dir}/${Pascal}Screen.tsx`]: `import { AppCard, AppHeader, List, ListRow, Screen } from '@lab/kit';

import { use${Pascal} } from './use-${feature}';

export function ${Pascal}Screen() {
  const ${camel} = use${Pascal}();
  return (
    <Screen header={<AppHeader title="${Pascal.replace(/([a-z])([A-Z])/g, '$1 $2')}" />}>
      <AppCard>
        <List>
          {${camel}.rows.map((row) => (
            <ListRow key={row.id} title={row.title} end={row.end} />
          ))}
        </List>
      </AppCard>
    </Screen>
  );
}
`,
    [`${dir}/${Pascal}Screen.test.tsx`]: `import { render, screen } from '@testing-library/react-native';

import { ${Pascal}Screen } from './${Pascal}Screen';

it('R1: shows its rows', async () => {
  await render(<${Pascal}Screen />);
  expect(screen.getByText('Ejemplo')).toBeTruthy();
});
`,
  };
}

export function productFiles({ slug, name, today, theme }) {
  const dir = `products/${slug}`;
  const deps = ['@expo/metro-runtime', 'expo', 'expo-constants', 'expo-font', 'expo-linking', 'expo-router', 'expo-status-bar', 'react', 'react-dom', 'react-native', 'react-native-safe-area-context', 'react-native-screens', 'react-native-svg', 'react-native-web'];
  return {
    [`${dir}/package.json`]: json({
      name: `@product/${slug}`,
      version: '0.1.0',
      private: true,
      main: 'expo-router/entry',
      scripts: { start: 'expo start', web: 'expo start --web', ios: 'expo start --ios', android: 'expo start --android', 'build:web': 'expo export --platform web' },
      dependencies: { '@zynt/blocks': 'workspace:*', '@lab/kit': 'workspace:*', ...Object.fromEntries(deps.map((d) => [d, 'catalog:'])) },
    }),
    [`${dir}/app.json`]: json({
      expo: { name, slug, scheme: slug, version: '0.1.0', orientation: 'portrait', userInterfaceStyle: 'automatic', web: { bundler: 'metro', output: 'single' }, plugins: ['expo-router', 'expo-font'] },
    }),
    [`${dir}/tsconfig.json`]: json({ extends: '../../tsconfig.json', include: ['**/*.ts', '**/*.tsx'] }),
    [`${dir}/product.config.ts`]: `import { defineProduct } from '@lab/kit';

export const product = defineProduct({
  name: '${name.replace(/'/g, "\\'")}',
  slug: '${slug}',
  theme: '${theme}',
  features: ['home'],
});
`,
    [`${dir}/app/_layout.tsx`]: `import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { LabProvider, useLabFonts } from '@lab/kit';

import { product } from '../product.config';

export default function Layout() {
  const ready = useLabFonts();
  if (!ready) return null;
  return (
    <LabProvider theme={product.theme}>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }} />
    </LabProvider>
  );
}
`,
    [`${dir}/app/index.tsx`]: `import { HomeScreen } from '../features/home';\n\nexport default HomeScreen;\n`,
    [`${dir}/SPEC.md`]: `# ${name}

- Started: ${today}
- First real user: -

## In one sentence

TODO: For <who>, ${name} is the way to <job>, unlike <what they use today>.

## The three screens

1. TODO
2. TODO
3. TODO

## Out of scope

- TODO

## It works when

- TODO: 5 real people finish the job without help.
`,
  };
}

export function componentFiles({ name, about }) {
  const dir = `packages/kit/src/${name}`;
  return {
    [`${dir}/${name}.tsx`]: `import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { space } from '@lab/tokens';

export interface ${name}Props {
  children: ReactNode;
}

/** ${about} */
export function ${name}({ children }: ${name}Props) {
  return <View style={styles.base}>{children}</View>;
}

const styles = StyleSheet.create({
  base: { gap: space.sm },
});
`,
    [`${dir}/${name}.test.tsx`]: `import { render, screen } from '@testing-library/react-native';

import { Text } from '../Text/Text';
import { ${name} } from './${name}';

it('shows its content', async () => {
  await render(
    <${name}>
      <Text>Contenido</Text>
    </${name}>,
  );
  expect(screen.getByText('Contenido')).toBeTruthy();
});
`,
  };
}
