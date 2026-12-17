import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Put } from '@nestjs/common';
import type { Editable, Proyecto, ProyectoResumen } from '@kaitzlab/shared';
import { Public } from '../auth/auth.guard';
import { ProyectosService } from './proyectos.service';

@Controller()
export class ProyectosController {
  constructor(private readonly proyectos: ProyectosService) {}

  @Public()
  @Get('proyectos')
  list(): Promise<ProyectoResumen[]> {
    return this.proyectos.listPublished();
  }

  @Public()
  @Get('proyectos/:slug')
  get(@Param('slug') slug: string): Promise<Proyecto> {
    return this.proyectos.getPublished(slug);
  }

  @Get('admin/proyectos')
  listAll(): Promise<Editable<Proyecto>[]> {
    return this.proyectos.listAll();
  }

  @Post('admin/proyectos')
  create(@Body() body: unknown): Promise<Editable<Proyecto>> {
    return this.proyectos.create(body);
  }

  @Put('admin/proyectos/orden')
  @HttpCode(204)
  reorder(@Body() body: unknown): Promise<void> {
    return this.proyectos.reorder(body);
  }

  @Put('admin/proyectos/:id')
  update(@Param('id', ParseIntPipe) id: number, @Body() body: unknown): Promise<Editable<Proyecto>> {
    return this.proyectos.update(id, body);
  }

  @Delete('admin/proyectos/:id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.proyectos.remove(id);
  }
}
