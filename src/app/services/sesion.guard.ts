import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AvisosService } from './avisos.service';
import { SesionService } from './sesion.service';

// Guardia de ruta: si no hay usuario elegido, manda a la pantalla "entrar"
export const sesionGuard: CanActivateFn = async () => {
  const avisosService = inject(AvisosService);
  const sesion = inject(SesionService);
  const router = inject(Router);

  await avisosService.cargarDatos(); // hace falta la lista de usuarios para saber quién es
  return sesion.usuario() ? true : router.createUrlTree(['/entrar']);
};
