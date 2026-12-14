import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Meta } from '@angular/platform-browser';
import { CvEditorComponent } from './cv-editor.component';
import { errorText } from './error-text';
import { ProjectsAdminComponent } from './projects-admin.component';

/** Panel de administración. Solo se renderiza en el navegador. */
@Component({
  selector: 'app-admin',
  imports: [FormsModule, CvEditorComponent, ProjectsAdminComponent],
  template: `
    @switch (state()) {
      @case ('in') {
        <div class="bar">
          <h1>Panel</h1>
          <button type="button" class="btn" (click)="logout()">Cerrar sesión</button>
        </div>
        <div class="tabs">
          <button type="button" class="btn" [class.btn-main]="tab() === 'cv'" (click)="tab.set('cv')">CV</button>
          <button type="button" class="btn" [class.btn-main]="tab() === 'proyectos'" (click)="tab.set('proyectos')">Proyectos</button>
        </div>
        @if (tab() === 'cv') {
          <app-cv-editor (expired)="state.set('out')" />
        } @else {
          <app-projects-admin (expired)="state.set('out')" />
        }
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
      gap: 0.5rem;
      margin-bottom: 1.5rem;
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
  readonly state = signal<'loading' | 'in' | 'out'>('loading');
  readonly tab = signal<'cv' | 'proyectos'>('cv');
  readonly busy = signal(false);
  readonly error = signal('');
  usuario = '';
  password = '';

  constructor() {
    inject(Meta).updateTag({ name: 'robots', content: 'noindex' });
    this.http.get('/api/auth/me').subscribe({
      next: () => this.state.set('in'),
      error: () => this.state.set('out'),
    });
  }

  login() {
    this.busy.set(true);
    this.error.set('');
    this.http.post('/api/auth/login', { usuario: this.usuario, password: this.password }).subscribe({
      next: () => {
        this.password = '';
        this.busy.set(false);
        this.state.set('in');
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
