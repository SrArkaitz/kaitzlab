import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import * as argon2 from 'argon2';
import { RateLimiter } from '../common/rate-limiter';
import { asObject } from '../common/validation';
import { readHash } from './password';

/** Un único administrador, con las credenciales en variables de entorno. */
@Injectable()
export class AuthService {
  /** 5 fallos desde la misma IP cada 15 minutos. */
  private readonly failuresByIp = new RateLimiter(5, 15 * 60_000);
  private readonly user = process.env.ADMIN_USER?.trim() || 'arkaitz';
  private readonly hash = readHash(process.env.ADMIN_PASSWORD_HASH);

  constructor() {
    if (!this.hash) new Logger(AuthService.name).warn('Sin ADMIN_PASSWORD_HASH válido: no se puede entrar en /admin');
  }

  async login(body: unknown, ip: string): Promise<void> {
    const b = asObject(body);
    const password = typeof b['password'] === 'string' ? b['password'].slice(0, 200) : '';
    this.failuresByIp.check(ip);
    const ok = !!this.hash && (await argon2.verify(this.hash, password)) && b['usuario'] === this.user;
    if (!ok) {
      this.failuresByIp.hit(ip);
      throw new UnauthorizedException('Usuario o contraseña incorrectos');
    }
    this.failuresByIp.reset(ip);
  }
}
