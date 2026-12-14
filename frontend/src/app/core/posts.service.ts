import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { AdminPost, Etiqueta, Post, PostInput, PostPage } from '@kaitzlab/shared';
import { Observable } from 'rxjs';
import { API_BASE } from './api-base';
import { transferred } from './transferred';

@Injectable({ providedIn: 'root' })
export class PostsService {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE);
  private readonly transfer = transferred();

  list(tag: string, page: number): Observable<PostPage> {
    const params = new HttpParams({ fromObject: { etiqueta: tag, pagina: page } });
    return this.transfer(`posts:${tag}:${page}`, this.http.get<PostPage>(`${this.base}/api/posts`, { params }));
  }

  get(slug: string): Observable<Post> {
    return this.transfer(`post:${slug}`, this.http.get<Post>(`${this.base}/api/posts/${encodeURIComponent(slug)}`));
  }

  tags(): Observable<Etiqueta[]> {
    return this.transfer('etiquetas', this.http.get<Etiqueta[]>(`${this.base}/api/etiquetas`));
  }

  // ---------- Panel ----------

  listAll(): Observable<AdminPost[]> {
    return this.http.get<AdminPost[]>('/api/admin/posts');
  }

  save(id: number | null, input: PostInput): Observable<AdminPost> {
    return id === null ? this.http.post<AdminPost>('/api/admin/posts', input) : this.http.put<AdminPost>(`/api/admin/posts/${id}`, input);
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`/api/admin/posts/${id}`);
  }
}
