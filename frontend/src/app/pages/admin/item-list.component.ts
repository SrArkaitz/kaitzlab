import { Component, inject, input, output, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { ProjectsService } from '../../core/projects.service';
import { Item } from './cv-draft';
import { ItemList } from './cv-fields';
import { PhotoCropperComponent } from './photo-cropper.component';

export interface Notice {
  text: string;
  failed?: boolean;
  /** Ya está guardado: el aviso se desvanece solo. */
  done?: boolean;
}

/** Lista editable (experiencias, aficiones…): añadir, ordenar y quitar. Modifica los elementos que recibe. */
@Component({
  selector: 'app-item-list',
  imports: [FormsModule, PhotoCropperComponent],
  templateUrl: './item-list.component.html',
  styleUrl: './editor.css',
  styles: `
    :host {
      display: grid;
      gap: 1rem;
    }
  `,
})
export class ItemListComponent {
  private readonly images = inject(ProjectsService);
  private readonly cropper = viewChild.required(PhotoCropperComponent);
  readonly list = input.required<ItemList>();
  readonly items = input.required<Item[]>();
  readonly notice = output<Notice>();
  /** Los recién añadidos salen desplegados. */
  readonly added = new WeakSet<Item>();

  move(index: number, step: number) {
    const [item] = this.items().splice(index, 1);
    this.items().splice(index + step, 0, item);
  }

  remove(index: number) {
    this.items().splice(index, 1);
  }

  add() {
    const item = { ...this.list().empty };
    this.added.add(item);
    this.items().push(item);
  }

  async setPhoto(item: Item, key: string, input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    try {
      const photo = await this.cropper().crop(file);
      if (!photo) return;
      this.notice.emit({ text: 'Subiendo la foto…' });
      const { archivo } = await firstValueFrom(this.images.upload(photo));
      item[key] = archivo;
      this.notice.emit({ text: 'Foto subida. Pulsa "Guardar" para conservarla.' });
    } catch {
      this.notice.emit({ text: 'No se ha podido subir la foto.', failed: true });
    }
  }
}
