import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { CvService } from '../../core/cv.service';
import { MarkdownPipe } from '../../core/markdown';
import { AvatarComponent } from '../../layout/avatar.component';

/** La parte personal. La trayectoria completa está en /cv. */
@Component({
  selector: 'app-about',
  imports: [RouterLink, AvatarComponent, MarkdownPipe],
  template: `
    <div class="title">
      <h1>Sobre mí</h1>
      <app-avatar />
    </div>
    @if (cv(); as data) {
      <div class="markdown" [innerHTML]="data.perfil.sobreMi || data.perfil.resumen | markdown"></div>
      @if (skills().length) {
        <section>
          <h2>Con qué trabajo</h2>
          <ul class="tags">
            @for (name of skills(); track $index) {
              <li>{{ name }}</li>
            }
          </ul>
        </section>
      }
      <div class="actions">
        <a class="btn btn-main" routerLink="/cv">Ver mi CV</a>
        <a class="btn" routerLink="/contacto">Contactar</a>
      </div>
    } @else {
      <p>Esta página está en construcción.</p>
    }
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 2rem;
    }
    .title {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
    }
    app-avatar {
      width: min(160px, 40vw);
    }
    h1 {
      font-size: clamp(2.2rem, 6vw, 3.2rem);
    }
    section {
      display: grid;
      gap: 0.75rem;
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
    }
  `,
})
export class AboutComponent {
  readonly cv = toSignal(inject(CvService).get().pipe(catchError(() => of(null))));
  readonly skills = computed(() => this.cv()?.habilidades.map((h) => h.nombre) ?? []);
}
