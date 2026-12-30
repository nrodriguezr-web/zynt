import { Animated } from 'react-native';

import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { ScrollContext } from '../internal/scroll';
import { AppHeader } from './AppHeader';

it('goes back', async () => {
  const onBack = jest.fn();
  await render(<AppHeader title="Gasto" onBack={onBack} backLabel="Volver" />);
  await fireEvent.press(screen.getByRole('button', { name: 'Volver' }));
  expect(onBack).toHaveBeenCalledTimes(1);
});

it('has no back button on the first screen', async () => {
  await render(<AppHeader brand="Plata" />);
  expect(screen.getByRole('header', { name: 'Plata' })).toBeTruthy();
  expect(screen.queryByRole('button')).toBeNull();
});

it('hides a title that repeats what is under it until the page scrolls', async () => {
  const y = new Animated.Value(0);
  await render(<ScrollContext.Provider value={y}><AppHeader title="Mariana" titleOnScroll /></ScrollContext.Provider>);
  const title = () => screen.getByTestId('header-title', { includeHiddenElements: true });
  expect(title()).toHaveStyle({ opacity: 0 });
  await act(async () => y.setValue(200));
  expect(title()).toHaveStyle({ opacity: 1 });
});
