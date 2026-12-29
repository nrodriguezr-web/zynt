import { fireEvent, render, screen } from '@testing-library/react-native';

import { CategoryStrip, type CategoryItem } from './CategoryStrip';

const items: CategoryItem[] = [
  { key: 'foryou', label: 'Para ti', icon: 'compass' },
  { key: 'tech', label: 'Tecnología', icon: 'code' },
];

it('marks the current category and changes it', async () => {
  const onChange = jest.fn();
  await render(<CategoryStrip items={items} current="foryou" label="Industrias" onChange={onChange} />);
  expect(screen.getByRole('tab', { name: 'Para ti', selected: true })).toBeTruthy();
  expect(screen.queryByRole('button')).toBeNull();
  await fireEvent.press(screen.getByRole('tab', { name: 'Tecnología', selected: false }));
  expect(onChange).toHaveBeenCalledWith('tech');
});

it('starts with Filters and says how many are on', async () => {
  const onPress = jest.fn();
  const strip = (count: number) => <CategoryStrip items={items} current="foryou" label="Industrias" onChange={jest.fn()} filters={{ text: 'Filtros', label: 'Todos los filtros', count, onPress }} />;
  await render(strip(0));
  expect(screen.queryByText('0')).toBeNull();
  await screen.rerender(strip(2));
  expect(screen.getByText('2')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Todos los filtros' }));
  expect(onPress).toHaveBeenCalledTimes(1);
});
