import type { Cv } from '@kaitzlab/shared';

/** Las habilidades agrupadas por categoría, en el orden del panel. */
export function groupSkills(cv: Cv | null): { category: string; names: string[] }[] {
  const groups = new Map<string, string[]>();
  for (const { categoria, nombre } of cv?.habilidades ?? []) {
    groups.set(categoria, [...(groups.get(categoria) ?? []), nombre]);
  }
  return [...groups].map(([category, names]) => ({ category, names }));
}
