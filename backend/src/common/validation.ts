import { BadRequestException } from '@nestjs/common';

/** Comprueba que el valor es un objeto. */
export function asObject(value: unknown, label = 'El cuerpo'): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new BadRequestException(`${label}: falta o no es válido`);
  return value as Record<string, unknown>;
}

export function asList(value: unknown, label: string, max = 100): unknown[] {
  if (!Array.isArray(value)) throw new BadRequestException(`${label}: se esperaba una lista`);
  if (value.length > max) throw new BadRequestException(`${label}: no puede tener más de ${max} elementos`);
  return value;
}

/** Texto obligatorio, recortado y con longitud máxima. */
export function requiredText(value: unknown, label: string, max: number): string {
  const text = optionalText(value, label, max);
  if (!text) throw new BadRequestException(`${label} es obligatorio`);
  return text;
}

/** Texto opcional: recortado, null si viene vacío y con longitud máxima. */
export function optionalText(value: unknown, label: string, max: number): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value !== 'string') throw new BadRequestException(`${label}: valor no válido`);
  const text = value.trim();
  if (text.length > max) throw new BadRequestException(`${label} no puede pasar de ${max} caracteres`);
  return text || null;
}

/** Solo http(s): los enlaces se pintan en la web pública. */
export function webUrl(value: unknown, label: string): string {
  const text = requiredText(value, label, 300);
  if (!/^https?:\/\//i.test(text)) throw new BadRequestException(`${label}: tiene que empezar por http:// o https://`);
  return text;
}
