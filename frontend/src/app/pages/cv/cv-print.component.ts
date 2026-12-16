import { Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import type { Cv } from '@kaitzlab/shared';
import { catchError, of } from 'rxjs';
import { period } from '../../core/dates';
import { lines } from '../../core/lines';
import { phone } from '../../core/phone';
import { ProjectsService } from '../../core/projects.service';
import { groupSkills } from './group-skills';

/** El CV en papel: es lo que se guarda al pulsar "Descargar CV (PDF)". En pantalla no se ve. */
@Component({
  selector: 'app-cv-print',
  templateUrl: './cv-print.component.html',
  styleUrl: './cv-print.component.css',
})
export class CvPrintComponent {
  readonly cv = input.required<Cv>();

  readonly jobs = computed(() => this.cv().experiencias.filter((e) => !e.otra));
  readonly otherJobs = computed(() => this.cv().experiencias.filter((e) => e.otra));
  readonly skills = computed(() => groupSkills(this.cv()));
  readonly tel = computed(() => phone(this.cv().perfil.telefono));
  readonly summary = computed(() => lines(this.cv().perfil.resumen));
  private readonly all = toSignal(inject(ProjectsService).list().pipe(catchError(() => of([]))), { initialValue: [] });
  readonly projects = computed(() => this.all().filter((p) => !p.juego));
  readonly period = period;
  readonly lines = lines;

  /** "https://www.ejemplo.com/a/" → "ejemplo.com/a". En papel no se puede pulsar: se lee. */
  address(url: string): string {
    return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
  }
}
