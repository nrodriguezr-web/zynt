import mentors from './mentors.json';

type Both = { en: string; es: string };

export interface Mentor {
  id: string;
  name: string;
  org: string;
  role: Both;
  city: Both;
  years: number;
  price: number;
  minutes: number;
  industry: string;
  level: string;
  helps: string[];
  tone: 'green' | 'purple' | 'blue' | 'orange' | 'red' | 'aqua';
  english: boolean;
  freeTomorrow: boolean;
  keywords: string[];
}

export interface HomeData {
  mentors: Mentor[];
}

// Where the data comes from. Sample data until real mentors exist.
export function loadHome(): HomeData {
  return { mentors: mentors as Mentor[] };
}
