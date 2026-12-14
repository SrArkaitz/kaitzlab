import { Module } from '@nestjs/common';
import { ImagenesModule } from '../imagenes/imagenes.module';
import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';

@Module({
  imports: [ImagenesModule],
  controllers: [PostsController],
  providers: [PostsService],
})
export class PostsModule {}
