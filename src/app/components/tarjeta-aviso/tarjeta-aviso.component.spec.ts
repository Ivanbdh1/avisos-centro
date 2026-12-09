import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import { LOCALE_ID } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Aviso } from '../../models/aviso';
import { TarjetaAviso } from './tarjeta-aviso.component';

registerLocaleData(localeEs);

// Aviso de prueba inventado
const avisoDePrueba: Aviso = {
  id: 1,
  titulo: 'Examen de prueba',
  descripcion: 'Entra el tema 3.',
  tipo: 'examen',
  idModulo: 1,
  idAutor: 1,
  fechaPublicacion: '2026-12-08',
  fechaEvento: '2026-12-16',
  urgente: false,
};

describe('TarjetaAviso', () => {
  let fixture: ComponentFixture<TarjetaAviso>;
  let html: HTMLElement;

  // Pinta la tarjeta con el aviso indicado
  async function pintar(aviso: Aviso) {
    fixture = TestBed.createComponent(TarjetaAviso);
    fixture.componentRef.setInput('aviso', aviso);
    fixture.componentRef.setInput('nombreModulo', 'Desarrollo web en entorno cliente');
    fixture.componentRef.setInput('nombreAutor', 'Marta Soler Vidal');
    await fixture.whenStable();
    html = fixture.nativeElement as HTMLElement;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TarjetaAviso],
      providers: [{ provide: LOCALE_ID, useValue: 'es' }],
    }).compileComponents();
  });

  it('muestra título, descripción, módulo, autor, fecha e icono del tipo', async () => {
    await pintar(avisoDePrueba);
    const texto = html.textContent ?? '';
    expect(html.querySelector('h3')?.textContent).toContain('Examen de prueba');
    expect(texto).toContain('Entra el tema 3.');
    expect(texto).toContain('Desarrollo web en entorno cliente');
    expect(texto).toContain('Marta Soler Vidal');
    expect(texto).toContain('8 dic 2026');
    expect(texto).toContain('Examen'); // etiqueta del tipo
    expect(html.querySelector('app-icono svg')).not.toBeNull();
  });

  it('muestra la fecha del evento solo en entregas y exámenes', async () => {
    await pintar(avisoDePrueba);
    expect(html.textContent).toContain('Día del examen');
    expect(html.textContent).toContain('16 de diciembre de 2026');

    await pintar({ ...avisoDePrueba, tipo: 'general', idModulo: null, fechaEvento: undefined });
    expect(html.querySelector('.evento')).toBeNull();
  });

  it('pone el color de su tipo en la tarjeta', async () => {
    await pintar(avisoDePrueba);
    const tarjeta = html.querySelector('article') as HTMLElement;
    expect(tarjeta.style.getPropertyValue('--color-tipo')).toBe('var(--tipo-examen)');
  });

  it('un aviso urgente muestra el texto URGENTE con icono; uno normal no', async () => {
    await pintar({ ...avisoDePrueba, urgente: true });
    const etiqueta = html.querySelector('.etiqueta-urgente');
    expect(etiqueta?.textContent).toContain('URGENTE');
    expect(etiqueta?.querySelector('svg')).not.toBeNull();
    expect(html.querySelector('article')?.classList.contains('urgente')).toBe(true);

    await pintar({ ...avisoDePrueba, urgente: false });
    expect(html.querySelector('.etiqueta-urgente')).toBeNull();
    expect(html.textContent).not.toContain('URGENTE');
  });

  it('el botón Marcar como leído avisa con el id del aviso; una vez leído se ve Leído', async () => {
    await pintar(avisoDePrueba);
    fixture.componentRef.setInput('puedeMarcarLeido', true);
    await fixture.whenStable();
    const ids: number[] = [];
    fixture.componentInstance.alMarcarLeido.subscribe((id) => ids.push(id));
    (html.querySelector('.boton-leido') as HTMLButtonElement).click();
    expect(ids).toEqual([1]);

    fixture.componentRef.setInput('leido', true);
    await fixture.whenStable();
    expect(html.querySelector('.boton-leido')).toBeNull();
    expect(html.querySelector('.estado-leido')?.textContent).toContain('Leído');
    expect(html.querySelector('article')?.classList.contains('leido')).toBe(true);
  });

  it('si el usuario no puede marcar (profesorado) no sale ni el botón ni el estado', async () => {
    await pintar(avisoDePrueba);
    expect(html.querySelector('.boton-leido')).toBeNull();
    expect(html.querySelector('.estado-leido')).toBeNull();
  });

  it('Editar y Borrar solo salen si puede gestionarlo, y borrar pide confirmación', async () => {
    await pintar(avisoDePrueba);
    expect(html.querySelector('.gestion')).toBeNull();

    fixture.componentRef.setInput('puedeGestionar', true);
    await fixture.whenStable();
    const editados: number[] = [];
    const borrados: number[] = [];
    fixture.componentInstance.alEditar.subscribe((id) => editados.push(id));
    fixture.componentInstance.alBorrar.subscribe((id) => borrados.push(id));
    const boton = (texto: string) =>
      [...html.querySelectorAll<HTMLButtonElement>('.gestion button')].find((b) => b.textContent?.includes(texto))!;

    boton('Editar').click();
    expect(editados).toEqual([1]);

    boton('Borrar').click(); // primero pide confirmar: todavía no borra
    await fixture.whenStable();
    expect(borrados).toEqual([]);
    expect(html.querySelector('.confirmar')?.textContent).toContain('¿Seguro');

    boton('Cancelar').click();
    await fixture.whenStable();
    expect(html.querySelector('.confirmar')).toBeNull();

    boton('Borrar').click();
    await fixture.whenStable();
    boton('Sí, borrar').click();
    expect(borrados).toEqual([1]);
  });
});
