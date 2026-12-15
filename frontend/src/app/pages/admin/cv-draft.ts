import type { Cv, CvInput, Enlace } from '@kaitzlab/shared';
import { PERFIL_FIELDS, Section, SECTIONS } from './cv-fields';

export type Item = Record<string, any>;

/** El CV mientras se edita: las tecnologías van como un solo texto separado por comas. */
export interface Draft {
  perfil: Item & { enlaces: Enlace[] };
  lists: Record<Section['key'], Item[]>;
}

export function toDraft(cv: Partial<Cv> | null): Draft {
  const perfil: Item = Object.fromEntries(PERFIL_FIELDS.map((f) => [f.key, '']));
  const lists = {} as Draft['lists'];
  for (const { key, empty } of SECTIONS) {
    lists[key] = ((cv?.[key] ?? []) as Item[]).map((item) => ({
      ...empty,
      ...item,
      ...(key === 'experiencias' ? { tecnologias: ((item['tecnologias'] ?? []) as string[]).join(', ') } : {}),
    }));
  }
  return { perfil: { ...perfil, ...cv?.perfil, enlaces: (cv?.perfil?.enlaces ?? []).map((e) => ({ ...e })) }, lists };
}

export function fromDraft(draft: Draft): CvInput {
  return {
    perfil: draft.perfil,
    ...draft.lists,
    experiencias: draft.lists.experiencias.map((e) => ({
      ...e,
      tecnologias: String(e['tecnologias']).split(',').map((t) => t.trim()).filter(Boolean),
    })),
  } as unknown as CvInput;
}
