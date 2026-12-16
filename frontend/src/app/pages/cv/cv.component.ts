import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { CvService } from '../../core/cv.service';
import { period } from '../../core/dates';
import { lines } from '../../core/lines';
import { phone } from '../../core/phone';
import { AvatarComponent } from '../../layout/avatar.component';
import { CvButtonComponent } from '../../layout/cv-button.component';
import { CvPrintComponent } from './cv-print.component';
import { groupSkills } from './group-skills';
import { linkIcon } from './link-icon';

@Component({
  selector: 'app-cv',
  imports: [AvatarComponent, CvButtonComponent, CvPrintComponent],
  templateUrl: './cv.component.html',
  styleUrl: './cv.component.css',
})
export class CvComponent {
  readonly cv = toSignal(inject(CvService).get().pipe(catchError(() => of(null))));
  readonly jobs = computed(() => this.cv()?.experiencias.filter((e) => !e.otra) ?? []);
  readonly otherJobs = computed(() => this.cv()?.experiencias.filter((e) => e.otra) ?? []);
  readonly skills = computed(() => groupSkills(this.cv() ?? null));
  readonly tel = computed(() => phone(this.cv()?.perfil.telefono));
  readonly icon = linkIcon;
  readonly period = period;
  readonly lines = lines;
}
