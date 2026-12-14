import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Req } from '@nestjs/common';
import type { ContactoConfig, Mensaje } from '@kaitzlab/shared';
import type { Request } from 'express';
import { Public } from '../auth/auth.guard';
import { clientIp } from '../common/request';
import { ContactoService } from './contacto.service';
import { TurnstileService } from './turnstile.service';

@Controller()
export class ContactoController {
  constructor(
    private readonly contacto: ContactoService,
    private readonly turnstile: TurnstileService,
  ) {}

  @Public()
  @Get('contacto/config')
  config(): ContactoConfig {
    return { turnstileSiteKey: this.turnstile.siteKey };
  }

  @Public()
  @Post('contacto')
  @HttpCode(204)
  send(@Body() body: unknown, @Req() req: Request): Promise<void> {
    return this.contacto.send(body, clientIp(req));
  }

  @Get('admin/mensajes')
  list(): Promise<Mensaje[]> {
    return this.contacto.list();
  }

  @Patch('admin/mensajes/:id')
  @HttpCode(204)
  setRead(@Param('id', ParseIntPipe) id: number, @Body() body: unknown): Promise<void> {
    return this.contacto.setRead(id, body);
  }

  @Delete('admin/mensajes/:id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.contacto.remove(id);
  }
}
