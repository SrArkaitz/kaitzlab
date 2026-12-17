import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { Editable, ImagenProyecto, Proyecto, ProyectoInput, ProyectoResumen } from '@kaitzlab/shared';
import { asList, asObject } from '../common/validation';
import type { Proyecto as Row } from '../generated/prisma/client';
import { imageNames } from '../imagenes/files';
import { ImagenesService } from '../imagenes/imagenes.service';
import { PrismaService } from '../prisma/prisma.service';
import { readProyecto } from './proyectos.validation';

@Injectable()
export class ProyectosService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly images: ImagenesService,
  ) {}

  async listPublished(): Promise<ProyectoResumen[]> {
    const rows = await this.prisma.proyecto.findMany({ where: { publicado: true }, orderBy: { orden: 'asc' } });
    return rows.map(toProyecto).map(({ slug, titulo, resumen, tecnologias, urlDemo, urlTexto, destacado, juego, imagenes }) => ({
      slug,
      titulo,
      resumen,
      tecnologias,
      urlDemo,
      urlTexto,
      destacado,
      juego,
      portada: imagenes[0] ?? null,
    }));
  }

  async getPublished(slug: string): Promise<Proyecto> {
    const row = await this.prisma.proyecto.findFirst({ where: { slug, publicado: true } });
    if (!row) throw new NotFoundException('No existe ese proyecto');
    return toProyecto(row);
  }

  async listAll(): Promise<Editable<Proyecto>[]> {
    return (await this.prisma.proyecto.findMany({ orderBy: { orden: 'asc' } })).map(toEditable);
  }

  async create(body: unknown): Promise<Editable<Proyecto>> {
    const data = await this.read(body);
    const { _max } = await this.prisma.proyecto.aggregate({ _max: { orden: true } });
    return toEditable(await this.prisma.proyecto.create({ data: { ...data, orden: (_max.orden ?? -1) + 1 } }));
  }

  async update(id: number, body: unknown): Promise<Editable<Proyecto>> {
    const before = await this.find(id);
    const data = await this.read(body, id);
    const row = await this.prisma.proyecto.update({ where: { id }, data });
    await this.images.clean(namesOf(before));
    return toEditable(row);
  }

  async remove(id: number): Promise<void> {
    const before = await this.find(id);
    await this.prisma.proyecto.delete({ where: { id } });
    await this.images.clean(namesOf(before));
  }

  /** { ids } en el orden en que se quieren ver. En SQL, para no cambiar la fecha de las fichas. */
  async reorder(body: unknown): Promise<void> {
    const ids = asList(asObject(body)['ids'], 'Orden', 500);
    if (!ids.every((id): id is number => Number.isInteger(id))) throw new BadRequestException('Orden: valor no válido');
    await this.prisma.$transaction(ids.map((id, orden) => this.prisma.$executeRaw`UPDATE "Proyecto" SET "orden" = ${orden} WHERE "id" = ${id}`));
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
}

const namesOf = (p: Proyecto) => [...p.imagenes.map((i) => i.archivo), ...imageNames(p.contenido)];

function toProyecto({ orden, creadoEn, actualizadoEn, tecnologias, imagenes, ...rest }: Row): Proyecto {
  return { ...rest, tecnologias: tecnologias as string[], imagenes: imagenes as unknown as ImagenProyecto[] };
}

const toEditable = (row: Row): Editable<Proyecto> => ({ ...toProyecto(row), actualizadoEn: row.actualizadoEn.toISOString() });
