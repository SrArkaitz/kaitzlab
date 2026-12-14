import { BadRequestException } from '@nestjs/common';
import type { PostInput } from '@kaitzlab/shared';
import { asList, asObject, optionalText, requiredText, SLUG_RE, slugify } from '../common/validation';
import { IMAGE_FILE_RE } from '../imagenes/files';

export function readPost(body: unknown): PostInput {
  const b = asObject(body);
  const titulo = requiredText(b['titulo'], 'Título', 150);
  const slug = optionalText(b['slug'], 'Dirección', 80) ?? slugify(titulo);
  if (!SLUG_RE.test(slug)) throw new BadRequestException('Dirección: solo minúsculas, números y guiones');

  let portada: PostInput['portada'] = null;
  if (b['portada']) {
    const img = asObject(b['portada'], 'Portada');
    const archivo = requiredText(img['archivo'], 'Portada', 40);
    if (!IMAGE_FILE_RE.test(archivo)) throw new BadRequestException('Portada: archivo no válido');
    portada = { archivo, alt: optionalText(img['alt'], 'Portada: descripción', 200) ?? '' };
  }

  // Sin repetidas: "Angular" y "angular" son la misma.
  const tags = new Map<string, string>();
  for (const item of asList(b['etiquetas'], 'Etiquetas', 10)) {
    const name = requiredText(item, 'Etiqueta', 40);
    if (!slugify(name)) throw new BadRequestException(`Etiqueta "${name}": necesita alguna letra o número`);
    if (!tags.has(slugify(name))) tags.set(slugify(name), name);
  }

  return {
    slug,
    titulo,
    resumen: requiredText(b['resumen'], 'Resumen', 300),
    contenido: optionalText(b['contenido'], 'Contenido', 90_000) ?? '',
    portada,
    etiquetas: [...tags.values()],
    publicado: b['publicado'] === true,
  };
}
