import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { Dificultad, Editable, ImagenProyecto, Ocio, OcioInput, OcioResumen, TipoOcio } from '@kaitzlab/shared';
import { asList, asObject } from '../common/validation';
import type { Ocio as Row } from '../generated/prisma/client';
import { imageNames } from '../imagenes/files';
import { ImagenesService } from '../imagenes/imagenes.service';
import { PrismaService } from '../prisma/prisma.service';
import { readOcio } from './ocio.validation';

@Injectable()
export class OcioService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly images: ImagenesService,
  ) {}

  async listPublished(): Promise<OcioResumen[]> {
    const rows = await this.prisma.ocio.findMany({ where: { publicado: true }, orderBy: { orden: 'asc' } });
    return rows.map(toOcio).map((item) => {
      const { id, contenido, imagenes, publicado, ...rest } = item;
      return { ...rest, portada: imagenes[0] ?? null, conPagina: hasPage(item) };
    });
  }

  async getPublished(slug: string): Promise<Ocio> {
    const row = await this.prisma.ocio.findFirst({ where: { slug, publicado: true } });
    const item = row && toOcio(row);
    if (!item || !hasPage(item)) throw new NotFoundException('No existe esa página');
    return item;
  }

  async listAll(): Promise<Editable<Ocio>[]> {
    return (await this.prisma.ocio.findMany({ orderBy: { orden: 'asc' } })).map(toEditable);
  }

  /** Lo nuevo sale primero. */
  async create(body: unknown): Promise<Editable<Ocio>> {
    const data = await this.read(body);
    const { _min } = await this.prisma.ocio.aggregate({ _min: { orden: true } });
    return toEditable(await this.prisma.ocio.create({ data: { ...data, orden: (_min.orden ?? 1) - 1 } }));
  }

  async update(id: number, body: unknown): Promise<Editable<Ocio>> {
    const before = await this.find(id);
    const data = await this.read(body, id);
    const row = await this.prisma.ocio.update({ where: { id }, data });
    await this.images.clean(namesOf(before));
    return toEditable(row);
  }

  async remove(id: number): Promise<void> {
    const before = await this.find(id);
    await this.prisma.ocio.delete({ where: { id } });
    await this.images.clean(namesOf(before));
  }

  /** { ids } en el orden en que se quieren ver. En SQL, para no cambiar la fecha de las fichas. */
  async reorder(body: unknown): Promise<void> {
    const ids = asList(asObject(body)['ids'], 'Orden', 500);
    if (!ids.every((id): id is number => Number.isInteger(id))) throw new BadRequestException('Orden: valor no válido');
    await this.prisma.$transaction(ids.map((id, orden) => this.prisma.$executeRaw`UPDATE "Ocio" SET "orden" = ${orden} WHERE "id" = ${id}`));
  }

  private async read(body: unknown, id?: number) {
    const input: OcioInput = readOcio(body);
    const other = await this.prisma.ocio.findUnique({ where: { slug: input.slug } });
    if (other && other.id !== id) throw new ConflictException(`Ya hay una tarjeta en /ocio/${input.slug}`);
    return { ...input, imagenes: input.imagenes.map((i) => ({ ...i })) };
  }

  private async find(id: number): Promise<Ocio> {
    const row = await this.prisma.ocio.findUnique({ where: { id } });
    if (!row) throw new NotFoundException('No existe esa tarjeta');
    return toOcio(row);
  }
}

const namesOf = (item: Ocio) => [...item.imagenes.map((i) => i.archivo), ...imageNames(item.contenido)];

/** Con solo una foto y el resumen, la tarjeta ya lo dice todo. */
export const hasPage = (item: OcioInput) => !!item.contenido || item.imagenes.length > 1;

export function toOcio({ orden, creadoEn, actualizadoEn, tipo, dificultad, imagenes, ...rest }: Row): Ocio {
  return { ...rest, tipo: tipo as TipoOcio, dificultad: dificultad as Dificultad | null, imagenes: imagenes as unknown as ImagenProyecto[] };
}

const toEditable = (row: Row): Editable<Ocio> => ({ ...toOcio(row), actualizadoEn: row.actualizadoEn.toISOString() });
