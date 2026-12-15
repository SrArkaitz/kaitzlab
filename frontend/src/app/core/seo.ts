import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRouteSnapshot, RouterStateSnapshot, TitleStrategy } from '@angular/router';

const SITE = 'https://kaitzlab.com';
const DESCRIPTION = 'Web personal de Arkaitz Galisteo, desarrollador de software. Aquí puedes ver sus proyectos y su experiencia, y conocerle un poco mejor.';

export interface PageMeta {
  title: string;
  description?: string;
  path: string;
  /** Archivo subido; si no es JPG o PNG se usa la imagen general. */
  image?: string;
  type?: 'website' | 'article';
}

/** Título, descripción, dirección canónica y Open Graph (vista previa al compartir). */
@Injectable({ providedIn: 'root' })
export class Seo {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  set({ title, description = DESCRIPTION, path, image, type = 'website' }: PageMeta) {
    const url = SITE + path;
    const picture = image && /\.(jpg|png)$/.test(image) ? `${SITE}/api/imagenes/${image}` : `${SITE}/og.png`;
    this.title.setTitle(title);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    for (const [property, content] of Object.entries({
      'og:title': title,
      'og:description': description,
      'og:url': url,
      'og:image': picture,
      'og:type': type,
      'og:site_name': 'kaitzlab',
      'og:locale': 'es_ES',
    })) {
      this.meta.updateTag({ property, content }, `property="${property}"`);
    }
    let canonical = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = this.document.createElement('link');
      canonical.rel = 'canonical';
      this.document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', url);
  }
}

/** Pone los datos de cada página. Las de contenido (data.dynamic) los ponen al cargarlo. */
@Injectable({ providedIn: 'root' })
export class SeoTitleStrategy extends TitleStrategy {
  private readonly seo = inject(Seo);

  override updateTitle(state: RouterStateSnapshot) {
    let route: ActivatedRouteSnapshot = state.root;
    while (route.firstChild) route = route.firstChild;
    if (route.data['dynamic']) return;
    this.seo.set({
      title: this.buildTitle(state) ?? 'kaitzlab',
      description: route.data['description'],
      path: state.url.split(/[?#]/)[0]!,
    });
  }
}
