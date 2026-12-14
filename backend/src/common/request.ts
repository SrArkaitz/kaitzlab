import type { Request } from 'express';

/**
 * IP de quien hace la petición. Detrás de Cloudflare Tunnel todas llegan desde
 * cloudflared, así que se usa la cabecera que añade Cloudflare.
 */
export function clientIp(req: Request): string {
  const cf = req.headers['cf-connecting-ip'];
  return (typeof cf === 'string' && cf) || req.ip || 'desconocida';
}
