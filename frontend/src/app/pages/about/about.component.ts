import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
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
      <app-avatar photo="monte" />
    </div>
    @if (cv(); as data) {
      <div class="markdown" [innerHTML]="text().intro | markdown"></div>
      @if (data.aficiones.length) {
        <section aria-labelledby="h-hobbies">
          <h2 id="h-hobbies">Fuera del trabajo</h2>
          <div class="cards">
            @for (item of data.aficiones; track $index) {
              <article class="card">
                @if (item.imagen) {
                  <img [src]="'/api/imagenes/' + item.imagen" [alt]="item.alt || item.titulo" loading="lazy" />
                }
                <h3>{{ item.titulo }}</h3>
                @if (item.texto) {
                  <p>{{ item.texto }}</p>
                }
                @if (inside(item.url); as page) {
                  <a [routerLink]="page">{{ item.urlTexto || "Ver más" }} →</a>
                } @else if (item.url) {
                  <a [href]="item.url" target="_blank" rel="noopener">{{ item.urlTexto || "Ver más" }} ↗</a>
                }
              </article>
            }
          </div>
        </section>
      }
      @if (text().rest) {
        <div class="markdown rest" [innerHTML]="text().rest | markdown"></div>
      }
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
      width: min(180px, 40vw);
      transition: transform 0.3s cubic-bezier(0.3, 1.6, 0.5, 1);
    }
    /* Igual que en la portada. */
    app-avatar:hover {
      transform: rotate(6deg) scale(1.05);
    }
    @media (prefers-reduced-motion: reduce) {
      app-avatar,
      app-avatar:hover {
        transition: none;
        transform: none;
      }
    }
    h1 {
      font-size: clamp(2.2rem, 6vw, 3.2rem);
    }
    section {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 1rem;
    }
    article {
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
    }
    article img {
      width: 100%;
      aspect-ratio: 16 / 10;
      object-fit: cover;
      box-shadow: 0 0 0 1px var(--photo-line);
      border-radius: 16px;
    }
    article h3 {
      font-size: 1.35rem;
    }
    /* Abajo del todo, a la misma altura en toda la fila. */
    article a {
      align-self: start;
      margin-top: auto;
      font-weight: 700;
    }
  `,
})
export class AboutComponent {
  private readonly router = inject(Router);
  readonly cv = toSignal(inject(CvService).get().pipe(catchError(() => of(null))));

  /** La página de esta web a la que lleva el enlace, o null si es de otra. */
  inside(url: string | null) {
    const path = url?.replace(/^https?:\/\/(www\.)?kaitzlab\.com(?=\/)/i, '');
    return path?.startsWith('/') ? this.router.parseUrl(path) : null;
  }

  /** Las aficiones van entre la entradilla y el primer apartado (##) del texto. */
  readonly text = computed(() => {
    const perfil = this.cv()?.perfil;
    const all = perfil?.sobreMi || perfil?.resumen || '';
    const cut = all.search(/^#{1,3} /m);
    return cut < 0 ? { intro: all, rest: '' } : { intro: all.slice(0, cut), rest: all.slice(cut) };
  });
}
