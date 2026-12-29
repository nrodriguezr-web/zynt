import { fireEvent, render, screen } from '@testing-library/react-native';

import { Search } from './Search';

const words = { placeholder: 'Encuentra tu mentor', label: 'Busca mentores', clearLabel: 'Borrar búsqueda' };
const placeholder = () => screen.queryByText('Encuentra tu mentor', { includeHiddenElements: true });

it('reports what is typed', async () => {
  const onChange = jest.fn();
  await render(<Search {...words} value="" onChange={onChange} />);
  expect(placeholder()?.props).toMatchObject({ numberOfLines: 1, adjustsFontSizeToFit: true });
  expect(screen.queryByRole('button')).toBeNull();
  await fireEvent.changeText(screen.getByLabelText('Busca mentores'), 'nubank');
  expect(onChange).toHaveBeenCalledWith('nubank');
});

it('swaps the placeholder for a button that clears it', async () => {
  const onChange = jest.fn();
  await render(<Search {...words} value="nubank" onChange={onChange} />);
  expect(placeholder()).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Borrar búsqueda' }));
  expect(onChange).toHaveBeenCalledWith('');
});
