import { Injectable, Logger, NotFoundException, OnApplicationBootstrap } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import type { Mensaje } from '@kaitzlab/shared';
import { RateLimiter } from '../common/rate-limiter';
import { asObject, emailField, requiredText } from '../common/validation';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from './mail.service';
import { TurnstileService } from './turnstile.service';

const HOUR = 60 * 60_000;

@Injectable()
export class ContactoService implements OnApplicationBootstrap {
  private readonly logger = new Logger(ContactoService.name);
  private readonly byIp = new RateLimiter(5, HOUR);
  /** Tope total, por si el spam llega desde muchas IP. */
  private readonly overall = new RateLimiter(60, HOUR);

  constructor(
    private readonly prisma: PrismaService,
    private readonly turnstile: TurnstileService,
    private readonly mail: MailService,
  ) {}

  async onApplicationBootstrap() {
    await this.removeOld();
  }

  /** La página de privacidad promete que los mensajes se guardan un año como máximo. Va antes de la copia de las 03:30. */
  @Cron('0 0 3 * * *', { timeZone: process.env.TZ || 'Europe/Madrid' })
  async removeOld(): Promise<void> {
    const limit = new Date();
    limit.setFullYear(limit.getFullYear() - 1);
    try {
      const { count } = await this.prisma.mensaje.deleteMany({ where: { recibidoEn: { lt: limit } } });
      if (count) this.logger.log(`Mensajes de más de un año borrados: ${count}`);
    } catch (err) {
      this.logger.error(`No se pudieron borrar los mensajes antiguos: ${(err as Error).message}`);
    }
  }

  async send(body: unknown, ip: string): Promise<void> {
    const b = asObject(body);
    this.byIp.check(ip);
    this.overall.check('total');
    const message = {
      nombre: requiredText(b['nombre'], 'El nombre', 100).replace(/\s+/g, ' '),
      email: emailField(b['email']),
      mensaje: requiredText(b['mensaje'], 'El mensaje', 5000),
    };
    this.byIp.hit(ip);
    // Al bot se le responde como si todo hubiera ido bien.
    if (b['web']) return;
    await this.turnstile.verify(typeof b['token'] === 'string' ? b['token'] : '', ip);
    this.overall.hit('total');
    await this.prisma.mensaje.create({ data: message });
    void this.mail.notify(message);
  }

  async list(): Promise<Mensaje[]> {
    const rows = await this.prisma.mensaje.findMany({ orderBy: { recibidoEn: 'desc' }, take: 200 });
    return rows.map((m) => ({ ...m, recibidoEn: m.recibidoEn.toISOString() }));
  }

  async setRead(id: number, body: unknown): Promise<void> {
    const { count } = await this.prisma.mensaje.updateMany({ where: { id }, data: { leido: asObject(body)['leido'] === true } });
    if (!count) throw new NotFoundException('No existe ese mensaje');
  }

  async remove(id: number): Promise<void> {
    await this.prisma.mensaje.deleteMany({ where: { id } });
  }
}
