import { fireEvent, render, screen } from '@testing-library/react-native';

import { start, type Flow } from './flow';
import { LoginStep } from './LoginStep';
import { LOGIN_WORDS } from './words';

const send = jest.fn();
const show = (state: Partial<Flow>, google = true) =>
  render(<LoginStep state={{ ...start(null), ...state }} send={send} words={LOGIN_WORDS.es} google={google} />);
const button = (name: string) => screen.getByRole('button', { name });
beforeEach(() => jest.clearAllMocks());

it('R5: the new code waits for its minute', async () => {
  await show({ step: 'code', wait: 41 });
  expect(screen.getByText('Puedes pedir otro en 41 segundos')).toBeTruthy();
  expect(screen.queryByRole('button')).toBeNull();
  await screen.unmount();
  await show({ step: 'code' });
  await fireEvent.press(button('Enviar otro código'));
  expect(send).toHaveBeenCalledWith({ type: 'emailMeACode' });
});

it('R6: with Google off its button is not there', async () => {
  await show({}, false);
  expect(screen.queryByRole('button', { name: 'Continuar con Google' })).toBeNull();
  expect(button('Continuar con correo')).toBeTruthy();
});

it('R11: trying again sends the code I typed, or asks for a new one when there is none', async () => {
  await show({ step: 'code', code: '123456', error: 'offline' });
  await fireEvent.press(button('Intentar de nuevo'));
  expect(send).toHaveBeenLastCalledWith({ type: 'retryCode' });
  await screen.unmount();
  await show({ step: 'code', error: 'offline', wait: 0 });
  await fireEvent.press(button('Intentar de nuevo'));
  expect(send).toHaveBeenLastCalledWith({ type: 'emailMeACode' });
});

it('R12: while Google opens, no button of the login answers', async () => {
  await show({ busy: 'google' });
  for (const name of ['Continuar con Google', 'Continuar con correo']) await fireEvent.press(button(name));
  expect(send).not.toHaveBeenCalled();
});
