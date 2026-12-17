import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { AdminPost, PostInput } from '@kaitzlab/shared';
import { firstValueFrom } from 'rxjs';
import { longDate, moment } from '../../core/dates';
import { MarkdownPipe } from '../../core/markdown';
import { PostsService } from '../../core/posts.service';
import { ProjectsService } from '../../core/projects.service';
import { resizeImage } from '../../core/resize-image';
import { errorText } from './error-text';

/** La entrada mientras se edita: las etiquetas van como texto. */
interface Draft extends Omit<PostInput, 'etiquetas'> {
  id: number | null;
  etiquetas: string;
}

@Component({
  selector: 'app-posts-admin',
  imports: [FormsModule, MarkdownPipe],
  templateUrl: './posts-admin.component.html',
  styleUrl: './editor.css',
  host: { '(window:beforeunload)': 'warnUnsaved($event)' },
})
export class PostsAdminComponent {
  private readonly service = inject(PostsService);
  private readonly images = inject(ProjectsService);
  /** La sesión ha caducado y no hay nada que perder. */
  readonly expired = output<void>();

  readonly posts = signal<AdminPost[] | null>(null);
  readonly draft = signal<Draft | null>(null);
  readonly busy = signal(false);
  readonly preview = signal(false);
  readonly message = signal('');
  readonly failed = signal(false);
  /** Ya está guardado: el aviso se desvanece solo. */
  readonly done = signal(false);
  readonly date = longDate;
  readonly moment = moment;
  /** El borrador tal como se abrió o guardó, para saber si hay cambios. */
  private saved = '';

  constructor() {
    void this.load();
  }

  dirty(): boolean {
    const draft = this.draft();
    return !!draft && JSON.stringify(draft) !== this.saved;
  }

  warnUnsaved(event: Event) {
    if (this.dirty()) event.preventDefault();
  }

  create() {
    this.open({ id: null, slug: '', titulo: '', resumen: '', contenido: '', portada: null, etiquetas: '', publicado: false });
  }

  edit({ publicadoEn, actualizadoEn, etiquetas, portada, ...post }: AdminPost) {
    this.open({ ...post, portada: portada && { ...portada }, etiquetas: etiquetas.join(', ') });
  }

  close() {
    if (this.dirty() && !confirm('Hay cambios sin guardar. ¿Salir y perderlos?')) return;
    this.draft.set(null);
    this.show('');
  }

  async save() {
    const draft = this.draft();
    if (!draft) return;
    const { id, etiquetas, ...rest } = draft;
    await this.run(async () => {
      const saved = await firstValueFrom(
        this.service.save(id, { ...rest, etiquetas: etiquetas.split(',').map((t) => t.trim()).filter(Boolean) }),
      );
      this.edit(saved);
      await this.load();
      this.show(saved.publicado ? 'Guardada y publicada.' : 'Guardada como borrador: aún no se ve en la web.', false, true);
    });
  }

  async remove(post: AdminPost) {
    if (!confirm(`¿Borrar "${post.titulo}"? No se puede deshacer.`)) return;
    await this.run(async () => {
      await firstValueFrom(this.service.remove(post.id));
      await this.load();
    });
  }

  async uploadCover(input: HTMLInputElement) {
    await this.upload(input, (draft, archivo) => (draft.portada = { archivo, alt: draft.portada?.alt ?? '' }), 'image/jpeg');
  }

  /** Sube una imagen y la escribe en el texto, donde esté el cursor. */
  async insertImage(input: HTMLInputElement, text: HTMLTextAreaElement) {
    const at = text.selectionStart;
    await this.upload(input, (draft, archivo) => {
      draft.contenido = `${draft.contenido.slice(0, at)}\n![Describe la imagen](/api/imagenes/${archivo})\n${draft.contenido.slice(at)}`;
    });
  }

  private async upload(input: HTMLInputElement, use: (draft: Draft, archivo: string) => void, type: 'image/webp' | 'image/jpeg' = 'image/webp') {
    const file = input.files?.[0];
    input.value = '';
    const draft = this.draft();
    if (!draft || !file) return;
    await this.run(async () => {
      const { archivo } = await firstValueFrom(this.images.upload(await resizeImage(file, type)));
      use(draft, archivo);
      this.show('Imagen subida. Guarda la entrada para conservarla.');
    });
  }

  private open(draft: Draft) {
    this.preview.set(false);
    this.show('');
    this.saved = JSON.stringify(draft);
    this.draft.set(draft);
  }

  private async load() {
    await this.run(async () => this.posts.set(await firstValueFrom(this.service.listAll())));
  }

  private async run(task: () => Promise<unknown>) {
    this.busy.set(true);
    this.show('');
    try {
      await task();
    } catch (err) {
      if (!(err instanceof HttpErrorResponse)) this.show((err as Error).message, true);
      else if (err.status !== 401) this.show(errorText(err), true);
      // Con texto a medias no se cierra el editor: se perdería.
      else if (this.dirty()) this.show('La sesión ha caducado. Entra en /admin en otra pestaña y vuelve a guardar.', true);
      else this.expired.emit();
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
