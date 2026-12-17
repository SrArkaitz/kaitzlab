import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, output, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { Dificultad, Editable, ImagenProyecto, Ocio, OcioInput, TipoOcio } from '@kaitzlab/shared';
import { firstValueFrom } from 'rxjs';
import { moment } from '../../core/dates';
import { LeisureService } from '../../core/leisure.service';
import { MarkdownPipe } from '../../core/markdown';
import { ProjectsService } from '../../core/projects.service';
import { DIFFICULTIES, LINKS, TYPES } from '../leisure/labels';
import { errorText } from './error-text';
import { PhotoCropperComponent } from './photo-cropper.component';

type Optional = 'dato' | 'dificultad' | 'km' | 'desnivel' | 'tiempo' | 'url' | 'urlTexto';

/** La tarjeta mientras se edita: lo opcional va como texto. El servidor lo convierte y descarta la ruta si no es un monte. */
interface Draft extends Omit<OcioInput, Optional> {
  id: number | null;
  dato: string;
  dificultad: Dificultad | '';
  km: string;
  desnivel: string;
  tiempo: string;
  url: string;
  urlTexto: string;
}

const EMPTY: Omit<Draft, 'imagenes'> = {
  id: null,
  slug: '',
  tipo: 'juego',
  titulo: '',
  resumen: '',
  dato: '',
  dificultad: '',
  km: '',
  desnivel: '',
  tiempo: '',
  url: '',
  urlTexto: '',
  contenido: '',
  publicado: false,
};

@Component({
  selector: 'app-leisure-admin',
  imports: [FormsModule, MarkdownPipe, PhotoCropperComponent],
  templateUrl: './leisure-admin.component.html',
  styleUrl: './editor.css',
})
export class LeisureAdminComponent {
  private readonly service = inject(LeisureService);
  private readonly images = inject(ProjectsService);
  private readonly cropper = viewChild.required(PhotoCropperComponent);
  /** La sesión ha caducado. */
  readonly expired = output<void>();

  readonly types = Object.entries(TYPES) as [TipoOcio, string][];
  readonly difficulties = Object.entries(DIFFICULTIES) as [Dificultad, string][];
  readonly names = TYPES;
  readonly links = LINKS;
  readonly moment = moment;

  readonly items = signal<Editable<Ocio>[] | null>(null);
  readonly draft = signal<Draft | null>(null);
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

  edit(item: Ocio) {
    this.open({
      ...item,
      dato: item.dato ?? '',
      dificultad: item.dificultad ?? '',
      km: item.km === null ? '' : String(item.km).replace('.', ','),
      desnivel: String(item.desnivel ?? ''),
      tiempo: item.tiempo ?? '',
      url: item.url ?? '',
      urlTexto: item.urlTexto ?? '',
      imagenes: item.imagenes.map((i) => ({ ...i })),
    });
  }

  close() {
    this.draft.set(null);
    this.show('');
  }

  async save() {
    const draft = this.draft();
    if (!draft) return;
    const { id, ...rest } = draft;
    await this.run(async () => {
      const saved = await firstValueFrom(this.service.save(id, rest));
      await this.load();
      this.edit(saved);
      this.show(saved.publicado ? 'Guardado y publicado.' : 'Guardado como borrador: aún no se ve en la web.', false, true);
    });
  }

  async remove(item: Ocio) {
    if (!confirm(`¿Borrar "${item.titulo}"? No se puede deshacer.`)) return;
    await this.run(async () => {
      await firstValueFrom(this.service.remove(item.id));
      await this.load();
    });
  }

  async move(index: number, step: number) {
    const list = [...(this.items() ?? [])];
    const [item] = list.splice(index, 1);
    list.splice(index + step, 0, item);
    await this.run(async () => {
      await firstValueFrom(this.service.reorder(list.map((i) => i.id)));
      this.items.set(list);
    });
  }

  async upload(input: HTMLInputElement) {
    const files = [...(input.files ?? [])];
    input.value = '';
    const draft = this.draft();
    if (!draft || !files.length) return;
    await this.run(async () => {
      let added = 0;
      // Una detrás de otra. Cancelar salta solo esa.
      for (const file of files) {
        const archivo = await this.cropAndUpload(file);
        if (!archivo) continue;
        draft.imagenes.push({ archivo, alt: '' });
        added++;
      }
      if (added) this.show('Fotos subidas. Pulsa "Guardar tarjeta" para conservarlas.');
    });
  }

  /** Vuelve a encuadrar una foto ya subida. Parte de la que hay guardada, así que no recupera lo recortado. */
  async adjust(image: ImagenProyecto) {
    await this.run(async () => {
      const archivo = await this.cropAndUpload(await (await fetch(`/api/imagenes/${image.archivo}`)).blob());
      if (!archivo) return;
      image.archivo = archivo;
      this.show('Foto ajustada. Pulsa "Guardar tarjeta" para conservarla.');
    });
  }

  private async cropAndUpload(photo: Blob): Promise<string | null> {
    const cropped = await this.cropper().crop(photo, 'image/jpeg');
    return cropped && (await firstValueFrom(this.images.upload(cropped))).archivo;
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
    await this.run(async () => this.items.set(await firstValueFrom(this.service.listAll())));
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
