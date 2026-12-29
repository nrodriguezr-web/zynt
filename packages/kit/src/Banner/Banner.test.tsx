import { fireEvent, render, screen } from '@testing-library/react-native';

import { Banner } from './Banner';

it.each(['app', 'purple'] as const)('in %s the whole card is the button', async (tone) => {
  const onPress = jest.fn();
  await render(<Banner icon="users" title="Habla con quien ya está ahí" tone={tone} onPress={onPress}>Videollamada 1:1</Banner>);
  const card = screen.getByRole('button', { name: 'Habla con quien ya está ahí. Videollamada 1:1' });
  expect(card).toHaveStyle({ minHeight: 112 });
  await fireEvent.press(card);
  expect(onPress).toHaveBeenCalledTimes(1);
});
