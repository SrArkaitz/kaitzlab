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
