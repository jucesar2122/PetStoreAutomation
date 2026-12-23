import { test as base, expect } from '@playwright/test';
import { Pet, PetApi } from '../api/PetApi';

/** ID único por prueba: el servicio es compartido y las pruebas corren en paralelo. */
export function nuevoIdDeMascota(): number {
  return Date.now() * 1000 + Math.floor(Math.random() * 1000);
}

export function nuevaMascota(cambios: Partial<Pet> = {}): Pet {
  const id = nuevoIdDeMascota();
  return {
    id,
    name: `QA-${id}`,
    photoUrls: ['https://example.com/firulais.jpg'],
    status: 'available',
    ...cambios,
  };
}

interface PetFixtures {
  petApi: PetApi;
  /** Mascota ya creada en el servicio. Se elimina al terminar la prueba. */
  mascota: Pet;
}

export const test = base.extend<PetFixtures>({
  petApi: async ({ request }, use) => {
    const petApi = new PetApi(request);
    await use(petApi);
    await petApi.limpiar();
  },
  mascota: async ({ petApi }, use) => {
    const mascota = nuevaMascota();
    const respuesta = await petApi.crear(mascota);
    expect(respuesta.ok(), `Precondición: crear la mascota (HTTP ${respuesta.status()})`).toBe(true);
    await use(mascota);
  },
});

export { expect };
