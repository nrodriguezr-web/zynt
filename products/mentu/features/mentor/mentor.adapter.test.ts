import { dayName, firstFree } from './mentor.agenda';
import { toMentorView } from './mentor.adapter';
import { loadMentor, type MentorData } from './mentor.source';

// Wednesday, December 30, 2026, 10:00 in Bogotá.
const NOW = new Date('2026-12-30T15:00:00Z');
const at = (time: string) => new Date(`2026-12-30T${time}:00-05:00`);
const mentor = (id: string) => loadMentor(id) as MentorData;

it('R1: shows who they are, with their rating and their sessions', () => {
  const view = toMentorView(mentor('mariana-costa'), 'es', NOW);
  expect(view).toMatchObject({ name: 'Mariana Costa', org: 'AB InBev', meta: 'São Paulo · 3 años', rating: '4.7', sessions: '12 sesiones', price: '$55.000 COP' });
});

it('R2: picks the first free time, with two hours of notice', () => {
  // Mentor 0 is free at 9:30, 12:00, 17:00, 19:30 today.
  expect(firstFree(0, at('07:30'))).toEqual({ day: 0, time: '9:30', soon: true });
  expect(firstFree(0, at('07:31'))).toEqual({ day: 0, time: '12:00', soon: true });
  expect(firstFree(0, at('17:31'))?.day).toBe(1);
  const view = toMentorView(mentor('mariana-costa'), 'es', NOW);
  expect(view).toMatchObject({ when: 'Hoy · 12:00', call: 'Videollamada 1:1 · 30 min', priceNote: '30 min · Hoy · 12:00' });
});

it('R2: names the days in Bogotá, also when it is already tomorrow elsewhere', () => {
  const night = new Date('2026-12-31T03:00:00Z');
  expect(dayName(2, night, 'es')).toBe('Vie 1 ene');
  expect(dayName(2, night, 'en')).toBe('Fri, Jan 1');
});

it('R3: says if rescheduling is still free', () => {
  expect(toMentorView(mentor('mariana-costa'), 'es', NOW).reschedule).toBe('Aún no se te cobra · Empieza en menos de 24 h: reprogramar no es gratis');
  // Mentor 3 (Sara Salazar) does not work today, and tomorrow starts at 8:00.
  const morning = toMentorView(mentor('sara-salazar'), 'es', at('07:00'));
  expect(morning.when).toBe('Mañana · 8:00');
  expect(morning.reschedule).toBe('Aún no se te cobra · Reprograma gratis hasta 24 h antes');
});

it('R5: tells their story and their path in order', () => {
  const view = toMentorView(mentor('mariana-costa'), 'es', NOW);
  expect(view.aboutTitle).toBe('Sobre Mariana');
  expect(view.path).toEqual(['Administración de empresas', 'Analista de trade marketing, Deloitte', 'Trainee de marketing, AB InBev', 'Assistant Brand Manager']);
});

it('R6: shows two reviews about this mentor', () => {
  const view = toMentorView(mentor('mariana-costa'), 'es', NOW);
  expect(view.reviewsTitle).toBe('★ 4.7 · 7 reseñas');
  expect(view.reviews.map((r) => r.author)).toEqual(['Laura', 'Andrés']);
  expect(view.reviews[1]).toEqual({ author: 'Andrés', about: 'cambiando de carrera', date: 'Diciembre 2026', text: 'Súper práctico. Mariana revisó mi CV en vivo y me dijo qué busca AB InBev.' });
});

it('R11: an unknown mentor is nobody', () => {
  expect(loadMentor('nadie')).toBeNull();
});

it('R12: writes everything in English too', () => {
  const view = toMentorView(mentor('mariana-costa'), 'en', NOW);
  expect(view).toMatchObject({ when: 'Today · 12:00', languages: 'Call in Portuguese, Spanish or English · Bogotá time', aboutTitle: 'About Mariana', sessions: '12 sessions' });
  expect(view.bio).toMatch(/^I'm an Assistant Brand Manager/);
});
