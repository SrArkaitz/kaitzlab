/** Las líneas de la descripción de un puesto, sin las vacías. */
export const lines = (text: string): string[] =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
