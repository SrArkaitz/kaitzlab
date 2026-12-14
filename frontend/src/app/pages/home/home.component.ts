import { Component } from '@angular/core';

/** Portada provisional hasta la fase 5. */
@Component({
  selector: 'app-home',
  template: `
    <main>
      <h1>kaitzlab</h1>
      <p>Web personal de Arkaitz Galisteo. En construcción.</p>
    </main>
  `,
  styles: `
    main {
      min-height: 100dvh;
      display: grid;
      place-content: center;
      text-align: center;
      padding: 1.5rem;
    }
  `,
})
export class HomeComponent {}
