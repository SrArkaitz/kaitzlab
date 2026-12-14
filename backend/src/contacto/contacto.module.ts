import { Module } from '@nestjs/common';
import { ContactoController } from './contacto.controller';
import { ContactoService } from './contacto.service';
import { MailService } from './mail.service';
import { TurnstileService } from './turnstile.service';

@Module({
  controllers: [ContactoController],
  providers: [ContactoService, MailService, TurnstileService],
})
export class ContactoModule {}
