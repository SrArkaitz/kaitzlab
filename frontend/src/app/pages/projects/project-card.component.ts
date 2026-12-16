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
    @if (project().urlDemo; as url) {
      <a class="demo" [href]="url" target="_blank" rel="noopener" [attr.aria-label]="(project().urlTexto || 'Ir a la web') + ': ' + project().titulo">{{ project().urlTexto || 'Ir a la web' }} ↗</a>
    }
  `,
  styles: `
    :host {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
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
      box-shadow: 0 0 0 1px var(--photo-line);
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
    /* Abajo del todo, y por encima del enlace que cubre la tarjeta. */
    .demo {
      position: relative;
      z-index: 1;
      align-self: start;
      margin-top: auto;
      font-weight: 700;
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
