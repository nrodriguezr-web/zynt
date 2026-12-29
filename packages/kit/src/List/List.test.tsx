import { fireEvent, render, screen } from '@testing-library/react-native';

import { List, ListRow } from './List';

it('shows each row with its value', async () => {
  await render(
    <List>
      <ListRow title="Mercado" subtitle="Hoy" end="−$ 84.000" />
      <ListRow title="Nómina" end="$ 5.200.000" />
    </List>,
  );
  expect(screen.getByText('Mercado')).toBeTruthy();
  expect(screen.getByText('$ 5.200.000')).toBeTruthy();
});

it('is a button only when it can be pressed', async () => {
  const onPress = jest.fn();
  await render(<ListRow title="Mercado" end="−$ 84.000" onPress={onPress} />);
  await fireEvent.press(screen.getByRole('button', { name: 'Mercado, −$ 84.000' }));
  expect(onPress).toHaveBeenCalledTimes(1);
});
