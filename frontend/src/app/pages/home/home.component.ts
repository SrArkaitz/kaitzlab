import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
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

  /** El puesto desplegado; solo uno a la vez. */
  readonly openJob = signal<number | null>(null);

  toggle(index: number): void {
    this.openJob.update((open) => (open === index ? null : index));
  }
}
