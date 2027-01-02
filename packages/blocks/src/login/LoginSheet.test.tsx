import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { LoginSheet } from './LoginSheet';
import { pretendAuth } from './pretend';

const onDone = jest.fn();
const onClose = jest.fn();
const tap = (name: string) => fireEvent.press(screen.getByRole('button', { name }));
const pass = (ms: number) => act(async () => void (await jest.advanceTimersByTimeAsync(ms)));
const show = () => {
  const auth = pretendAuth();
  return render(<LoginSheet open auth={auth} switches={{ google: true, device: true }} lang="es" title="Entra para reservar con Ana" onDone={onDone} onClose={onClose} />);
};
beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
});
afterEach(() => jest.useRealTimers());

it('R9: the title says what the login is for, then what each step asks', async () => {
  await show();
  expect(screen.getByRole('header', { name: 'Entra para reservar con Ana' })).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Volver' })).toBeNull();
  await tap('Continuar con correo');
  expect(screen.getByRole('header', { name: '¿Cuál es tu correo?' })).toBeTruthy();
  await tap('Volver');
  expect(screen.getByRole('header', { name: 'Entra para reservar con Ana' })).toBeTruthy();
});

it.each(['Ahora no', 'Cerrar'])('R9: "%s" closes it, and Google answering later logs nobody in', async (name) => {
  await show();
  await tap('Continuar con Google');
  await tap(name);
  await pass(700);
  expect(onClose.mock.calls).toEqual([[null]]);
  expect(onDone).not.toHaveBeenCalled();
});

it('R9: closing it on an optional step keeps me logged in', async () => {
  await show();
  await tap('Continuar con Google');
  await pass(700);
  expect(screen.getByRole('header', { name: 'La próxima vez, sin código' })).toBeTruthy();
  await tap('Cerrar');
  expect(onClose.mock.calls).toEqual([[{ name: 'Laura', email: 'laura@email.com' }]]);
});
