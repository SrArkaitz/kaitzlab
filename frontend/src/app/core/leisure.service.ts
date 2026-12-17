import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Editable, Ocio, OcioInput, OcioResumen } from '@kaitzlab/shared';
import { map, Observable } from 'rxjs';
import { API_BASE } from './api-base';
import { transferred } from './transferred';

@Injectable({ providedIn: 'root' })
export class LeisureService {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE);
  private readonly transfer = transferred();

  list(): Observable<OcioResumen[]> {
    return this.transfer('ocio', this.http.get<OcioResumen[]>(`${this.base}/api/ocio`));
  }

  /** ¿Hay algo publicado? Va aparte de list() porque lo que llega del servidor solo se aprovecha una vez. */
  any(): Observable<boolean> {
    return this.transfer('hay-ocio', this.http.get<OcioResumen[]>(`${this.base}/api/ocio`).pipe(map((items) => items.length > 0)));
  }

  get(slug: string): Observable<Ocio> {
    return this.transfer(`ocio:${slug}`, this.http.get<Ocio>(`${this.base}/api/ocio/${encodeURIComponent(slug)}`));
  }

  // ---------- Panel ----------

  listAll(): Observable<Editable<Ocio>[]> {
    return this.http.get<Editable<Ocio>[]>('/api/admin/ocio');
  }

  save(id: number | null, input: object): Observable<Editable<Ocio>> {
    return id === null
      ? this.http.post<Editable<Ocio>>('/api/admin/ocio', input)
      : this.http.put<Editable<Ocio>>(`/api/admin/ocio/${id}`, input);
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`/api/admin/ocio/${id}`);
  }

  reorder(ids: number[]): Observable<void> {
    return this.http.put<void>('/api/admin/ocio/orden', { ids });
  }
}
