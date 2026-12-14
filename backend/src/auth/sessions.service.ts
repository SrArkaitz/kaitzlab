import { Injectable } from '@nestjs/common';
import { createHash, randomBytes } from 'crypto';
import type { CookieOptions, Response } from 'express';
import { PrismaService } from '../prisma/prisma.service';

export const SESSION_COOKIE = 'kaitzlab_sesion';
const SESSION_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

/**
 * Sesiones guardadas en la base de datos. La cookie lleva un token aleatorio
 * y aquí solo se guarda su hash, así que una copia de la base de datos no
 * sirve para entrar.
 */
@Injectable()
export class SessionsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(res: Response): Promise<void> {
    const token = randomBytes(32).toString('base64url');
    const expiresAt = new Date(Date.now() + SESSION_DAYS * DAY_MS);
    await this.prisma.session.deleteMany({ where: { expiresAt: { lt: new Date() } } });
    await this.prisma.session.create({ data: { tokenHash: hashToken(token), expiresAt } });
    res.cookie(SESSION_COOKIE, token, { ...cookieOptions(), expires: expiresAt });
  }

  async isValid(token: string): Promise<boolean> {
    const session = await this.prisma.session.findUnique({ where: { tokenHash: hashToken(token) } });
    return !!session && session.expiresAt.getTime() > Date.now();
  }

  async destroy(token: string | undefined, res: Response): Promise<void> {
    if (token) await this.prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } });
    res.clearCookie(SESSION_COOKIE, cookieOptions());
  }
}

/**
 * En producción la cookie solo viaja por HTTPS. Para entrar por http://IP:puerto
 * desde casa hay que poner COOKIE_SECURE=false.
 */
function cookieOptions(): CookieOptions {
  const secure = process.env.COOKIE_SECURE
    ? process.env.COOKIE_SECURE === 'true'
    : process.env.NODE_ENV === 'production';
  return { httpOnly: true, sameSite: 'strict', secure, path: '/' };
}
