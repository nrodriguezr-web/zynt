import { createRef } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { fireEvent, render, screen } from '@testing-library/react-native';

import { themes } from '@lab/tokens';

import { Text } from '../Text/Text';
import { Screen, ScreenMark, type ScreenHandle } from './Screen';

it('shows the header, the content and the footer', async () => {
  await render(
    <Screen header={<Text>Arriba</Text>} footer={<Text>Abajo</Text>}>
      <Text>Contenido</Text>
    </Screen>,
  );
  for (const words of ['Arriba', 'Contenido', 'Abajo']) expect(screen.getByText(words)).toBeTruthy();
});

const hidden = { includeHiddenElements: true };
const roomBelow = () => StyleSheet.flatten(screen.getByTestId('screen-scroll').props.contentContainerStyle).paddingBottom;

it('has no glow and no extra room unless asked', async () => {
  await render(<Screen><Text>Contenido</Text></Screen>);
  expect(screen.queryByTestId('glow', hidden)).toBeNull();
  expect(roomBelow()).toBe(64);
  await screen.rerender(<Screen glow tabBar><Text>Contenido</Text></Screen>);
  expect(screen.getByTestId('glow', hidden)).toBeTruthy();
  expect(roomBelow()).toBe(112);
});

it('scrolls to the top and to a marked section', async () => {
  const ref = createRef<ScreenHandle>();
  await render(
    <Screen ref={ref}>
      <ScreenMark name="list"><Text>Mentores</Text></ScreenMark>
    </Screen>,
  );
  const { scrollTo } = (ScrollView as unknown as { prototype: { scrollTo: jest.Mock } }).prototype;
  await fireEvent(screen.getByTestId('mark-list'), 'layout', { nativeEvent: { layout: { x: 0, y: 408, width: 358, height: 900 } } });
  ref.current?.scrollToMark('nowhere');
  ref.current?.scrollToMark('list');
  ref.current?.scrollToTop();
  expect(scrollTo.mock.calls).toEqual([[{ y: 400, animated: true }], [{ y: 0, animated: true }]]);
});

it('paints the page light grey only when asked', async () => {
  const page = () => StyleSheet.flatten(screen.getByTestId('screen').props.style).backgroundColor;
  await render(<Screen><Text>Contenido</Text></Screen>);
  const white = page();
  await screen.rerender(<Screen soft><Text>Contenido</Text></Screen>);
  expect(page()).toBe(themes.lab.light.surfaceSoft);
  expect(white).toBe(themes.lab.light.page);
});
