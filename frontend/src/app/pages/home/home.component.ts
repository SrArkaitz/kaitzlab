import { ChangeDetectorRef, Component, computed, ElementRef, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import type { Experiencia } from '@kaitzlab/shared';
import { catchError, of } from 'rxjs';
import { CvService } from '../../core/cv.service';
import { period } from '../../core/dates';
import { lines } from '../../core/lines';
import { PostsService } from '../../core/posts.service';
import { ProjectsService } from '../../core/projects.service';
import { AvatarComponent } from '../../layout/avatar.component';
import { PostCardComponent } from '../blog/post-card.component';
import { ProjectCardComponent } from '../projects/project-card.component';

@Component({
  selector: 'app-home',
  imports: [RouterLink, AvatarComponent, ProjectCardComponent, PostCardComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  private readonly cv = toSignal(inject(CvService).get().pipe(catchError(() => of(null))));
  private readonly projects = toSignal(inject(ProjectsService).list().pipe(catchError(() => of([]))));
  private readonly page = toSignal(
    inject(PostsService)
      .list('', 1)
      .pipe(catchError(() => of(null))),
  );

  /** El primer párrafo del resumen. */
  readonly summary = computed(() => this.cv()?.perfil.resumen.split('\n')[0] ?? '');

  /** Los destacados; si no se ha marcado ninguno, los primeros. */
  readonly featured = computed(() => {
    const all = this.projects() ?? [];
    const marked = all.filter((p) => p.destacado);
    return (marked.length ? marked : all).slice(0, 3);
  });
  readonly posts = computed(() => this.page()?.posts.slice(0, 3) ?? []);
  /** Los tres puestos más recientes. */
  readonly jobs = computed(() => this.cv()?.experiencias.filter((e) => !e.otra).slice(0, 3) ?? []);
  readonly period = period;
  readonly lines = lines;

  private readonly changes = inject(ChangeDetectorRef);
  private readonly popup = viewChild.required<ElementRef<HTMLDialogElement>>('popup');
  /** La tarjeta de la que sale la ventana y a la que vuelve. */
  private card?: HTMLElement;
  private closing = false;

  /** El puesto abierto en la ventana. */
  readonly selected = signal<Experiencia | null>(null);

  openJob(index: number, event: Event): void {
    this.card = (event.currentTarget as HTMLElement).closest('article')!;
    this.selected.set(this.jobs()[index]);
    // El contenido tiene que estar pintado para saber cuánto mide la ventana.
    this.changes.detectChanges();
    this.popup().nativeElement.showModal();
    this.grow('normal');
  }

  async closeJob(): Promise<void> {
    const dialog = this.popup().nativeElement;
    if (this.closing || !dialog.open) return;
    this.closing = true;
    dialog.classList.add('closing');
    await this.grow('reverse')?.finished.catch(() => undefined);
    dialog.close();
    dialog.classList.remove('closing');
    this.closing = false;
  }

  /** El contenido llena la ventana: un clic que llega al propio <dialog> es en el fondo. */
  clickOutside(event: Event): void {
    if (event.target === this.popup().nativeElement) this.closeJob();
  }

  /** Anima la ventana desde la tarjeta hasta su sitio, o al revés. */
  private grow(direction: PlaybackDirection): Animation | undefined {
    const dialog = this.popup().nativeElement;
    const sheet = dialog.firstElementChild as HTMLElement | null;
    const window = dialog.ownerDocument.defaultView!;
    if (!this.card || !sheet || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = (r: DOMRect) => ({ margin: '0', left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, maxWidth: 'none', maxHeight: 'none', overflow: 'hidden' });
    const end = dialog.getBoundingClientRect();
    // Con el ancho fijo, el texto no se recoloca mientras la ventana crece.
    sheet.style.width = `${dialog.clientWidth}px`;
    const animation = dialog.animate([box(this.card.getBoundingClientRect()), box(end)], {
      duration: 280,
      easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
      direction,
      // Al cerrar, se queda encogida hasta que se quita.
      fill: direction === 'reverse' ? 'forwards' : 'none',
    });
    animation.finished
      .then(() => {
        sheet.style.width = '';
        if (direction === 'reverse') animation.cancel();
      })
      .catch(() => undefined);
    return animation;
  }
}
