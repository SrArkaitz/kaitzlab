import { Injectable, Logger } from '@nestjs/common';
import { createTransport, Transporter } from 'nodemailer';
import { PrismaService } from '../prisma/prisma.service';

/** Aviso por correo de los mensajes nuevos, por SMTP. Sin SMTP_HOST solo se guardan. */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transport?: Transporter;

  constructor(private readonly prisma: PrismaService) {
    const host = process.env.SMTP_HOST?.trim();
    if (!host) {
      this.logger.warn('Sin SMTP_HOST: los mensajes de contacto solo se ven en el panel');
      return;
    }
    const port = Number(process.env.SMTP_PORT) || 587;
    const user = process.env.SMTP_USER?.trim();
    this.transport = createTransport({
      host,
      port,
      // 465 empieza cifrado; en los demás puertos se pasa a TLS con STARTTLS.
      secure: port === 465,
      auth: user ? { user, pass: process.env.SMTP_PASS ?? '' } : undefined,
      connectionTimeout: 10_000,
    });
  }

  /** No lanza errores: el mensaje ya está guardado y quien lo escribe no tiene la culpa. */
  async notify(message: { nombre: string; email: string; mensaje: string }): Promise<void> {
    if (!this.transport) return;
    try {
      const to = process.env.MAIL_TO?.trim() || (await this.prisma.perfil.findUnique({ where: { id: 1 } }))?.email;
      const from = process.env.MAIL_FROM?.trim() || process.env.SMTP_USER?.trim() || to;
      if (!to || !from) return this.logger.error('Falta MAIL_TO: no hay a quién avisar');
      await this.transport.sendMail({
        from,
        to,
        replyTo: { name: message.nombre, address: message.email },
        subject: `kaitzlab: mensaje de ${message.nombre}`,
        text: `${message.nombre} <${message.email}> ha escrito:\n\n${message.mensaje}`,
      });
    } catch (err) {
      this.logger.error(`No se pudo enviar el aviso por correo: ${(err as Error).message}`);
    }
  }
}
