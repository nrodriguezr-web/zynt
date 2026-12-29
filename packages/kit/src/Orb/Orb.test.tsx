import { fireEvent, render, screen } from '@testing-library/react-native';

import { Orb } from './Orb';

it('has a name and opens the assistant', async () => {
  const onPress = jest.fn();
  await render(<Orb label="Preguntarle a Guía" onPress={onPress} />);
  await fireEvent.press(screen.getByRole('button', { name: 'Preguntarle a Guía' }));
  expect(onPress).toHaveBeenCalledTimes(1);
});
