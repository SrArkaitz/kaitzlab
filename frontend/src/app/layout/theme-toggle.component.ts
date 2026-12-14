import { DOCUMENT } from '@angular/common';
import { Component, inject } from '@angular/core';

@Component({
  selector: 'app-theme-toggle',
  template: `
    <button type="button" (click)="toggle()" aria-label="Cambiar entre modo claro y oscuro" title="Modo claro / oscuro">
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2" />
        <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" />
      </svg>
    </button>
  `,
  styles: `
    button {
      display: grid;
      place-items: center;
      padding: 0.4rem;
      border: 0;
      border-radius: 50%;
      background: none;
      color: var(--ink);
      cursor: pointer;
      transition: transform 0.3s;
    }
    button:hover {
      transform: rotate(180deg);
    }
    @media (prefers-reduced-motion: reduce) {
      button {
        transition: none;
      }
    }
  `,
})
export class ThemeToggleComponent {
  private readonly document = inject(DOCUMENT);

  toggle() {
    const root = this.document.documentElement;
    const dark = root.dataset['theme']
      ? root.dataset['theme'] === 'dark'
      : matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = dark ? 'light' : 'dark';
    root.dataset['theme'] = theme;
    try {
      localStorage.setItem('theme', theme);
    } catch {
      // Sin almacenamiento (modo privado): el cambio vale solo para esta visita.
    }
  }
}
