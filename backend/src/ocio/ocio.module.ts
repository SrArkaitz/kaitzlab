import { Module } from '@nestjs/common';
import { ImagenesModule } from '../imagenes/imagenes.module';
import { OcioController } from './ocio.controller';
import { OcioService } from './ocio.service';

@Module({
  imports: [ImagenesModule],
  controllers: [OcioController],
  providers: [OcioService],
})
export class OcioModule {}
