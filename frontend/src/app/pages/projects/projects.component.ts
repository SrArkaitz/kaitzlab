import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { ProjectsService } from '../../core/projects.service';
import { ProjectCardComponent } from './project-card.component';

@Component({
  selector: 'app-projects',
  imports: [ProjectCardComponent],
  template: `
    <h1>Proyectos</h1>
    @if (projects(); as list) {
      <div class="cards">
        @for (project of list; track project.slug) {
          <app-project-card [project]="project" />
        } @empty {
          <p>Aún no hay proyectos publicados. Vuelve pronto.</p>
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
  `,
})
export class ProjectsComponent {
  readonly projects = toSignal(inject(ProjectsService).list().pipe(catchError(() => of([]))));
}
