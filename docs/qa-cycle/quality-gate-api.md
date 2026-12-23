# Dictamen de Quality Gate (Pre-Diseño): PetStoreAutomation / API Pet

## 1. Metadatos de la Compuerta
| Atributo | Detalle |
| :--- | :--- |
| **ID de Evaluación** | `QG-PETSTORE-API-PET-V1.0` |
| **Proyecto / Módulo** | `PetStoreAutomation` / API Pet (`https://petstore.swagger.io/v2`) |
| **Artefactos Evaluados** | Guía de clase `clase-swagger-petstore-testeandoya.html` (secciones 2 a 6) y contrato `https://petstore.swagger.io/v2/swagger.json` (Swagger 2.0, versión 1.0.9) |
| **Fecha de Evaluación** | `2026-12-23` |
| **Compuerta Objetivo** | Habilitación hacia `qa-diseno` |

## 2. Veredicto y Estado del Flujo
- **Dictamen:** `PASS`
- **Regla de Precedencia Aplicada:** `3`
- **Habilita `qa-diseno`:** `true`
- **Acción de Flujo:** `HABILITAR_DISENO`
- **Justificación:** La guía define cinco casos y el contrato define códigos, tipos, campos obligatorios y valores permitidos. Los datos `No declarado` tienen un tratamiento explícito en la sección 3.

## 3. Hallazgos de Compuerta (`QG-XX`)
| ID | Severidad | Elemento / Requisito | Evidencia / Faltante (`"No declarado"`) | Acción Requerida para Avanzar |
| :--- | :---: | :--- | :--- | :--- |
| `QG-01` | Media | `GET /pet/{petId}` con ID negativo | La guía pide "comprobar validación y respuesta real". Si un ID negativo es inválido (`400`) o inexistente (`404`): `No declarado` | Ninguna. Se aceptan los dos códigos documentados y se exige que no devuelva una mascota |
| `QG-02` | Media | `POST /pet` y `DELETE /pet/{petId}` correctos | El código de éxito es `No declarado`: el contrato solo documenta errores | Ninguna. Se exige una respuesta de éxito (2xx) y se verifica el efecto con un `GET` |
| `QG-03` | Media | `POST /pet` con datos inválidos | El contrato documenta `405 Invalid input`, código poco habitual para este caso | Ninguna. Se exige un rechazo (4xx), sin fijar el código |
| `QG-04` | Baja | Entorno | Servicio público y compartido: otros usuarios pueden cambiar los datos | Ninguna. Cada prueba crea su mascota con ID único y la elimina al terminar |

## 4. Condición de Continuidad o Espera
- El conjunto queda habilitado para ingresar a `qa-diseno`.

```json
{
  "proyecto": "PetStoreAutomation",
  "modulo": "API Pet",
  "fecha": "2026-12-23",
  "veredicto": "PASS",
  "regla_precedencia": 3,
  "habilita_diseno": true,
  "accion_flujo": "HABILITAR_DISENO",
  "justificacion": "La guía define cinco casos y el contrato define códigos, tipos, campos obligatorios y valores permitidos. Los datos No declarado tienen tratamiento explícito.",
  "hallazgos": [
    { "id": "QG-01", "severidad": "Media", "elemento": "GET /pet/{petId} con ID negativo", "evidencia": "No declarado: 400 o 404", "accion_requerida": "Ninguna" },
    { "id": "QG-02", "severidad": "Media", "elemento": "POST /pet y DELETE /pet/{petId} correctos", "evidencia": "No declarado: código de éxito", "accion_requerida": "Ninguna" },
    { "id": "QG-03", "severidad": "Media", "elemento": "POST /pet con datos inválidos", "evidencia": "El contrato documenta 405 Invalid input", "accion_requerida": "Ninguna" },
    { "id": "QG-04", "severidad": "Baja", "elemento": "Entorno", "evidencia": "Servicio público y compartido", "accion_requerida": "Ninguna" }
  ]
}
```
