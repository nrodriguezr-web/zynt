import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { PersonCard } from '@lab/kit';

import { forget, getSession, logIn } from '../../shared/session';
import { MentorScreen } from './MentorScreen';

const mockRouter = { canGoBack: jest.fn(() => true), back: jest.fn(), replace: jest.fn(), push: jest.fn() };
let mockId = 'mariana-costa';
jest.mock('expo-router', () => ({ useRouter: () => mockRouter, useLocalSearchParams: () => ({ id: mockId }) }));

// Kept from before the fake clock, which brings its own Intl.
const realFormat = Intl.DateTimeFormat.prototype;
const locale = (name: string) => jest.spyOn(realFormat, 'resolvedOptions').mockReturnValue({ locale: name } as Intl.ResolvedDateTimeFormatOptions);
const tap = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }));
beforeEach(() => {
  forget();
  jest.clearAllMocks();
  jest.useFakeTimers({ now: new Date('2026-12-30T15:00:00Z') });
  mockId = 'mariana-costa';
  locale('es-CO');
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

it('R1: starts with their card and why to trust them', async () => {
  await render(<MentorScreen />);
  for (const words of ['Assistant Brand Manager', 'AB InBev', '4.7', '· 12 sesiones', 'Perfil verificado']) expect(screen.getAllByText(words).length).toBeGreaterThan(0);
});

it('R4: my session, the price and Reservar open Book', async () => {
  logIn({ name: 'Laura', email: 'laura@email.com' });
  await render(<MentorScreen />);
  const change = screen.getAllByRole('button', { name: 'Cambiar duración, día u hora. Ahora 30 min, Hoy · 12:00' });
  expect(change).toHaveLength(2);
  for (const button of change) await fireEvent.press(button);
  await tap('Reservar');
  expect(mockRouter.push.mock.calls).toEqual([['/book'], ['/book'], ['/book']]);
});

it('R4: without an account it asks me to log in first, saying who I book with', async () => {
  await render(<MentorScreen />);
  await tap('Reservar');
  expect(mockRouter.push).not.toHaveBeenCalled();
  expect(getSession().sheet).toMatchObject({ who: 'Mariana', open: true });
  getSession().sheet?.then();
  expect(mockRouter.push).toHaveBeenCalledWith('/book');
});

it('R5: Leer más shows the rest of a long story, and the path marks where they are now', async () => {
  await render(<MentorScreen />);
  const tall = (id: string, height: number) => fireEvent(screen.getByTestId(id, { includeHiddenElements: true }), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 300, height } } });
  await tall('more-cut', 63);
  await tall('more-whole', 105);
  expect(screen.getByText(/^Soy Assistant/).props.numberOfLines).toBe(3);
  await tap('Leer más');
  expect(screen.getByText(/^Soy Assistant/).props.numberOfLines).toBeUndefined();
  expect(screen.getAllByText('Actual')).toHaveLength(1);
});

it('R6: shows the rating and two reviews', async () => {
  await render(<MentorScreen />);
  expect(screen.getByRole('header', { name: '★ 4.7 · 7 reseñas' })).toBeTruthy();
  expect(screen.getAllByLabelText('5 de 5 estrellas')).toHaveLength(2);
});

it('R7: their name is the title of the screen, out of sight until I scroll', async () => {
  await render(<MentorScreen />);
  const title = () => screen.getByTestId('header-title', { includeHiddenElements: true });
  expect(title()).toHaveTextContent('Mariana Costa');
  expect(title()).toHaveStyle({ opacity: 0 });
});

it('R8: the heart opens Saved', async () => {
  await render(<MentorScreen />);
  await tap('Mentores guardados');
  expect(mockRouter.push).toHaveBeenCalledWith('/saved');
});

it('R9: the card flies back to the list before the screen closes', async () => {
  const list = await render(<PersonCard flight="mariana-costa" name="Mariana Costa" role="" org="" meta="" label="Abrir" onPress={jest.fn()} />);
  await tap('Abrir');
  await list.unmount();
  await render(<MentorScreen />);
  await act(async () => jest.advanceTimersByTime(1000));
  await tap('Volver');
  expect(mockRouter.back).not.toHaveBeenCalled();
  await act(async () => jest.advanceTimersByTime(1000));
  expect(mockRouter.back).toHaveBeenCalledTimes(1);
});

it('R10: the back arrow goes to where I was, or to Home when there is nothing behind', async () => {
  const first = await render(<MentorScreen />);
  await tap('Volver');
  expect(mockRouter.back).toHaveBeenCalledTimes(1);
  await first.unmount();
  mockRouter.canGoBack.mockReturnValueOnce(false);
  await render(<MentorScreen />);
  await tap('Volver');
  expect(mockRouter.replace).toHaveBeenCalledWith('/');
});

it('R11: a mentor that does not exist offers to see the others', async () => {
  mockId = 'nadie';
  await render(<MentorScreen />);
  expect(screen.getByText('No encontramos este mentor')).toBeTruthy();
  await tap('Ver mentores');
  expect(mockRouter.replace).toHaveBeenCalledWith('/');
});

it('R12: any phone that is not in Spanish reads English', async () => {
  locale('fr-FR');
  await render(<MentorScreen />);
  expect(screen.getByText('Your session')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Book' })).toBeTruthy();
});

it('R13: a link straight to a mentor skips the welcome, also on the way back to Home', async () => {
  expect(getSession().looking).toBe(false);
  await render(<MentorScreen />);
  expect(screen.getByText('Tu sesión')).toBeTruthy();
  expect(getSession().looking).toBe(true);
});
