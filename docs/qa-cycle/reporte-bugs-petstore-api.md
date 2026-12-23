# Reporte de defectos — Swagger Petstore API (clase TesteandoYa)

| Atributo | Detalle |
| :--- | :--- |
| **Servicio** | `https://petstore.swagger.io/v2` |
| **Contrato** | Swagger 2.0, versión **1.0.9** (`/v2/swagger.json`) |
| **Enfoque de clase** | `GET /pet/{petId}` (TC-01 a TC-05) |
| **Fecha de ejecución** | `2026-12-23` |
| **Ejecutor / Reportero** | Julio Delamar |
| **Herramientas** | Swagger UI, Postman o cliente HTTP equivalente |
| **Estado del repositorio** | Documentación local; **sin push** a remoto pendiente de revisión con el coach |

---

## Cómo reproducir (Swagger UI y Postman)

### Swagger UI

1. Abrir [Swagger Petstore](https://petstore.swagger.io/).
2. Expandir el grupo **pet**.
3. Para consultas: **GET** `/pet/{petId}` → **Try it out** → ingresar `petId` → **Execute**.
4. Para altas de prueba: **POST** `/pet` → **Try it out** → editar el body JSON → **Execute**.
5. Guardar captura con URL, parámetros/body, código HTTP y panel de respuesta.

### Postman

1. Crear una colección con variable `baseUrl` = `https://petstore.swagger.io/v2`.
2. Header común: `Accept: application/json`.
3. En **POST** y **PUT**: agregar `Content-Type: application/json`.
4. Ejemplos de URL: `{{baseUrl}}/pet/abc`, `{{baseUrl}}/pet/-1`, `{{baseUrl}}/pet` (POST).

### Precondición para TC-01 y TC-05 (mascota existente)

1. **POST** `{{baseUrl}}/pet` con un `id` numérico único (evitar IDs fijos en el servicio compartido).
2. Body de referencia:

```json
{
  "id": 1798048412563315,
  "name": "Firulais-QA",
  "photoUrls": ["https://example.com/firulais.jpg"],
  "status": "available"
}
```

3. Usar ese `id` en el **GET** correspondiente.
4. Al terminar las pruebas, **DELETE** `{{baseUrl}}/pet/{id}` para no dejar datos basura.

---

## Resultados de casos de clase (TC-01 a TC-05)

| ID clase | Escenario | Petición | Resultado ejecución | Comentario |
| :---: | :--- | :--- | :---: | :--- |
| **TC-01** | Consultar mascota existente | `GET /pet/{id creado}` | **Passed** | `200`, JSON con estructura `Pet` y mismo `id`. |
| **TC-02** | Consultar ID inexistente | `GET /pet/{id no registrado}` | **Passed** | `404`, mensaje `Pet not found`. |
| **TC-03** | Enviar ID no numérico (`abc`) | `GET /pet/abc` | **Failed** | El servicio rechaza la consulta; el código documentado es `400` y la respuesta expone detalle interno (`NumberFormatException`). Ver **BUG-PET-001**. |
| **TC-04** | Enviar ID negativo (`-1`) | `GET /pet/-1` | **Passed** (con observación) | `404` `Pet not found`. Hay rechazo; el contrato documenta `400` solo para «ID inválido», sin aclarar negativos. Ver **OBS-PET-001**. |
| **TC-05** | Validar contenido de mascota existente | `GET /pet/{id}` tras crear con `status` válido | **Passed** | `200`, tipos correctos (`id` numérico, `name` texto, `photoUrls` arreglo, `status` en enumeración cuando se envió válido). |

**Caso negativo adicional (ejercicio de la guía):** probar `GET /pet/9223372036854775808` (fuera de `int64`) — mismo comportamiento que TC-03; cubierto por **BUG-PET-001**.

---

## Defectos formales

### BUG-PET-001

| Campo | Detalle |
| :--- | :--- |
| **ID** | BUG-PET-001 |
| **Título** | [API] [Pet] `GET /pet/{petId}` con ID inválido responde `404` en lugar de `400` y expone error interno |
| **Módulo** | Pet / Consulta por ID |
| **Endpoint** | `GET /pet/{petId}` |
| **Prioridad** | Media |
| **Severidad** | Mayor |
| **Caso de prueba relacionado** | TC-03 (clase); caso negativo adicional `int64` |
| **Estado** | Abierto |

**Descripción**  
El contrato documenta `400 Invalid ID supplied` cuando el identificador es inválido. Ante valores no parseables como enteros, el servicio responde `404` y el cuerpo incluye `java.lang.NumberFormatException`, lo que filtra información de implementación.

**Pasos para reproducir**

1. Configurar **GET** `https://petstore.swagger.io/v2/pet/abc` con header `Accept: application/json`.
2. Ejecutar la petición.
3. Repetir con `petId` = `1.5` y con `9223372036854775808`.

**Resultado esperado**

- Código HTTP `400` con descripción alineada al contrato (`Invalid ID supplied`).
- Cuerpo orientado al cliente, sin stack ni excepciones Java en el mensaje.

**Resultado obtenido**

- Código HTTP `404`.
- Ejemplo de cuerpo (`abc`):

```json
{
  "code": 404,
  "type": "unknown",
  "message": "java.lang.NumberFormatException: For input string: \"abc\""
}
```

Mismo patrón con `1.5` y `9223372036854775808`.

**Evidencia**  
Captura de Swagger UI o Postman (URL, `petId`, status y body). Corrida verificada el **2026-12-23**.

---

### BUG-PET-002

| Campo | Detalle |
| :--- | :--- |
| **ID** | BUG-PET-002 |
| **Título** | [API] [Pet] `POST /pet` crea una mascota sin los campos obligatorios `name` y `photoUrls` |
| **Módulo** | Pet / Alta |
| **Endpoint** | `POST /pet` |
| **Prioridad** | Alta |
| **Severidad** | Mayor |
| **Caso de prueba relacionado** | Extensión de TC-05 / validación de schema `Pet` |
| **Estado** | Abierto |

**Descripción**  
En el schema `Pet`, `name` y `photoUrls` son obligatorios. El alta con solo `id` y `status` debería rechazarse; el servicio la acepta y persiste el registro.

**Pasos para reproducir**

1. Configurar **POST** `https://petstore.swagger.io/v2/pet`.
2. Headers: `Content-Type: application/json`, `Accept: application/json`.
3. Body:

```json
{
  "id": 1798048412563317,
  "status": "available"
}
```

4. Ejecutar la petición.
5. Consultar **GET** `/pet/1798048412563317`.

**Resultado esperado**

- Rechazo de entrada inválida (respuesta `4xx` documentada o coherente con validación de schema).
- La mascota no queda disponible para consulta.

**Resultado obtenido**

- **POST** → `200`.
- **GET** → `200` con cuerpo sin `name`, por ejemplo:

```json
{
  "id": 1798048412563317,
  "photoUrls": [],
  "tags": [],
  "status": "available"
}
```

**Evidencia**  
Captura del POST y del GET posterior. Corrida verificada el **2026-12-23**. Se recomienda **DELETE** del `id` de prueba al cerrar.

---

### BUG-PET-003

| Campo | Detalle |
| :--- | :--- |
| **ID** | BUG-PET-003 |
| **Título** | [API] [Pet] `POST /pet` persiste un `status` fuera de la enumeración permitida |
| **Módulo** | Pet / Alta |
| **Endpoint** | `POST /pet` |
| **Prioridad** | Media |
| **Severidad** | Mayor |
| **Caso de prueba relacionado** | TC-05 (valores permitidos de `status`) |
| **Estado** | Abierto |

**Descripción**  
El schema define `status` como `available`, `pending` o `sold`. El servicio guarda valores arbitrarios.

**Pasos para reproducir**

1. **POST** `https://petstore.swagger.io/v2/pet`.
2. Body:

```json
{
  "id": 1798048412563318,
  "name": "QA-Petstore",
  "photoUrls": ["https://example.com/qa.jpg"],
  "status": "volando"
}
```

3. Ejecutar y luego **GET** `/pet/1798048412563318`.

**Resultado esperado**

- Rechazo (`4xx`) o normalización al valor permitido según política del API; en ningún caso persistir `volando`.

**Resultado obtenido**

- **POST** → `200`.
- **GET** → `200` con `"status": "volando"`.

**Evidencia**  
Captura del POST y GET. Corrida verificada el **2026-12-23**. Eliminar el registro con **DELETE** al finalizar.

---

## Observación (sin registrar como defecto bloqueante)

### OBS-PET-001

| Campo | Detalle |
| :--- | :--- |
| **Título** | `GET /pet/-1` responde `404 Pet not found` en lugar de `400` |
| **Relación con TC-04** | La guía pide comprobar validación y respuesta real. |
| **Evaluación** | Hay rechazo de la consulta (no devuelve una mascota válida). El contrato solo documenta `400` para «Invalid ID supplied» sin definir si un entero negativo es inválido o inexistente. |
| **Sugerencia para el coach** | Registrar como observación de ambigüedad contrato vs servicio, o como defecto menor si el criterio del equipo exige `400` para cualquier ID no usable. |

---

## Resumen para entrega

| ID | Título corto | Prioridad | Severidad |
| :--- | :--- | :---: | :---: |
| BUG-PET-001 | ID inválido → `404` + fuga de excepción Java | Media | Mayor |
| BUG-PET-002 | Alta sin `name` / `photoUrls` | Alta | Mayor |
| BUG-PET-003 | `status` fuera de enumeración | Media | Mayor |

**Planilla importable:** [`planilla-bugs-petstore-api.csv`](planilla-bugs-petstore-api.csv)

**Nota de entorno:** Petstore es un servicio público de demostración; los datos pueden ser modificados por terceros. Usar IDs generados en la misma sesión de prueba y limpiar con **DELETE** cuando corresponda.