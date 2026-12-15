import { Body, Controller, Get, HttpCode, Put, Res } from '@nestjs/common';
import type { Response } from 'express';
import { Public } from '../auth/auth.guard';
import { CvService } from './cv.service';

@Controller()
export class CvController {
  constructor(private readonly cv: CvService) {}

  @Public()
  @Get('cv')
  async get(@Res() res: Response): Promise<void> {
    // res.json para responder "null" (y no un cuerpo vacío) cuando aún no hay CV.
    res.json(await this.cv.get());
  }

  @Put('admin/cv')
  @HttpCode(204)
  save(@Body() body: unknown): Promise<void> {
    return this.cv.save(body);
  }

  @Put('admin/sobre-mi')
  @HttpCode(204)
  saveSobreMi(@Body() body: unknown): Promise<void> {
    return this.cv.saveSobreMi(body);
  }
}
