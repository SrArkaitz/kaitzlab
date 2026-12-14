/**
 * El hash de argon2 lleva "$", que Docker Compose puede interpretar como variables. Por eso
 * ADMIN_PASSWORD_HASH se guarda en base64 (también vale el hash tal cual).
 */
export function readHash(value: string | undefined): string | null {
  const text = value?.trim();
  if (!text) return null;
  const hash = text.startsWith('$argon2') ? text : Buffer.from(text, 'base64').toString('utf8');
  return hash.startsWith('$argon2') ? hash : null;
}
