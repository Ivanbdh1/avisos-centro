import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { SesionService } from '../../services/sesion.service';
import { Icono } from '../icono/icono.component';

// Cabecera de todas las pantallas: logotipo, menú y usuario que ha entrado
@Component({
  imports: [RouterLink, RouterLinkActive, Icono],
  selector: 'app-cabecera',
  styleUrl: './cabecera.component.css',
  templateUrl: './cabecera.component.html',
})
export class Cabecera {
  protected readonly sesion = inject(SesionService);
  private router = inject(Router);

  // Cierra la sesión y vuelve a la pantalla de entrar
  salir(): void {
    this.sesion.salir();
    this.router.navigate(['/entrar']);
  }
}
