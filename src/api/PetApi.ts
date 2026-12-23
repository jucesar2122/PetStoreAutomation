import { APIRequestContext, APIResponse } from '@playwright/test';

export const ESTADOS_PERMITIDOS = ['available', 'pending', 'sold'] as const;

export type Pet = {
  id: number;
  name: string;
  photoUrls: string[];
  status?: (typeof ESTADOS_PERMITIDOS)[number];
};

/** Cliente del recurso `pet`. Recuerda las mascotas creadas para poder eliminarlas al final. */
export class PetApi {
  private readonly idsCreados = new Set<number>();

  constructor(private readonly request: APIRequestContext) {}

  /** Solo exige `id`, para poder enviar también datos que incumplen el contrato. */
  async crear(body: { id: number; [campo: string]: unknown }): Promise<APIResponse> {
    this.idsCreados.add(body.id);
    return this.request.post('pet', { data: body });
  }

  async consultar(petId: number | string): Promise<APIResponse> {
    return this.request.get(`pet/${petId}`);
  }

  async actualizar(body: Pet): Promise<APIResponse> {
    return this.request.put('pet', { data: body });
  }

  async eliminar(petId: number): Promise<APIResponse> {
    return this.request.delete(`pet/${petId}`);
  }

  async limpiar(): Promise<void> {
    for (const id of this.idsCreados) {
      await this.eliminar(id);
    }
    this.idsCreados.clear();
  }
}

/** Compara un body con el schema `Pet` del contrato. Devuelve los incumplimientos; vacío si cumple. */
export function incumplimientosDePet(body: unknown): string[] {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return ['el body no es un objeto JSON'];
  }
  const pet = body as Record<string, unknown>;
  const errores: string[] = [];

  if (!Number.isInteger(pet.id)) errores.push('id no es un entero');
  if (typeof pet.name !== 'string') errores.push('name falta o no es texto');
  if (!Array.isArray(pet.photoUrls)) {
    errores.push('photoUrls falta o no es un arreglo');
  } else if (!pet.photoUrls.every((url) => typeof url === 'string')) {
    errores.push('photoUrls tiene elementos que no son texto');
  }
  if (pet.status !== undefined && !(ESTADOS_PERMITIDOS as readonly unknown[]).includes(pet.status)) {
    errores.push(`status no permitido: ${JSON.stringify(pet.status)}`);
  }
  return errores;
}
