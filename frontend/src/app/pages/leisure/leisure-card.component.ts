import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { OcioResumen, TipoOcio } from '@kaitzlab/shared';
import { LINKS } from './labels';
import { LeisureMetaComponent } from './leisure-meta.component';

/** Dibujo de las tarjetas sin foto. */
const ICONS: Record<TipoOcio, string> = {
  juego:
    'M7 8h10a5 5 0 0 1 4.9 4l.8 4a2.5 2.5 0 0 1-4.5 1.8L16.5 15.5h-9l-1.7 2.3A2.5 2.5 0 0 1 1.3 16l.8-4A5 5 0 0 1 7 8zM8 10.5v3M6.5 12h3M15.5 11h.01M17.5 13h.01',
  viaje: 'M2.5 13.5 21 4l-5 16-4-6.5zM12 13.5 21 4',
  monte: 'M2 19 9 6l4.5 8L16 10l6 9zM7 10l2 1.5 2-1.5',
  serie: 'M5.5 7h13A2.5 2.5 0 0 1 21 9.5v7a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16.5v-7A2.5 2.5 0 0 1 5.5 7zM8 3l4 4 4-4',
  peli: 'M3 10h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10l-.5-4L20 3.5l.5 3.6zM7.5 5.3l2.5 3.8M13 4.5l2.5 3.8',
};

@Component({
  selector: 'app-leisure-card',
  imports: [RouterLink, LeisureMetaComponent],
  host: { class: 'card', '[class.link]': 'item().conPagina' },
  template: `
    @if (item().portada; as cover) {
      <img [src]="'/api/imagenes/' + cover.archivo" [alt]="cover.alt" loading="lazy" />
    } @else {
      <div class="drawing {{ item().tipo }}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="icons[item().tipo]" /></svg>
      </div>
    }
    <app-leisure-meta [item]="item()" />
    @if (item().conPagina) {
      <h2><a [routerLink]="['/ocio', item().slug]">{{ item().titulo }}</a></h2>
    } @else {
      <h2>{{ item().titulo }}</h2>
    }
    <p>{{ item().resumen }}</p>
    @if (item().conPagina) {
      <span class="more" aria-hidden="true">Ver más →</span>
    } @else if (item().url; as url) {
      @let text = item().urlTexto || links[item().tipo];
      <a class="more" [href]="url" target="_blank" rel="noopener" [attr.aria-label]="text + ': ' + item().titulo">{{ text }} ↗</a>
    }
  `,
  styles: `
    :host {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
      transition: transform 0.2s;
    }
    :host(.link:hover) {
      transform: translateY(-4px) rotate(-0.4deg);
    }
    :host(:focus-within) {
      outline: 3px solid var(--second);
    }
    img,
    .drawing {
      width: 100%;
      aspect-ratio: 16 / 10;
      object-fit: cover;
      box-shadow: 0 0 0 1px var(--photo-line);
      border-radius: 16px;
    }
    .drawing {
      display: grid;
      place-items: center;
      background: var(--soft);
      color: var(--accent);
    }
    .viaje {
      background: #ffc078;
      color: #0c1630;
    }
    .serie,
    .peli {
      background: var(--fill);
      color: var(--on-fill);
    }
    svg {
      width: 4.5rem;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.6;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    h2 {
      font-size: 1.35rem;
    }
    h2 a {
      text-decoration: none;
    }
    /* Toda la tarjeta abre la página. */
    h2 a::after {
      content: '';
      position: absolute;
      inset: 0;
    }
    /* Abajo del todo, a la misma altura en toda la fila. */
    .more {
      align-self: start;
      margin-top: auto;
      color: var(--accent);
      font-weight: 700;
    }
    @media (prefers-reduced-motion: reduce) {
      :host,
      :host(.link:hover) {
        transition: none;
        transform: none;
      }
    }
  `,
})
export class LeisureCardComponent {
  readonly item = input.required<OcioResumen>();
  readonly icons = ICONS;
  readonly links = LINKS;
}
