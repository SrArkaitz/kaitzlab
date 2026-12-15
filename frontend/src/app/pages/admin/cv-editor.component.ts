import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { CvService } from '../../core/cv.service';
import { ProjectsService } from '../../core/projects.service';
import { resizeImage } from '../../core/resize-image';
import { Draft, fromDraft, Item, toDraft } from './cv-draft';
import { PERFIL_FIELDS, SECTIONS } from './cv-fields';
import { errorText } from './error-text';

@Component({
  selector: 'app-cv-editor',
  imports: [FormsModule],
  templateUrl: './cv-editor.component.html',
  styleUrl: './editor.css',
})
export class CvEditorComponent {
  private readonly service = inject(CvService);
  private readonly images = inject(ProjectsService);
  /** La sesión ha caducado al guardar. */
  readonly expired = output<void>();

  readonly draft = signal<Draft | null>(null);
  readonly busy = signal(false);
  readonly message = signal('');
  readonly failed = signal(false);
  readonly perfilFields = PERFIL_FIELDS;
  readonly sections = SECTIONS;

  constructor() {
    this.service.get().subscribe({
      next: (cv) => this.draft.set(toDraft(cv)),
      error: (err: HttpErrorResponse) => this.show(errorText(err), true),
    });
  }

  move(list: unknown[], index: number, step: number) {
    const [item] = list.splice(index, 1);
    list.splice(index + step, 0, item);
  }

  remove(list: unknown[], index: number) {
    list.splice(index, 1);
  }

  add(list: object[], empty: object) {
    list.push({ ...empty });
  }

  /** Carga un JSON en el formulario. No se guarda hasta pulsar "Guardar". */
  async importFile(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    try {
      const next = toDraft(JSON.parse(await file.text()));
      next.perfil['sobreMi'] ||= this.draft()?.perfil['sobreMi'] ?? '';
      next.perfil['telefono'] ||= this.draft()?.perfil['telefono'] ?? '';
      if (!next.lists.aficiones.length) next.lists.aficiones = this.draft()?.lists.aficiones ?? [];
      this.draft.set(next);
      this.show('Archivo cargado. Revísalo y pulsa "Guardar CV".');
    } catch {
      this.show('Ese archivo no es un JSON de CV válido.', true);
    }
  }

  /** Sube una foto y la añade al final del texto de "Sobre mí". */
  async addPhoto(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = '';
    const draft = this.draft();
    if (!draft || !file) return;
    try {
      const { archivo } = await firstValueFrom(this.images.upload(await resizeImage(file)));
      draft.perfil['sobreMi'] = `${draft.perfil['sobreMi']}\n\n![Describe la foto](/api/imagenes/${archivo})`.trim();
      this.show('Foto añadida al final del texto. Pulsa "Guardar CV" para conservarla.');
    } catch {
      this.show('No se ha podido subir la foto.', true);
    }
  }

  /** Sube la foto de un elemento de una lista. */
  async setPhoto(item: Item, key: string, input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    this.show('Subiendo la foto…');
    try {
      const { archivo } = await firstValueFrom(this.images.upload(await resizeImage(file)));
      item[key] = archivo;
      this.show('Foto subida. Pulsa "Guardar CV" para conservarla.');
    } catch {
      this.show('No se ha podido subir la foto.', true);
    }
  }

  save() {
    const draft = this.draft();
    if (!draft) return;
    this.busy.set(true);
    this.show('');
    this.service.save(fromDraft(draft)).subscribe({
      next: () => {
        this.busy.set(false);
        this.show('CV guardado. Ya se ve en la web.');
      },
      error: (err: HttpErrorResponse) => {
        this.busy.set(false);
        if (err.status === 401) this.expired.emit();
        else this.show(errorText(err), true);
      },
    });
  }

  private show(message: string, failed = false) {
    this.message.set(message);
    this.failed.set(failed);
  }
}
