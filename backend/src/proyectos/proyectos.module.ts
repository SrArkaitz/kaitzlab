import { Module } from '@nestjs/common';
import { ImagenesController } from '../imagenes/imagenes.controller';
import { ProyectosController } from './proyectos.controller';
import { ProyectosService } from './proyectos.service';

@Module({
  controllers: [ProyectosController, ImagenesController],
  providers: [ProyectosService],
})
export class ProyectosModule {}
