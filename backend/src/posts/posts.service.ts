import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { AdminPost, Etiqueta, Post, PostPage, PostResumen } from '@kaitzlab/shared';
import { slugify } from '../common/validation';
import type { Prisma } from '../generated/prisma/client';
import { imageNames } from '../imagenes/files';
import { ImagenesService } from '../imagenes/imagenes.service';
import { PrismaService } from '../prisma/prisma.service';
import { readPost } from './posts.validation';

export const PAGE_SIZE = 10;

const withTags = { etiquetas: { select: { nombre: true, slug: true }, orderBy: { nombre: 'asc' } } } as const;
type Row = Prisma.PostGetPayload<{ include: typeof withTags }>;

@Injectable()
export class PostsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly images: ImagenesService,
  ) {}

  async list(tag: unknown, page: unknown): Promise<PostPage> {
    const where: Prisma.PostWhereInput = {
      publicado: true,
      ...(typeof tag === 'string' && tag ? { etiquetas: { some: { slug: tag } } } : {}),
    };
    const total = await this.prisma.post.count({ where });
    const paginas = Math.max(1, Math.ceil(total / PAGE_SIZE));
    const pagina = Math.min(paginas, Math.max(1, Math.trunc(Number(page)) || 1));
    const rows = await this.prisma.post.findMany({
      where,
      include: withTags,
      orderBy: { publicadoEn: 'desc' },
      skip: (pagina - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    });
    return { posts: rows.map(toSummary), pagina, paginas };
  }

  /** Las últimas entradas, para el RSS. */
  async latest(take: number): Promise<PostResumen[]> {
    const rows = await this.prisma.post.findMany({ where: { publicado: true }, include: withTags, orderBy: { publicadoEn: 'desc' }, take });
    return rows.map(toSummary);
  }

  async get(slug: string): Promise<Post> {
    const row = await this.prisma.post.findFirst({ where: { slug, publicado: true }, include: withTags });
    if (!row) throw new NotFoundException('No existe esa entrada');
    const tags = row.etiquetas.map((t) => t.slug);
    const others = await this.prisma.post.findMany({
      where: { publicado: true, id: { not: row.id }, etiquetas: { some: { slug: { in: tags } } } },
      include: withTags,
      orderBy: { publicadoEn: 'desc' },
    });
    const shared = (post: Row) => post.etiquetas.filter((t) => tags.includes(t.slug)).length;
    // sort es estable: a igualdad de etiquetas, las más recientes primero.
    const relacionados = others.sort((a, b) => shared(b) - shared(a)).slice(0, 3).map(toSummary);
    return { ...toSummary(row), contenido: row.contenido, relacionados };
  }

  /** Etiquetas con alguna entrada publicada. */
  async tags(): Promise<Etiqueta[]> {
    return this.prisma.etiqueta.findMany({
      where: { posts: { some: { publicado: true } } },
      select: { nombre: true, slug: true },
      orderBy: { nombre: 'asc' },
    });
  }

  async listAll(): Promise<AdminPost[]> {
    const rows = await this.prisma.post.findMany({ include: withTags, orderBy: { creadoEn: 'desc' } });
    return rows.map(toAdmin);
  }

  async create(body: unknown): Promise<AdminPost> {
    const { etiquetas, ...data } = await this.read(body);
    const row = await this.prisma.post.create({
      data: { ...data, publicadoEn: data.publicado ? new Date() : null, etiquetas: { connectOrCreate: etiquetas } },
      include: withTags,
    });
    return toAdmin(row);
  }

  async update(id: number, body: unknown): Promise<AdminPost> {
    const before = await this.find(id);
    const { etiquetas, ...data } = await this.read(body, id);
    const row = await this.prisma.post.update({
      where: { id },
      data: {
        ...data,
        publicadoEn: before.publicadoEn ?? (data.publicado ? new Date() : null),
        etiquetas: { set: [], connectOrCreate: etiquetas },
      },
      include: withTags,
    });
    await this.clean(before);
    return toAdmin(row);
  }

  async remove(id: number): Promise<void> {
    const before = await this.find(id);
    await this.prisma.post.delete({ where: { id } });
    await this.clean(before);
  }

  private async read(body: unknown, id?: number) {
    const { portada, etiquetas, ...input } = readPost(body);
    const other = await this.prisma.post.findUnique({ where: { slug: input.slug } });
    if (other && other.id !== id) throw new ConflictException(`Ya hay una entrada en /blog/${input.slug}`);
    return {
      ...input,
      portada: portada?.archivo ?? null,
      portadaAlt: portada?.alt ?? '',
      etiquetas: etiquetas.map((nombre) => ({ where: { slug: slugify(nombre) }, create: { nombre, slug: slugify(nombre) } })),
    };
  }

  private async find(id: number) {
    const row = await this.prisma.post.findUnique({ where: { id } });
    if (!row) throw new NotFoundException('No existe esa entrada');
    return row;
  }

  /** Borra las etiquetas que se hayan quedado sin entradas y las imágenes que ya no se usen. */
  private async clean(before: { portada: string | null; contenido: string }) {
    await this.prisma.etiqueta.deleteMany({ where: { posts: { none: {} } } });
    await this.images.clean([...(before.portada ? [before.portada] : []), ...imageNames(before.contenido)]);
  }
}

/** A 200 palabras por minuto. */
const minutes = (text: string) => Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 200));

function toSummary(row: Row): PostResumen {
  return {
    slug: row.slug,
    titulo: row.titulo,
    resumen: row.resumen,
    portada: row.portada ? { archivo: row.portada, alt: row.portadaAlt } : null,
    etiquetas: row.etiquetas,
    publicadoEn: (row.publicadoEn ?? row.creadoEn).toISOString(),
    minutos: minutes(row.contenido),
  };
}

function toAdmin(row: Row): AdminPost {
  return {
    id: row.id,
    slug: row.slug,
    titulo: row.titulo,
    resumen: row.resumen,
    contenido: row.contenido,
    portada: row.portada ? { archivo: row.portada, alt: row.portadaAlt } : null,
    etiquetas: row.etiquetas.map((t) => t.nombre),
    publicado: row.publicado,
    publicadoEn: row.publicadoEn?.toISOString() ?? null,
    actualizadoEn: row.actualizadoEn.toISOString(),
  };
}
