import { Component } from '@angular/core';

/** Monigote con casco, para las secciones que aún no tienen contenido. */
@Component({
  selector: 'app-building',
  template: `
    <svg viewBox="0 0 240 200" aria-hidden="true">
      <ellipse cx="120" cy="186" rx="104" ry="9" fill="var(--soft)" />
      <g fill="none" stroke="var(--ink)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="96" cy="62" r="24" />
        <path d="M96 86v52M96 138l-22 44M96 138l22 44M96 100l-30 24M96 100l36 14" />
        <path d="M126 72l24 108" stroke="var(--muted)" />
      </g>
      <path d="M142 168q18-6 26 10l-6 10q-14 3-22-4z" fill="var(--muted)" />
      <g fill="var(--ink)">
        <circle cx="88" cy="63" r="3" />
        <circle cx="105" cy="63" r="3" />
      </g>
      <path d="M88 73q8 7 17 0" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linecap="round" />
      <path d="M70 50c0-35 52-35 52 0z" fill="var(--second)" />
      <rect x="62" y="47" width="68" height="8" rx="4" fill="var(--second)" />
      <path d="M186 134l20 46h-40z" fill="var(--accent)" />
      <path d="M179 151h14l4 10h-22z" fill="var(--surface)" />
      <rect x="158" y="178" width="56" height="9" rx="4" fill="var(--accent)" />
    </svg>
  `,
  styles: `
    :host {
      display: block;
      width: min(280px, 80%);
    }
    svg {
      display: block;
      width: 100%;
      height: auto;
    }
  `,
})
export class BuildingComponent {}
