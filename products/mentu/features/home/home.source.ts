import { MENTORS, type Mentor } from '../../shared/mentors';

export type { Mentor };

export interface HomeData {
  mentors: Mentor[];
}

// Where the data comes from. Sample data until real mentors exist.
export function loadHome(): HomeData {
  return { mentors: MENTORS };
}
