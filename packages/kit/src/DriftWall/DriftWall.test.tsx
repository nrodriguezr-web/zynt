import { AccessibilityInfo, Animated, StyleSheet } from 'react-native';

import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { DriftWall } from './DriftWall';

const hidden = { includeHiddenElements: true };
const cards = [
  { mark: 'MC', text: 'Abogada', tone: 'green' as const },
  { text: '¿Cómo entraste?' },
  { mark: 'AC', text: 'Diseñador', tone: 'blue' as const },
  { mark: 'SS', text: 'Ingeniera' },
];
async function open(width = 390) {
  await render(<DriftWall cards={cards} />);
  await fireEvent(screen.getByTestId('drift-wall', hidden), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width, height: 400 } } });
}
const lanes = () => screen.getAllByTestId('drift-lane', hidden);
afterEach(() => jest.restoreAllMocks());

it('deals the cards in three lanes, four when it is wide', async () => {
  await open();
  expect(lanes()).toHaveLength(3);
  expect(lanes()[0]).toHaveTextContent(/MCAbogadaSSIngeniera/);
  await screen.unmount();
  await open(700);
  expect(lanes()).toHaveLength(4);
});

it('is decoration for screen readers', async () => {
  await open();
  expect(screen.queryByText('Abogada')).toBeNull();
  expect(screen.getAllByText('Abogada', hidden).length).toBeGreaterThan(1);
});

it('drifts, and stays still when the phone asks for less motion', async () => {
  const loop = jest.spyOn(Animated, 'loop');
  await open();
  expect(loop).toHaveBeenCalledTimes(3);
  const listen = AccessibilityInfo.addEventListener as unknown as jest.Mock;
  const tell = listen.mock.calls.find(([name]) => name === 'reduceMotionChanged')?.[1] as (on: boolean) => void;
  await act(async () => tell(true));
  for (const lane of lanes()) expect(StyleSheet.flatten(lane.props.style).transform).toEqual([{ translateY: 0 }]);
  await screen.unmount();
  loop.mockClear();
  await open();
  expect(loop).not.toHaveBeenCalled();
  await act(async () => tell(false));
});
