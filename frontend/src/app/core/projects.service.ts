import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Editable, Proyecto, ProyectoInput, ProyectoResumen } from '@kaitzlab/shared';
import { Observable } from 'rxjs';
import { API_BASE } from './api-base';
import { transferred } from './transferred';

@Injectable({ providedIn: 'root' })
export class ProjectsService {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE);
  private readonly transfer = transferred();

  list(): Observable<ProyectoResumen[]> {
    return this.transfer('proyectos', this.http.get<ProyectoResumen[]>(`${this.base}/api/proyectos`));
  }

  get(slug: string): Observable<Proyecto> {
    return this.transfer(`proyecto:${slug}`, this.http.get<Proyecto>(`${this.base}/api/proyectos/${encodeURIComponent(slug)}`));
  }

  // ---------- Panel ----------

  listAll(): Observable<Editable<Proyecto>[]> {
    return this.http.get<Editable<Proyecto>[]>('/api/admin/proyectos');
  }

  save(id: number | null, input: ProyectoInput): Observable<Editable<Proyecto>> {
    return id === null
      ? this.http.post<Editable<Proyecto>>('/api/admin/proyectos', input)
      : this.http.put<Editable<Proyecto>>(`/api/admin/proyectos/${id}`, input);
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`/api/admin/proyectos/${id}`);
  }

  reorder(ids: number[]): Observable<void> {
    return this.http.put<void>('/api/admin/proyectos/orden', { ids });
  }

  upload(image: Blob): Observable<{ archivo: string }> {
    return this.http.post<{ archivo: string }>('/api/admin/imagenes', image, { headers: { 'Content-Type': image.type } });
  }
}
