import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Cv, CvInput, SobreMiInput } from '@kaitzlab/shared';
import { Observable } from 'rxjs';
import { API_BASE } from './api-base';
import { transferred } from './transferred';

@Injectable({ providedIn: 'root' })
export class CvService {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE);
  private readonly transfer = transferred();

  get(): Observable<Cv | null> {
    return this.transfer('cv', this.http.get<Cv | null>(`${this.base}/api/cv`));
  }

  save(cv: CvInput): Observable<void> {
    return this.http.put<void>('/api/admin/cv', cv);
  }

  saveSobreMi(data: SobreMiInput): Observable<void> {
    return this.http.put<void>('/api/admin/sobre-mi', data);
  }
}
