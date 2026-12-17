import type { Opinion, TipoOcio } from '@kaitzlab/shared';

export const TYPES: Record<TipoOcio, string> = {
  juego: 'Videojuego',
  viaje: 'Viaje',
  monte: 'Monte',
  serie: 'Serie',
  peli: 'Película',
};

export const OPINIONS: Record<Opinion, string> = {
  excelente: 'Excelente',
  'muy-bueno': 'Muy bueno',
  bueno: 'Bueno',
  regular: 'Regular',
  aburrido: 'Aburrido',
};

/** Una serie o una película es "muy buena" o "aburrida". */
export function opinionText(opinion: Opinion, type: TipoOcio): string {
  const text = OPINIONS[opinion];
  return type === 'serie' || type === 'peli' ? text.replace(/o$/, 'a') : text;
}

/** Filtros de la página. Los que no tienen nada publicado no salen. */
export const FILTERS: readonly { key: string; name: string; types: readonly TipoOcio[] }[] = [
  { key: 'videojuegos', name: 'Videojuegos', types: ['juego'] },
  { key: 'viajes', name: 'Viajes', types: ['viaje'] },
  { key: 'montes', name: 'Montes', types: ['monte'] },
  { key: 'series-y-pelis', name: 'Series y pelis', types: ['serie', 'peli'] },
];
