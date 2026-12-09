import avisosJson from '../../../public/datos/avisos.json';
import modulosJson from '../../../public/datos/modulos.json';
import usuariosJson from '../../../public/datos/usuarios.json';
import { Aviso } from './aviso';
import { Modulo } from './modulo';
import { Usuario } from './usuario';

// Comprueba que los datos de ejemplo siguen el modelo de AGENTS.md (apartado 4)
const avisos = avisosJson as Aviso[];
const modulos = modulosJson as Modulo[];
const usuarios = usuariosJson as Usuario[];

describe('Datos de ejemplo', () => {
  it('hay 6 módulos, 2 profesores, 3 alumnos y al menos 14 avisos', () => {
    expect(modulos.length).toBe(6);
    expect(usuarios.filter((u) => u.rol === 'profesor').length).toBe(2);
    expect(usuarios.filter((u) => u.rol === 'alumno').length).toBe(3);
    expect(avisos.length).toBeGreaterThanOrEqual(14);
  });

  it('incluye los 6 tipos de aviso y 3 urgentes', () => {
    const tipos = new Set(avisos.map((a) => a.tipo));
    expect(tipos.size).toBe(6);
    expect(avisos.filter((a) => a.urgente).length).toBe(3);
  });

  it('solo las entregas y los exámenes tienen fechaEvento', () => {
    for (const aviso of avisos) {
      const llevaEvento = aviso.tipo === 'entrega' || aviso.tipo === 'examen';
      expect(aviso.fechaEvento !== undefined).toBe(llevaEvento);
    }
  });

  it('cada aviso tiene un módulo y un autor profesor que existen', () => {
    for (const aviso of avisos) {
      if (aviso.tipo === 'general') {
        expect(aviso.idModulo).toBeNull();
      } else {
        expect(modulos.some((m) => m.id === aviso.idModulo)).toBe(true);
      }
      expect(usuarios.some((u) => u.id === aviso.idAutor && u.rol === 'profesor')).toBe(true);
    }
  });

  it('los ids de los avisos no se repiten', () => {
    expect(new Set(avisos.map((a) => a.id)).size).toBe(avisos.length);
  });
});
