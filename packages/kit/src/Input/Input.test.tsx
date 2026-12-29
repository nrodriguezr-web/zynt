import { fireEvent, render, screen } from '@testing-library/react-native';

import { Input } from './Input';

it('is found by its label and reports what is typed', async () => {
  const onChange = jest.fn();
  await render(<Input label="Monto" value="" onChange={onChange} kind="amount" />);
  await fireEvent.changeText(screen.getByLabelText('Monto'), '45000');
  expect(onChange).toHaveBeenCalledWith('45000');
});

it('shows the error in place of the hint', async () => {
  await render(<Input label="Correo" value="" onChange={jest.fn()} hint="Lo usamos para entrar" error="Escribe un correo completo" />);
  expect(screen.getByText('Escribe un correo completo')).toBeTruthy();
  expect(screen.queryByText('Lo usamos para entrar')).toBeNull();
});
