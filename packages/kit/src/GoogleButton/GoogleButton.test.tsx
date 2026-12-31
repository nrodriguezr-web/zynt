import { fireEvent, render, screen } from '@testing-library/react-native';

import { GoogleButton } from './GoogleButton';

it('runs its action and shows the logo', async () => {
  const onPress = jest.fn();
  await render(<GoogleButton onPress={onPress}>Continuar con Google</GoogleButton>);
  expect(screen.getByTestId('google-logo', { includeHiddenElements: true })).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Continuar con Google' }));
  expect(onPress).toHaveBeenCalledTimes(1);
});

it('ignores taps while loading', async () => {
  const onPress = jest.fn();
  await render(<GoogleButton loading onPress={onPress}>Continuar con Google</GoogleButton>);
  await fireEvent.press(screen.getByRole('button', { name: 'Continuar con Google' }));
  expect(onPress).not.toHaveBeenCalled();
});
