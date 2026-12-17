import { Controller, Get } from '@nestjs/common';
import type { Cambios } from '@kaitzlab/shared';
import { PrismaService } from '../prisma/prisma.service';

@Controller('admin/cambios')
export class CambiosController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async list(): Promise<Cambios> {
    const rows = await this.prisma.cambio.findMany();
    return Object.fromEntries(rows.map((c) => [c.apartado, c.fecha.toISOString()]));
  }
}
