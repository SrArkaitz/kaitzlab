import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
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
        <a routerLink="/blog" routerLinkActive="active" ariaCurrentWhenActive="page">Blog</a>
        <a routerLink="/contacto" routerLinkActive="active" ariaCurrentWhenActive="page">Contacto</a>
      </nav>
      <app-theme-toggle />
    </header>
    <main><router-outlet /></main>
    <footer>
      <p>Arkaitz Galisteo</p>
      <p>
        <a href="https://www.linkedin.com/in/arkaitz-galisteo-145383160/" rel="me noopener">LinkedIn</a>
        <a href="https://github.com/SrArkaitz" rel="me noopener">GitHub</a>
      </p>
    </footer>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      min-height: 100dvh;
    }
    header,
    main,
    footer {
      width: min(60rem, 100% - 2rem);
      margin-inline: auto;
    }
    header,
    footer {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      justify-content: space-between;
      align-items: center;
      padding-block: 1.25rem;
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
      color: var(--muted);
    }
    footer p:last-child {
      display: flex;
      gap: 1rem;
    }
  `,
})
export class AppComponent {}
