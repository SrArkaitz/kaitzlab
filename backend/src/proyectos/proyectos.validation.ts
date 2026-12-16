import { BadRequestException } from '@nestjs/common';
import type { ProyectoInput } from '@kaitzlab/shared';
import { asList, asObject, optionalText, requiredText, SLUG_RE, slugify, webUrl } from '../common/validation';
import { readImages } from '../imagenes/files';

export function readProyecto(body: unknown): ProyectoInput {
  const b = asObject(body);
  const titulo = requiredText(b['titulo'], 'Título', 150);
  const slug = optionalText(b['slug'], 'Dirección', 80) ?? slugify(titulo);
  if (!SLUG_RE.test(slug)) throw new BadRequestException('Dirección: solo minúsculas, números y guiones');
  return {
    slug,
    titulo,
    resumen: requiredText(b['resumen'], 'Resumen', 300),
    contenido: optionalText(b['contenido'], 'Contenido', 50_000) ?? '',
    tecnologias: asList(b['tecnologias'], 'Tecnologías', 30).map((t) => requiredText(t, 'Tecnología', 50)),
    urlRepo: b['urlRepo'] ? webUrl(b['urlRepo'], 'Repositorio') : null,
    urlDemo: b['urlDemo'] ? webUrl(b['urlDemo'], 'Demo') : null,
    urlTexto: optionalText(b['urlTexto'], 'Texto del enlace', 40),
    imagenes: readImages(b['imagenes']),
    destacado: b['destacado'] === true,
    juego: b['juego'] === true,
    publicado: b['publicado'] === true,
  };
}
