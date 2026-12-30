import type { Lang } from '../../shared/text';

// The sample agenda. All times are Bogotá time (GMT-5), and today needs two hours of notice.
const HOURS = ['8:00', '9:30', '12:00', '17:00', '18:30', '19:30'];
const DAYS_AHEAD = 14;
const NOTICE = 2 * 60;
const DAY = 24 * 60;

const WEEK = { es: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'], en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] };
const MONTHS = {
  es: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};

export interface Slot {
  /** Days from today. */
  day: number;
  time: string;
  /** Less than 24 hours away. */
  soon: boolean;
}

/** The clock in Bogotá, to be read with the UTC methods, whatever the phone's time zone. */
const inBogota = (now: Date, days = 0) => new Date(now.getTime() - 5 * 36e5 + days * 864e5);
const minutesOf = (time: string) => {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  return hours * 60 + minutes;
};
const isOpen = (seat: number, day: number, hour: number) => (day + seat) % 5 !== 3 && (day * 7 + hour * 3 + seat) % 4 !== 0;

/** The first time a mentor is free, from now to two weeks ahead. */
export function firstFree(seat: number, now: Date): Slot | null {
  const clock = inBogota(now);
  const minute = clock.getUTCHours() * 60 + clock.getUTCMinutes();
  for (let day = 0; day < DAYS_AHEAD; day++) {
    for (const [hour, time] of HOURS.entries()) {
      const wait = day * DAY + minutesOf(time) - minute;
      if (isOpen(seat, day, hour) && wait >= NOTICE) return { day, time, soon: wait < DAY };
    }
  }
  return null;
}

/** "Vie 2 ene" or "Fri, Jan 2", by hand so every phone agrees. */
export function dayName(day: number, now: Date, lang: Lang): string {
  const date = inBogota(now, day);
  const week = WEEK[lang][date.getUTCDay()] ?? '';
  const month = (MONTHS[lang][date.getUTCMonth()] ?? '').slice(0, 3);
  return lang === 'es' ? `${week} ${date.getUTCDate()} ${month.toLowerCase()}` : `${week}, ${month} ${date.getUTCDate()}`;
}

/** "Diciembre 2026". */
export function monthName(now: Date, lang: Lang): string {
  const date = inBogota(now);
  return `${MONTHS[lang][date.getUTCMonth()] ?? ''} ${date.getUTCFullYear()}`;
}
