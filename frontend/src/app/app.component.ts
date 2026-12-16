import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { LeisureService } from './core/leisure.service';
import { PostsService } from './core/posts.service';
import { ThemeToggleComponent } from './layout/theme-toggle.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ThemeToggleComponent],
  template: `
    <header>
      <a class="brand" routerLink="/">kaitzlab</a>
      <nav>
        <a routerLink="/sobre-mi" routerLinkActive="active" ariaCurrentWhenActive="page">Sobre mí</a>
        <a routerLink="/cv" routerLinkActive="active" ariaCurrentWhenActive="page">CV</a>
        <a routerLink="/proyectos" routerLinkActive="active" ariaCurrentWhenActive="page">Proyectos</a>
        @if (hasPosts()) {
          <a routerLink="/blog" routerLinkActive="active" ariaCurrentWhenActive="page">Blog</a>
        }
        @if (hasLeisure()) {
          <a routerLink="/ocio" routerLinkActive="active" ariaCurrentWhenActive="page">Ocio</a>
        }
        <a routerLink="/contacto" routerLinkActive="active" ariaCurrentWhenActive="page">Contacto</a>
      </nav>
      <app-theme-toggle />
    </header>
    <main><router-outlet /></main>
    <footer>
      <div class="closing">
        <div>
          <p class="question">¿Tienes un proyecto en mente o quieres saber más de los míos?</p>
          <p class="links">
            <a routerLink="/contacto" routerLinkActive="current">Contacto</a>
            <a href="https://www.linkedin.com/in/arkaitz-galisteo/" target="_blank" rel="me noopener">LinkedIn</a>
            <a href="https://github.com/SrArkaitz" target="_blank" rel="me noopener">GitHub</a>
            @if (hasPosts()) {
              <a href="/rss.xml">RSS</a>
            }
          </p>
        </div>
        <ul class="stamp">
          <li>kaitzlab.com</li>
          <li>Rev <b>{{ revision }}</b></li>
          <li>Huarte</li>
        </ul>
      </div>
      <p class="copy">© {{ revision.slice(0, 4) }} Arkaitz Galisteo<span routerLinkActive="current"> · <a routerLink="/privacidad">Privacidad</a></span></p>
    </footer>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      min-height: 100dvh;
    }
    main,
    footer {
      width: min(60rem, 100% - 2rem);
      margin-inline: auto;
    }
    /* Ocupa todo el ancho para tapar lo que pasa por debajo al bajar la página. */
    header {
      position: sticky;
      top: 0;
      z-index: 10;
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      justify-content: space-between;
      align-items: center;
      padding: 1rem max(1rem, (100% - 60rem) / 2);
      background: var(--bg);
      border-bottom: 1px solid var(--line);
      animation: edge linear both;
      animation-timeline: scroll();
      animation-range: 0 3rem;
    }
    /* Arriba del todo no hay línea; aparece al bajar. */
    @keyframes edge {
      from {
        border-color: transparent;
      }
    }
    /* Con el móvil tumbado quitaría demasiado sitio. */
    @media (max-height: 26rem) {
      header {
        position: static;
      }
    }
    .brand {
      font: 600 1.5rem var(--display);
      text-decoration: none;
    }
    nav {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 1.25rem;
    }
    nav {
      margin-left: auto;
    }
    /* En el móvil, el menú pasa a su propia línea y el botón de tema se queda junto al nombre. */
    @media (max-width: 34rem) {
      header {
        row-gap: 0.25rem;
        padding-block: 0.6rem;
      }
      nav {
        order: 1;
        width: 100%;
        justify-content: space-between;
        gap: 0.5rem;
        font-size: 0.9rem;
      }
      app-theme-toggle {
        margin-left: auto;
      }
    }
    nav a {
      color: var(--ink);
      font-weight: 700;
      text-decoration: none;
    }
    nav a:hover,
    nav a.active {
      text-decoration: underline 3px var(--second);
    }
    main {
      flex: 1;
      padding-block: 1.5rem 3rem;
    }
    footer {
      border-top: 1px solid var(--line);
      padding-block: 2.5rem 1.5rem;
    }
    .closing {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 1.5rem;
    }
    .question {
      max-width: 34rem;
    }
    .question {
      font: 600 1.6rem/1.25 var(--display);
    }
    .links,
    .stamp {
      font-family: ui-monospace, 'Cascadia Mono', Consolas, monospace;
      font-size: 0.8rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
    }
    .links {
      display: flex;
      margin-top: 1rem;
      flex-wrap: wrap;
      gap: 1.25rem;
    }
    .links a {
      color: var(--ink);
      text-decoration: none;
    }
    .links a:hover {
      text-decoration: underline 2px var(--second);
    }
    .stamp {
      flex: none;
      display: flex;
      flex-wrap: wrap;
      margin: 0;
      padding: 0;
      list-style: none;
      border: 1px solid var(--line);
    }
    .stamp li {
      padding: 0.5rem 0.75rem;
    }
    .stamp li + li {
      border-left: 1px solid var(--line);
    }
    .stamp b {
      color: var(--accent);
    }
    @media (max-width: 34rem) {
      .stamp {
        letter-spacing: 0;
      }
      .stamp li {
        padding-inline: 0.5rem;
      }
    }
    /* En su propia página no hace falta el enlace. */
    footer .current {
      display: none;
    }
    /* Sin sitio para las dos columnas, los enlaces y el sello van debajo, centrados. */
    @media (max-width: 44rem) {
      .closing {
        display: grid;
      }
      .links {
        justify-content: center;
      }
      .stamp {
        justify-self: center;
      }
    }
    .copy {
      margin-top: 2.5rem;
      text-align: center;
      color: var(--muted);
    }
    @media print {
      header,
      footer {
        display: none;
      }
      :host {
        min-height: 0;
      }
      main {
        width: 100%;
        padding: 0;
      }
    }
  `,
})
export class AppComponent {
  /** Mientras no haya entradas publicadas no se enlazan ni el blog ni su RSS. */
  readonly hasPosts = toSignal(
    inject(PostsService)
      .list('', 1)
      .pipe(
        map((page) => page.posts.length > 0),
        catchError(() => of(false)),
      ),
    { initialValue: false },
  );

  /** Igual con Ocio: sale al publicar la primera tarjeta. */
  readonly hasLeisure = toSignal(
    inject(LeisureService)
      .any()
      .pipe(catchError(() => of(false))),
    { initialValue: false },
  );

  /** Año y mes de la última revisión de la web; se cambia a mano. */
  readonly revision = '2026.12';
}
