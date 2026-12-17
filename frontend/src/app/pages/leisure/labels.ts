import type { Dificultad, TipoOcio } from '@kaitzlab/shared';

export const TYPES: Record<TipoOcio, string> = {
  juego: 'Videojuego',
  viaje: 'Viaje',
  monte: 'Monte',
  serie: 'Serie',
  peli: 'Película',
};

export const DIFFICULTIES: Record<Dificultad, string> = {
  facil: 'Fácil',
  moderado: 'Moderado',
  dificil: 'Difícil',
};

/** Texto del enlace cuando no se ha escrito uno. */
export const LINKS: Record<TipoOcio, string> = {
  juego: 'Ver el juego',
  viaje: 'Más información',
  monte: 'Ver la ruta',
  serie: 'Dónde verla',
  peli: 'Dónde verla',
};

/** Filtros de la página. Los que no tienen nada publicado no salen. */
export const FILTERS: readonly { key: string; name: string; types: readonly TipoOcio[] }[] = [
  { key: 'videojuegos', name: 'Videojuegos', types: ['juego'] },
  { key: 'viajes', name: 'Viajes', types: ['viaje'] },
  { key: 'montes', name: 'Montes', types: ['monte'] },
  { key: 'series-y-pelis', name: 'Series y pelis', types: ['serie', 'peli'] },
];
