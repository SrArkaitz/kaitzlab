import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { Editable, ImagenProyecto, Proyecto, ProyectoInput } from '@kaitzlab/shared';
import { firstValueFrom } from 'rxjs';
import { moment } from '../../core/dates';
import { MarkdownPipe } from '../../core/markdown';
import { ProjectsService } from '../../core/projects.service';
import { resizeImage } from '../../core/resize-image';
import { errorText } from './error-text';

/** El proyecto mientras se edita: las tecnologías y los enlaces van como texto. */
interface Draft extends Omit<ProyectoInput, 'tecnologias' | 'urlRepo' | 'urlDemo' | 'urlTexto'> {
  id: number | null;
  tecnologias: string;
  urlRepo: string;
  urlDemo: string;
  urlTexto: string;
}

const EMPTY: Omit<Draft, 'imagenes'> = {
  id: null,
  slug: '',
  titulo: '',
  resumen: '',
  contenido: '',
  tecnologias: '',
  urlRepo: '',
  urlDemo: '',
  urlTexto: '',
  destacado: false,
  juego: false,
  publicado: false,
};

@Component({
  selector: 'app-projects-admin',
  imports: [FormsModule, MarkdownPipe],
  templateUrl: './projects-admin.component.html',
  styleUrl: './editor.css',
})
export class ProjectsAdminComponent {
  private readonly service = inject(ProjectsService);
  /** La sesión ha caducado. */
  readonly expired = output<void>();

  readonly projects = signal<Editable<Proyecto>[] | null>(null);
  readonly draft = signal<Draft | null>(null);
  readonly moment = moment;
  readonly busy = signal(false);
  readonly preview = signal(false);
  readonly message = signal('');
  readonly failed = signal(false);
  /** Ya está guardado: el aviso se desvanece solo. */
  readonly done = signal(false);

  constructor() {
    void this.load();
  }

  create() {
    this.open({ ...EMPTY, imagenes: [] });
  }

  edit(project: Proyecto) {
    this.open({
      ...project,
      tecnologias: project.tecnologias.join(', '),
      urlRepo: project.urlRepo ?? '',
      urlDemo: project.urlDemo ?? '',
      urlTexto: project.urlTexto ?? '',
      imagenes: project.imagenes.map((i) => ({ ...i })),
    });
  }

  close() {
    this.draft.set(null);
    this.show('');
  }

  async save() {
    const draft = this.draft();
    if (!draft) return;
    const { id, tecnologias, urlRepo, urlDemo, ...rest } = draft;
    await this.run(async () => {
      const saved = await firstValueFrom(
        this.service.save(id, {
          ...rest,
          tecnologias: tecnologias.split(',').map((t) => t.trim()).filter(Boolean),
          urlRepo: urlRepo.trim() || null,
          urlDemo: urlDemo.trim() || null,
        }),
      );
      await this.load();
      this.edit(saved);
      this.show(saved.publicado ? 'Guardado y publicado.' : 'Guardado como borrador: aún no se ve en la web.', false, true);
    });
  }

  async remove(project: Proyecto) {
    if (!confirm(`¿Borrar "${project.titulo}"? No se puede deshacer.`)) return;
    await this.run(async () => {
      await firstValueFrom(this.service.remove(project.id));
      await this.load();
    });
  }

  async move(index: number, step: number) {
    const list = [...(this.projects() ?? [])];
    const [item] = list.splice(index, 1);
    list.splice(index + step, 0, item);
    await this.run(async () => {
      await firstValueFrom(this.service.reorder(list.map((p) => p.id)));
      this.projects.set(list);
    });
  }

  async upload(input: HTMLInputElement) {
    const files = [...(input.files ?? [])];
    input.value = '';
    const draft = this.draft();
    if (!draft || !files.length) return;
    await this.run(async () => {
      for (const file of files) {
        const { archivo } = await firstValueFrom(this.service.upload(await resizeImage(file, 'image/jpeg')));
        draft.imagenes.push({ archivo, alt: '' });
      }
      this.show('Imágenes subidas. Pulsa "Guardar proyecto" para conservarlas.');
    });
  }

  /** La primera imagen es la portada. */
  makeCover(images: ImagenProyecto[], index: number) {
    images.unshift(...images.splice(index, 1));
  }

  removeImage(images: ImagenProyecto[], index: number) {
    images.splice(index, 1);
  }

  private open(draft: Draft) {
    this.preview.set(false);
    this.show('');
    this.draft.set(draft);
  }

  private async load() {
    await this.run(async () => this.projects.set(await firstValueFrom(this.service.listAll())));
  }

  private async run(task: () => Promise<unknown>) {
    this.busy.set(true);
    this.show('');
    try {
      await task();
    } catch (err) {
      if (err instanceof HttpErrorResponse) {
        if (err.status === 401) this.expired.emit();
        else this.show(errorText(err), true);
      } else {
        this.show((err as Error).message, true);
      }
    } finally {
      this.busy.set(false);
    }
  }

  private show(message: string, failed = false, done = false) {
    this.message.set(message);
    this.failed.set(failed);
    this.done.set(done);
  }
}
