import { Component, computed, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Usuario } from '../../models/usuario';
import { AvisosService } from '../../services/avisos.service';
import { SesionService } from '../../services/sesion.service';

// Pantalla para elegir con qué usuario de ejemplo se entra (no hay contraseñas)
@Component({
  imports: [],
  selector: 'app-entrar',
  styleUrl: './entrar.component.css',
  templateUrl: './entrar.component.html',
})
export class Entrar implements OnInit {
  protected readonly avisosService = inject(AvisosService);
  private sesion = inject(SesionService);
  private router = inject(Router);

  protected readonly alumnos = computed(() =>
    this.avisosService.usuarios().filter((u) => u.rol === 'alumno'),
  );
  protected readonly profesores = computed(() =>
    this.avisosService.usuarios().filter((u) => u.rol === 'profesor'),
  );

  ngOnInit(): void {
    this.avisosService.cargarDatos();
  }

  // Guarda el usuario elegido y va a la lista de avisos
  elegir(usuario: Usuario): void {
    this.sesion.entrar(usuario);
    this.router.navigate(['/']);
  }

  // "Marta Soler Vidal" -> "MS"
  iniciales(nombre: string): string {
    return nombre
      .split(' ')
      .slice(0, 2)
      .map((palabra) => palabra[0])
      .join('')
      .toUpperCase();
  }
}
