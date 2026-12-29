import { fireEvent, render, screen } from '@testing-library/react-native';

import { FilterSheet, type FilterArea } from './FilterSheet';

const areas: FilterArea[] = [
  { key: 'help', label: 'Ayuda con', count: 1, options: [{ key: 'plan', label: 'Plan de carrera', count: 51, checked: true }, { key: 'cv', label: 'Revisión de CV', count: 47, checked: false }] },
  { key: 'price', label: 'Precio', pickOne: true, options: [{ key: 'any', label: 'Cualquiera', checked: true }, { key: '60', label: 'Hasta $60k', checked: false }] },
];
const setup = async () => {
  const on = { onToggle: jest.fn(), onClear: jest.fn(), onApply: jest.fn(), onClose: jest.fn() };
  await render(<FilterSheet open title="Filtros" areas={areas} clearLabel="Borrar todo" applyLabel="Ver 79 mentores" closeLabel="Cerrar" {...on} />);
  return on;
};

it('opens on the first area and turns its options on', async () => {
  const { onToggle } = await setup();
  expect(screen.getByRole('tab', { name: 'Ayuda con, 1', selected: true })).toBeTruthy();
  expect(screen.getByRole('checkbox', { name: 'Plan de carrera, 51', checked: true })).toBeTruthy();
  await fireEvent.press(screen.getByRole('checkbox', { name: 'Revisión de CV, 47' }));
  expect(onToggle).toHaveBeenCalledWith('help', 'cv');
});

it('changes area, and Price is pick-one', async () => {
  const { onToggle } = await setup();
  await fireEvent.press(screen.getByRole('tab', { name: 'Precio' }));
  expect(screen.queryByRole('checkbox')).toBeNull();
  await fireEvent.press(screen.getByRole('radio', { name: 'Hasta $60k', checked: false }));
  expect(onToggle).toHaveBeenCalledWith('price', '60');
});

it('clears, applies and closes', async () => {
  const { onClear, onApply, onClose } = await setup();
  await fireEvent.press(screen.getByRole('button', { name: 'Borrar todo' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Ver 79 mentores' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Cerrar' }));
  for (const done of [onClear, onApply, onClose]) expect(done).toHaveBeenCalledTimes(1);
});
