import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { ContactoConfig, ContactoInput, Mensaje } from '@kaitzlab/shared';
import { Observable } from 'rxjs';

/** Solo se usa en el navegador: no necesita la dirección interna de la API. */
@Injectable({ providedIn: 'root' })
export class ContactService {
  private readonly http = inject(HttpClient);

  config(): Observable<ContactoConfig> {
    return this.http.get<ContactoConfig>('/api/contacto/config');
  }

  send(input: ContactoInput): Observable<void> {
    return this.http.post<void>('/api/contacto', input);
  }

  // ---------- Panel ----------

  list(): Observable<Mensaje[]> {
    return this.http.get<Mensaje[]>('/api/admin/mensajes');
  }

  setRead(id: number, leido: boolean): Observable<void> {
    return this.http.patch<void>(`/api/admin/mensajes/${id}`, { leido });
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`/api/admin/mensajes/${id}`);
  }
}
