import { fireEvent, render, screen } from '@testing-library/react-native';

import { IconButton } from './IconButton';

it.each(['outline', 'circle'] as const)('%s has a name, runs its action and is at least 40 wide', async (variant) => {
  const onPress = jest.fn();
  await render(<IconButton icon="heart" label="Mentores guardados" variant={variant} onPress={onPress} />);
  const button = screen.getByRole('button', { name: 'Mentores guardados' });
  expect(button).toHaveStyle({ width: 40, height: 40 });
  await fireEvent.press(button);
  expect(onPress).toHaveBeenCalledTimes(1);
});
