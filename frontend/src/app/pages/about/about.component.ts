import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import type { Cv } from '@kaitzlab/shared';
import { catchError, of } from 'rxjs';
import { CvService } from '../../core/cv.service';
import { period } from '../../core/dates';
import { AvatarComponent } from '../../layout/avatar.component';
import { CvButtonComponent } from '../../layout/cv-button.component';

@Component({
  selector: 'app-about',
  imports: [AvatarComponent, CvButtonComponent],
  templateUrl: './about.component.html',
  styleUrl: './about.component.css',
})
export class AboutComponent {
  readonly cv = toSignal(inject(CvService).get().pipe(catchError(() => of(null))));
  readonly jobs = computed(() => this.cv()?.experiencias.filter((e) => !e.otra) ?? []);
  readonly otherJobs = computed(() => this.cv()?.experiencias.filter((e) => e.otra) ?? []);
  readonly skills = computed(() => groupSkills(this.cv() ?? null));
  readonly period = period;

  lines(text: string): string[] {
    return text.split('\n').map((l) => l.trim()).filter(Boolean);
  }
}

function groupSkills(cv: Cv | null): { category: string; names: string[] }[] {
  const groups = new Map<string, string[]>();
  for (const { categoria, nombre } of cv?.habilidades ?? []) {
    groups.set(categoria, [...(groups.get(categoria) ?? []), nombre]);
  }
  return [...groups].map(([category, names]) => ({ category, names }));
}
