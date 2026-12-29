import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo, Animated } from 'react-native';

import { TabBar, type TabItem } from './TabBar';

const items: TabItem[] = [
  { key: 'home', label: 'Inicio', icon: 'home' },
  { key: 'sessions', label: 'Sesiones', icon: 'calendar' },
  { key: 'you', label: 'Tú', icon: 'user' },
];
const bar = (current: string) => <TabBar items={items} current={current} label="Secciones" onPress={jest.fn()} />;
const layout = { nativeEvent: { layout: { x: 0, y: 0, width: 300, height: 56 } } };

// The kit listens once, from the first bar on screen, so this goes before every test.
let tellReduced: (reduced: boolean) => void = () => undefined;
jest.spyOn(AccessibilityInfo, 'addEventListener').mockImplementation((_event, handler) => {
  tellReduced = handler as unknown as typeof tellReduced;
  return { remove: jest.fn() } as unknown as ReturnType<typeof AccessibilityInfo.addEventListener>;
});

it('marks where I am and reports every tap, the current tab included', async () => {
  const onPress = jest.fn();
  await render(<TabBar items={items} current="home" label="Secciones" onPress={onPress} />);
  await fireEvent.press(screen.getByRole('tab', { name: 'Inicio', selected: true }));
  await fireEvent.press(screen.getByRole('tab', { name: 'Tú', selected: false }));
  expect(onPress.mock.calls).toEqual([['home'], ['you']]);
});

it('holds the Orb', async () => {
  const ask = jest.fn();
  await render(<TabBar items={items} current="home" label="Secciones" onPress={jest.fn()} orb={{ label: 'Preguntarle a Guía', onPress: ask }} />);
  await fireEvent.press(screen.getByRole('button', { name: 'Preguntarle a Guía' }));
  expect(ask).toHaveBeenCalledTimes(1);
});

it('slides the pill to the new tab', async () => {
  const spring = jest.spyOn(Animated, 'spring');
  await render(bar('home'));
  await fireEvent(screen.getByLabelText('Secciones'), 'layout', layout);
  expect(screen.getByTestId('tab-pill')).toHaveStyle({ width: 100 });
  await screen.rerender(bar('sessions'));
  expect(spring).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ toValue: 1 }));
  spring.mockRestore();
});

it('moves the pill at once when the phone asks for less motion', async () => {
  const spring = jest.spyOn(Animated, 'spring');
  await render(bar('home'));
  await fireEvent(screen.getByLabelText('Secciones'), 'layout', layout);
  await act(async () => tellReduced(true));
  await screen.rerender(bar('you'));
  expect(spring).not.toHaveBeenCalled();
  expect(screen.getByTestId('tab-pill')).toHaveStyle({ transform: [{ translateX: 200 }, { scale: 1 }] });
});
