import { CanActivate, ExecutionContext, Injectable, SetMetadata, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { SESSION_COOKIE, SessionsService } from './sessions.service';

const IS_PUBLIC = 'isPublic';

/** Ruta accesible sin sesión. */
export const Public = () => SetMetadata(IS_PUBLIC, true);

/** Guard global: todas las rutas piden sesión salvo las marcadas con @Public(). */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly sessions: SessionsService,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    if (this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [ctx.getHandler(), ctx.getClass()])) return true;
    const token = ctx.switchToHttp().getRequest<Request>().cookies?.[SESSION_COOKIE] as string | undefined;
    if (!token || !(await this.sessions.isValid(token))) throw new UnauthorizedException('Inicia sesión para continuar');
    return true;
  }
}
