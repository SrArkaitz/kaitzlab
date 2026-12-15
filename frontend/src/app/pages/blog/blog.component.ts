import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, forkJoin, map, of, switchMap } from 'rxjs';
import { BuildingComponent } from '../../layout/building.component';
import { PostsService } from '../../core/posts.service';
import { PostCardComponent } from './post-card.component';

@Component({
  selector: 'app-blog',
  imports: [RouterLink, PostCardComponent, BuildingComponent],
  template: `
    @if (view(); as data) {
      @let empty = !data.tag && data.page.pagina === 1 && !data.page.posts.length;
      <div class="title">
        <h1>Blog</h1>
        @if (!empty) {
          <a href="/rss.xml">RSS</a>
        }
      </div>
      @if (data.tags.length) {
        <nav aria-label="Etiquetas">
          <a class="chip" routerLink="/blog" [class.on]="!data.tag">Todas</a>
          @for (tag of data.tags; track tag.slug) {
            <a class="chip" routerLink="/blog" [queryParams]="{ etiqueta: tag.slug }" [class.on]="data.tag === tag.slug">{{ tag.nombre }}</a>
          }
        </nav>
      }
      @for (post of data.page.posts; track post.slug) {
        <app-post-card [post]="post" />
      } @empty {
        @if (empty) {
          <div class="building">
            <app-building />
            <p><strong>En construcción</strong></p>
            <p>Estoy preparando las primeras entradas. Vuelve pronto.</p>
          </div>
        } @else {
          <p>{{ data.tag ? "No hay entradas con esa etiqueta." : "No hay entradas en esta página." }}</p>
        }
      }
      @if (data.page.paginas > 1) {
        <div class="pages">
          @if (data.page.pagina > 1) {
            <a class="btn" routerLink="/blog" [queryParams]="{ etiqueta: data.tag || null, pagina: data.page.pagina - 1 }">← Más recientes</a>
          }
          <span>Página {{ data.page.pagina }} de {{ data.page.paginas }}</span>
          @if (data.page.pagina < data.page.paginas) {
            <a class="btn" routerLink="/blog" [queryParams]="{ etiqueta: data.tag || null, pagina: data.page.pagina + 1 }">Más antiguas →</a>
          }
        </div>
      }
    }
  `,
  styles: `
    :host {
      display: grid;
      gap: 1.25rem;
    }
    h1 {
      font-size: clamp(2.2rem, 6vw, 3.2rem);
    }
    .title,
    nav,
    .pages {
      display: flex;
      flex-wrap: wrap;
      gap: 0.6rem;
      align-items: baseline;
      justify-content: space-between;
    }
    nav {
      justify-content: flex-start;
    }
    .pages {
      align-items: center;
    }
    .building {
      display: grid;
      justify-items: center;
      gap: 0.5rem;
      padding-block: 2rem;
      text-align: center;
    }
    .building strong {
      font: 600 1.6rem var(--display);
    }
    .chip {
      background: var(--soft);
      color: var(--ink);
      text-decoration: none;
      border-radius: 999px;
      padding: 0.2rem 0.9rem;
    }
    .chip.on {
      background: var(--accent);
      color: var(--on-accent);
    }
  `,
})
export class BlogComponent {
  private readonly posts = inject(PostsService);

  readonly view = toSignal(
    inject(ActivatedRoute).queryParamMap.pipe(
      map((q) => ({ tag: q.get('etiqueta') ?? '', page: Number(q.get('pagina')) || 1 })),
      switchMap(({ tag, page }) =>
        forkJoin({
          tag: of(tag),
          tags: this.posts.tags().pipe(catchError(() => of([]))),
          page: this.posts.list(tag, page).pipe(catchError(() => of({ posts: [], pagina: 1, paginas: 1 }))),
        }),
      ),
    ),
  );
}
