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

it('opens the keyboard with the screen and submits from it without closing it', async () => {
  const onSubmit = jest.fn();
  await render(<Input label="Correo" kind="email" value="ana@correo.com" onChange={jest.fn()} focusOnOpen onSubmit={onSubmit} />);
  const field = screen.getByLabelText('Correo');
  expect(field.props).toMatchObject({ autoFocus: true, blurOnSubmit: false, returnKeyType: 'go' });
  await fireEvent(field, 'submitEditing');
  expect(onSubmit).toHaveBeenCalledTimes(1);
});

it('lets the phone fill in the email', async () => {
  await render(<Input label="Correo" kind="email" value="" onChange={jest.fn()} />);
  expect(JSON.stringify(screen.getByLabelText('Correo').props)).toMatch(/"(textContentType|autoComplete)":"email/);
});
