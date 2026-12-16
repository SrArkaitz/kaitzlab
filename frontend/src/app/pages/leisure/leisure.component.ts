import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { LeisureService } from '../../core/leisure.service';
import { FILTERS } from './labels';
import { LeisureCardComponent } from './leisure-card.component';

@Component({
  selector: 'app-leisure',
  imports: [RouterLink, LeisureCardComponent],
  template: `
    <div>
      <h1>Ocio</h1>
      <p>Lo que hago cuando no estoy programando.</p>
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
  readonly filters = computed(() => FILTERS.filter((f) => this.items()?.some((item) => f.types.includes(item.tipo))));
  /** El filtro va en la dirección (?ver=montes) para poder enlazarlo y para que "atrás" lo conserve. */
  private readonly key = toSignal(inject(ActivatedRoute).queryParamMap.pipe(map((params) => params.get('ver'))));
  readonly filter = computed(() => this.filters().find((f) => f.key === this.key()));
  readonly shown = computed(() => {
    const types = this.filter()?.types;
    return this.items()?.filter((item) => !types || types.includes(item.tipo)) ?? [];
  });
}
