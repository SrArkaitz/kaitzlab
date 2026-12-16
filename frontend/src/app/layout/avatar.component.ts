import { Component, computed, input } from '@angular/core';

/** r es el radio del círculo; lo que el alto pasa del diámetro es lo que sobresale la cabeza. */
const PHOTOS = {
  /** Si cambia, hay que rehacer también og.png. */
  principal: { src: '/arkaitz.webp', r: 258, height: 584 },
  monte: { src: '/arkaitz-monte.webp?v=2', r: 330, height: 740 },
};

/**
 * Foto sin fondo sobre un círculo que cambia con el modo claro y oscuro; la cabeza sobresale por arriba.
 * Las imágenes de public/ ya vienen recortadas a la forma del círculo.
 * Si se cambia una, subir su ?v= para que no salga la anterior guardada en caché.
 */
@Component({
  selector: 'app-avatar',
  template: `
    @let p = data();
    <svg [attr.viewBox]="'0 0 ' + 2 * p.r + ' ' + p.height" role="img" aria-label="Arkaitz Galisteo">
      <circle [attr.cx]="p.r" [attr.cy]="p.height - p.r" [attr.r]="p.r" fill="var(--soft)" />
      <image [attr.href]="p.src" [attr.width]="2 * p.r" [attr.height]="p.height" />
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
export class AvatarComponent {
  readonly photo = input<keyof typeof PHOTOS>('principal');
  readonly data = computed(() => PHOTOS[this.photo()]);
}
