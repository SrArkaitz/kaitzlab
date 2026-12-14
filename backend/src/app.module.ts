import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { AuthModule } from './auth/auth.module';
import { BackupModule } from './backup/backup.module';
import { CvModule } from './cv/cv.module';
import { HealthController } from './health/health.controller';
import { PrismaModule } from './prisma/prisma.module';
import { ProyectosModule } from './proyectos/proyectos.module';

@Module({
  imports: [ScheduleModule.forRoot(), PrismaModule, AuthModule, CvModule, ProyectosModule, BackupModule],
  controllers: [HealthController],
})
export class AppModule {}
