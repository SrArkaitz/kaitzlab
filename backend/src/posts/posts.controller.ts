import { Body, Controller, Delete, Get, Header, HttpCode, Param, ParseIntPipe, Post as HttpPost, Put, Query } from '@nestjs/common';
import type { AdminPost, Etiqueta, Post, PostPage } from '@kaitzlab/shared';
import { Public } from '../auth/auth.guard';
import { PostsService } from './posts.service';
import { rss } from './rss';

@Controller()
export class PostsController {
  private readonly siteUrl = (process.env.PUBLIC_URL || 'https://kaitzlab.com').replace(/\/+$/, '');

  constructor(private readonly posts: PostsService) {}

  @Public()
  @Get('posts')
  list(@Query('etiqueta') tag: unknown, @Query('pagina') page: unknown): Promise<PostPage> {
    return this.posts.list(tag, page);
  }

  @Public()
  @Get('posts/:slug')
  get(@Param('slug') slug: string): Promise<Post> {
    return this.posts.get(slug);
  }

  @Public()
  @Get('etiquetas')
  tags(): Promise<Etiqueta[]> {
    return this.posts.tags();
  }

  /** Fuera de /api (main.ts). */
  @Public()
  @Get('rss.xml')
  @Header('Content-Type', 'application/rss+xml; charset=utf-8')
  async feed(): Promise<string> {
    return rss(await this.posts.latest(30), this.siteUrl);
  }

  @Get('admin/posts')
  listAll(): Promise<AdminPost[]> {
    return this.posts.listAll();
  }

  @HttpPost('admin/posts')
  create(@Body() body: unknown): Promise<AdminPost> {
    return this.posts.create(body);
  }

  @Put('admin/posts/:id')
  update(@Param('id', ParseIntPipe) id: number, @Body() body: unknown): Promise<AdminPost> {
    return this.posts.update(id, body);
  }

  @Delete('admin/posts/:id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.posts.remove(id);
  }
}
