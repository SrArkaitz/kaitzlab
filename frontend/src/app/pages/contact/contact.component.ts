import { DOCUMENT } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { afterNextRender, Component, computed, DestroyRef, ElementRef, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule, NgForm } from '@angular/forms';
import { catchError, firstValueFrom, of } from 'rxjs';
import { ContactService } from '../../core/contact.service';
import { CvService } from '../../core/cv.service';
import { loadTurnstile } from './turnstile';

@Component({
  selector: 'app-contact',
  imports: [FormsModule],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.css',
})
export class ContactComponent {
  private readonly service = inject(ContactService);
  private readonly document = inject(DOCUMENT);
  private readonly box = viewChild<ElementRef<HTMLElement>>('turnstile');

  /** Los datos de contacto salen del CV, para tenerlos en un solo sitio. */
  readonly cv = toSignal(inject(CvService).get().pipe(catchError(() => of(null))));

  /** El teléfono del panel, listo para llamar, para WhatsApp y para leerlo. */
  readonly phone = computed(() => {
    let digits = this.cv()?.perfil.telefono.replace(/\D/g, '') ?? '';
    if (!digits) return null;
    // Sin prefijo, se entiende que es de España.
    if (digits.length === 9) digits = '34' + digits;
    const local = digits.startsWith('34') ? digits.slice(2) : digits;
    return { link: '+' + digits, whatsapp: 'https://wa.me/' + digits, text: local.replace(/(\d{3})(?=\d)/g, '$1 ') };
  });

  readonly busy = signal(false);
  readonly sent = signal(false);
  readonly error = signal('');
  /** El botón no se activa hasta que la página está lista en el navegador. */
  readonly ready = signal(false);
  model = { nombre: '', email: '', mensaje: '', web: '' };

  private token = '';
  private widget?: { reset(): void; remove(): void };

  constructor() {
    inject(DestroyRef).onDestroy(() => this.dropWidget());
    afterNextRender(async () => {
      try {
        const { turnstileSiteKey } = await firstValueFrom(this.service.config());
        const element = this.box()?.nativeElement;
        if (turnstileSiteKey && element) {
          const turnstile = await loadTurnstile(this.document);
          const id = turnstile.render(element, {
            sitekey: turnstileSiteKey,
            language: 'es',
            callback: (token: string) => (this.token = token),
            'expired-callback': () => (this.token = ''),
          });
          this.widget = { reset: () => turnstile.reset(id), remove: () => turnstile.remove(id) };
        }
        this.ready.set(true);
      } catch {
        this.error.set('No se ha podido preparar el formulario. Recarga la página.');
      }
    });
  }

  private dropWidget() {
    this.widget?.remove();
    this.widget = undefined;
  }

  async send(form: NgForm) {
    if (form.invalid) {
      form.control.markAllAsTouched();
      this.error.set('Revisa los campos marcados.');
      return;
    }
    this.busy.set(true);
    this.error.set('');
    try {
      await firstValueFrom(this.service.send({ ...this.model, token: this.token }));
      // El formulario desaparece: antes hay que dar de baja el widget.
      this.dropWidget();
      this.sent.set(true);
    } catch (err) {
      const message = (err as HttpErrorResponse).error?.message;
      this.error.set(typeof message === 'string' ? message : 'No se ha podido enviar. Inténtalo de nuevo.');
      // Cada token sirve una sola vez.
      this.token = '';
      this.widget?.reset();
    } finally {
      this.busy.set(false);
    }
  }
}
