import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { deleteImages, imageNames } from './files';

@Injectable()
export class ImagenesService {
  constructor(private readonly prisma: PrismaService) {}

  /** De estas imágenes, borra del disco las que ya no use ningún proyecto, entrada del blog, tarjeta de ocio ni "Sobre mí". */
  async clean(candidates: string[]): Promise<void> {
    if (!candidates.length) return;
    const [projects, posts, leisure, profiles, hobbies] = await this.prisma.$transaction([
      this.prisma.proyecto.findMany({ select: { imagenes: true, contenido: true } }),
      this.prisma.post.findMany({ select: { portada: true, contenido: true } }),
      this.prisma.ocio.findMany({ select: { imagenes: true, contenido: true } }),
      this.prisma.perfil.findMany({ select: { sobreMi: true } }),
      this.prisma.aficion.findMany({ select: { imagen: true } }),
    ]);
    const used = new Set([
      ...[...projects, ...leisure].flatMap((p) => [...(p.imagenes as { archivo: string }[]).map((i) => i.archivo), ...imageNames(p.contenido)]),
      ...posts.flatMap((p) => [p.portada, ...imageNames(p.contenido)]),
      ...profiles.flatMap((p) => imageNames(p.sobreMi)),
      ...hobbies.map((a) => a.imagen),
    ]);
    await deleteImages(candidates.filter((f) => !used.has(f)));
  }
}
