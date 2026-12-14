import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, output, signal } from '@angular/core';
import type { Mensaje } from '@kaitzlab/shared';
import { Observable } from 'rxjs';
import { ContactService } from '../../core/contact.service';
import { longDate } from '../../core/dates';
import { errorText } from './error-text';

@Component({
  selector: 'app-messages-admin',
  template: `
    <div class="list">
      <button type="button" (click)="load()">Actualizar</button>
      @for (item of messages(); track item.id) {
        <article class="card">
          <p><strong>{{ item.nombre }}</strong> · <a [href]="'mailto:' + item.email">{{ item.email }}</a></p>
          <p>{{ date(item.recibidoEn) }} @if (!item.leido) { · <strong>Sin leer</strong> }</p>
          <p class="text">{{ item.mensaje }}</p>
          <div class="row">
            <button type="button" (click)="toggle(item)">{{ item.leido ? "Marcar como no leído" : "Marcar como leído" }}</button>
            <button type="button" (click)="remove(item)">Borrar</button>
          </div>
        </article>
      } @empty {
        @if (messages()) {
          <p>No hay mensajes.</p>
        }
      }
      <p class="error" role="status">{{ error() }}</p>
    </div>
  `,
  styleUrls: ['./editor.css'],

})
export class MessagesAdminComponent {
  private readonly service = inject(ContactService);
  readonly expired = output<void>();

  readonly messages = signal<Mensaje[] | null>(null);
  readonly unread = computed(() => this.messages()?.filter((m) => !m.leido).length ?? 0);
  readonly error = signal('');
  readonly date = longDate;

  constructor() {
    this.load();
  }

  load() {
    this.run(this.service.list(), (list) => this.messages.set(list));
  }

  toggle(message: Mensaje) {
    this.run(this.service.setRead(message.id, !message.leido), () => this.load());
  }

  remove(message: Mensaje) {
    if (!confirm(`¿Borrar el mensaje de ${message.nombre}?`)) return;
    this.run(this.service.remove(message.id), () => this.load());
  }

  private run<T>(request: Observable<T>, done: (value: T) => void) {
    this.error.set('');
    request.subscribe({
      next: done,
      error: (err: HttpErrorResponse) => (err.status === 401 ? this.expired.emit() : this.error.set(errorText(err))),
    });
  }
}
