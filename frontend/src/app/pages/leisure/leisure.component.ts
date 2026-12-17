import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import type { OcioResumen } from '@kaitzlab/shared';
import { catchError, map, of } from 'rxjs';
import { LeisureService } from '../../core/leisure.service';
import { FILTERS, opinionText, TYPES } from './labels';
import { LeisureCardComponent } from './leisure-card.component';

/** Sin tildes ni mayúsculas, para que "monjardin" encuentre "Monjardín". */
const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/** Todo lo que se puede buscar de una tarjeta. */
const searchable = ({ tipo, titulo, resumen, dato, opinion }: OcioResumen) =>
  plain([titulo, resumen, dato, TYPES[tipo], opinion && opinionText(opinion, tipo)].join(' '));

@Component({
  selector: 'app-leisure',
  imports: [RouterLink, LeisureCardComponent],
  template: `
    <div>
      <h1>Ocio</h1>
      <p>
        Juegos, viajes, montes, series y pelis que le recomendaría a un amigo.
        @if (total() > 1) {
          Ya van {{ total() }}.
        }
      </p>
    </div>
    @if (items()?.length === 0) {
      <p>Todavía no hay nada por aquí.</p>
      <p><a class="btn" routerLink="/sobre-mi">Conocerme mejor</a></p>
    }
    @if (filters().length > 1) {
      <nav aria-label="Filtrar">
        <a routerLink="/ocio" [class.on]="!filter()" [attr.aria-current]="filter() ? null : 'true'">Todo</a>
        @for (item of filters(); track item.key) {
          <a routerLink="/ocio" [queryParams]="{ ver: item.key }" [class.on]="filter() === item" [attr.aria-current]="filter() === item ? 'true' : null">{{ item.name }}</a>
        }
      </nav>
    }
    @if (total() > 1) {
      <div class="search">
        <input type="search" aria-label="Buscar en Ocio" placeholder="Buscar un juego, un viaje, un monte…" autocomplete="off" (input)="search($event)" />
        <p role="status">{{ shown().length ? "Mostrando " + shown().length + " de " + total() : "No hay nada que coincida." }}</p>
      </div>
    }
    <div class="cards">
      @for (item of shown(); track item.slug) {
        <app-leisure-card [item]="item" />
      }
    </div>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 1.5rem;
    }
    h1 {
      font-size: clamp(2.2rem, 6vw, 3.2rem);
      margin-bottom: 0.5rem;
    }
    nav {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    nav a {
      padding: 0.45rem 1.1rem;
      border: 2px solid var(--line);
      border-radius: 999px;
      color: var(--ink);
      font-weight: 700;
      text-decoration: none;
    }
    nav a:hover {
      border-color: var(--accent);
    }
    nav .on {
      border-color: var(--fill);
      background: var(--fill);
      color: var(--on-fill);
    }
    .search {
      display: grid;
      gap: 0.5rem;
    }
    input {
      width: min(28rem, 100%);
      padding: 0.6rem 1rem;
      border: 1px solid var(--field);
      border-radius: 16px;
      background: var(--surface);
      color: var(--ink);
      font: 400 1rem var(--body);
    }
    input::placeholder {
      color: var(--muted);
      opacity: 1;
    }
    [role='status'] {
      color: var(--muted);
      font-size: 0.95rem;
    }
    @media (max-width: 34rem) {
      nav {
        gap: 0.4rem;
      }
      nav a {
        padding-inline: 0.85rem;
        font-size: 0.95rem;
      }
    }
  `,
})
export class LeisureComponent {
  readonly items = toSignal(inject(LeisureService).list().pipe(catchError(() => of([]))));
  readonly total = computed(() => this.items()?.length ?? 0);
  readonly filters = computed(() => FILTERS.filter((f) => this.items()?.some((item) => f.types.includes(item.tipo))));
  /** El filtro va en la dirección (?ver=montes) para poder enlazarlo y para que "atrás" lo conserve. */
  private readonly key = toSignal(inject(ActivatedRoute).queryParamMap.pipe(map((params) => params.get('ver'))));
  readonly filter = computed(() => this.filters().find((f) => f.key === this.key()));
  private readonly words = signal<string[]>([]);
  /** Lo que cumple el filtro y contiene todas las palabras buscadas. */
  readonly shown = computed(() => {
    const types = this.filter()?.types;
    const words = this.words();
    return this.items()?.filter((item) => (!types || types.includes(item.tipo)) && words.every((word) => searchable(item).includes(word))) ?? [];
  });

  /** Sin la "s" final, para que "películas" encuentre "Película". */
  search(event: Event) {
    this.words.set(plain((event.target as HTMLInputElement).value).split(/\s+/).filter(Boolean).map((word) => word.replace(/(...)s$/, '$1')));
  }
}
