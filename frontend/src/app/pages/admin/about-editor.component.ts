import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { Aficion } from '@kaitzlab/shared';
import { firstValueFrom } from 'rxjs';
import { CvService } from '../../core/cv.service';
import { ProjectsService } from '../../core/projects.service';
import { resizeImage } from '../../core/resize-image';
import { Item } from './cv-draft';
import { AFICIONES } from './cv-fields';
import { errorText } from './error-text';
import { ItemListComponent, Notice } from './item-list.component';

/** Edición de la página "Sobre mí": el texto y las tarjetas de aficiones. */
@Component({
  selector: 'app-about-editor',
  imports: [FormsModule, ItemListComponent],
  template: `
    @if (draft(); as data) {
      <form (ngSubmit)="save()">
        <fieldset class="card">
          <legend>Texto</legend>
          <label class="wide">
            Texto de la página (Markdown, usa ## para los apartados)
            <textarea rows="14" name="sobreMi" [(ngModel)]="data.sobreMi"></textarea>
          </label>
          <p class="wide">Las tarjetas salen entre la entradilla y el primer apartado.</p>
          <label class="wide">
            Añadir una foto al texto
            <input type="file" accept="image/*" #photo (change)="addPhoto(photo)" />
          </label>
        </fieldset>
        <app-item-list [list]="hobbies" [items]="data.aficiones" (notice)="show($event)" />
        <div class="save">
          <button class="btn btn-main" [disabled]="busy()">Guardar Sobre mí</button>
          <p role="status" [class.error]="failed()" [class.done]="done()" (animationend)="message.set('')">{{ message() }}</p>
        </div>
      </form>
    } @else {
      <p [class.error]="failed()">{{ message() || 'Cargando…' }}</p>
    }
  `,
  styleUrl: './editor.css',
})
export class AboutEditorComponent {
  private readonly service = inject(CvService);
  private readonly images = inject(ProjectsService);
  /** La sesión ha caducado al guardar. */
  readonly expired = output<void>();

  readonly draft = signal<{ sobreMi: string; aficiones: Item[] } | null>(null);
  readonly busy = signal(false);
  readonly message = signal('');
  readonly failed = signal(false);
  /** Ya está guardado: el aviso se desvanece solo. */
  readonly done = signal(false);
  readonly hobbies = AFICIONES;

  constructor() {
    this.service.get().subscribe({
      next: (cv) =>
        this.draft.set({ sobreMi: cv?.perfil.sobreMi ?? '', aficiones: (cv?.aficiones ?? []).map((a) => ({ ...a })) }),
      error: (err: HttpErrorResponse) => this.show({ text: errorText(err), failed: true }),
    });
  }

  /** Sube una foto y la añade al final del texto. */
  async addPhoto(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = '';
    const draft = this.draft();
    if (!draft || !file) return;
    try {
      const { archivo } = await firstValueFrom(this.images.upload(await resizeImage(file)));
      draft.sobreMi = `${draft.sobreMi}\n\n![Describe la foto](/api/imagenes/${archivo})`.trim();
      this.show({ text: 'Foto añadida al final del texto. Pulsa "Guardar" para conservarla.' });
    } catch {
      this.show({ text: 'No se ha podido subir la foto.', failed: true });
    }
  }

  save() {
    const draft = this.draft();
    if (!draft) return;
    this.busy.set(true);
    this.show({ text: '' });
    this.service.saveSobreMi({ sobreMi: draft.sobreMi, aficiones: draft.aficiones as Aficion[] }).subscribe({
      next: () => {
        this.busy.set(false);
        this.show({ text: '"Sobre mí" guardado. Ya se ve en la web.', done: true });
      },
      error: (err: HttpErrorResponse) => {
        this.busy.set(false);
        if (err.status === 401) this.expired.emit();
        else this.show({ text: errorText(err), failed: true });
      },
    });
  }

  show({ text, failed = false, done = false }: Notice) {
    this.message.set(text);
    this.failed.set(failed);
    this.done.set(done);
  }
}
