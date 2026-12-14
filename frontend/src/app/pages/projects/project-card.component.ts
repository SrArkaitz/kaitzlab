import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { ProyectoResumen } from '@kaitzlab/shared';

@Component({
  selector: 'app-project-card',
  imports: [RouterLink],
  host: { class: 'card' },
  template: `
    @if (project().portada; as cover) {
      <img [src]="'/api/imagenes/' + cover.archivo" [alt]="cover.alt" loading="lazy" />
    }
    <h3><a [routerLink]="['/proyectos', project().slug]">{{ project().titulo }}</a></h3>
    <p>{{ project().resumen }}</p>
    <ul class="tags">
      @for (tag of project().tecnologias; track $index) {
        <li>{{ tag }}</li>
      }
    </ul>
  `,
  styles: `
    :host {
      position: relative;
      display: grid;
      gap: 0.75rem;
      align-content: start;
      transition: transform 0.2s;
    }
    :host:hover {
      transform: translateY(-4px) rotate(-0.4deg);
    }
    :host:focus-within {
      outline: 3px solid var(--second);
    }
    img {
      width: 100%;
      aspect-ratio: 16 / 10;
      object-fit: cover;
      border-radius: 16px;
    }
    h3 {
      font-size: 1.35rem;
    }
    h3 a {
      text-decoration: none;
    }
    /* Toda la tarjeta abre el proyecto. */
    h3 a::after {
      content: '';
      position: absolute;
      inset: 0;
    }
    @media (prefers-reduced-motion: reduce) {
      :host,
      :host:hover {
        transition: none;
        transform: none;
      }
    }
  `,
})
export class ProjectCardComponent {
  readonly project = input.required<ProyectoResumen>();
}
