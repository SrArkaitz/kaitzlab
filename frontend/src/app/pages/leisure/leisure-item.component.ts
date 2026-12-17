import { Component, inject, RESPONSE_INIT } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import type { Ocio } from '@kaitzlab/shared';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { LeisureService } from '../../core/leisure.service';
import { MarkdownPipe } from '../../core/markdown';
import { Seo } from '../../core/seo';
import { PhotosComponent } from '../../layout/photos.component';
import { LINKS } from './labels';
import { LeisureMetaComponent } from './leisure-meta.component';

@Component({
  selector: 'app-leisure-item',
  imports: [RouterLink, MarkdownPipe, PhotosComponent, LeisureMetaComponent],
  template: `
    <a class="back" routerLink="/ocio">← Ocio</a>
    @if (item(); as data) {
      <h1>{{ data.titulo }}</h1>
      <app-leisure-meta [item]="data" />
      @if (data.url) {
        <a class="btn btn-main" [href]="data.url" target="_blank" rel="noopener">{{ data.urlTexto || links[data.tipo] }} ↗</a>
      }
      <!-- El resumen es solo para la tarjeta. -->
      <div class="body" [class.columns]="data.contenido && data.imagenes.length">
        @if (data.contenido) {
          <div class="markdown" [innerHTML]="data.contenido | markdown"></div>
        }
        @if (data.imagenes.length) {
          <app-photos class="cropped" [class.grid]="!data.contenido" [images]="data.imagenes" />
        }
      </div>
    } @else if (item() === null) {
      <h1>Página no encontrada</h1>
      <p>No existe o ya no está publicada.</p>
    }
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 1.25rem;
    }
    .back,
    .btn {
      justify-self: start;
    }
    h1 {
      font-size: clamp(2.2rem, 6vw, 3.2rem);
    }
    .body {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 1.25rem 2rem;
    }
    /* Sin texto, las fotos ocupan todo el ancho. */
    .grid {
      grid-template-columns: repeat(auto-fill, minmax(min(18rem, 100%), 1fr));
    }
    /* El texto a la izquierda y las fotos a la derecha, como en los proyectos. */
    @media (min-width: 48rem) {
      .columns {
        grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
        margin-top: 1rem;
      }
    }
  `,
})
export class LeisureItemComponent {
  private readonly service = inject(LeisureService);
  private readonly seo = inject(Seo);
  readonly links = LINKS;
  /** Solo existe al renderizar en el servidor. */
  private readonly response = inject(RESPONSE_INIT, { optional: true });

  /** undefined: cargando; null: no existe. */
  readonly item = toSignal<Ocio | null>(
    inject(ActivatedRoute).paramMap.pipe(
      map((params) => params.get('slug') ?? ''),
      switchMap((slug) => this.service.get(slug).pipe(catchError(() => of(null)))),
      tap((item) => this.describe(item)),
    ),
  );

  private describe(item: Ocio | null) {
    if (!item) {
      if (this.response) this.response.status = 404;
      return;
    }
    this.seo.set({
      title: `${item.titulo} · kaitzlab`,
      description: item.resumen,
      path: `/ocio/${item.slug}`,
      image: item.imagenes[0]?.archivo,
    });
  }
}
