import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from '@lab/kit';
import { Keyboard } from 'react-native';

import { LoginWelcome, type LoginWelcomeProps } from './LoginWelcome';
import type { AuthPort } from './port';
import { pretendAuth } from './pretend';

const onDone = jest.fn();
let auth: AuthPort;
const show = (props: Partial<LoginWelcomeProps> = {}) =>
  render(<LoginWelcome auth={auth} switches={{ google: true, device: true }} lang="es" brand="Mentu" headline="Habla con alguien" stage={<Text>Muro</Text>} onDone={onDone} {...props} />);
const tap = (name: string) => fireEvent.press(screen.getByRole('button', { name }));
const pass = (ms: number) => act(async () => void (await jest.advanceTimersByTimeAsync(ms)));
const write = (label: string, value: string) => fireEvent.changeText(screen.getByLabelText(label), value);
async function toCode(email = 'ana@mail.co') {
  await tap('Continuar con correo');
  await write('Correo', email);
  await tap('Enviar código');
  await pass(700);
}
beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
  auth = pretendAuth();
});
afterEach(() => jest.useRealTimers());

it('R1: a new person gets in with their email, a code and their name', async () => {
  await show();
  await toCode();
  expect(screen.getByRole('header', { name: 'Escribe tu código de acceso único' })).toBeTruthy();
  await write('Código de 6 dígitos', '123456');
  await pass(700);
  await write('Nombre', 'Ana');
  await tap('Continuar');
  await tap('Ahora no');
  expect(onDone.mock.calls).toEqual([[{ name: 'Ana', email: 'ana@mail.co' }]]);
});

it('R2: an incomplete email says so and sends nothing', async () => {
  const sendCode = jest.spyOn(auth, 'sendCode');
  await show();
  await toCode('ana@');
  expect(screen.getByText('Escribe tu correo completo, como nombre@correo.com.')).toBeTruthy();
  expect(sendCode).not.toHaveBeenCalled();
});

it('R3 and R4: the sixth digit checks the code; a wrong one says so until I type', async () => {
  await show();
  await toCode();
  await write('Código de 6 dígitos', '000000');
  expect(screen.getByText('Verificando…')).toBeTruthy();
  await pass(700);
  const wrong = 'Ese código no coincide. Usa el del último correo.';
  expect(screen.getByText(wrong)).toBeTruthy();
  await write('Código de 6 dígitos', '1');
  expect(screen.queryByText(wrong)).toBeNull();
});

it('R5: the minute goes on while I am in my email looking for the code', async () => {
  await show();
  await toCode();
  await pass(1000);
  expect(screen.getByText('Puedes pedir otro en 59 segundos')).toBeTruthy();
  jest.setSystemTime(Date.now() + 90_000); // the phone stopped the timers, not the clock
  await pass(1000);
  expect(screen.getByRole('button', { name: 'Enviar otro código' })).toBeTruthy();
});

it('R6: Google needs no code and no name', async () => {
  await show({ switches: { google: true, device: false } });
  await tap('Continuar con Google');
  await pass(700);
  expect(onDone.mock.calls).toEqual([[{ name: 'Laura', email: 'laura@email.com' }]]);
});

it('R7: with face or fingerprint off, nobody is offered it', async () => {
  await show({ switches: { google: false, device: false } });
  await toCode();
  await write('Código de 6 dígitos', '123456');
  await pass(700);
  await tap('Omitir');
  expect(onDone.mock.calls).toEqual([[{ name: '', email: 'ana@mail.co' }]]);
});

it('R11: without connection my email stays and I can try again, also when the service breaks', async () => {
  await show();
  await toCode('ana@offline.co');
  expect(screen.getByText(/^No tienes conexión/)).toBeTruthy();
  expect(screen.getByLabelText('Correo').props.value).toBe('ana@offline.co');
  jest.spyOn(auth, 'sendCode').mockRejectedValue(new Error('broken'));
  await tap('Intentar de nuevo');
  await pass(0);
  expect(screen.getByText('No se pudo completar. Intenta de nuevo.')).toBeTruthy();
});

it('R12: a second tap sends one code', async () => {
  const sendCode = jest.spyOn(auth, 'sendCode');
  await show();
  await tap('Continuar con correo');
  await write('Correo', 'ana@mail.co');
  await tap('Enviar código');
  await tap('Enviar código');
  await pass(700);
  expect(sendCode).toHaveBeenCalledTimes(1);
});

it('R14: shows the visual with the login below, and looking around only where the product allows it', async () => {
  const onBrowse = jest.fn();
  await show({ onBrowse });
  for (const words of ['Muro', 'Mentu', 'Habla con alguien', 'Entra o crea tu cuenta']) expect(screen.getByText(words)).toBeTruthy();
  await tap('Mirar primero');
  expect(onBrowse).toHaveBeenCalledTimes(1);
  await screen.rerender(<LoginWelcome auth={auth} switches={{ google: true, device: true }} lang="en" brand="Mentu" headline="" stage={null} onDone={onDone} />);
  expect(screen.queryByRole('button', { name: 'Look around first' })).toBeNull();
});

it('R15: with the keyboard open the form stays whole and the visual goes away', async () => {
  await show();
  await tap('Continuar con correo');
  await fireEvent(screen.getByTestId('auth-room'), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 375, height: 400 } } });
  expect(screen.queryByText('Muro')).toBeNull();
  for (const name of ['Volver', 'Enviar código']) expect(screen.getByRole('button', { name })).toBeTruthy();
  expect(screen.getByLabelText('Correo')).toBeTruthy();
});

it('goes back a step, and a late answer does not move me', async () => {
  await show();
  await tap('Continuar con correo');
  await write('Correo', 'ana@mail.co');
  await tap('Enviar código');
  await tap('Volver');
  await pass(700);
  expect(screen.getByText('Entra o crea tu cuenta')).toBeTruthy();
});

it('R20: the old step is still there, out of reach, while the new one arrives', async () => {
  const hidden = { includeHiddenElements: true };
  await show();
  await tap('Continuar con correo');
  expect(screen.getByLabelText('Correo').props.autoFocus).toBe(true);
  expect(screen.queryByText('Entra o crea tu cuenta')).toBeNull();
  expect(screen.getByText('Entra o crea tu cuenta', hidden)).toBeTruthy();
  await pass(1000);
  expect(screen.queryByText('Entra o crea tu cuenta', hidden)).toBeNull();
});

it('R20: the keyboard leaves at once when the next step has no field, and stays when it has one', async () => {
  const dismiss = jest.spyOn(Keyboard, 'dismiss');
  await show();
  dismiss.mockClear();
  await toCode();
  expect(dismiss).not.toHaveBeenCalled();
  await tap('Cambiar correo');
  expect(dismiss).not.toHaveBeenCalled();
  await tap('Volver');
  expect(dismiss).toHaveBeenCalledTimes(1);
});

it('R12: looking around while Google loads does not log me in later', async () => {
  await show({ onBrowse: jest.fn(), switches: { google: true, device: false } });
  await tap('Continuar con Google');
  await tap('Mirar primero');
  await pass(700);
  expect(onDone).not.toHaveBeenCalled();
});
