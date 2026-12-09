import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, RouterStateSnapshot, UrlTree } from '@angular/router';
import { profesorGuard } from './profesor.guard';

describe('profesorGuard', () => {
  // Ejecuta la guardia con usuarios de prueba (id 1 = profesor, id 2 = alumno)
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
      profesorGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    ) as Promise<boolean | UrlTree>;
    http.expectOne('datos/modulos.json').flush([]);
    http.expectOne('datos/usuarios.json').flush([
      { id: 1, nombre: 'Profe de prueba', rol: 'profesor', curso: 'X' },
      { id: 2, nombre: 'Alumno de prueba', rol: 'alumno', curso: '2º DAW' },
    ]);
    http.expectOne('datos/avisos.json').flush([]);
    return resultado;
  }

  it('deja pasar al profesorado', async () => {
    expect(await ejecutarGuardia('1')).toBe(true);
  });

  it('manda al alumnado a la lista de avisos', async () => {
    expect(String(await ejecutarGuardia('2'))).toBe('/');
  });

  it('manda a /entrar si no hay usuario', async () => {
    expect(String(await ejecutarGuardia(null))).toBe('/entrar');
  });
});
