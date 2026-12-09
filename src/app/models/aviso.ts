// Tipos de aviso que puede haber en el centro
export type TipoAviso =
  | 'cambio_aula'
  | 'cambio_horario'
  | 'ausencia'
  | 'entrega'
  | 'examen'
  | 'general';

// Un aviso publicado por un profesor
export interface Aviso {
  id: number;
  titulo: string;
  descripcion: string;
  tipo: TipoAviso;
  idModulo: number | null; // null si el aviso es "general" (no es de un módulo)
  idAutor: number;
  fechaPublicacion: string; // formato AAAA-MM-DD
  fechaEvento?: string; // AAAA-MM-DD, solo en entregas y exámenes
  urgente: boolean;
}

// Texto que se muestra al usuario para cada tipo de aviso
export const ETIQUETAS_TIPO: Record<TipoAviso, string> = {
  cambio_aula: 'Cambio de aula',
  cambio_horario: 'Cambio de horario',
  ausencia: 'Ausencia',
  entrega: 'Entrega',
  examen: 'Examen',
  general: 'General',
};

// Lista de todos los tipos (para recorrerlos en filtros y formularios)
export const TIPOS_AVISO = Object.keys(ETIQUETAS_TIPO) as TipoAviso[];
