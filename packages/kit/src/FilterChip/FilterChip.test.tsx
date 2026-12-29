import { fireEvent, render, screen } from '@testing-library/react-native';

import { FilterChip } from './FilterChip';

it('is removed by tapping anywhere on it', async () => {
  const onRemove = jest.fn();
  await render(<FilterChip label="Quitar Plan de carrera" onRemove={onRemove}>Plan de carrera</FilterChip>);
  expect(screen.getByText('Plan de carrera')).toBeTruthy();
  const chip = screen.getByRole('button', { name: 'Quitar Plan de carrera' });
  expect(chip).toHaveStyle({ height: 40 });
  await fireEvent.press(chip);
  expect(onRemove).toHaveBeenCalledTimes(1);
});
