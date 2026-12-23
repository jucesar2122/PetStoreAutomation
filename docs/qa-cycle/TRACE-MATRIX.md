# Matriz de Trazabilidad de Requisitos y Cobertura (RTM): PetStoreAutomation

| ID Caso | ID Req / Alcance | Título / Objetivo del Caso | Nivel | Técnica ISTQB | Tipo | Prioridad (MoSCoW) | Modalidad | Estado / Ubicación |
| :---: | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| `TC-SIGNIN-01` | `SCP-01` / `RSK-03` | Verificación de elementos visuales de login y ausencia de *Remember Me* | UI E2E | Especificación / Inspección | Positivo | `Must` | Automatizado (Ola 1) | ✅ `tests/e2e/signin.spec.ts` |
| `TC-SIGNIN-02` | `SCP-01` | Rechazo de inicio de sesión con credenciales inválidas | UI E2E | Partición Equivalencia | Negativo | `Must` | Automatizado (Ola 1) | ✅ `tests/e2e/signin.spec.ts` |
| `TC-SIGNIN-03` | `SCP-01` | Envío de formulario de login con campos vacíos | UI E2E | Valores Límite (Vacío) | Negativo | `Must` | Automatizado (Ola 1) | ✅ `tests/e2e/signin.spec.ts` |
| `TC-SIGNIN-04` | `SCP-01` | Navegación hacia pantalla de registro mediante *Register Now!* | UI E2E | Transición de Estados | Positivo | `Should` | Automatizado (Ola 1) | ✅ `tests/e2e/signin.spec.ts` |
| `TC-SIGNUP-01` | `SCP-02` / `RSK-01` | Registro exitoso con datos dinámicos idempotentes y login posterior | UI E2E | Partición Equivalencia | Positivo | `Must` | Automatizado (Ola 1) | ✅ `tests/e2e/signup.spec.ts` |
| `TC-E2E-01` | `SCP-04` / `SCP-05` / `RSK-02` | Compra completa: Registro ➔ Login ➔ Catálogo ➔ Carrito ➔ Pago con tarjeta ➔ Comprobante (`Order #XXXX`, Visa, total) ➔ `My Orders` ➔ Logout | UI E2E | Transición de Estados | Positivo | `Must` | Automatizado (Ola 1) | ✅ `tests/e2e/e2e-order.spec.ts` |
| `TC-CART-500` | `SCP-05` / `RSK-02` | Resiliencia: inyección HTTP 500 en `/order/new` bloqueando formulario de pago | UI + Red (`page.route`) | Conjetura de Errores | Negativo | `Must` | Automatizado (Ola 1) | ✅ `tests/e2e/cart-resilience.spec.ts` |
| `TC-SEARCH-01` | `SCP-03` | Búsqueda exitosa por palabra clave válida (`Bulldog`) | UI E2E | Partición Equivalencia | Positivo | `Must` | Automatizado (Ola 2) | ✅ `tests/e2e/search.spec.ts` |
| `TC-SEARCH-02` | `SCP-03` | Búsqueda sin coincidencias muestra tabla vacía sin error 500 | UI E2E | Partición Equivalencia | Negativo | `Should` | Automatizado (Ola 2) | ✅ `tests/e2e/search.spec.ts` |
| `TC-SEARCH-03` | `SCP-03` | Búsqueda con texto vacío o espacios en blanco | UI E2E | Valores Límite (BVA) | Negativo | `Should` | Automatizado (Ola 2) | ✅ `tests/e2e/search.spec.ts` |
| `TC-CART-01` | `SCP-04` | Actualizar cantidad de producto (`1` ➔ `2`) y verificar recálculo de subtotal | UI E2E | Valores Límite (BVA) | Positivo | `Must` | Automatizado (Ola 2) | ✅ `tests/e2e/cart.spec.ts` |
| `TC-CART-02` | `SCP-04` | Remover ítem del carrito mediante botón `Remove` y validar carrito vacío | UI E2E | Transición de Estados | Positivo | `Should` | Automatizado (Ola 2) | ✅ `tests/e2e/cart.spec.ts` |
| `TC-CART-03` | `SCP-04` | Ingresar cantidad `0` o negativa (`-1`) en carrito | UI E2E | Valores Límite (BVA) | Negativo | `Should` | Automatizado (Ola 2) | ✅ `tests/e2e/cart.spec.ts` |
| `TC-SIGNUP-02` | `SCP-02` | Rechazo de registro cuando `password` y `repeatedPassword` no coinciden (`DEF-01`) | UI E2E | Tabla de Decisión | Negativo | `Must` | Automatizado (Ola 2) | ⚠️ `tests/e2e/signup.spec.ts` (`test.fail` — `DEF-01` real) |
| `TC-SIGNUP-03` | `SCP-02` | Rechazo de registro con `userId` ya existente (`DEF-02`) | UI E2E | Conjetura de Errores | Negativo | `Must` | Automatizado (Ola 2) | ✅ `tests/e2e/signup.spec.ts` (expone 500 `DEF-02`) |
| `TC-SIGNUP-04` | `SCP-02` | Validación de registro con campos obligatorios vacíos | UI E2E | Valores Límite (Vacío) | Negativo | `Should` | Automatizado (Ola 2) | ✅ `tests/e2e/signup.spec.ts` |
| `TC-ORDER-01` | `SCP-05` | Intento de acceso a `/order/new` sin sesión activa redirige a `/account` | UI E2E | Transición de Estados | Negativo | `Must` | Automatizado (Ola 2) | ✅ `tests/e2e/order.spec.ts` |
| `TC-ORDER-02` | `SCP-05` | Flujo de envío a dirección diferente (*Ship to different address*) | UI E2E | Tabla de Decisión | Positivo | `Could` | Automatizado (Ola 2) | ✅ `tests/e2e/order.spec.ts` |
| `TC-API-01` | `SCP-07` | Consultar una mascota existente (guía TC-01) | API | Partición Equivalencia | Positivo | `Must` | Automatizado (Ola 3) | ✅ `tests/api/pet.spec.ts` |
| `TC-API-02` | `SCP-07` | Consultar un ID inexistente (guía TC-02) | API | Partición Equivalencia | Negativo | `Must` | Automatizado (Ola 3) | ✅ `tests/api/pet.spec.ts` |
| `TC-API-03` | `SCP-07` | Rechazar un ID no numérico (guía TC-03) | API | Partición Equivalencia | Negativo | `Must` | Automatizado (Ola 3) | ✅ `tests/api/pet.spec.ts` |
| `TC-API-04` | `SCP-07` | Rechazar un ID negativo (guía TC-04) | API | Valores Límite (BVA) | Negativo | `Should` | Automatizado (Ola 3) | ✅ `tests/api/pet.spec.ts` |
| `TC-API-05` | `SCP-07` | Validar tipos, campos y valores permitidos, con los 3 `status` (guía TC-05) | API | Especificación / Contrato | Positivo | `Must` | Automatizado (Ola 3) | ✅ `tests/api/pet.spec.ts` |
| `TC-API-06` | `SCP-07` | Un ID fuera del límite int64 devuelve `400` (`DEF-04`) | API | Valores Límite (BVA) | Negativo | `Should` | Automatizado (Ola 3) | ⚠️ `tests/api/pet.spec.ts` (`test.fail` — `DEF-04` real) |
| `TC-API-07` | `SCP-07` | `PUT /pet` guarda los cambios | API | Transición de Estados | Positivo | `Must` | Automatizado (Ola 3) | ✅ `tests/api/pet.spec.ts` |
| `TC-API-08` | `SCP-07` | Una mascota eliminada deja de estar disponible | API | Transición de Estados | Positivo | `Must` | Automatizado (Ola 3) | ✅ `tests/api/pet.spec.ts` |
| `TC-API-09` | `SCP-07` | `POST /pet` rechaza una mascota sin campos obligatorios (`DEF-05`) | API | Partición Equivalencia | Negativo | `Must` | Automatizado (Ola 3) | ⚠️ `tests/api/pet.spec.ts` (`test.fail` — `DEF-05` real) |
| `TC-API-10` | `SCP-07` | `POST /pet` rechaza un `status` no permitido (`DEF-06`) | API | Partición Equivalencia | Negativo | `Should` | Automatizado (Ola 3) | ⚠️ `tests/api/pet.spec.ts` (`test.fail` — `DEF-06` real) |
| `TC-MAN-01` | `SCP-06` | Prueba exploratoria: uso de botón *Atrás* del navegador y doble clic en `Confirm` | Exploratorio | Conjetura de Errores | Negativo | `Should` | Manual | 🧑‍💻 Sesión exploratoria (15 min) |
| `TC-MAN-02` | `SCP-06` | Revisión visual de layout, tablas `#Cart`, imágenes y ausencia de solapamientos | UI Visual | Inspección Visual | Positivo | `Should` | Manual | 🧑‍💻 Checklist visual |
| `TC-MAN-03` | `SCP-06` | Evaluación de claridad y utilidad de mensajes de error para usuario final | UX / Usabilidad | Heurística UX | Negativo | `Could` | Manual | 🧑‍💻 Revisión heurística |
| `TC-MAN-04` | `SCP-06` | Navegación por formularios usando únicamente teclado (`Tab`, `Shift+Tab`, `Enter`) | Accesibilidad | Recorrido Secuencial | Positivo | `Should` | Manual | 🧑‍💻 Checklist accesibilidad |

---

### 📊 Resumen de Cobertura RTM
* **Total de casos definidos:** **32 casos** (`TC-API-01`..`10`, `TC-SIGNIN-01`..`04`, `TC-SIGNUP-01`..`04`, `TC-E2E-01`, `TC-CART-500`, `TC-SEARCH-01`..`03`, `TC-CART-01`..`03`, `TC-ORDER-01`..`02`, `TC-MAN-01`..`04`).
* **Automatizados — Ola 1 (Implementados y Verificados):** **7 casos** (`14/14` ejecuciones en verde entre Chromium y Firefox).
* **Automatizados — Ola 2 (Siguientes a implementar):** **11 casos**.
* **Automatizados — Ola 3 (API Pet):** **10 casos** en 12 pruebas (`TC-API-05` corre una vez por `status`). Pedidos en la guía: 5 (`TC-API-01`..`05`), todos implementados. Agregados: 5 (`TC-API-06`..`10`).
* **Manuales / Exploratorios:** **4 casos**.
