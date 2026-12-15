/** Descripción de los formularios del CV, para pintar todas las listas con la misma plantilla. */
export interface Field {
  key: string;
  label: string;
  type?: 'textarea' | 'month' | 'checkbox' | 'image';
  placeholder?: string;
}

export interface Section {
  key: 'experiencias' | 'formacion' | 'habilidades' | 'certificaciones' | 'idiomas' | 'aficiones';
  title: string;
  add: string;
  fields: Field[];
  empty: Record<string, string | boolean | null>;
  name: (item: Record<string, unknown>) => unknown;
}

export const PERFIL_FIELDS: Field[] = [
  { key: 'nombre', label: 'Nombre' },
  { key: 'titular', label: 'Titular' },
  { key: 'ubicacion', label: 'Ubicación' },
  { key: 'email', label: 'Email' },
  { key: 'telefono', label: 'Teléfono (sale en Contacto, con WhatsApp)' },
  { key: 'resumen', label: 'Resumen (portada y CV)', type: 'textarea' },
  { key: 'sobreMi', label: 'Página "Sobre mí" (Markdown, usa ## para los apartados)', type: 'textarea' },
];

export const SECTIONS: Section[] = [
  {
    key: 'aficiones',
    title: 'Fuera del trabajo (tarjetas de "Sobre mí")',
    add: 'Añadir afición',
    fields: [
      { key: 'titulo', label: 'Título' },
      { key: 'imagen', label: 'Foto', type: 'image' },
      { key: 'alt', label: 'Qué se ve en la foto' },
      { key: 'texto', label: 'Texto (una o dos frases)', type: 'textarea' },
      { key: 'url', label: 'Enlace (opcional)', placeholder: 'https://…' },
      { key: 'urlTexto', label: 'Texto del enlace' },
    ],
    empty: { titulo: '', imagen: null, alt: '', texto: '', url: '', urlTexto: '' },
    name: (a) => a['titulo'],
  },
  {
    key: 'experiencias',
    title: 'Experiencia',
    add: 'Añadir experiencia',
    fields: [
      { key: 'puesto', label: 'Puesto' },
      { key: 'empresa', label: 'Empresa' },
      { key: 'ubicacion', label: 'Ubicación' },
      { key: 'inicio', label: 'Inicio', type: 'month', placeholder: 'AAAA-MM' },
      { key: 'fin', label: 'Fin (vacío: actualidad)', type: 'month', placeholder: 'AAAA-MM' },
      { key: 'descripcion', label: 'Descripción (una línea por punto)', type: 'textarea' },
      { key: 'tecnologias', label: 'Tecnologías (separadas por comas)' },
      { key: 'otra', label: 'Mostrar en "Otras experiencias"', type: 'checkbox' },
    ],
    empty: { puesto: '', empresa: '', ubicacion: '', inicio: '', fin: '', descripcion: '', tecnologias: '', otra: false },
    name: (e) => e['empresa'],
  },
  {
    key: 'formacion',
    title: 'Formación',
    add: 'Añadir formación',
    fields: [
      { key: 'titulo', label: 'Título' },
      { key: 'centro', label: 'Centro' },
      { key: 'inicio', label: 'Año de inicio' },
      { key: 'fin', label: 'Año de fin' },
    ],
    empty: { titulo: '', centro: '', inicio: '', fin: '' },
    name: (f) => f['titulo'],
  },
  {
    key: 'habilidades',
    title: 'Habilidades',
    add: 'Añadir habilidad',
    fields: [
      { key: 'categoria', label: 'Categoría' },
      { key: 'nombre', label: 'Nombre' },
    ],
    empty: { categoria: '', nombre: '' },
    name: (h) => h['nombre'],
  },
  {
    key: 'certificaciones',
    title: 'Certificaciones',
    add: 'Añadir certificación',
    fields: [
      { key: 'nombre', label: 'Nombre' },
      { key: 'centro', label: 'Centro' },
      { key: 'anio', label: 'Año' },
    ],
    empty: { nombre: '', centro: '', anio: '' },
    name: (c) => c['nombre'],
  },
  {
    key: 'idiomas',
    title: 'Idiomas',
    add: 'Añadir idioma',
    fields: [
      { key: 'nombre', label: 'Idioma' },
      { key: 'nivel', label: 'Nivel' },
    ],
    empty: { nombre: '', nivel: '' },
    name: (i) => i['nombre'],
  },
];
