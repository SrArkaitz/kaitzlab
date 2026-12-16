import { Component, ElementRef, input, signal, viewChild } from '@angular/core';
import type { ImagenProyecto } from '@kaitzlab/shared';

/** Fotos que se amplían al pulsarlas. La página decide cómo se colocan. */
@Component({
  selector: 'app-photos',
  template: `
    @for (image of images(); track image.archivo) {
      <button type="button" [attr.aria-label]="'Ampliar la imagen' + (image.alt ? ': ' + image.alt : '')" (click)="enlarge(image)">
        <img [src]="'/api/imagenes/' + image.archivo" [alt]="image.alt" loading="lazy" />
      </button>
    }
    <!-- Se cierra con Escape, con el botón o pulsando en cualquier sitio. -->
    <dialog #viewer aria-label="Imagen ampliada" (click)="viewer.close()" (close)="large.set(null)">
      @if (large(); as image) {
        <img [src]="'/api/imagenes/' + image.archivo" [alt]="image.alt" />
      }
      <button type="button" class="close" aria-label="Cerrar">×</button>
    </dialog>
  `,
  styles: `
    :host {
      display: grid;
      gap: 1.25rem;
      align-content: start;
      justify-items: start;
      min-width: 0;
    }
    button {
      padding: 0;
      border: 0;
      background: none;
      border-radius: var(--radius);
      cursor: zoom-in;
    }
    button img {
      display: block;
      max-width: 100%;
      height: auto;
      border-radius: var(--radius);
      border: 1px solid var(--line);
    }
    /* Todas del mismo tamaño, recortadas. --photo-ratio y las columnas los pone la página. */
    :host(.cropped) {
      justify-items: stretch;
    }
    :host(.cropped) button img {
      width: 100%;
      aspect-ratio: var(--photo-ratio);
      object-fit: cover;
    }
    dialog {
      max-width: none;
      max-height: none;
      padding: 0;
      border: 0;
      background: none;
      cursor: zoom-out;
    }
    dialog::backdrop {
      background: rgb(0 0 0 / 0.8);
    }
    dialog img {
      display: block;
      max-width: calc(100vw - 2rem);
      max-height: calc(100dvh - 2rem);
      border-radius: 16px;
    }
    .close {
      position: absolute;
      top: 0.75rem;
      right: 0.75rem;
      width: 2.75rem;
      height: 2.75rem;
      border: 0;
      border-radius: 50%;
      background: rgb(0 0 0 / 0.7);
      color: #fff;
      font: 700 1.5rem/1 var(--body);
      cursor: pointer;
      transition:
        transform 0.2s,
        background-color 0.2s,
        color 0.2s;
    }
    .close:hover {
      background: var(--fill);
      color: var(--on-fill);
      transform: rotate(90deg) scale(1.15);
    }
    .close:active {
      transform: rotate(90deg) scale(0.95);
    }
    @media (prefers-reduced-motion: reduce) {
      .close {
        transition: none;
      }
      .close:hover,
      .close:active {
        transform: none;
      }
    }
  `,
})
export class PhotosComponent {
  readonly images = input.required<ImagenProyecto[]>();
  /** La imagen que se está viendo en grande. */
  readonly large = signal<ImagenProyecto | null>(null);
  private readonly viewer = viewChild.required<ElementRef<HTMLDialogElement>>('viewer');

  enlarge(image: ImagenProyecto) {
    this.large.set(image);
    this.viewer().nativeElement.showModal();
  }
}
