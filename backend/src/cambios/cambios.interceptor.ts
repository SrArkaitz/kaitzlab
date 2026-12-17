import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import type { Apartado } from '@kaitzlab/shared';
import type { Request } from 'express';
import { mergeMap, Observable } from 'rxjs';
import { PrismaService } from '../prisma/prisma.service';

const APARTADOS: Record<string, Apartado> = { cv: 'cv', 'sobre-mi': 'sobre-mi', proyectos: 'proyectos', posts: 'blog', ocio: 'ocio' };

/** Apunta la fecha de cada cambio hecho en el panel: guardar, borrar u ordenar. */
@Injectable()
export class CambiosInterceptor implements NestInterceptor {
  private readonly logger = new Logger(CambiosInterceptor.name);

  constructor(private readonly prisma: PrismaService) {}

  intercept(ctx: ExecutionContext, next: CallHandler): Observable<unknown> {
    const { method, path } = ctx.switchToHttp().getRequest<Request>();
    const apartado = method === 'GET' ? undefined : APARTADOS[/^\/api\/admin\/([^/]+)/.exec(path)?.[1] ?? ''];
    if (!apartado) return next.handle();
    return next.handle().pipe(
      mergeMap(async (result: unknown) => {
        await this.note(apartado);
        return result;
      }),
    );
  }

  /** El cambio ya está guardado: si falla la fecha, no se da por fallido. */
  private async note(apartado: Apartado): Promise<void> {
    const fecha = new Date();
    try {
      await this.prisma.cambio.upsert({ where: { apartado }, create: { apartado, fecha }, update: { fecha } });
    } catch (err) {
      this.logger.error('No se ha podido apuntar la fecha del cambio', err);
    }
  }
}
