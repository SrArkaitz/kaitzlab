import { afterNextRender, Component, ElementRef, inject, Injector, input, linkedSignal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Item } from './cv-draft';

interface Group {
  categoria: string;
  skills: { nombre: string }[];
}

/** Habilidades del CV: una tarjeta por categoría. Modifica la lista que recibe. */
@Component({
  selector: 'app-skills-editor',
  imports: [FormsModule],
  template: `
    <h2>Habilidades</h2>
    <div class="cards">
      @for (group of groups(); track group; let g = $index, first = $first, last = $last) {
        <div class="card">
          <input
            class="category"
            [name]="'categoria' + g"
            [(ngModel)]="group.categoria"
            (ngModelChange)="sync()"
            (keydown.enter)="$event.preventDefault()"
            placeholder="Categoría"
            aria-label="Nombre de la categoría"
          />
          <ul>
            @for (skill of group.skills; track skill; let s = $index, top = $first, bottom = $last) {
              <li>
                <input
                  [name]="'habilidad' + g + '-' + s"
                  [(ngModel)]="skill.nombre"
                  (ngModelChange)="sync()"
                  (keydown.enter)="$event.preventDefault(); add(g)"
                  placeholder="Habilidad"
                  aria-label="Habilidad"
                />
                <button type="button" [disabled]="top" (click)="move(group.skills, s, -1)" [attr.aria-label]="'Subir ' + skill.nombre" title="Subir">↑</button>
                <button type="button" [disabled]="bottom" (click)="move(group.skills, s, 1)" [attr.aria-label]="'Bajar ' + skill.nombre" title="Bajar">↓</button>
                <button type="button" (click)="remove(group.skills, s)" [attr.aria-label]="'Quitar ' + skill.nombre" title="Quitar">×</button>
              </li>
            }
          </ul>
          <button type="button" (click)="add(g)">Añadir habilidad</button>
          <div class="row">
            <button type="button" [disabled]="first" (click)="move(groups(), g, -1)" aria-label="Mover antes" title="Mover antes">←</button>
            <button type="button" [disabled]="last" (click)="move(groups(), g, 1)" aria-label="Mover después" title="Mover después">→</button>
            <button type="button" (click)="removeGroup(g)">Quitar categoría</button>
          </div>
        </div>
      }
    </div>
    <button type="button" (click)="addGroup()">Añadir categoría</button>
  `,
  styleUrl: './editor.css',
  styles: `
    :host {
      display: grid;
      gap: 1rem;
    }
    .card {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 0.75rem;
    }
    .card .category {
      font: 600 1.2rem var(--display);
    }
    ul {
      display: grid;
      gap: 0.4rem;
      width: 100%;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    li {
      display: flex;
      align-items: center;
      gap: 0.25rem;
    }
    li input {
      flex: 1;
      min-width: 0;
    }
    li button {
      flex: none;
      width: 2rem;
      height: 2rem;
      padding: 0 !important;
    }
    .card .row {
      margin-top: auto;
    }
  `,
})
export class SkillsEditorComponent {
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly items = input.required<Item[]>();
  /** Se rehace solo si llega otra lista (al cargar el CV o importar un archivo). */
  readonly groups = linkedSignal(() => toGroups(this.items()));

  /** Pasa las tarjetas a la lista del CV. Las habilidades en blanco no se guardan. */
  sync() {
    const flat = this.groups().flatMap(({ categoria, skills }) =>
      skills.filter((s) => s.nombre.trim()).map(({ nombre }) => ({ categoria, nombre })),
    );
    this.items().splice(0, Infinity, ...flat);
  }

  move(list: unknown[], index: number, step: number) {
    const [item] = list.splice(index, 1);
    list.splice(index + step, 0, item);
    this.sync();
  }

  remove(list: unknown[], index: number) {
    list.splice(index, 1);
    this.sync();
  }

  add(group: number) {
    this.groups()[group].skills.push({ nombre: '' });
    this.focus(group, 'li:last-child input');
  }

  addGroup() {
    this.groups().push({ categoria: '', skills: [{ nombre: '' }] });
    this.focus(this.groups().length - 1, '.category');
  }

  removeGroup(index: number) {
    const { categoria, skills } = this.groups()[index];
    if (skills.some((s) => s.nombre.trim()) && !confirm(`¿Quitar "${categoria}" con todas sus habilidades?`)) return;
    this.remove(this.groups(), index);
  }

  private focus(group: number, selector: string) {
    afterNextRender(() => this.host.nativeElement.querySelectorAll('.card')[group]?.querySelector<HTMLElement>(selector)?.focus(), {
      injector: this.injector,
    });
  }
}

function toGroups(items: Item[]): Group[] {
  const groups = new Map<string, Group>();
  for (const { categoria, nombre } of items as { categoria: string; nombre: string }[]) {
    if (!groups.has(categoria)) groups.set(categoria, { categoria, skills: [] });
    groups.get(categoria)!.skills.push({ nombre });
  }
  return [...groups.values()];
}
