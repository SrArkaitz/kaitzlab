import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { PostResumen } from '@kaitzlab/shared';
import { longDate } from '../../core/dates';

@Component({
  selector: 'app-post-card',
  imports: [RouterLink],
  template: `
    @if (post().portada; as cover) {
      <img [src]="'/api/imagenes/' + cover.archivo" [alt]="cover.alt" loading="lazy" />
    }
    <div>
      <h2><a [routerLink]="['/blog', post().slug]">{{ post().titulo }}</a></h2>
      <p class="meta">{{ date(post().publicadoEn) }} · {{ post().minutos }} min de lectura</p>
      <p>{{ post().resumen }}</p>
      <ul class="tags">
        @for (tag of post().etiquetas; track tag.slug) {
          <li><a routerLink="/blog" [queryParams]="{ etiqueta: tag.slug }">{{ tag.nombre }}</a></li>
        }
      </ul>
    </div>
  `,
  host: { class: 'card' },
  styles: `
    :host {
      position: relative;
      display: flex;
      flex-wrap: wrap;
      gap: 1.25rem;
    }
    :host(:focus-within) {
      outline: 3px solid var(--second);
    }
    img {
      flex: 1 1 12rem;
      max-width: 100%;
      min-width: 0;
      aspect-ratio: 16 / 10;
      object-fit: cover;
      box-shadow: 0 0 0 1px var(--photo-line);
      border-radius: 16px;
      align-self: start;
    }
    div {
      flex: 3 1 18rem;
      display: grid;
      gap: 0.5rem;
      align-content: start;
    }
    h2 {
      font-size: 1.45rem;
    }
    h2 a {
      text-decoration: none;
    }
    /* Toda la tarjeta abre la entrada; las etiquetas quedan por encima. */
    h2 a::after {
      content: '';
      position: absolute;
      inset: 0;
    }
    .tags a {
      position: relative;
      color: var(--ink);
    }
    .meta {
      color: var(--muted);
      font-size: 0.95rem;
    }
  `,
})
export class PostCardComponent {
  readonly post = input.required<PostResumen>();
  readonly date = longDate;
}
