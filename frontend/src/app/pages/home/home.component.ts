import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { CvService } from '../../core/cv.service';
import { period } from '../../core/dates';
import { AvatarComponent } from '../../layout/avatar.component';
import { CvButtonComponent } from '../../layout/cv-button.component';

/** Portada. La definitiva, con proyectos y posts, llega en la fase 5. */
@Component({
  selector: 'app-home',
  imports: [RouterLink, AvatarComponent, CvButtonComponent],
  template: `
    <section class="hero">
      <div>
        <h1>Hola, soy <mark>Arkaitz</mark>.</h1>
        <p>Desarrollador frontend. Construyo aplicaciones web con Angular.</p>
        <div class="actions">
          <app-cv-button />
          <a class="btn" routerLink="/sobre-mi">Sobre mí</a>
        </div>
      </div>
      <app-avatar />
    </section>

    @if (recent().length) {
      <section class="jobs" aria-label="Experiencia reciente">
        @for (job of recent(); track $index) {
          <article class="card">
            <h2>{{ job.empresa }}</h2>
            <p class="when">{{ period(job.inicio, job.fin) }}</p>
            <ul class="tags">
              @for (tag of job.tecnologias; track $index) {
                <li>{{ tag }}</li>
              }
            </ul>
          </article>
        }
      </section>
    }
  `,
  styles: `
    .hero {
      display: flex;
      flex-wrap: wrap-reverse;
      gap: 2rem;
      align-items: center;
      justify-content: space-between;
      padding-block: clamp(1rem, 6vw, 4rem);
    }
    .hero > div {
      flex: 1 1 20rem;
      display: grid;
      gap: 1.25rem;
    }
    h1 {
      font-size: clamp(2.5rem, 8vw, 4rem);
    }
    mark {
      background: linear-gradient(transparent 68%, var(--second) 68%, var(--second) 90%, transparent 90%);
      color: inherit;
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      gap: 0.75rem;
    }
    .jobs {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
      gap: 1rem;
    }
    article {
      display: grid;
      gap: 0.6rem;
      align-content: start;
    }
    h2 {
      font-size: 1.3rem;
    }
    .when {
      color: var(--muted);
    }
  `,
})
export class HomeComponent {
  private readonly cv = toSignal(inject(CvService).get().pipe(catchError(() => of(null))));
  readonly recent = computed(() => this.cv()?.experiencias.filter((e) => !e.otra).slice(0, 2) ?? []);
  readonly period = period;
}
