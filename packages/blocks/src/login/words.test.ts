import { headOf } from './head';
import { start } from './flow';
import { fill, LOGIN_WORDS } from './words';

const holes = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();

it('R13: every text is in both languages, with the same holes to fill', () => {
  const { en, es } = LOGIN_WORDS;
  for (const key of Object.keys(en) as (keyof typeof en)[]) {
    expect(es[key]).toBeTruthy();
    expect(holes(es[key])).toEqual(holes(en[key]));
  }
});

it('fills the holes of a text and leaves the ones it does not know', () => {
  expect(fill('{n} de {total}', { n: 3 })).toBe('3 de {total}');
});

it('says where the code went', () => {
  expect(headOf({ ...start(null), step: 'code', email: 'ana@mail.co' }, LOGIN_WORDS.es)).toMatchObject({ text: 'Lo enviamos a ana@mail.co', back: 'Cambiar correo' });
});
