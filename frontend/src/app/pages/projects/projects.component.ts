import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { ProjectsService } from '../../core/projects.service';

@Component({
  selector: 'app-projects',
  imports: [RouterLink],
  template: `
    <h1>Proyectos</h1>
    @if (projects(); as list) {
      <div class="grid">
        @for (project of list; track project.slug) {
          <article class="card">
            @if (project.portada; as cover) {
              <img [src]="'/api/imagenes/' + cover.archivo" [alt]="cover.alt" loading="lazy" />
            }
            <h2><a [routerLink]="['/proyectos', project.slug]">{{ project.titulo }}</a></h2>
            <p>{{ project.resumen }}</p>
            <ul class="tags">
              @for (tag of project.tecnologias; track $index) {
                <li>{{ tag }}</li>
              }
            </ul>
          </article>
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
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(18rem, 100%), 1fr));
      gap: 1.25rem;
    }
    article {
      position: relative;
      display: grid;
      gap: 0.75rem;
      align-content: start;
      transition: transform 0.2s;
    }
    article:hover {
      transform: translateY(-4px) rotate(-0.4deg);
    }
    article:focus-within {
      outline: 3px solid var(--second);
    }
    img {
      width: 100%;
      aspect-ratio: 16 / 10;
      object-fit: cover;
      border-radius: 16px;
    }
    h2 {
      font-size: 1.35rem;
    }
    h2 a {
      text-decoration: none;
    }
    /* Toda la tarjeta abre el proyecto. */
    h2 a::after {
      content: '';
      position: absolute;
      inset: 0;
    }
    @media (prefers-reduced-motion: reduce) {
      article,
      article:hover {
        transition: none;
        transform: none;
      }
    }
  `,
})
export class ProjectsComponent {
  readonly projects = toSignal(inject(ProjectsService).list().pipe(catchError(() => of([]))));
}
