import { BadRequestException } from '@nestjs/common';
import type { OcioInput, Opinion, TipoOcio } from '@kaitzlab/shared';
import { asObject, optionalText, requiredText, SLUG_RE, slugify } from '../common/validation';
import { readImages } from '../imagenes/files';

const TIPOS: readonly TipoOcio[] = ['juego', 'viaje', 'monte', 'serie', 'peli'];
const OPINIONES: readonly Opinion[] = ['excelente', 'muy-bueno', 'bueno', 'regular', 'aburrido'];

export function readOcio(body: unknown): OcioInput {
  const b = asObject(body);
  const titulo = requiredText(b['titulo'], 'Título', 150);
  const slug = optionalText(b['slug'], 'Dirección', 80) ?? slugify(titulo);
  if (!SLUG_RE.test(slug)) throw new BadRequestException('Dirección: solo minúsculas, números y guiones');
  const tipo = TIPOS.find((t) => t === b['tipo']);
  if (!tipo) throw new BadRequestException('Tipo: valor no válido');
  const opinion = OPINIONES.find((o) => o === b['opinion']) ?? null;
  if (b['opinion'] && !opinion) throw new BadRequestException('Opinión: valor no válido');
  return {
    slug,
    tipo,
    titulo,
    resumen: requiredText(b['resumen'], 'Resumen', 300),
    dato: optionalText(b['dato'], 'Dato', 60),
    opinion,
    contenido: optionalText(b['contenido'], 'Contenido', 50_000) ?? '',
    imagenes: readImages(b['imagenes']),
    publicado: b['publicado'] === true,
  };
}
