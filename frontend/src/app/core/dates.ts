const MONTHS = ['Ene.', 'Feb.', 'Mar.', 'Abr.', 'May.', 'Jun.', 'Jul.', 'Ago.', 'Sep.', 'Oct.', 'Nov.', 'Dic.'];

/** "2024-07" → "Jul. 2024". */
export function month(value: string): string {
  const [year, m] = value.split('-');
  return `${MONTHS[Number(m) - 1]} ${year}`;
}

export function period(inicio: string, fin: string | null): string {
  if (inicio === fin) return month(inicio);
  return `${month(inicio)} – ${fin ? month(fin) : 'Actualidad'}`;
}

const LONG = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeZone: 'Europe/Madrid' });

const MOMENT = new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Madrid' });

/** "2026-12-14T10:00:00Z" → "14 dic 2026, 11:00". */
export function moment(iso: string): string {
  return MOMENT.format(new Date(iso));
}

/** "2026-12-14T10:00:00Z" → "14 de diciembre de 2026". */
export function longDate(iso: string): string {
  return LONG.format(new Date(iso));
}
