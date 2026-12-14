import { BadRequestException } from '@nestjs/common';
import type { ProyectoInput } from '@kaitzlab/shared';
import { asList, asObject, optionalText, requiredText, webUrl } from '../common/validation';
import { IMAGE_FILE_RE } from '../imagenes/files';

const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** "Gestión del hogar" → "gestion-del-hogar". */
export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/, '');
}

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
    imagenes: asList(b['imagenes'], 'Imágenes', 20).map((item, i) => {
      const img = asObject(item, `Imagen ${i + 1}`);
      const archivo = requiredText(img['archivo'], `Imagen ${i + 1}`, 40);
      if (!IMAGE_FILE_RE.test(archivo)) throw new BadRequestException(`Imagen ${i + 1}: archivo no válido`);
      return { archivo, alt: optionalText(img['alt'], `Imagen ${i + 1}: descripción`, 200) ?? '' };
    }),
    destacado: b['destacado'] === true,
    publicado: b['publicado'] === true,
  };
}
