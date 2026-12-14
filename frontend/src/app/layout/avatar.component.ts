import { Component } from '@angular/core';

/** Avatar ilustrado provisional, hasta que haya foto. */
@Component({
  selector: 'app-avatar',
  template: `
    <svg viewBox="0 0 200 200" role="img" aria-label="Avatar ilustrado de Arkaitz">
      <circle cx="100" cy="100" r="100" fill="var(--soft)" />
      <path d="M38 188c6-34 30-50 62-50s56 16 62 50a100 100 0 0 1-124 0z" fill="var(--accent)" />
      <rect x="87" y="120" width="26" height="28" rx="12" fill="#e0a47e" />
      <circle cx="56" cy="98" r="9" fill="#eab48e" />
      <circle cx="144" cy="98" r="9" fill="#eab48e" />
      <ellipse cx="100" cy="94" rx="44" ry="48" fill="#f0bd97" />
      <path d="M57 100c0 34 20 48 43 48s43-14 43-48c-6 12-13 17-21 15-7-7-15-8-22-4-7-4-15-3-22 4-8 2-15-3-21-15z" fill="#5a3626" />
      <path d="M83 119q17 17 34 0z" fill="#fff" stroke="#5a3626" stroke-width="2" stroke-linejoin="round" />
      <g fill="#4a2c1f">
        <circle cx="62" cy="62" r="17" /><circle cx="78" cy="45" r="19" /><circle cx="100" cy="38" r="20" />
        <circle cx="123" cy="43" r="19" /><circle cx="140" cy="58" r="17" /><circle cx="52" cy="82" r="13" />
        <circle cx="149" cy="79" r="13" /><circle cx="90" cy="54" r="15" /><circle cx="113" cy="54" r="15" />
      </g>
      <g fill="none" stroke="#3a2318" stroke-width="3.5" stroke-linecap="round">
        <path d="M72 83q9-6 18-1M110 82q9-5 18 1" />
        <path d="M75 95q6-7 12 0M113 95q6-7 12 0" />
      </g>
      <path d="M100 96q-6 13 2 14" fill="none" stroke="#c98c66" stroke-width="3" stroke-linecap="round" />
    </svg>
  `,
  styles: `
    :host {
      display: block;
      width: min(220px, 55vw);
    }
    svg {
      display: block;
      width: 100%;
      height: auto;
    }
  `,
})
export class AvatarComponent {}
