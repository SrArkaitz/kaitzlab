import { Component, computed, input } from '@angular/core';
import type { Ocio, OcioResumen } from '@kaitzlab/shared';
import { DIFFICULTIES, TYPES } from './labels';

/** Tipo y dato y, en los montes, la dificultad y los números de la ruta. */
@Component({
  selector: 'app-leisure-meta',
  template: `
    <b>{{ type() }}</b>
    @if (item().dificultad; as level) {
      <span class="level {{ level }}"><span class="hidden">Dificultad: </span>{{ difficulties[level] }}</span>
    }
    @if (item().dato) {
      <span>{{ item().dato }}</span>
    }
    @if (route()) {
      <span class="route">{{ route() }}</span>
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
    .route {
      flex-basis: 100%;
    }
    /* Los mismos colores en los dos modos, siempre con texto oscuro. */
    .level {
      padding: 0.05rem 0.7rem;
      border-radius: 999px;
      color: #0c1630;
      font-weight: 700;
    }
    .facil {
      background: #9fe0b0;
    }
    .moderado {
      background: #ffc078;
    }
    .dificil {
      background: #ff9d94;
    }
    /* Solo para lectores de pantalla. */
    .hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
  `,
})
export class LeisureMetaComponent {
  readonly item = input.required<Ocio | OcioResumen>();
  readonly difficulties = DIFFICULTIES;
  readonly type = computed(() => TYPES[this.item().tipo]);
  /** "8,5 km · 450 m de subida · 3 h" */
  readonly route = computed(() => {
    const { km, desnivel, tiempo } = this.item();
    return [km !== null && `${String(km).replace('.', ',')} km`, desnivel !== null && `${desnivel} m de subida`, tiempo].filter(Boolean).join(' · ');
  });
}
