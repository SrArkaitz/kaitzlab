/** Dirección pública, sin barra final. Para el RSS y el sitemap. */
export const siteUrl = () => (process.env.PUBLIC_URL || 'https://kaitzlab.com').replace(/\/+$/, '');
