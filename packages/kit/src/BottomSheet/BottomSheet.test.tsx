import { fireEvent, render, screen } from '@testing-library/react-native';

import { Text } from '../Text/Text';
import { BottomSheet } from './BottomSheet';

it('shows its content only while open', async () => {
  await render(
    <BottomSheet open={false} title="Detalle" onClose={jest.fn()}>
      <Text>Contenido</Text>
    </BottomSheet>,
  );
  expect(screen.queryByText('Contenido')).toBeNull();
});

it('closes from its button', async () => {
  const onClose = jest.fn();
  await render(
    <BottomSheet open title="Detalle" onClose={onClose} closeLabel="Cerrar">
      <Text>Contenido</Text>
    </BottomSheet>,
  );
  expect(screen.getByText('Contenido')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Cerrar' }));
  expect(onClose).toHaveBeenCalledTimes(1);
});
