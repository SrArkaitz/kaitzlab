import { BadRequestException, Injectable } from '@nestjs/common';
import type { Cv, Enlace } from '@kaitzlab/shared';
import { imageNames } from '../imagenes/files';
import { ImagenesService } from '../imagenes/imagenes.service';
import { PrismaService } from '../prisma/prisma.service';
import { readCv, readSobreMi } from './cv.validation';

const byOrder = { orderBy: { orden: 'asc' } } as const;
const ordered = <T>(list: T[]) => list.map((item, orden) => ({ ...item, orden }));

@Injectable()
export class CvService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly images: ImagenesService,
  ) {}

  /** null mientras no se haya guardado nunca. */
  async get(): Promise<Cv | null> {
    const [perfil, experiencias, formacion, habilidades, certificaciones, idiomas, aficiones] = await this.prisma.$transaction([
      this.prisma.perfil.findUnique({ where: { id: 1 } }),
      this.prisma.experiencia.findMany(byOrder),
      this.prisma.formacion.findMany(byOrder),
      this.prisma.habilidad.findMany(byOrder),
      this.prisma.certificacion.findMany(byOrder),
      this.prisma.idioma.findMany(byOrder),
      this.prisma.aficion.findMany(byOrder),
    ]);
    if (!perfil) return null;
    const clean = <T extends { id: number; orden: number }>({ id, orden, ...rest }: T) => rest;
    const { id, enlaces, ...datos } = perfil;
    return {
      perfil: { ...datos, enlaces: enlaces as unknown as Enlace[] },
      experiencias: experiencias.map((e) => ({ ...clean(e), tecnologias: e.tecnologias as string[] })),
      formacion: formacion.map(clean),
      habilidades: habilidades.map(clean),
      certificaciones: certificaciones.map(clean),
      idiomas: idiomas.map(clean),
      aficiones: aficiones.map(clean),
    };
  }

  /** Sustituye el CV entero en una sola transacción. No toca lo de "Sobre mí". */
  async save(body: unknown): Promise<void> {
    const cv = readCv(body);
    const perfil = { ...cv.perfil, enlaces: cv.perfil.enlaces.map((e) => ({ ...e })) };
    await this.prisma.$transaction([
      this.prisma.perfil.upsert({ where: { id: 1 }, create: { id: 1, ...perfil }, update: perfil }),
      this.prisma.experiencia.deleteMany(),
      this.prisma.experiencia.createMany({ data: ordered(cv.experiencias) }),
      this.prisma.formacion.deleteMany(),
      this.prisma.formacion.createMany({ data: ordered(cv.formacion) }),
      this.prisma.habilidad.deleteMany(),
      this.prisma.habilidad.createMany({ data: ordered(cv.habilidades) }),
      this.prisma.certificacion.deleteMany(),
      this.prisma.certificacion.createMany({ data: ordered(cv.certificaciones) }),
      this.prisma.idioma.deleteMany(),
      this.prisma.idioma.createMany({ data: ordered(cv.idiomas) }),
    ]);
  }

  /** Guarda el texto y las tarjetas de "Sobre mí". */
  async saveSobreMi(body: unknown): Promise<void> {
    const { sobreMi, aficiones } = readSobreMi(body);
    const before = await this.prisma.perfil.findUnique({ where: { id: 1 }, select: { sobreMi: true } });
    if (!before) throw new BadRequestException('Guarda antes el CV');
    const hobbies = await this.prisma.aficion.findMany({ select: { imagen: true } });
    await this.prisma.$transaction([
      this.prisma.perfil.update({ where: { id: 1 }, data: { sobreMi } }),
      this.prisma.aficion.deleteMany(),
      this.prisma.aficion.createMany({ data: ordered(aficiones) }),
    ]);
    await this.images.clean([...imageNames(before.sobreMi), ...hobbies.flatMap((a) => a.imagen ?? [])]);
  }
}
