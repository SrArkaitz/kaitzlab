import { BadRequestException } from '@nestjs/common';
import type { Dificultad, OcioInput, TipoOcio } from '@kaitzlab/shared';
import { asObject, optionalNumber, optionalText, requiredText, SLUG_RE, slugify, webUrl } from '../common/validation';
import { readImages } from '../imagenes/files';

const TIPOS: readonly TipoOcio[] = ['juego', 'viaje', 'monte', 'serie', 'peli'];
const DIFICULTADES: readonly Dificultad[] = ['facil', 'moderado', 'dificil'];

export function readOcio(body: unknown): OcioInput {
  const b = asObject(body);
  const titulo = requiredText(b['titulo'], 'Título', 150);
  const slug = optionalText(b['slug'], 'Dirección', 80) ?? slugify(titulo);
  if (!SLUG_RE.test(slug)) throw new BadRequestException('Dirección: solo minúsculas, números y guiones');
  const tipo = TIPOS.find((t) => t === b['tipo']);
  if (!tipo) throw new BadRequestException('Tipo: valor no válido');
  return {
    ...readRoute(tipo === 'monte' ? b : {}),
    slug,
    tipo,
    titulo,
    resumen: requiredText(b['resumen'], 'Resumen', 300),
    dato: optionalText(b['dato'], 'Dato', 60),
    url: b['url'] ? webUrl(b['url'], 'Enlace') : null,
    urlTexto: optionalText(b['urlTexto'], 'Texto del enlace', 40),
    contenido: optionalText(b['contenido'], 'Contenido', 50_000) ?? '',
    imagenes: readImages(b['imagenes']),
    publicado: b['publicado'] === true,
  };
}

/** Los datos de la ruta. En lo que no es un monte se quedan vacíos. */
function readRoute(b: Record<string, unknown>): Pick<OcioInput, 'dificultad' | 'km' | 'desnivel' | 'tiempo'> {
  const dificultad = DIFICULTADES.find((d) => d === b['dificultad']) ?? null;
  if (b['dificultad'] && !dificultad) throw new BadRequestException('Dificultad: valor no válido');
  const desnivel = optionalNumber(b['desnivel'], 'Desnivel', 10_000);
  return {
    dificultad,
    km: optionalNumber(b['km'], 'Kilómetros', 1_000),
    desnivel: desnivel === null ? null : Math.round(desnivel),
    tiempo: optionalText(b['tiempo'], 'Tiempo', 30),
  };
}
