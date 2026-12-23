import { APIResponse } from '@playwright/test';
import { ESTADOS_PERMITIDOS, incumplimientosDePet } from '../../src/api/PetApi';
import { test, expect, nuevaMascota, nuevoIdDeMascota } from '../../src/fixtures/petFixtures';

function esperarJson(respuesta: APIResponse) {
  expect(respuesta.headers()['content-type']).toContain('application/json');
}

/** Rechazo con un código documentado en el contrato y sin devolver una mascota. */
async function esperarRechazoDocumentado(respuesta: APIResponse) {
  expect([400, 404]).toContain(respuesta.status());
  esperarJson(respuesta);
  expect(incumplimientosDePet(await respuesta.json()), 'No debe devolver una mascota').not.toEqual([]);
}

test.describe('API Pet: GET /pet/{petId}', () => {
  test('TC-API-01: Consultar una mascota existente', async ({ petApi, mascota }) => {
    const respuesta = await petApi.consultar(mascota.id);

    expect(respuesta.status()).toBe(200);
    esperarJson(respuesta);
    const body = await respuesta.json();
    expect(incumplimientosDePet(body)).toEqual([]);
    expect(body.id).toBe(mascota.id);
  });

  test('TC-API-02: Consultar un ID inexistente devuelve 404', async ({ petApi }) => {
    const respuesta = await petApi.consultar(nuevoIdDeMascota());

    expect(respuesta.status()).toBe(404);
    esperarJson(respuesta);
    expect((await respuesta.json()).message).toBe('Pet not found');
  });

  test('TC-API-03: Rechazar un ID no numérico', async ({ petApi }) => {
    await esperarRechazoDocumentado(await petApi.consultar('abc'));
  });

  test('TC-API-04: Rechazar un ID negativo', async ({ petApi }) => {
    await esperarRechazoDocumentado(await petApi.consultar(-1));
  });

  for (const status of ESTADOS_PERMITIDOS) {
    test(`TC-API-05: Validar el contenido de una mascota con status ${status}`, async ({ petApi }) => {
      const mascota = nuevaMascota({ status });
      expect((await petApi.crear(mascota)).ok(), 'Precondición: crear la mascota').toBe(true);

      const respuesta = await petApi.consultar(mascota.id);

      expect(respuesta.status()).toBe(200);
      const body = await respuesta.json();
      expect(incumplimientosDePet(body)).toEqual([]);
      expect(body).toMatchObject(mascota);
    });
  }

  test('TC-API-06: Un ID fuera del límite int64 devuelve 400 (DEF-04)', async ({ petApi }) => {
    const respuesta = await petApi.consultar('9223372036854775808');
    await esperarRechazoDocumentado(respuesta);

    // Se declara aquí para que una caída del servicio falle de verdad y no cuente como fallo esperado.
    test.fail(true, 'DEF-04: un ID inválido devuelve 404 en lugar del 400 documentado');
    expect(respuesta.status()).toBe(400);
  });
});

test.describe('API Pet: POST, PUT y DELETE', () => {
  test('TC-API-07: Actualizar una mascota guarda los cambios', async ({ petApi, mascota }) => {
    const cambios = { ...mascota, name: `${mascota.name}-editada`, status: 'sold' as const };

    const respuesta = await petApi.actualizar(cambios);

    expect(respuesta.ok()).toBe(true);
    const consulta = await petApi.consultar(mascota.id);
    expect(consulta.status()).toBe(200);
    expect(await consulta.json()).toMatchObject(cambios);
  });

  test('TC-API-08: Una mascota eliminada deja de estar disponible', async ({ petApi, mascota }) => {
    expect((await petApi.consultar(mascota.id)).status()).toBe(200);

    const respuesta = await petApi.eliminar(mascota.id);

    expect(respuesta.ok()).toBe(true);
    expect((await petApi.consultar(mascota.id)).status()).toBe(404);
  });

  test('TC-API-09: Rechazar una mascota sin los campos obligatorios (DEF-05)', async ({ petApi }) => {
    const respuesta = await petApi.crear({ id: nuevoIdDeMascota(), status: 'available' });
    expect(respuesta.status()).toBeLessThan(500);

    test.fail(true, 'DEF-05: POST /pet acepta una mascota sin name ni photoUrls');
    expect(respuesta.status()).toBeGreaterThanOrEqual(400);
  });

  test('TC-API-10: Rechazar una mascota con status no permitido (DEF-06)', async ({ petApi }) => {
    const respuesta = await petApi.crear({ ...nuevaMascota(), status: 'volando' });
    expect(respuesta.status()).toBeLessThan(500);

    test.fail(true, 'DEF-06: POST /pet acepta un status fuera de available, pending y sold');
    expect(respuesta.status()).toBeGreaterThanOrEqual(400);
  });
});
