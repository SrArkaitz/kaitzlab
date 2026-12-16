import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRouteSnapshot, RouterStateSnapshot, TitleStrategy } from '@angular/router';

const SITE = 'https://kaitzlab.com';
/** Al cambiar la imagen hay que subir el número: WhatsApp y LinkedIn guardan la anterior por su dirección. */
const IMAGE = { url: `${SITE}/og.png?v=3`, width: '1200', height: '630', alt: 'Arkaitz Galisteo, desarrollador de software' };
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
    const own = !!image && /\.(jpg|png)$/.test(image);
    this.title.setTitle(title);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    for (const [property, content] of Object.entries({
      'og:title': title,
      'og:description': description,
      'og:url': url,
      'og:image': own ? `${SITE}/api/imagenes/${image}` : IMAGE.url,
      'og:image:alt': own ? title : IMAGE.alt,
      'og:type': type,
      'og:site_name': 'kaitzlab',
      'og:locale': 'es_ES',
    })) {
      this.meta.updateTag({ property, content }, `property="${property}"`);
    }
    // De las imágenes subidas no se sabe el tamaño.
    for (const side of ['width', 'height'] as const) {
      const property = `og:image:${side}`;
      if (own) this.meta.removeTag(`property="${property}"`);
      else this.meta.updateTag({ property, content: IMAGE[side] }, `property="${property}"`);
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
