import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { Apartado, Cambios } from '@kaitzlab/shared';
import { Meta } from '@angular/platform-browser';
import { moment } from '../../core/dates';
import { AboutEditorComponent } from './about-editor.component';
import { CvEditorComponent } from './cv-editor.component';
import { errorText } from './error-text';
import { LeisureAdminComponent } from './leisure-admin.component';
import { MessagesAdminComponent } from './messages-admin.component';
import { PostsAdminComponent } from './posts-admin.component';
import { ProjectsAdminComponent } from './projects-admin.component';

const SECCIONES = [
  { key: 'cv', name: 'CV', about: 'Perfil, contacto, experiencia, formación y habilidades' },
  { key: 'sobre-mi', name: 'Sobre mí', about: 'El texto de la página y las tarjetas de aficiones' },
  { key: 'proyectos', name: 'Proyectos', about: 'Añadir, ordenar y destacar en la portada' },
  { key: 'blog', name: 'Blog', about: 'Escribir y publicar entradas' },
  { key: 'ocio', name: 'Ocio', about: 'Videojuegos, viajes, montes, series y pelis' },
  { key: 'mensajes', name: 'Mensajes', about: 'Lo que llega por el formulario de contacto' },
] as const;

/** Panel de administración. Solo se renderiza en el navegador. */
@Component({
  selector: 'app-admin',
  imports: [FormsModule, AboutEditorComponent, CvEditorComponent, ProjectsAdminComponent, PostsAdminComponent, LeisureAdminComponent, MessagesAdminComponent],
  template: `
    @switch (state()) {
      @case ('in') {
        <div class="bar">
          <h1>Panel</h1>
          <button type="button" class="btn" (click)="logout()">Cerrar sesión</button>
        </div>
        @if (tab() === 'inicio') {
          <div class="cards">
            @for (item of sections; track item.key) {
              <button type="button" class="card" (click)="tab.set(item.key)">
                <strong>{{ item.name }} @if (item.key === 'mensajes' && unread()) { ({{ unread() }}) }</strong>
                <span>{{ item.about }}</span>
                @if (changed(item.key); as date) {
                  <small>Última actualización: {{ date }}</small>
                }
              </button>
            }
          </div>
        } @else {
          <div class="tabs">
            <button type="button" class="btn" (click)="home()">Inicio</button>
            @for (item of sections; track item.key) {
              <button type="button" class="btn" [class.btn-main]="tab() === item.key" (click)="tab.set(item.key)">
                {{ item.name }} @if (item.key === 'mensajes' && unread()) { ({{ unread() }}) }
              </button>
            }
          </div>
        }
        <div [hidden]="tab() !== 'cv'"><app-cv-editor (expired)="state.set('out')" /></div>
        <div [hidden]="tab() !== 'sobre-mi'"><app-about-editor (expired)="state.set('out')" /></div>
        <div [hidden]="tab() !== 'proyectos'"><app-projects-admin (expired)="state.set('out')" /></div>
        <div [hidden]="tab() !== 'blog'"><app-posts-admin (expired)="state.set('out')" /></div>
        <div [hidden]="tab() !== 'ocio'"><app-leisure-admin (expired)="state.set('out')" /></div>
        <div [hidden]="tab() !== 'mensajes'"><app-messages-admin #inbox (expired)="state.set('out')" /></div>
      }
      @case ('out') {
        <form class="card" (ngSubmit)="login()">
          <h1>Entrar</h1>
          <label>Usuario <input name="usuario" [(ngModel)]="usuario" autocomplete="username" required /></label>
          <label>
            Contraseña
            <input name="password" type="password" [(ngModel)]="password" autocomplete="current-password" required />
          </label>
          <button class="btn btn-main" [disabled]="busy()">Entrar</button>
          <p class="error" role="alert">{{ error() }}</p>
        </form>
      }
      @default {
        <p>Cargando…</p>
      }
    }
  `,
  styles: `
    .tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-bottom: 1.5rem;
    }
    button.card {
      display: grid;
      align-content: start;
      gap: 0.4rem;
      font: inherit;
      color: inherit;
      text-align: left;
      cursor: pointer;
    }
    button.card strong {
      font: 600 1.35rem var(--display);
    }
    small {
      color: var(--muted);
    }
    .bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1.5rem;
    }
    form {
      display: grid;
      gap: 1rem;
      max-width: 22rem;
      margin-inline: auto;
    }
    label {
      display: grid;
      gap: 0.25rem;
      font-weight: 700;
    }
    input {
      font: inherit;
      padding: 0.55rem 0.75rem;
      border-radius: 12px;
      border: 1px solid var(--line);
      background: var(--bg);
      color: var(--ink);
    }
    .error {
      color: var(--danger);
    }
  `,
})
export class AdminComponent {
  private readonly http = inject(HttpClient);
  private readonly blog = viewChild(PostsAdminComponent);
  private readonly inbox = viewChild(MessagesAdminComponent);
  readonly unread = computed(() => this.inbox()?.unread() ?? 0);
  readonly state = signal<'loading' | 'in' | 'out'>('loading');
  readonly tab = signal<'inicio' | (typeof SECCIONES)[number]['key']>('inicio');
  readonly sections = SECCIONES;
  private readonly changes = signal<Cambios>({});
  readonly busy = signal(false);
  readonly error = signal('');
  usuario = '';
  password = '';

  constructor() {
    inject(Meta).updateTag({ name: 'robots', content: 'noindex' });
    this.http.get('/api/auth/me').subscribe({
      next: () => this.enter(),
      error: () => this.state.set('out'),
    });
  }

  /** Para no salir del panel con una entrada a medias (app.routes.ts). */
  canLeave(): boolean {
    return !this.blog()?.dirty() || confirm('Hay una entrada sin guardar. ¿Salir y perderla?');
  }

  home() {
    this.tab.set('inicio');
    this.loadChanges();
  }

  /** Cuándo se cambió por última vez un apartado. */
  changed(key: string): string | undefined {
    const date = this.changes()[key as Apartado];
    return date && moment(date);
  }

  private enter() {
    this.state.set('in');
    this.loadChanges();
  }

  /** Si falla, se quedan las fechas que había. */
  private loadChanges() {
    this.http.get<Cambios>('/api/admin/cambios').subscribe({ next: (changes) => this.changes.set(changes), error: () => {} });
  }

  login() {
    this.busy.set(true);
    this.error.set('');
    this.http.post('/api/auth/login', { usuario: this.usuario, password: this.password }).subscribe({
      next: () => {
        this.password = '';
        this.busy.set(false);
        this.enter();
      },
      error: (err: HttpErrorResponse) => {
        this.busy.set(false);
        this.error.set(errorText(err));
      },
    });
  }

  logout() {
    this.http.post('/api/auth/logout', {}).subscribe(() => this.state.set('out'));
  }
}
