import { Routes } from '@angular/router';
import { ListaAvisos } from './pages/lista-avisos/lista-avisos.component';

export const routes: Routes = [
  { path: '', component: ListaAvisos },
  { path: '**', redirectTo: '' }, // cualquier ruta desconocida vuelve a la lista
];
