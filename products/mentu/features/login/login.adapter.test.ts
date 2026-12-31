import { toSheetTitle, toWelcomeView } from './login.adapter';
import { loadWall } from './login.source';

it('R1: the wall has jobs and questions, with initials and never a name', () => {
  const { cards, headline } = toWelcomeView(loadWall(), 'es');
  expect(headline).toBe('Habla con alguien que ya tiene el trabajo que quieres');
  expect(cards).toContainEqual({ mark: 'FE', tone: 'purple', text: 'Científico de datos' });
  expect(cards).toContainEqual({ mark: undefined, tone: undefined, text: '¿Cómo entraste?' });
  for (const card of cards) expect(card.mark ?? 'AB').toMatch(/^[A-Z]{2}$/);
});

it('R2: the sheet says who the session is with', () => {
  expect(toSheetTitle('Mariana', 'es')).toBe('Entra para reservar con Mariana');
  expect(toSheetTitle('Mariana', 'en')).toBe('Log in to book with Mariana');
});
