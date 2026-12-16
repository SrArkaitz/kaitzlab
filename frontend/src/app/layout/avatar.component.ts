import { Component } from '@angular/core';

/**
 * Foto sin fondo sobre un círculo que cambia con el modo claro y oscuro; la cabeza sobresale por arriba.
 * public/arkaitz.webp ya viene recortada a la forma del círculo. Si cambia, hay que rehacer también og.png.
 */
@Component({
  selector: 'app-avatar',
  template: `
    <svg viewBox="0 0 516 584" role="img" aria-label="Arkaitz Galisteo">
      <circle cx="258" cy="326" r="258" fill="var(--soft)" />
      <image href="/arkaitz.webp" width="516" height="584" />
    </svg>
  `,
  styles: `
    :host {
      display: block;
      width: min(220px, 55vw);
    }
    svg {
      display: block;
      width: 100%;
      height: auto;
    }
  `,
})
export class AvatarComponent {}
