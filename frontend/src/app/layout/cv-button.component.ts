import { Component, signal } from '@angular/core';

/** El PDF aún no se genera: el botón lo dice. */
@Component({
  selector: 'app-cv-button',
  template: `
    <button type="button" class="btn btn-main" (click)="asked.set(true)">Descargar CV (PDF)</button>
    <p role="status">
      @if (asked()) {
        El PDF está en construcción. Vuelve pronto.
      }
    </p>
  `,
  styles: `
    p {
      /* No ensancha el componente: el aviso se ajusta al ancho del botón. */
      width: 0;
      min-width: 100%;
      color: var(--muted);
      font-size: 0.95rem;
    }
    p:not(:empty) {
      margin-top: 0.5rem;
    }
  `,
})
export class CvButtonComponent {
  readonly asked = signal(false);
}
