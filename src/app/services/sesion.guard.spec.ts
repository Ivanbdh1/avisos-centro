import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, RouterStateSnapshot, UrlTree } from '@angular/router';
import { sesionGuard } from './sesion.guard';

describe('sesionGuard', () => {
  // Ejecuta la guardia como lo haría el router, con usuarios de prueba
  async function ejecutarGuardia(idGuardado: string | null) {
    localStorage.clear();
    if (idGuardado) {
      localStorage.setItem('avisoscentro.idUsuario', idGuardado);
    }
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const http = TestBed.inject(HttpTestingController);
    const resultado = TestBed.runInInjectionContext(() =>
      sesionGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    ) as Promise<boolean | UrlTree>;
    http.expectOne('datos/modulos.json').flush([]);
    http.expectOne('datos/usuarios.json').flush([{ id: 2, nombre: 'Alumno de prueba', rol: 'alumno', curso: '2º DAW' }]);
    http.expectOne('datos/avisos.json').flush([]);
    return resultado;
  }

  it('sin usuario elegido redirige a /entrar', async () => {
    const resultado = await ejecutarGuardia(null);
    expect(resultado instanceof UrlTree).toBe(true);
    expect(String(resultado)).toBe('/entrar');
  });

  it('con usuario elegido deja pasar', async () => {
    expect(await ejecutarGuardia('2')).toBe(true);
  });
});
