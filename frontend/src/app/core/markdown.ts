import { Pipe, PipeTransform } from '@angular/core';
import { marked } from 'marked';

/** Markdown → HTML. Se usa con [innerHTML], así que Angular quita lo peligroso. */
@Pipe({ name: 'markdown' })
export class MarkdownPipe implements PipeTransform {
  transform(text: string): string {
    return marked.parse(text, { async: false, gfm: true });
  }
}
