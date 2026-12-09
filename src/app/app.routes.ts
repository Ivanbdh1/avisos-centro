import { Routes } from '@angular/router';
import { Entrar } from './pages/entrar/entrar.component';
import { ListaAvisos } from './pages/lista-avisos/lista-avisos.component';
import { ProximasFechas } from './pages/proximas-fechas/proximas-fechas.component';
import { PublicarAviso } from './pages/publicar-aviso/publicar-aviso.component';
import { profesorGuard } from './services/profesor.guard';
import { sesionGuard } from './services/sesion.guard';

export const routes: Routes = [
  { path: 'entrar', component: Entrar },
  { path: '', component: ListaAvisos, canActivate: [sesionGuard] }, // sin usuario va a /entrar
  { path: 'proximas-fechas', component: ProximasFechas, canActivate: [sesionGuard] },
  { path: 'publicar-aviso', component: PublicarAviso, canActivate: [profesorGuard] }, // solo profesorado
  { path: 'editar-aviso/:id', component: PublicarAviso, canActivate: [profesorGuard] }, // el mismo formulario, para editar
  { path: '**', redirectTo: '' }, // cualquier ruta desconocida vuelve a la lista
];
