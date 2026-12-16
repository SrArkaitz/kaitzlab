import { Component, inject, RESPONSE_INIT } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Seo } from '../../core/seo';
import type { Proyecto } from '@kaitzlab/shared';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { MarkdownPipe } from '../../core/markdown';
import { ProjectsService } from '../../core/projects.service';
import { PhotosComponent } from '../../layout/photos.component';

@Component({
  selector: 'app-project',
  imports: [RouterLink, MarkdownPipe, PhotosComponent],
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
          <a class="btn btn-main" [href]="item.urlDemo" target="_blank" rel="noopener">{{ item.urlTexto || "Ir a la web" }} ↗</a>
        }
        @if (item.urlRepo) {
          <a class="btn" [href]="item.urlRepo" target="_blank" rel="noopener">Ver el código</a>
        }
      </div>
      <div class="body" [class.columns]="item.contenido && item.imagenes.length">
        @if (item.contenido) {
          <div class="markdown" [innerHTML]="item.contenido | markdown"></div>
        }
        @if (item.imagenes.length) {
          <app-photos [images]="item.imagenes" />
        }
      </div>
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
    .body {
      display: grid;
      gap: 1.25rem 2rem;
      width: 100%;
      min-width: 0;
    }
    @media (min-width: 48rem) {
      .columns {
        grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
        margin-top: 1rem;
      }
    }
  `,
})
export class ProjectComponent {
  private readonly service = inject(ProjectsService);
  private readonly seo = inject(Seo);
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
    this.seo.set({
      title: `${project.titulo} · kaitzlab`,
      description: project.resumen,
      path: `/proyectos/${project.slug}`,
      image: project.imagenes[0]?.archivo,
    });
  }
}
