import { Pipe, PipeTransform } from '@angular/core';
import hljs from 'highlight.js/lib/core';
import bash from 'highlight.js/lib/languages/bash';
import css from 'highlight.js/lib/languages/css';
import dockerfile from 'highlight.js/lib/languages/dockerfile';
import javascript from 'highlight.js/lib/languages/javascript';
import json from 'highlight.js/lib/languages/json';
import sql from 'highlight.js/lib/languages/sql';
import typescript from 'highlight.js/lib/languages/typescript';
import xml from 'highlight.js/lib/languages/xml';
import yaml from 'highlight.js/lib/languages/yaml';
import { Marked, Renderer, Token, TokensList } from 'marked';

// Solo los lenguajes que se van a usar, para no cargar todos.
for (const [name, language] of Object.entries({ bash, css, dockerfile, javascript, json, sql, typescript, xml, yaml })) {
  hljs.registerLanguage(name, language);
}

const escape = (text: string) => text.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!);

const marked = new Marked({
  gfm: true,
  renderer: {
    // Los enlaces a otras webs se abren en otra pestaña.
    link(token) {
      const html = Renderer.prototype.link.call(this, token);
      return /^https?:/i.test(token.href) ? html.replace(/^<a /, '<a target="_blank" rel="noopener" ') : html;
    },
    code({ text, lang }) {
      const language = lang?.split(/\s/)[0] ?? '';
      const html = hljs.getLanguage(language) ? hljs.highlight(text, { language }).value : escape(text);
      return `<pre><code class="hljs">${html}</code></pre>`;
    },
  },
});

const parse = (tokens: Token[], links: TokensList['links']) => marked.parser(Object.assign([...tokens], { links }));

/** Markdown → HTML. Se usa con [innerHTML], así que Angular quita lo peligroso. */
@Pipe({ name: 'markdown' })
export class MarkdownPipe implements PipeTransform {
  transform(text: string): string {
    const tokens = marked.lexer(text);
    return parse(tokens, tokens.links);
  }
}

export interface Section {
  id: string;
  titulo: string;
  nivel: number;
  html: string;
}

/**
 * Parte el texto por sus títulos (## y ###) para hacer el índice. Los títulos los pinta la
 * plantilla porque Angular elimina los atributos "id" del HTML que se inserta.
 */
export function splitSections(text: string): { intro: string; sections: Section[] } {
  const tokens = marked.lexer(text);
  const groups: { heading?: { text: string; depth: number }; tokens: Token[] }[] = [{ tokens: [] }];
  for (const token of tokens) {
    if (token.type === 'heading' && (token['depth'] === 2 || token['depth'] === 3)) {
      groups.push({ heading: { text: token['text'], depth: token['depth'] }, tokens: [] });
    } else {
      groups.at(-1)!.tokens.push(token);
    }
  }
  const [intro, ...rest] = groups;
  const used = new Set<string>();
  const sections = rest.map(({ heading, tokens: body }) => {
    const titulo = heading!.text.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*`~]/g, '');
    const base = titulo.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'apartado';
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);
    return { id, titulo, nivel: heading!.depth, html: parse(body, tokens.links) };
  });
  return { intro: parse(intro!.tokens, tokens.links), sections };
}
