import { Component, ElementRef, inject, RESPONSE_INIT, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Seo } from '../../core/seo';
import type { ImagenProyecto, Proyecto } from '@kaitzlab/shared';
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
          <div class="photos">
            @for (image of item.imagenes; track image.archivo) {
              <button type="button" [attr.aria-label]="'Ampliar la imagen' + (image.alt ? ': ' + image.alt : '')" (click)="enlarge(image)">
                <img [src]="'/api/imagenes/' + image.archivo" [alt]="image.alt" loading="lazy" />
              </button>
            }
          </div>
        }
      </div>
    } @else if (project() === null) {
      <h1>Proyecto no encontrado</h1>
      <p>No existe o ya no está publicado.</p>
    }
    <!-- Se cierra con Escape, con el botón o pulsando en cualquier sitio. -->
    <dialog #viewer aria-label="Imagen ampliada" (click)="viewer.close()" (close)="large.set(null)">
      @if (large(); as image) {
        <img [src]="'/api/imagenes/' + image.archivo" [alt]="image.alt" />
      }
      <button type="button" class="close" aria-label="Cerrar">×</button>
    </dialog>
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
    .photos {
      display: grid;
      gap: 1.25rem;
      align-content: start;
      justify-items: start;
      min-width: 0;
    }
    .photos button {
      padding: 0;
      border: 0;
      background: none;
      border-radius: var(--radius);
      cursor: zoom-in;
    }
    .photos img {
      display: block;
      max-width: 100%;
      height: auto;
      border-radius: var(--radius);
      border: 1px solid var(--line);
    }
    @media (min-width: 48rem) {
      .columns {
        grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
        margin-top: 1rem;
      }
    }
    dialog {
      max-width: none;
      max-height: none;
      padding: 0;
      border: 0;
      background: none;
      cursor: zoom-out;
    }
    dialog::backdrop {
      background: rgb(0 0 0 / 0.8);
    }
    dialog img {
      display: block;
      max-width: calc(100vw - 2rem);
      max-height: calc(100dvh - 2rem);
      border-radius: 16px;
    }
    .close {
      position: absolute;
      top: 0.75rem;
      right: 0.75rem;
      width: 2.75rem;
      height: 2.75rem;
      border: 0;
      border-radius: 50%;
      background: rgb(0 0 0 / 0.7);
      color: #fff;
      font: 700 1.5rem/1 var(--body);
      cursor: pointer;
      transition:
        transform 0.2s,
        background-color 0.2s,
        color 0.2s;
    }
    .close:hover {
      background: var(--accent);
      color: var(--on-accent);
      transform: rotate(90deg) scale(1.15);
    }
    .close:active {
      transform: rotate(90deg) scale(0.95);
    }
    @media (prefers-reduced-motion: reduce) {
      .close {
        transition: none;
      }
      .close:hover,
      .close:active {
        transform: none;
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

  /** La imagen que se está viendo en grande. */
  readonly large = signal<ImagenProyecto | null>(null);
  private readonly viewer = viewChild.required<ElementRef<HTMLDialogElement>>('viewer');

  enlarge(image: ImagenProyecto) {
    this.large.set(image);
    this.viewer().nativeElement.showModal();
  }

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
