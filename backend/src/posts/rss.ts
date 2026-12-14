import type { PostResumen } from '@kaitzlab/shared';

const escape = (text: string) =>
  text.replace(/[<>&"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[c]!);

export function rss(posts: PostResumen[], siteUrl: string): string {
  const items = posts
    .map((post) => {
      const link = `${siteUrl}/blog/${post.slug}`;
      return `    <item>
      <title>${escape(post.titulo)}</title>
      <link>${link}</link>
      <guid>${link}</guid>
      <pubDate>${new Date(post.publicadoEn).toUTCString()}</pubDate>
      <description>${escape(post.resumen)}</description>
${post.etiquetas.map((t) => `      <category>${escape(t.nombre)}</category>\n`).join('')}    </item>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>kaitzlab</title>
    <link>${siteUrl}/blog</link>
    <description>Blog de Arkaitz Galisteo</description>
    <language>es</language>
${items}
  </channel>
</rss>
`;
}
