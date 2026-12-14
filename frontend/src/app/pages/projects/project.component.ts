import { Component, inject, RESPONSE_INIT } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import type { Proyecto } from '@kaitzlab/shared';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { MarkdownPipe } from '../../core/markdown';
import { ProjectsService } from '../../core/projects.service';

@Component({
  selector: 'app-project',
  imports: [RouterLink, MarkdownPipe],
  template: `
    <a routerLink="/proyectos">← Proyectos</a>
    @if (project(); as item) {
      <h1>{{ item.titulo }}</h1>
      <p class="summary">{{ item.resumen }}</p>
      <ul class="tags">
        @for (tag of item.tecnologias; track $index) {
          <li>{{ tag }}</li>
        }
      </ul>
      <div class="links">
        @if (item.urlDemo) {
          <a class="btn btn-main" [href]="item.urlDemo" rel="noopener">Ver demo</a>
        }
        @if (item.urlRepo) {
          <a class="btn" [href]="item.urlRepo" rel="noopener">Ver el código</a>
        }
      </div>
      @if (item.contenido) {
        <div class="markdown" [innerHTML]="item.contenido | markdown"></div>
      }
      @for (image of item.imagenes; track image.archivo) {
        <img [src]="'/api/imagenes/' + image.archivo" [alt]="image.alt" loading="lazy" />
      }
    } @else if (project() === null) {
      <h1>Proyecto no encontrado</h1>
      <p>No existe o ya no está publicado.</p>
    }
  `,
  styles: `
    :host {
      display: grid;
      gap: 1.25rem;
      justify-items: start;
      min-width: 0;
    }
    h1 {
      font-size: clamp(2.2rem, 6vw, 3.2rem);
    }
    .summary {
      font-size: 1.25rem;
      max-width: 60ch;
    }
    .links {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
    }
    img {
      max-width: 100%;
      height: auto;
      border-radius: var(--radius);
      border: 1px solid var(--line);
    }
  `,
})
export class ProjectComponent {
  private readonly service = inject(ProjectsService);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  /** Solo existe al renderizar en el servidor. */
  private readonly response = inject(RESPONSE_INIT, { optional: true });

  /** undefined: cargando; null: no existe. */
  readonly project = toSignal<Proyecto | null>(
    inject(ActivatedRoute).paramMap.pipe(
      map((params) => params.get('slug') ?? ''),
      switchMap((slug) => this.service.get(slug).pipe(catchError(() => of(null)))),
      tap((project) => this.describe(project)),
    ),
  );

  private describe(project: Proyecto | null) {
    if (!project) {
      if (this.response) this.response.status = 404;
      return;
    }
    this.title.setTitle(`${project.titulo} · kaitzlab`);
    this.meta.updateTag({ name: 'description', content: project.resumen });
  }
}
