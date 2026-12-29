import { fireEvent, render, screen } from '@testing-library/react-native';

import { Text } from '../Text/Text';
import { AppCard } from './AppCard';

it('shows its title and content', async () => {
  await render(
    <AppCard title="Gasto">
      <Text>Contenido</Text>
    </AppCard>,
  );
  expect(screen.getByRole('header', { name: 'Gasto' })).toBeTruthy();
  expect(screen.getByText('Contenido')).toBeTruthy();
});

it('is a button when it can be pressed', async () => {
  const onPress = jest.fn();
  await render(
    <AppCard label="Ver patrimonio" onPress={onPress}>
      <Text>Contenido</Text>
    </AppCard>,
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Ver patrimonio' }));
  expect(onPress).toHaveBeenCalledTimes(1);
});
