import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CvService } from '../../core/cv.service';
import { Draft, fromDraft, toDraft } from './cv-draft';
import { PERFIL_FIELDS, SECTIONS } from './cv-fields';
import { errorText } from './error-text';
import { ItemListComponent, Notice } from './item-list.component';
import { SkillsEditorComponent } from './skills-editor.component';

@Component({
  selector: 'app-cv-editor',
  imports: [FormsModule, ItemListComponent, SkillsEditorComponent],
  templateUrl: './cv-editor.component.html',
  styleUrl: './editor.css',
})
export class CvEditorComponent {
  private readonly service = inject(CvService);
  /** La sesión ha caducado al guardar. */
  readonly expired = output<void>();

  readonly draft = signal<Draft | null>(null);
  readonly busy = signal(false);
  readonly message = signal('');
  readonly failed = signal(false);
  /** Ya está guardado: el aviso se desvanece solo. */
  readonly done = signal(false);
  readonly perfilFields = PERFIL_FIELDS;
  readonly sections = SECTIONS;

  constructor() {
    this.service.get().subscribe({
      next: (cv) => this.draft.set(toDraft(cv)),
      error: (err: HttpErrorResponse) => this.show({ text: errorText(err), failed: true }),
    });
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
      next.perfil['telefono'] ||= this.draft()?.perfil['telefono'] ?? '';
      this.draft.set(next);
      this.show({ text: 'Archivo cargado. Revísalo y pulsa "Guardar CV".' });
    } catch {
      this.show({ text: 'Ese archivo no es un JSON de CV válido.', failed: true });
    }
  }

  save() {
    const draft = this.draft();
    if (!draft) return;
    this.busy.set(true);
    this.show({ text: '' });
    this.service.save(fromDraft(draft)).subscribe({
      next: () => {
        this.busy.set(false);
        this.show({ text: 'CV guardado. Ya se ve en la web.', done: true });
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
