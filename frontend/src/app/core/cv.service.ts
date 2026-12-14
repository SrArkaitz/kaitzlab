import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable, makeStateKey, PLATFORM_ID, TransferState } from '@angular/core';
import type { Cv } from '@kaitzlab/shared';
import { Observable, of, tap } from 'rxjs';
import { API_BASE } from './api-base';

const CV_KEY = makeStateKey<Cv | null>('cv');

@Injectable({ providedIn: 'root' })
export class CvService {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE);
  private readonly state = inject(TransferState);
  private readonly inBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /** El CV que pidió el servidor al renderizar viaja con la página y no se vuelve a pedir. */
  get(): Observable<Cv | null> {
    if (this.inBrowser && this.state.hasKey(CV_KEY)) {
      const cv = this.state.get(CV_KEY, null);
      this.state.remove(CV_KEY);
      return of(cv);
    }
    return this.http.get<Cv | null>(`${this.base}/api/cv`).pipe(
      tap((cv) => {
        if (!this.inBrowser) this.state.set(CV_KEY, cv);
      }),
    );
  }

  save(cv: Cv): Observable<void> {
    return this.http.put<void>('/api/admin/cv', cv);
  }
}
