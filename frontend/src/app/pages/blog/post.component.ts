import { Component, computed, inject, RESPONSE_INIT } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import type { Post } from '@kaitzlab/shared';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { longDate } from '../../core/dates';
import { splitSections } from '../../core/markdown';
import { PostsService } from '../../core/posts.service';
import { PostCardComponent } from './post-card.component';

@Component({
  selector: 'app-post',
  imports: [RouterLink, PostCardComponent],
  templateUrl: './post.component.html',
  styleUrl: './post.component.css',
})
export class PostComponent {
  private readonly service = inject(PostsService);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  /** Solo existe al renderizar en el servidor. */
  private readonly response = inject(RESPONSE_INIT, { optional: true });

  /** undefined: cargando; null: no existe. */
  readonly post = toSignal<Post | null>(
    inject(ActivatedRoute).paramMap.pipe(
      map((params) => params.get('slug') ?? ''),
      switchMap((slug) => this.service.get(slug).pipe(catchError(() => of(null)))),
      tap((post) => this.describe(post)),
    ),
  );
  readonly body = computed(() => splitSections(this.post()?.contenido ?? ''));
  readonly date = longDate;

  private describe(post: Post | null) {
    if (!post) {
      if (this.response) this.response.status = 404;
      return;
    }
    this.title.setTitle(`${post.titulo} · kaitzlab`);
    this.meta.updateTag({ name: 'description', content: post.resumen });
  }
}
