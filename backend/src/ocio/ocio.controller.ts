import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Put } from '@nestjs/common';
import type { Editable, Ocio, OcioResumen } from '@kaitzlab/shared';
import { Public } from '../auth/auth.guard';
import { OcioService } from './ocio.service';

@Controller()
export class OcioController {
  constructor(private readonly ocio: OcioService) {}

  @Public()
  @Get('ocio')
  list(): Promise<OcioResumen[]> {
    return this.ocio.listPublished();
  }

  @Public()
  @Get('ocio/:slug')
  get(@Param('slug') slug: string): Promise<Ocio> {
    return this.ocio.getPublished(slug);
  }

  @Get('admin/ocio')
  listAll(): Promise<Editable<Ocio>[]> {
    return this.ocio.listAll();
  }

  @Post('admin/ocio')
  create(@Body() body: unknown): Promise<Editable<Ocio>> {
    return this.ocio.create(body);
  }

  @Put('admin/ocio/orden')
  @HttpCode(204)
  reorder(@Body() body: unknown): Promise<void> {
    return this.ocio.reorder(body);
  }

  @Put('admin/ocio/:id')
  update(@Param('id', ParseIntPipe) id: number, @Body() body: unknown): Promise<Editable<Ocio>> {
    return this.ocio.update(id, body);
  }

  @Delete('admin/ocio/:id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.ocio.remove(id);
  }
}
