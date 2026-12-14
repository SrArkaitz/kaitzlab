import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CvService } from '../../core/cv.service';
import { Draft, fromDraft, toDraft } from './cv-draft';
import { PERFIL_FIELDS, SECTIONS } from './cv-fields';
import { errorText } from './error-text';

@Component({
  selector: 'app-cv-editor',
  imports: [FormsModule],
  templateUrl: './cv-editor.component.html',
  styleUrl: './cv-editor.component.css',
})
export class CvEditorComponent {
  private readonly service = inject(CvService);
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
      this.draft.set(toDraft(JSON.parse(await file.text())));
      this.show('Archivo cargado. Revísalo y pulsa "Guardar CV".');
    } catch {
      this.show('Ese archivo no es un JSON de CV válido.', true);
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
