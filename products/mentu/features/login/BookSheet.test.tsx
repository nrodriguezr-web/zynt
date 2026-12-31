import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { forget, getSession, withAccount } from '../../shared/session';
import { BookSheet } from './BookSheet';

jest.mock('expo-router', () => ({ useRouter: () => ({}) }));

const realFormat = Intl.DateTimeFormat.prototype;
const openBook = jest.fn();
const tap = (name: string) => fireEvent.press(screen.getByRole('button', { name }));
const pass = (ms: number) => act(async () => void (await jest.advanceTimersByTimeAsync(ms)));
const wantToBook = () => act(async () => withAccount({ who: 'Mariana', then: openBook }));
beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
  forget();
  jest.spyOn(realFormat, 'resolvedOptions').mockReturnValue({ locale: 'es-CO' } as Intl.ResolvedDateTimeFormatOptions);
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

it('R2: booking without an account asks me to log in, and then Book opens', async () => {
  await render(<BookSheet />);
  expect(screen.queryByRole('header')).toBeNull();
  await wantToBook();
  expect(screen.getByRole('header', { name: 'Entra para reservar con Mariana' })).toBeTruthy();
  await tap('Continuar con Google');
  await pass(700);
  expect(openBook).not.toHaveBeenCalled();
  await tap('Ahora no');
  expect(openBook).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole('header')).toBeNull();
  await wantToBook();
  expect(openBook).toHaveBeenCalledTimes(2);
});

it('R3: closing it leaves me where I was, and the next time it starts again', async () => {
  await render(<BookSheet />);
  await wantToBook();
  await tap('Continuar con correo');
  await tap('Cerrar');
  expect(openBook).not.toHaveBeenCalled();
  expect(getSession().user).toBeNull();
  await wantToBook();
  expect(screen.getByRole('header', { name: 'Entra para reservar con Mariana' })).toBeTruthy();
});

it('R3: closing it once I am in keeps me in, without opening Book', async () => {
  await render(<BookSheet />);
  await wantToBook();
  await tap('Continuar con Google');
  await pass(700);
  await tap('Cerrar');
  expect(openBook).not.toHaveBeenCalled();
  expect(getSession().user?.name).toBe('Laura');
});
