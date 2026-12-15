import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { ProjectsService } from '../../core/projects.service';
import { ProjectCardComponent } from './project-card.component';

@Component({
  selector: 'app-projects',
  imports: [ProjectCardComponent],
  template: `
    <h1>Proyectos</h1>
    @if (projects()?.length === 0) {
      <p>Aún no hay proyectos publicados. Vuelve pronto.</p>
    }
    @if (apps().length) {
      <div class="cards">
        @for (project of apps(); track project.slug) {
          <app-project-card [project]="project" />
        }
      </div>
    }
    @if (games().length) {
      <h2>Juegos</h2>
      <div class="cards">
        @for (project of games(); track project.slug) {
          <app-project-card [project]="project" />
        }
      </div>
    }
  `,
  styles: `
    :host {
      display: grid;
      gap: 1.5rem;
    }
    h1 {
      font-size: clamp(2.2rem, 6vw, 3.2rem);
    }
    h2 {
      margin-top: 1.5rem;
    }
    /* De dos en dos: son pocos y las capturas se ven mejor en grande. */
    .cards {
      grid-template-columns: repeat(auto-fill, minmax(min(22rem, 100%), 1fr));
    }
  `,
})
export class ProjectsComponent {
  readonly projects = toSignal(inject(ProjectsService).list().pipe(catchError(() => of([]))));
  readonly apps = computed(() => this.projects()?.filter((p) => !p.juego) ?? []);
  readonly games = computed(() => this.projects()?.filter((p) => p.juego) ?? []);
}
