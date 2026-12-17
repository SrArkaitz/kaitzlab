import { Component, computed, input } from '@angular/core';
import type { Ocio, OcioResumen } from '@kaitzlab/shared';
import { opinionText, TYPES } from './labels';

/** Tipo, dato y opinión, en una línea. */
@Component({
  selector: 'app-leisure-meta',
  template: `
    <b>{{ type() }}</b>
    @if (item().dato) {
      <span>{{ item().dato }}</span>
    }
    @if (opinion(); as text) {
      <span class="opinion" [class.top]="item().opinion === 'excelente'" [class.good]="item().opinion === 'muy-bueno'">{{ text }}</span>
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.25rem 0.6rem;
      color: var(--muted);
      font-size: 0.95rem;
    }
    b {
      color: var(--accent);
    }
    .opinion {
      padding: 0.05rem 0.7rem;
      border-radius: 999px;
      background: var(--soft);
      color: var(--ink);
      font-weight: 700;
    }
    .good {
      box-shadow: inset 0 0 0 2px var(--fill);
    }
    .top {
      background: var(--fill);
      color: var(--on-fill);
    }
  `,
})
export class LeisureMetaComponent {
  readonly item = input.required<Ocio | OcioResumen>();
  readonly type = computed(() => TYPES[this.item().tipo]);
  readonly opinion = computed(() => {
    const { opinion, tipo } = this.item();
    return opinion && opinionText(opinion, tipo);
  });
}
