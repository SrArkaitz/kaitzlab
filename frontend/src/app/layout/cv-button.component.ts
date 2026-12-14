import { DOCUMENT } from '@angular/common';
import { Component, inject, input } from '@angular/core';

/**
 * El PDF lo hace el navegador: se abre su diálogo de impresión y ahí se elige "Guardar como PDF".
 * La versión para papel está en los estilos de impresión de la página CV.
 */
@Component({
  selector: 'app-cv-button',
  template: `<button type="button" class="btn btn-main" (click)="save()">Descargar CV (PDF)</button>`,
})
export class CvButtonComponent {
  private readonly document = inject(DOCUMENT);

  /** Nombre que el navegador propone para el archivo. */
  readonly fileName = input('CV');

  save(): void {
    const window = this.document.defaultView!;
    const title = this.document.title;
    this.document.title = this.fileName();
    window.addEventListener('afterprint', () => (this.document.title = title), { once: true });
    window.print();
  }
}
