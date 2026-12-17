/** Respuesta de GET /api/health. */
export interface HealthStatus {
  ok: boolean;
}

export interface Enlace {
  nombre: string;
  url: string;
}

export interface Perfil {
  nombre: string;
  titular: string;
  resumen: string;
  /** Para Contacto (llamada y WhatsApp). Vacío: no se muestran. */
  telefono: string;
  /** Markdown de la página "Sobre mí". Vacío: se muestra el resumen. */
  sobreMi: string;
  ubicacion: string;
  email: string;
  enlaces: Enlace[];
}

export interface Experiencia {
  puesto: string;
  empresa: string;
  ubicacion: string | null;
  /** AAAA-MM */
  inicio: string;
  /** AAAA-MM; null = actualidad */
  fin: string | null;
  /** Una línea por punto. */
  descripcion: string;
  tecnologias: string[];
  /** Trabajos de fuera del sector: se muestran resumidos en "Otras experiencias". */
  otra: boolean;
}

export interface Formacion {
  titulo: string;
  centro: string;
  inicio: string;
  fin: string | null;
}

export interface Habilidad {
  categoria: string;
  nombre: string;
}

export interface Certificacion {
  nombre: string;
  centro: string | null;
  anio: string | null;
}

export interface Idioma {
  nombre: string;
  nivel: string;
}

/** Tarjeta de "Fuera del trabajo", en "Sobre mí". El enlace puede ser a otra página de la web ("/ocio?ver=montes"). */
export interface Aficion {
  titulo: string;
  texto: string;
  /** Nombre del archivo; se sirve en /api/imagenes/<archivo>. */
  imagen: string | null;
  /** Texto alternativo de la imagen. */
  alt: string;
  url: string | null;
  /** Texto del enlace. */
  urlTexto: string | null;
}

/** Todo el CV. El orden de cada lista es el orden en que se muestra. */
export interface Cv {
  perfil: Perfil;
  experiencias: Experiencia[];
  formacion: Formacion[];
  habilidades: Habilidad[];
  certificaciones: Certificacion[];
  idiomas: Idioma[];
  aficiones: Aficion[];
}

/** Lo que se edita en el panel, en "Sobre mí". */
export interface SobreMiInput {
  sobreMi: string;
  aficiones: Aficion[];
}

/** Lo que se edita en el panel, en "CV": todo menos lo de "Sobre mí". */
export type CvInput = Omit<Cv, 'perfil' | 'aficiones'> & { perfil: Omit<Perfil, 'sobreMi'> };

/** Apartados del panel de los que se apunta la fecha del último cambio. */
export type Apartado = 'cv' | 'sobre-mi' | 'proyectos' | 'blog' | 'ocio';

/** ISO 8601. Falta el apartado que aún no se haya cambiado. */
export type Cambios = Partial<Record<Apartado, string>>;

/** Una ficha tal como la ve el panel. */
export type Editable<T> = T & {
  /** ISO 8601 */
  actualizadoEn: string;
};

export interface LoginInput {
  usuario: string;
  password: string;
}

export interface ImagenProyecto {
  /** Nombre del archivo; se sirve en /api/imagenes/<archivo>. */
  archivo: string;
  /** Texto alternativo. */
  alt: string;
}

/** Lo que se muestra en el listado. */
export interface ProyectoResumen {
  slug: string;
  titulo: string;
  resumen: string;
  tecnologias: string[];
  urlDemo: string | null;
  /** Texto del enlace a la demo. Sin él: "Ir a la web". */
  urlTexto: string | null;
  destacado: boolean;
  /** Sale en el apartado "Juegos". */
  juego: boolean;
  /** La primera imagen. */
  portada: ImagenProyecto | null;
}

export interface ProyectoInput {
  slug: string;
  titulo: string;
  resumen: string;
  /** Markdown */
  contenido: string;
  tecnologias: string[];
  urlRepo: string | null;
  urlDemo: string | null;
  /** Texto del enlace a la demo. Sin él: "Ir a la web". */
  urlTexto: string | null;
  imagenes: ImagenProyecto[];
  destacado: boolean;
  juego: boolean;
  publicado: boolean;
}

export interface Proyecto extends ProyectoInput {
  id: number;
}

export type TipoOcio = 'juego' | 'viaje' | 'monte' | 'serie' | 'peli';

export type Dificultad = 'facil' | 'moderado' | 'dificil';

/** Lo común a la tarjeta y a la edición de "Ocio". */
interface OcioDatos {
  slug: string;
  tipo: TipoOcio;
  titulo: string;
  /** Solo se ve en la tarjeta. */
  resumen: string;
  /** Dato corto junto al tipo: "Jugando ahora", "A pie"… */
  dato: string | null;
  /** De aquí a `tiempo`, solo en los montes. */
  dificultad: Dificultad | null;
  km: number | null;
  /** Metros de subida. */
  desnivel: number | null;
  /** "3 h 30 min" */
  tiempo: string | null;
  /** Ruta en Wikiloc, ficha del juego, dónde ver la serie… */
  url: string | null;
  /** Texto del enlace. Sin él se pone uno según el tipo. */
  urlTexto: string | null;
}

/** Tarjeta de la página "Ocio". */
export interface OcioResumen extends OcioDatos {
  /** La primera imagen. Sin ella se muestra un dibujo según el tipo. */
  portada: ImagenProyecto | null;
  /** Tiene texto largo o más fotos, así que se abre en su propia página. */
  conPagina: boolean;
}

export interface OcioInput extends OcioDatos {
  /** Markdown */
  contenido: string;
  imagenes: ImagenProyecto[];
  publicado: boolean;
}

export interface Ocio extends OcioInput {
  id: number;
}

export interface Etiqueta {
  nombre: string;
  slug: string;
}

export interface PostResumen {
  slug: string;
  titulo: string;
  resumen: string;
  portada: ImagenProyecto | null;
  etiquetas: Etiqueta[];
  /** ISO 8601 */
  publicadoEn: string;
  minutos: number;
}

export interface Post extends PostResumen {
  /** Markdown */
  contenido: string;
  relacionados: PostResumen[];
}

export interface PostPage {
  posts: PostResumen[];
  pagina: number;
  paginas: number;
}

export interface PostInput {
  slug: string;
  titulo: string;
  resumen: string;
  contenido: string;
  portada: ImagenProyecto | null;
  /** Nombres; las etiquetas nuevas se crean al guardar. */
  etiquetas: string[];
  publicado: boolean;
}

export interface AdminPost extends PostInput {
  id: number;
  publicadoEn: string | null;
  /** ISO 8601 */
  actualizadoEn: string;
}

export interface ContactoConfig {
  /** null: sin Turnstile configurado. */
  turnstileSiteKey: string | null;
}

export interface ContactoInput {
  nombre: string;
  email: string;
  mensaje: string;
  /** Token de Turnstile. */
  token: string;
  /** Campo trampa: las personas no lo ven; si llega relleno es un bot. */
  web: string;
}

export interface Mensaje {
  id: number;
  nombre: string;
  email: string;
  mensaje: string;
  leido: boolean;
  recibidoEn: string;
}
