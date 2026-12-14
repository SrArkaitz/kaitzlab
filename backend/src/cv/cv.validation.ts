import { BadRequestException } from '@nestjs/common';
import type { Cv } from '@kaitzlab/shared';
import { asList, asObject, optionalText, requiredText } from '../common/validation';

const YEAR_RE = /^\d{4}$/;
const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

function date(value: unknown, re: RegExp, label: string): string {
  const text = requiredText(value, label, 7);
  if (!re.test(text)) throw new BadRequestException(`${label}: formato no válido`);
  return text;
}

/** Solo http(s): los enlaces se pintan en la web pública. */
function url(value: unknown, label: string): string {
  const text = requiredText(value, label, 300);
  if (!/^https?:\/\//i.test(text)) throw new BadRequestException(`${label}: tiene que empezar por http:// o https://`);
  return text;
}

function items<T>(value: unknown, label: string, read: (b: Record<string, unknown>, at: string) => T): T[] {
  return asList(value, label).map((item, i) => {
    const at = `${label} ${i + 1}`;
    return read(asObject(item, at), at);
  });
}

export function readCv(body: unknown): Cv {
  const b = asObject(body);
  const p = asObject(b['perfil'], 'Perfil');
  return {
    perfil: {
      nombre: requiredText(p['nombre'], 'Nombre', 100),
      titular: requiredText(p['titular'], 'Titular', 150),
      resumen: requiredText(p['resumen'], 'Resumen', 2000),
      ubicacion: requiredText(p['ubicacion'], 'Ubicación', 100),
      email: requiredText(p['email'], 'Email', 200),
      enlaces: items(p['enlaces'], 'Enlace', (e, at) => ({
        nombre: requiredText(e['nombre'], `${at}: nombre`, 50),
        url: url(e['url'], `${at}: dirección`),
      })),
    },
    experiencias: items(b['experiencias'], 'Experiencia', (e, at) => ({
      puesto: requiredText(e['puesto'], `${at}: puesto`, 150),
      empresa: requiredText(e['empresa'], `${at}: empresa`, 150),
      ubicacion: optionalText(e['ubicacion'], `${at}: ubicación`, 100),
      inicio: date(e['inicio'], MONTH_RE, `${at}: inicio (AAAA-MM)`),
      fin: e['fin'] ? date(e['fin'], MONTH_RE, `${at}: fin (AAAA-MM)`) : null,
      descripcion: optionalText(e['descripcion'], `${at}: descripción`, 3000) ?? '',
      tecnologias: asList(e['tecnologias'], `${at}: tecnologías`, 30).map((t) => requiredText(t, `${at}: tecnología`, 50)),
      otra: e['otra'] === true,
    })),
    formacion: items(b['formacion'], 'Formación', (f, at) => ({
      titulo: requiredText(f['titulo'], `${at}: título`, 200),
      centro: requiredText(f['centro'], `${at}: centro`, 200),
      inicio: date(f['inicio'], YEAR_RE, `${at}: año de inicio`),
      fin: f['fin'] ? date(f['fin'], YEAR_RE, `${at}: año de fin`) : null,
    })),
    habilidades: items(b['habilidades'], 'Habilidad', (h, at) => ({
      categoria: requiredText(h['categoria'], `${at}: categoría`, 50),
      nombre: requiredText(h['nombre'], `${at}: nombre`, 80),
    })),
    certificaciones: items(b['certificaciones'], 'Certificación', (c, at) => ({
      nombre: requiredText(c['nombre'], `${at}: nombre`, 200),
      centro: optionalText(c['centro'], `${at}: centro`, 150),
      anio: c['anio'] ? date(c['anio'], YEAR_RE, `${at}: año`) : null,
    })),
    idiomas: items(b['idiomas'], 'Idioma', (i, at) => ({
      nombre: requiredText(i['nombre'], `${at}: nombre`, 50),
      nivel: requiredText(i['nivel'], `${at}: nivel`, 100),
    })),
  };
}
