import { BadRequestException, Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';

const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

/** Antispam de Cloudflare. Solo se usa si están las dos claves. */
@Injectable()
export class TurnstileService {
  private readonly logger = new Logger(TurnstileService.name);
  private readonly secret = process.env.TURNSTILE_SECRET_KEY?.trim() || '';
  private readonly site = process.env.TURNSTILE_SITE_KEY?.trim() || '';
  readonly siteKey = this.secret && this.site ? this.site : null;

  constructor() {
    if (!this.siteKey) this.logger.warn('Sin claves de Turnstile: el formulario de contacto solo tiene el límite de envíos');
  }

  async verify(token: string, ip: string): Promise<void> {
    if (!this.siteKey) return;
    let ok = false;
    try {
      const res = await fetch(VERIFY_URL, {
        method: 'POST',
        body: new URLSearchParams({ secret: this.secret, response: token, remoteip: ip }),
        signal: AbortSignal.timeout(10_000),
      });
      ok = ((await res.json()) as { success?: boolean }).success === true;
    } catch (err) {
      this.logger.error(`No se pudo comprobar Turnstile: ${(err as Error).message}`);
      throw new ServiceUnavailableException('No se ha podido enviar. Inténtalo dentro de un momento.');
    }
    if (!ok) throw new BadRequestException('No se ha podido comprobar que eres una persona. Vuelve a intentarlo.');
  }
}
