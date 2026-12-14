import { BadRequestException, Body, Controller, Get, NotFoundException, Param, Post, Res } from '@nestjs/common';
import type { Response } from 'express';
import { existsSync } from 'fs';
import { mkdir, writeFile } from 'fs/promises';
import { join } from 'path';
import { Public } from '../auth/auth.guard';
import { IMAGE_FILE_RE, imageExtension, imagesDir, newImageName } from './files';

@Controller()
export class ImagenesController {
  /** La imagen llega tal cual en el cuerpo, ya reducida por el navegador. */
  @Post('admin/imagenes')
  async upload(@Body() body: unknown): Promise<{ archivo: string }> {
    if (!Buffer.isBuffer(body) || !body.length) throw new BadRequestException('Falta la imagen');
    const archivo = newImageName(imageExtension(body));
    await mkdir(imagesDir(), { recursive: true });
    await writeFile(join(imagesDir(), archivo), body);
    return { archivo };
  }

  @Public()
  @Get('imagenes/:archivo')
  get(@Param('archivo') archivo: string, @Res() res: Response): void {
    const path = join(imagesDir(), archivo);
    if (!IMAGE_FILE_RE.test(archivo) || !existsSync(path)) throw new NotFoundException('No existe esa imagen');
    // Cada archivo tiene un nombre único y no cambia.
    res.sendFile(path, { headers: { 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' } });
  }
}
