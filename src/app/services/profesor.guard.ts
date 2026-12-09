import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AvisosService } from './avisos.service';
import { SesionService } from './sesion.service';

// Guardia de ruta: solo el profesorado puede entrar. Sin usuario va a /entrar; el alumnado vuelve a la lista.
export const profesorGuard: CanActivateFn = async () => {
  const avisosService = inject(AvisosService);
  const sesion = inject(SesionService);
  const router = inject(Router);

  await avisosService.cargarDatos(); // hace falta la lista de usuarios para saber el rol
  if (!sesion.usuario()) {
    return router.createUrlTree(['/entrar']);
  }
  return sesion.esProfesor() ? true : router.createUrlTree(['/']);
};
