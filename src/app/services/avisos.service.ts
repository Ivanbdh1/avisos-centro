import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Aviso } from '../models/aviso';
import { AvisoLeido } from '../models/aviso-leido';
import { Modulo } from '../models/modulo';
import { Usuario } from '../models/usuario';

// Claves con las que se guarda información en el navegador (localStorage)
const CLAVE_AVISOS = 'avisoscentro.avisos';
const CLAVE_LEIDOS = 'avisoscentro.leidos';

// Devuelve la fecha de hoy con el formato AAAA-MM-DD
export function fechaHoy(): string {
  const hoy = new Date();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const dia = String(hoy.getDate()).padStart(2, '0');
  return `${hoy.getFullYear()}-${mes}-${dia}`;
}

// Días que faltan desde hoy hasta una fecha AAAA-MM-DD (0 = hoy, negativo = ya pasó)
export function diasHasta(fecha: string, hoy: string = fechaHoy()): number {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  const [anioHoy, mesHoy, diaHoy] = hoy.split('-').map(Number);
  // Date.UTC evita errores por el cambio de hora de invierno/verano
  const milisegundos = Date.UTC(anio, mes - 1, dia) - Date.UTC(anioHoy, mesHoy - 1, diaHoy);
  return Math.round(milisegundos / 86400000);
}

// Lee del navegador los avisos que cada usuario ha marcado como leídos
function leerLeidosGuardados(): AvisoLeido[] {
  const guardados = localStorage.getItem(CLAVE_LEIDOS);
  return guardados ? (JSON.parse(guardados) as AvisoLeido[]) : [];
}

// Servicio que se encarga de los datos: lee los JSON de ejemplo y guarda los cambios
@Injectable({
  providedIn: 'root',
})
export class AvisosService {
  private http = inject(HttpClient);

  // Estado de la aplicación (signals: al cambiar, las pantallas se actualizan solas)
  readonly avisos = signal<Aviso[]>([]);
  readonly modulos = signal<Modulo[]>([]);
  readonly usuarios = signal<Usuario[]>([]);
  readonly leidos = signal<AvisoLeido[]>(leerLeidosGuardados()); // qué avisos ha leído cada usuario
  readonly cargado = signal(false);
  readonly errorCarga = signal(false); // true si no se pudieron leer los datos

  // Avisos ordenados del más reciente al más antiguo (si empatan, el último creado primero)
  readonly avisosOrdenados = computed(() =>
    [...this.avisos()].sort(
      (a, b) => b.fechaPublicacion.localeCompare(a.fechaPublicacion) || b.id - a.id,
    ),
  );

  // Carga los datos: módulos y usuarios siempre del JSON; los avisos de localStorage
  // si ya hay guardados, y si no, del JSON de ejemplo (la primera vez).
  async cargarDatos(): Promise<void> {
    if (this.cargado()) {
      return;
    }
    const guardados = localStorage.getItem(CLAVE_AVISOS);
    try {
      // Se lanzan todas las peticiones a la vez
      const [modulos, usuarios, avisos] = await Promise.all([
        firstValueFrom(this.http.get<Modulo[]>('datos/modulos.json')),
        firstValueFrom(this.http.get<Usuario[]>('datos/usuarios.json')),
        guardados
          ? Promise.resolve(JSON.parse(guardados) as Aviso[])
          : firstValueFrom(this.http.get<Aviso[]>('datos/avisos.json')),
      ]);
      this.modulos.set(modulos);
      this.usuarios.set(usuarios);
      this.avisos.set(avisos);
      this.guardarAvisos();
      this.errorCarga.set(false);
      this.cargado.set(true);
    } catch {
      // Si algo falla (archivo que no existe, datos dañados...) la pantalla avisa al usuario
      this.errorCarga.set(true);
    }
  }

  // Añade un aviso nuevo: el id y la fecha de publicación los pone el servicio
  publicarAviso(datos: Omit<Aviso, 'id' | 'fechaPublicacion'>): Aviso {
    const nuevoId = Math.max(0, ...this.avisos().map((a) => a.id)) + 1;
    const nuevo: Aviso = { ...datos, id: nuevoId, fechaPublicacion: fechaHoy() };
    this.avisos.update((lista) => [...lista, nuevo]);
    this.guardarAvisos();
    return nuevo;
  }

  // Cambia los datos de un aviso que ya existe (se busca por su id)
  editarAviso(avisoEditado: Aviso): void {
    this.avisos.update((lista) => lista.map((a) => (a.id === avisoEditado.id ? avisoEditado : a)));
    this.guardarAvisos();
  }

  // Borra un aviso y también las marcas de "leído" que tuviera
  borrarAviso(idAviso: number): void {
    this.avisos.update((lista) => lista.filter((a) => a.id !== idAviso));
    this.guardarAvisos();
    this.leidos.update((lista) => lista.filter((l) => l.idAviso !== idAviso));
    localStorage.setItem(CLAVE_LEIDOS, JSON.stringify(this.leidos()));
  }

  // ¿Este usuario ha marcado este aviso como leído?
  estaLeido(idUsuario: number, idAviso: number): boolean {
    return this.leidos().some((l) => l.idUsuario === idUsuario && l.idAviso === idAviso);
  }

  // Marca un aviso como leído para un usuario (si ya lo estaba, no hace nada)
  marcarLeido(idUsuario: number, idAviso: number): void {
    if (this.estaLeido(idUsuario, idAviso)) {
      return;
    }
    const nuevo: AvisoLeido = { idUsuario, idAviso, fechaLectura: fechaHoy() };
    this.leidos.update((lista) => [...lista, nuevo]);
    localStorage.setItem(CLAVE_LEIDOS, JSON.stringify(this.leidos()));
  }

  // Guarda en el navegador la lista actual de avisos
  private guardarAvisos(): void {
    localStorage.setItem(CLAVE_AVISOS, JSON.stringify(this.avisos()));
  }
}
