import { computed, inject, Injectable, signal } from '@angular/core';
import { Usuario } from '../models/usuario';
import { AvisosService } from './avisos.service';

const CLAVE_USUARIO = 'avisoscentro.idUsuario';

// Guarda qué usuario de ejemplo ha entrado (no hay contraseñas en esta versión)
@Injectable({
  providedIn: 'root',
})
export class SesionService {
  private avisosService = inject(AvisosService);

  // Solo se guarda el id; el usuario completo se busca en la lista cargada del JSON
  private readonly idUsuario = signal<number | null>(this.leerIdGuardado());

  readonly usuario = computed<Usuario | null>(
    () => this.avisosService.usuarios().find((u) => u.id === this.idUsuario()) ?? null,
  );
  readonly esProfesor = computed(() => this.usuario()?.rol === 'profesor');
  readonly esAlumno = computed(() => this.usuario()?.rol === 'alumno');

  // Elige el usuario con el que se entra
  entrar(usuario: Usuario): void {
    this.idUsuario.set(usuario.id);
    localStorage.setItem(CLAVE_USUARIO, String(usuario.id));
  }

  // Cierra la sesión
  salir(): void {
    this.idUsuario.set(null);
    localStorage.removeItem(CLAVE_USUARIO);
  }

  // Lee del navegador el id del usuario que entró la última vez
  private leerIdGuardado(): number | null {
    const guardado = localStorage.getItem(CLAVE_USUARIO);
    return guardado ? Number(guardado) : null;
  }
}
