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

/** Todo el CV. El orden de cada lista es el orden en que se muestra. */
export interface Cv {
  perfil: Perfil;
  experiencias: Experiencia[];
  formacion: Formacion[];
  habilidades: Habilidad[];
  certificaciones: Certificacion[];
  idiomas: Idioma[];
}

export interface LoginInput {
  usuario: string;
  password: string;
}
