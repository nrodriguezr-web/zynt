import { fireEvent, render, screen } from '@testing-library/react-native';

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
