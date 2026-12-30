import { MENTORS } from './mentors';

it('has 180 sample mentors, each with its own id', () => {
  expect(MENTORS).toHaveLength(180);
  expect(new Set(MENTORS.map((m) => m.id)).size).toBe(180);
});
