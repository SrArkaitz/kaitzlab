import { Component, ElementRef, signal, viewChild } from '@angular/core';
import { canvasToBlob } from '../../core/resize-image';

/** El mismo formato con el que se ven las tarjetas. */
const RATIO = 16 / 10;
const MAX_WIDTH = 1600;
const MAX_ZOOM = 4;

/** Ventana para encuadrar una foto antes de subirla: se arrastra y se amplía. */
@Component({
  selector: 'app-photo-cropper',
  template: `
    <dialog #dialog aria-label="Ajustar la foto" (close)="finish(null)">
      <h2>Ajustar la foto</h2>
      <p>Arrástrala para moverla. Así se verá en la tarjeta.</p>
      <canvas
        #view
        width="960"
        height="600"
        tabindex="0"
        role="img"
        aria-label="Encuadre de la foto. Se mueve con las flechas."
        (pointerdown)="view.setPointerCapture($event.pointerId)"
        (pointermove)="drag($event)"
        (keydown)="nudge($event)"
      ></canvas>
      <label>
        Ampliar
        <input
          type="range"
          min="1"
          [max]="maxZoom"
          step="0.01"
          [value]="zoom()"
          (input)="setZoom($event)"
          (keydown.enter)="$event.preventDefault()"
        />
      </label>
      <div class="actions">
        <button type="button" class="btn btn-main" (click)="accept()">Usar foto</button>
        <button type="button" class="btn" (click)="dialog.close()">Cancelar</button>
      </div>
    </dialog>
  `,
  styles: `
    dialog {
      width: min(40rem, calc(100vw - 2rem));
      max-height: calc(100dvh - 2rem);
      padding: 1.25rem;
      border: 1px solid var(--line);
      border-radius: 24px;
      background: var(--surface);
      color: var(--ink);
    }
    dialog::backdrop {
      background: rgb(0 0 0 / 0.6);
    }
    p {
      margin-block: 0.25rem 0.75rem;
    }
    canvas {
      display: block;
      width: 100%;
      border-radius: 16px;
      background: var(--bg);
      cursor: grab;
      touch-action: none;
    }
    canvas:active {
      cursor: grabbing;
    }
    label {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-block: 1rem;
      font-weight: 700;
    }
    input {
      flex: 1;
      min-width: 0;
      accent-color: var(--accent);
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
    }
  `,
})
export class PhotoCropperComponent {
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly view = viewChild.required<ElementRef<HTMLCanvasElement>>('view');
  readonly maxZoom = MAX_ZOOM;
  readonly zoom = signal(1);

  private bitmap?: ImageBitmap;
  /** Centro del encuadre, en píxeles de la foto. */
  private x = 0;
  private y = 0;
  private type = 'image/webp';
  private resolve?: (photo: Blob | null) => void;

  /** Devuelve la foto recortada, o null si se cancela. En JPEG si puede salir en la vista previa al compartir (resizeImage). */
  async crop(file: Blob, type: 'image/webp' | 'image/jpeg' = 'image/webp'): Promise<Blob | null> {
    this.type = type;
    this.bitmap = await createImageBitmap(file);
    this.x = this.bitmap.width / 2;
    this.y = this.bitmap.height / 2;
    this.zoom.set(1);
    this.draw();
    this.dialog().nativeElement.showModal();
    return new Promise((resolve) => (this.resolve = resolve));
  }

  setZoom(event: Event) {
    this.zoom.set(Number((event.target as HTMLInputElement).value));
    this.draw();
  }

  drag(event: PointerEvent) {
    const view = this.view().nativeElement;
    if (!view.hasPointerCapture(event.pointerId)) return;
    const scale = this.visibleWidth() / view.clientWidth;
    this.move(-event.movementX * scale, -event.movementY * scale);
  }

  nudge(event: KeyboardEvent) {
    const step = this.visibleWidth() / 40;
    const by = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key];
    if (!by) return;
    event.preventDefault();
    this.move(by[0], by[1]);
  }

  async accept() {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(Math.min(MAX_WIDTH, this.visibleWidth()));
    canvas.height = Math.round(canvas.width / RATIO);
    this.paint(canvas, this.type === 'image/jpeg');
    this.finish(await canvasToBlob(canvas, this.type).catch(() => null));
    this.dialog().nativeElement.close();
  }

  finish(photo: Blob | null) {
    this.resolve?.(photo);
    this.resolve = undefined;
    this.bitmap?.close();
    this.bitmap = undefined;
  }

  /** Ancho de la foto que entra en el encuadre. */
  private visibleWidth(): number {
    const { width, height } = this.bitmap!;
    return Math.min(width, height * RATIO) / this.zoom();
  }

  private move(dx: number, dy: number) {
    this.x += dx;
    this.y += dy;
    this.draw();
  }

  /** Dibuja el encuadre sin dejar que se salga de la foto. */
  private draw() {
    const width = this.visibleWidth();
    const height = width / RATIO;
    this.x = Math.min(Math.max(this.x, width / 2), this.bitmap!.width - width / 2);
    this.y = Math.min(Math.max(this.y, height / 2), this.bitmap!.height - height / 2);
    this.paint(this.view().nativeElement);
  }

  private paint(canvas: HTMLCanvasElement, opaque = false) {
    const width = this.visibleWidth();
    const height = width / RATIO;
    const context = canvas.getContext('2d')!;
    context.imageSmoothingQuality = 'high';
    context.clearRect(0, 0, canvas.width, canvas.height);
    // JPEG no tiene transparencia: sin fondo saldría negro.
    if (opaque) {
      context.fillStyle = '#fff';
      context.fillRect(0, 0, canvas.width, canvas.height);
    }
    context.drawImage(this.bitmap!, this.x - width / 2, this.y - height / 2, width, height, 0, 0, canvas.width, canvas.height);
  }
}
