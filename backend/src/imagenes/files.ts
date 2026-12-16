import { BadRequestException } from '@nestjs/common';
import { randomBytes } from 'crypto';
import { unlink } from 'fs/promises';
import { dirname, join, resolve } from 'path';
import type { ImagenProyecto } from '@kaitzlab/shared';
import { asList, asObject, optionalText, requiredText } from '../common/validation';
import { databaseFile } from '../prisma/prisma.service';

/** Carpeta de las imágenes: IMAGES_DIR o, por defecto, "images" junto a la base de datos (mismo volumen). */
export function imagesDir(): string {
  return resolve(process.env.IMAGES_DIR ?? join(dirname(databaseFile()), 'images'));
}

/** Nombre de archivo seguro (sin rutas), tal como lo genera newImageName. */
export const IMAGE_FILE_RE = /^[0-9a-f]{24}\.(jpg|png|webp)$/;

export const newImageName = (ext: string) => `${randomBytes(12).toString('hex')}.${ext}`;

/** Tipos admitidos, reconocidos por sus primeros bytes (no por lo que diga el navegador). */
export function imageExtension(data: Buffer): 'jpg' | 'png' | 'webp' {
  if (data.length > 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return 'jpg';
  if (data.length > 8 && data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (data.length > 12 && data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  throw new BadRequestException('La imagen tiene que ser JPG, PNG o WebP');
}

/** Lista de imágenes ya subidas, con su descripción. */
export const readImages = (value: unknown): ImagenProyecto[] =>
  asList(value, 'Imágenes', 20).map((item, i) => {
    const img = asObject(item, `Imagen ${i + 1}`);
    const archivo = requiredText(img['archivo'], `Imagen ${i + 1}`, 40);
    if (!IMAGE_FILE_RE.test(archivo)) throw new BadRequestException(`Imagen ${i + 1}: archivo no válido`);
    return { archivo, alt: optionalText(img['alt'], `Imagen ${i + 1}: descripción`, 200) ?? '' };
  });

/** Imágenes subidas que aparecen en un texto en Markdown. */
export const imageNames = (text: string): string[] =>
  [...text.matchAll(/\/api\/imagenes\/([0-9a-f]{24}\.(?:jpg|png|webp))/g)].map((m) => m[1]!);

export async function deleteImages(files: string[]): Promise<void> {
  // Si ya no está, no hay nada que hacer. La copia de seguridad conserva la suya.
  await Promise.all(files.filter((f) => IMAGE_FILE_RE.test(f)).map((f) => unlink(join(imagesDir(), f)).catch(() => undefined)));
}
