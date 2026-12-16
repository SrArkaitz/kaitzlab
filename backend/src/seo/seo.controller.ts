import { Controller, Get, Header } from '@nestjs/common';
import { Public } from '../auth/auth.guard';
import { siteUrl } from '../common/site';
import { hasPage, toOcio } from '../ocio/ocio.service';
import { PrismaService } from '../prisma/prisma.service';

/** Archivos para buscadores. Van fuera de /api (main.ts). */
@Public()
@Controller()
export class SeoController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('sitemap.xml')
  @Header('Content-Type', 'application/xml; charset=utf-8')
  async sitemap(): Promise<string> {
    const published = { where: { publicado: true }, select: { slug: true, actualizadoEn: true } } as const;
    const [projects, posts, leisure] = await this.prisma.$transaction([
      this.prisma.proyecto.findMany(published),
      this.prisma.post.findMany(published),
      this.prisma.ocio.findMany({ where: { publicado: true } }),
    ]);
    const urls: { path: string; updated?: Date }[] = [
      ...['/', '/sobre-mi', '/cv', '/proyectos', ...(posts.length ? ['/blog'] : []), ...(leisure.length ? ['/ocio'] : []), '/contacto', '/privacidad'].map((path) => ({ path })),
      ...projects.map((p) => ({ path: `/proyectos/${p.slug}`, updated: p.actualizadoEn })),
      ...posts.map((p) => ({ path: `/blog/${p.slug}`, updated: p.actualizadoEn })),
      ...leisure.map(toOcio).filter(hasPage).map((o) => ({ path: `/ocio/${o.slug}` })),
    ];
    const site = siteUrl();
    const entries = urls.map(
      ({ path, updated }) =>
        `  <url><loc>${site}${path}</loc>${updated ? `<lastmod>${updated.toISOString().slice(0, 10)}</lastmod>` : ''}</url>`,
    );
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`;
  }

  @Get('robots.txt')
  @Header('Content-Type', 'text/plain; charset=utf-8')
  robots(): string {
    return `User-agent: *\nDisallow: /admin\n\nSitemap: ${siteUrl()}/sitemap.xml\n`;
  }
}
