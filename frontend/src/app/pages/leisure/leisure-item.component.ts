import { Component, computed, inject, RESPONSE_INIT } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import type { Ocio } from '@kaitzlab/shared';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { LeisureService } from '../../core/leisure.service';
import { MarkdownPipe } from '../../core/markdown';
import { Seo } from '../../core/seo';
import { PhotosComponent } from '../../layout/photos.component';
import { LeisureMetaComponent } from './leisure-meta.component';

@Component({
  selector: 'app-leisure-item',
  imports: [RouterLink, MarkdownPipe, PhotosComponent, LeisureMetaComponent],
  template: `
    <a class="back" routerLink="/ocio">← Ocio</a>
    @if (item(); as data) {
      <h1>{{ data.titulo }}</h1>
      <app-leisure-meta [item]="data" />
      <p class="summary">{{ data.resumen }}</p>
      @if (cover().length) {
        <app-photos class="cropped cover" [images]="cover()" />
      }
      @if (data.contenido) {
        <div class="markdown" [innerHTML]="data.contenido | markdown"></div>
      }
      @if (more().length) {
        <h2>Más fotos</h2>
        <app-photos class="cropped more" [images]="more()" />
      }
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
    .back {
      justify-self: start;
    }
    h1 {
      font-size: clamp(2.2rem, 6vw, 3.2rem);
    }
    .summary {
      font-size: 1.25rem;
      max-width: 60ch;
    }
    .cover {
      --photo-ratio: 20 / 9;
    }
    .more {
      --photo-ratio: 4 / 3;
      grid-template-columns: repeat(auto-fill, minmax(min(15rem, 100%), 1fr));
    }
    @media (max-width: 34rem) {
      .cover {
        --photo-ratio: 4 / 3;
      }
    }
  `,
})
export class LeisureItemComponent {
  private readonly service = inject(LeisureService);
  private readonly seo = inject(Seo);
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
  readonly cover = computed(() => this.item()?.imagenes.slice(0, 1) ?? []);
  readonly more = computed(() => this.item()?.imagenes.slice(1) ?? []);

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
