import { Component, inject, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { ProjectsService } from '../../core/projects.service';
import { resizeImage } from '../../core/resize-image';
import { Item } from './cv-draft';
import { ItemList } from './cv-fields';

export interface Notice {
  text: string;
  failed?: boolean;
}

/** Lista editable (experiencias, aficiones…): añadir, ordenar y quitar. Modifica los elementos que recibe. */
@Component({
  selector: 'app-item-list',
  imports: [FormsModule],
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
  readonly list = input.required<ItemList>();
  readonly items = input.required<Item[]>();
  readonly notice = output<Notice>();

  move(index: number, step: number) {
    const [item] = this.items().splice(index, 1);
    this.items().splice(index + step, 0, item);
  }

  remove(index: number) {
    this.items().splice(index, 1);
  }

  add() {
    this.items().push({ ...this.list().empty });
  }

  async setPhoto(item: Item, key: string, input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    this.notice.emit({ text: 'Subiendo la foto…' });
    try {
      const { archivo } = await firstValueFrom(this.images.upload(await resizeImage(file)));
      item[key] = archivo;
      this.notice.emit({ text: 'Foto subida. Pulsa "Guardar" para conservarla.' });
    } catch {
      this.notice.emit({ text: 'No se ha podido subir la foto.', failed: true });
    }
  }
}
