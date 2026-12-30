import { AccessibilityInfo, StyleSheet, type ViewInstance } from 'react-native';

import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { AppHeader } from '../AppHeader/AppHeader';
import { takeOff, useFlight } from '../internal/flight';
import { Text } from '../Text/Text';
import { Screen } from './Screen';

const goBack = jest.fn();
const from = (key: string) => takeOff(key, { getBoundingClientRect: () => ({ top: 351 }) } as unknown as ViewInstance);
function Profile() {
  const flight = useFlight('ana', goBack);
  return <Screen flight={flight} lead={<Text>Ana</Text>} header={<AppHeader title="Ana" titleOnScroll onBack={flight.leave} backLabel="Volver" />}><Text>Sobre Ana</Text></Screen>;
}
const pass = (ms: number) => act(async () => jest.advanceTimersByTime(ms));
const back = () => fireEvent.press(screen.getByRole('button', { name: 'Volver', includeHiddenElements: true }));
beforeEach(() => {
  jest.useFakeTimers();
  goBack.mockClear();
});
afterEach(() => jest.useRealTimers());

it('flies the card in, and back before it closes, only once', async () => {
  from('ana');
  await render(<Profile />);
  await pass(1000);
  await back();
  await back();
  expect(goBack).not.toHaveBeenCalled();
  await pass(1000);
  expect(goBack).toHaveBeenCalledTimes(1);
});

it('does not move when the tapped card was another one', async () => {
  from('luis');
  await render(<Profile />);
  await back();
  expect(goBack).toHaveBeenCalledTimes(1);
});

it('puts the card first, over the rest', async () => {
  await render(<Profile />);
  expect(StyleSheet.flatten(screen.getByTestId('screen-lead').props.style).zIndex).toBe(1);
  expect(screen.getByTestId('screen-lead')).toHaveTextContent('Ana');
});

it('does not move when the phone asks for less motion', async () => {
  await render(<Profile />);
  const listen = AccessibilityInfo.addEventListener as unknown as jest.Mock;
  const tell = listen.mock.calls.find(([name]) => name === 'reduceMotionChanged')?.[1] as (on: boolean) => void;
  await act(async () => tell(true));
  await screen.unmount();
  from('ana');
  await render(<Profile />);
  await back();
  expect(goBack).toHaveBeenCalledTimes(1);
  await act(async () => tell(false));
});
