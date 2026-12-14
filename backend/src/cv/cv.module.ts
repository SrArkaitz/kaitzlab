import { Module } from '@nestjs/common';
import { ImagenesModule } from '../imagenes/imagenes.module';
import { CvController } from './cv.controller';
import { CvService } from './cv.service';

@Module({
  imports: [ImagenesModule],
  controllers: [CvController],
  providers: [CvService],
})
export class CvModule {}
