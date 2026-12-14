import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { deleteImages, imageNames } from './files';

@Injectable()
export class ImagenesService {
  constructor(private readonly prisma: PrismaService) {}

  /** De estas imágenes, borra del disco las que ya no use ningún proyecto ni entrada del blog. */
  async clean(candidates: string[]): Promise<void> {
    if (!candidates.length) return;
    const [projects, posts] = await this.prisma.$transaction([
      this.prisma.proyecto.findMany({ select: { imagenes: true, contenido: true } }),
      this.prisma.post.findMany({ select: { portada: true, contenido: true } }),
    ]);
    const used = new Set([
      ...projects.flatMap((p) => [...(p.imagenes as { archivo: string }[]).map((i) => i.archivo), ...imageNames(p.contenido)]),
      ...posts.flatMap((p) => [p.portada, ...imageNames(p.contenido)]),
    ]);
    await deleteImages(candidates.filter((f) => !used.has(f)));
  }
}
