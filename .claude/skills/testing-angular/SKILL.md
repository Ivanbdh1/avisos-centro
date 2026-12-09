---
name: testing-angular
description: Escribir y ejecutar pruebas unitarias en AvisosCentro (Angular + Vitest). Úsala al crear o cambiar un componente, página o servicio, y siempre antes de marcar una tarea del plan como terminada.
---

# Pruebas en AvisosCentro

## Cuándo usarla
- Después de crear con `ng generate` un componente, página o servicio.
- Antes de marcar una tarea como `- [x]` en `plan.md`.

## Pasos
1. Abre el `.spec.ts` que `ng generate` creó junto al archivo. **No crees los specs a mano.**
2. Escribe **al menos una prueba que compruebe el criterio de aceptación** de la tarea (no solo "se crea").
3. Usa siempre datos de prueba inventados; nunca los JSON reales de `public/datos/` ni datos de personas reales.
4. Ejecuta **todas** las pruebas: `ng test --no-watch`. Si falla alguna, la tarea no está terminada.
5. Si cambias una prueba para que pase, explica por qué en el mensaje al equipo.

## Plantillas
**Servicio que usa HttpClient**
```ts
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

beforeEach(() => {
  localStorage.clear(); // cada prueba empieza sin datos guardados
  TestBed.configureTestingModule({
    providers: [provideHttpClient(), provideHttpClientTesting()],
  });
});
// httpMock.expectOne('datos/avisos.json').flush([...datos de prueba...]);
```

**Componente**
```ts
const fixture = TestBed.createComponent(MiComponent);
fixture.componentRef.setInput('aviso', avisoDePrueba); // entradas con input()
await fixture.whenStable();                             // espera a que se pinte
const html: HTMLElement = fixture.nativeElement;
expect(html.textContent).toContain('Cambio de aula');
```

## Reglas
- Una prueba comprueba **una** cosa y su nombre dice qué (en español): `it('ordena del más reciente al más antiguo', ...)`.
- Limpia `localStorage` en `beforeEach` si el código lo usa.
- Páginas con rutas: añade `provideRouter([])` a los `providers`.

## Aprendido en el proyecto (T7)
- `await fixture.whenStable()` **no espera** a las `Promise` de un servicio (por ejemplo `Promise.all` con `firstValueFrom`). Tras responder a las peticiones con `flush(...)`, espera un ciclo de eventos antes de comprobar el HTML:
  ```ts
  const esperarCarga = () => new Promise((resolve) => setTimeout(resolve, 0));
  httpMock.expectOne('datos/avisos.json').flush(datos);
  await esperarCarga();
  await fixture.whenStable();
  ```
- Si no lo haces, la prueba ve la pantalla vacía (`expected [] to deeply equal [...]`) aunque el código esté bien.
- En componentes con `DatePipe` registra el idioma en el spec: `registerLocaleData(localeEs)` y `{ provide: LOCALE_ID, useValue: 'es' }`.
