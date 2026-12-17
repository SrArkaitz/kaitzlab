import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { AuthModule } from './auth/auth.module';
import { BackupModule } from './backup/backup.module';
import { CambiosController } from './cambios/cambios.controller';
import { CambiosInterceptor } from './cambios/cambios.interceptor';
import { ContactoModule } from './contacto/contacto.module';
import { CvModule } from './cv/cv.module';
import { HealthController } from './health/health.controller';
import { OcioModule } from './ocio/ocio.module';
import { PostsModule } from './posts/posts.module';
import { SeoController } from './seo/seo.controller';
import { PrismaModule } from './prisma/prisma.module';
import { ProyectosModule } from './proyectos/proyectos.module';

@Module({
  imports: [ScheduleModule.forRoot(), PrismaModule, AuthModule, CvModule, ProyectosModule, PostsModule, OcioModule, ContactoModule, BackupModule],
  controllers: [HealthController, SeoController, CambiosController],
  providers: [{ provide: APP_INTERCEPTOR, useClass: CambiosInterceptor }],
})
export class AppModule {}
