import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { ImagenProyecto, Proyecto, ProyectoInput, ProyectoResumen } from '@kaitzlab/shared';
import { asList, asObject } from '../common/validation';
import type { Proyecto as Row } from '../generated/prisma/client';
import { deleteImages } from '../imagenes/files';
import { PrismaService } from '../prisma/prisma.service';
import { readProyecto } from './proyectos.validation';

@Injectable()
export class ProyectosService {
  constructor(private readonly prisma: PrismaService) {}

  async listPublished(): Promise<ProyectoResumen[]> {
    const rows = await this.prisma.proyecto.findMany({ where: { publicado: true }, orderBy: { orden: 'asc' } });
    return rows.map(toProyecto).map(({ slug, titulo, resumen, tecnologias, destacado, imagenes }) => ({
      slug,
      titulo,
      resumen,
      tecnologias,
      destacado,
      portada: imagenes[0] ?? null,
    }));
  }

  async getPublished(slug: string): Promise<Proyecto> {
    const row = await this.prisma.proyecto.findFirst({ where: { slug, publicado: true } });
    if (!row) throw new NotFoundException('No existe ese proyecto');
    return toProyecto(row);
  }

  async listAll(): Promise<Proyecto[]> {
    return (await this.prisma.proyecto.findMany({ orderBy: { orden: 'asc' } })).map(toProyecto);
  }

  async create(body: unknown): Promise<Proyecto> {
    const data = await this.read(body);
    const { _max } = await this.prisma.proyecto.aggregate({ _max: { orden: true } });
    return toProyecto(await this.prisma.proyecto.create({ data: { ...data, orden: (_max.orden ?? -1) + 1 } }));
  }

  async update(id: number, body: unknown): Promise<Proyecto> {
    const before = await this.find(id);
    const data = await this.read(body, id);
    const row = await this.prisma.proyecto.update({ where: { id }, data });
    await this.cleanImages(before.imagenes);
    return toProyecto(row);
  }

  async remove(id: number): Promise<void> {
    const before = await this.find(id);
    await this.prisma.proyecto.delete({ where: { id } });
    await this.cleanImages(before.imagenes);
  }

  /** { ids } en el orden en que se quieren ver. */
  async reorder(body: unknown): Promise<void> {
    const ids = asList(asObject(body)['ids'], 'Orden', 500);
    if (!ids.every((id): id is number => Number.isInteger(id))) throw new BadRequestException('Orden: valor no válido');
    await this.prisma.$transaction(ids.map((id, orden) => this.prisma.proyecto.updateMany({ where: { id }, data: { orden } })));
  }

  private async read(body: unknown, id?: number) {
    const input: ProyectoInput = readProyecto(body);
    const other = await this.prisma.proyecto.findUnique({ where: { slug: input.slug } });
    if (other && other.id !== id) throw new ConflictException(`Ya hay un proyecto en /proyectos/${input.slug}`);
    return { ...input, imagenes: input.imagenes.map((i) => ({ ...i })) };
  }

  private async find(id: number): Promise<Proyecto> {
    const row = await this.prisma.proyecto.findUnique({ where: { id } });
    if (!row) throw new NotFoundException('No existe ese proyecto');
    return toProyecto(row);
  }

  /** Borra del disco las imágenes que han dejado de usarse en cualquier proyecto. */
  private async cleanImages(candidates: ImagenProyecto[]): Promise<void> {
    const used = new Set((await this.listAll()).flatMap((p) => p.imagenes.map((i) => i.archivo)));
    await deleteImages(candidates.map((i) => i.archivo).filter((f) => !used.has(f)));
  }
}

function toProyecto({ orden, creadoEn, actualizadoEn, tecnologias, imagenes, ...rest }: Row): Proyecto {
  return { ...rest, tecnologias: tecnologias as string[], imagenes: imagenes as unknown as ImagenProyecto[] };
}
