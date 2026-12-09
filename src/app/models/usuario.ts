// Persona que usa la aplicación (datos de ejemplo inventados)
export interface Usuario {
  id: number;
  nombre: string;
  rol: 'alumno' | 'profesor';
  curso: string; // ej. "2º DAW"
}
