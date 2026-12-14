import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <h1>Aquí no hay nada</h1>
    <p>Esta página no existe o aún está en construcción.</p>
    <a class="btn btn-main" routerLink="/">Volver a la portada</a>
  `,
  styles: `
    :host {
      display: grid;
      gap: 1rem;
      justify-items: start;
      padding-block: 3rem;
    }
  `,
})
export class NotFoundComponent {}
