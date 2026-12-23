# Especificación de Casos de Prueba y Escenarios BDD: PetStoreAutomation

---

## Parte A — Ola 1: Casos Automatizados (Implementados y Verificados)

### `TC-SIGNIN-01`: Verificación de elementos visuales del formulario de login
- **Prioridad:** `Must` | **Modalidad:** Automatizado (`tests/e2e/signin.spec.ts`)
- **Precondiciones:** Navegador abierto en `https://petstore.octoperf.com/account`.
- **Pasos:**
  1. Inspeccionar la visibilidad de los campos `username`, `password`, botón `Login` y enlace `Register Now!`.
  2. Verificar ausencia del checkbox *Remember Me* en el DOM (`count === 0`).
- **Resultado Esperado:** Todos los controles principales visibles y `input[type="checkbox"][name*="remember"]` inexistente.

### `TC-SIGNIN-02`: Rechazo de inicio de sesión con credenciales inválidas
- **Prioridad:** `Must` | **Modalidad:** Automatizado (`tests/e2e/signin.spec.ts`)
- **Datos:** Usuario inexistente `invalid_user_<timestamp>`, contraseña `WrongPassword123!`.
- **Resultado Esperado:** El sistema muestra mensaje de error conteniendo `invalid` y el enlace `Sign Out` permanece oculto.

### `TC-SIGNIN-03`: Envío de formulario de login con campos vacíos
- **Prioridad:** `Must` | **Modalidad:** Automatizado (`tests/e2e/signin.spec.ts`)
- **Datos:** `username: ""`, `password: ""`.
- **Resultado Esperado:** Se rechaza el acceso y se muestra mensaje de error conteniendo `invalid`.

### `TC-SIGNIN-04`: Navegación hacia la pantalla de registro mediante `Register Now!`
- **Prioridad:** `Should` | **Modalidad:** Automatizado (`tests/e2e/signin.spec.ts`)
- **Resultado Esperado:** Al hacer clic en `Register Now!`, la URL cambia a `/account/new`.

### `TC-SIGNUP-01`: Registro exitoso de nueva cuenta y verificación de login posterior
- **Prioridad:** `Must` | **Modalidad:** Automatizado (`tests/e2e/signup.spec.ts`)
- **Datos:** `userId` único (`U + timestamp + random`), `password: P@ssw0rd2026!+` y campos completos de contacto/perfil.
- **Resultado Esperado:** Redirección a `/catalog` o `/account`, inicio de sesión exitoso mostrando `Sign Out` y cierre de sesión limpio mostrando `Sign In`.

### `TC-E2E-01`: Proceso completo de compra de mascota y confirmación estricta de orden
- **Prioridad:** `Must` | **Modalidad:** Automatizado (`tests/e2e/e2e-order.spec.ts`)
- **Pasos:**
  1. Registrar usuario único completo en `/account/new` e iniciar sesión en `/account`.
  2. Navegar a categoría `DOGS`, seleccionar producto `K9-BD-01` (Bulldog) y agregar ítem `EST-6` al carrito.
  3. Validar `Bulldog` y `EST-6` dentro de `#Cart, table`.
  4. Clic en `Proceed to Checkout` ➔ validar `/order/new` y campo `creditCard` visible.
  5. Completar pago con tarjeta (`4444555566667777`, `12/28`), clic en `Continue` (`input[name="newOrder"]`), validar botón `Confirm` (`input[value="Confirm"]`) y hacer clic.
  6. En el comprobante, validar tipo de tarjeta `Visa`, número, vencimiento, ítem `EST-6`, `Male Adult Bulldog` y `Total: $18.50`.
  7. Abrir `My Account` → `My Orders`, localizar el mismo número de orden y abrir el detalle.
- **Resultado Esperado:** Mensaje `"Thank you, your order has been submitted."` y `Order #\d+`. El comprobante y el detalle de `My Orders` muestran el pago con tarjeta Visa y el total `$18.50`. El checkout no ofrece pago en efectivo. Cierre de sesión limpio.

### `TC-CART-500`: Resiliencia de carrito y checkout ante error HTTP 500
- **Prioridad:** `Must` | **Modalidad:** Automatizado (`tests/e2e/cart-resilience.spec.ts`)
- **Pasos:**
  1. Registrar usuario único, iniciar sesión y agregar `EST-6` al carrito.
  2. Interceptar `/order/new` con `page.route` devolviendo HTTP `500 Internal Server Error`.
  3. Hacer clic en `Proceed to Checkout`.
- **Resultado Esperado:** `interceptedCount > 0`, mensaje `500 Internal Server Error` visible y `input[name="creditCard"]` ausente (`count === 0`).

---

## Parte B — Ola 2: Próximos Casos a Automatizar

### `TC-SEARCH-01`: Búsqueda exitosa por palabra clave válida (`Bulldog`)
- **Prioridad:** `Must` | **Modalidad:** Automatizado (Siguiente — `search.spec.ts`)
- **Pasos:** Ingresar `Bulldog` en `input[name="keyword"]` y presionar `Search`.
- **Resultado Esperado:** La tabla de resultados muestra el producto `K9-BD-01` con descripción `Bulldog`.

### `TC-SEARCH-02`: Búsqueda sin coincidencias
- **Prioridad:** `Should` | **Modalidad:** Automatizado (Siguiente — `search.spec.ts`)
- **Datos:** `keyword: "DragonInexistente999"`.
- **Resultado Esperado:** No se produce error HTTP 500 y la tabla de resultados no lista productos.

### `TC-SEARCH-03`: Búsqueda con texto vacío o espacios
- **Prioridad:** `Should` | **Modalidad:** Automatizado (Siguiente — `search.spec.ts`)
- **Datos:** `keyword: "   "`.
- **Resultado Esperado:** El sistema responde de forma controlada (mensaje de validación o vista sin error de servidor).

### `TC-CART-01`: Actualizar cantidad en el carrito y recalcular subtotal
- **Prioridad:** `Must` | **Modalidad:** Automatizado (Siguiente — `cart.spec.ts`)
- **Precondiciones:** Ítem `EST-6` ($18.50) agregado en `/cart`.
- **Pasos:** Cambiar cantidad de `1` a `2` y presionar `Update Cart`.
- **Resultado Esperado:** `Total Cost` y `Sub Total` se actualizan a `$37.00`.

### `TC-CART-02`: Remover ítem del carrito
- **Prioridad:** `Should` | **Modalidad:** Automatizado (Siguiente — `cart.spec.ts`)
- **Pasos:** Presionar enlace `Remove` en la fila de `EST-6`.
- **Resultado Esperado:** El ítem desaparece de `#Cart` y se muestra carrito vacío (`Your cart is empty`).

### `TC-CART-03`: Cantidad `0` o negativa en carrito
- **Prioridad:** `Should` | **Modalidad:** Automatizado (Siguiente — `cart.spec.ts`)
- **Datos:** Cantidad `0` o `-1`, clic en `Update Cart`.
- **Resultado Esperado:** Se elimina el ítem (si es `0`) o se impide subtotal negativo sin error HTTP 500.

### `TC-SIGNUP-02`: Contraseñas no coincidentes en registro
- **Prioridad:** `Must` | **Modalidad:** Automatizado (Siguiente — `signup.spec.ts`)
- **Datos:** `password: "P@ssw0rd2026!+"`, `repeatedPassword: "OtraClave99!"`.
- **Resultado Esperado:** El registro no se completa con éxito y el usuario no puede iniciar sesión con ninguna de las dos claves.

### `TC-SIGNUP-03`: Registro con `userId` duplicado
- **Prioridad:** `Must` | **Modalidad:** Automatizado (Siguiente — `signup.spec.ts`)
- **Precondiciones:** Usuario `U_BASE` ya registrado en la misma ejecución.
- **Resultado Esperado:** El sistema rechaza la creación duplicada de forma controlada (o se documenta defecto `DEF-XX` si expone stack trace Tomcat 500 al usuario final).

### `TC-SIGNUP-04`: Registro con campos obligatorios vacíos
- **Prioridad:** `Should` | **Modalidad:** Automatizado (Siguiente — `signup.spec.ts`)
- **Resultado Esperado:** No permite completar el alta sin `userId`/`password`/`firstName`/`email`.

### `TC-ORDER-01`: Acceso directo a `/order/new` sin sesión activa
- **Prioridad:** `Must` | **Modalidad:** Automatizado (Siguiente — `order.spec.ts`)
- **Resultado Esperado:** Redirige a `/account` solicitando autenticación antes de mostrar el formulario de pago.

### `TC-ORDER-02`: Envío a dirección diferente (*Ship to different address*)
- **Prioridad:** `Could` | **Modalidad:** Automatizado (Siguiente — `order.spec.ts`)
- **Resultado Esperado:** Al marcar `shippingAddressRequired`, permite ingresar dirección de entrega alternativa y la refleja en la confirmación de orden.

---

## Parte B.2 — Ola 3: API Pet (Implementados y Verificados)

- **Servicio:** `https://petstore.swagger.io/v2` | **Contrato:** `swagger.json` 1.0.9 | **Código:** `tests/api/pet.spec.ts`
- **Precondición común:** cada prueba crea su mascota con un ID único y la elimina al terminar.
- **Origen:** `TC-API-01` a `05` son los casos TC-01 a TC-05 de la guía de clase. `TC-API-06` es el caso negativo adicional que pide la guía. `TC-API-07` a `10` responden a sus preguntas de QA sobre `PUT`, `DELETE` y `POST`.

| Caso | Petición | Resultado esperado |
| :--- | :--- | :--- |
| `TC-API-01` | `GET /pet/{id existente}` | `200`, JSON, estructura `Pet` válida y el mismo `id` |
| `TC-API-02` | `GET /pet/{id no registrado}` | `404` con mensaje `Pet not found` |
| `TC-API-03` | `GET /pet/abc` | Rechazo con un código documentado (`400` o `404`), sin devolver una mascota |
| `TC-API-04` | `GET /pet/-1` | Rechazo con un código documentado (`400` o `404`), sin devolver una mascota |
| `TC-API-05` | `GET /pet/{id existente}` con `available`, `pending` y `sold` | `200`, tipos y campos correctos, y los mismos valores enviados al crear |
| `TC-API-06` | `GET /pet/9223372036854775808` | `400 Invalid ID supplied`. Falla por `DEF-04` |
| `TC-API-07` | `PUT /pet` y luego `GET` | El `GET` devuelve el nombre y el `status` nuevos |
| `TC-API-08` | `DELETE /pet/{id}` y luego `GET` | El `GET` devuelve `404` |
| `TC-API-09` | `POST /pet` sin `name` ni `photoUrls` | Rechazo (4xx). Falla por `DEF-05` |
| `TC-API-10` | `POST /pet` con `status: "volando"` | Rechazo (4xx). Falla por `DEF-06` |

### Defectos encontrados (observados el 2026-12-23)

| ID | Esperado según el contrato | Obtenido |
| :--- | :--- | :--- |
| `DEF-04` | `400` ante un ID inválido | `404` con `abc`, `1.5` y `9223372036854775808`. El mensaje además expone un error interno: `java.lang.NumberFormatException` |
| `DEF-05` | Rechazar una mascota sin `name` ni `photoUrls`, que son obligatorios | `200`, la mascota se crea |
| `DEF-06` | Rechazar un `status` fuera de `available`, `pending` y `sold` | `200`, la mascota se crea con `status: "volando"` |

- **Causa raíz:** `No declarado`. El código del servicio está fuera del alcance de este proyecto.
- **Severidad:** `No declarado`.

---

## Parte C — Casos Manuales y Exploratorios

### `TC-MAN-01`: Sesión exploratoria de navegación y concurrencia de clics
- **Objetivo:** Probar botón *Atrás* del navegador tras confirmar orden y doble clic rápido sobre `Confirm`.
- **Resultado Esperado:** No se duplican órdenes ni se rompe la sesión.

### `TC-MAN-02`: Revisión visual de layout y componentes
- **Objetivo:** Verificar en escritorio y pantalla reducida que tablas, banners y botones no se solapen.

### `TC-MAN-03`: Claridad y utilidad de mensajes de error (Heurística UX)
- **Objetivo:** Evaluar si los mensajes ante errores de login/registro orientan correctamente al usuario.

### `TC-MAN-04`: Accesibilidad básica por teclado
- **Objetivo:** Recorrer Login, Registro y Checkout usando únicamente `Tab`, `Shift+Tab` y `Enter`, verificando foco visible y orden lógico.

---

## Parte D — Escenarios BDD / Gherkin (`# language: es`)

```gherkin
# language: es
Característica: Flujo crítico de compra, resiliencia y búsqueda en JPetStore

  Escenario: Compra exitosa de mascota con confirmación estricta de orden (TC-E2E-01)
    Dado que un usuario nuevo se registra con identificador único y contraseña válida
    Y ha iniciado sesión en "/account"
    Cuando agrega el ítem "EST-6" de la categoría "DOGS" al carrito
    Y completa los detalles de pago en "/order/new" y presiona "Continue"
    Y confirma la orden presionando el botón "Confirm"
    Entonces el sistema muestra el mensaje "Thank you, your order has been submitted."
    Y muestra un número de orden con formato "Order #"

  Escenario: Bloqueo de pago ante error HTTP 500 en checkout (TC-CART-500)
    Dado que el usuario tiene sesión activa y el ítem "EST-6" en el carrito
    Y el endpoint "/order/new" responde con código HTTP 500
    Cuando el usuario presiona "Proceed to Checkout"
    Entonces se visualiza el mensaje de error 500
    Y el campo de tarjeta de crédito no debe mostrarse en pantalla

  Esquema del escenario: Búsqueda de productos en catálogo (TC-SEARCH-01 a 03)
    Dado que el usuario se encuentra en "/catalog"
    Cuando busca el término "<termino>" en el buscador
    Entonces el resultado mostrado corresponde a "<resultado_esperado>"

    Ejemplos:
      | termino              | resultado_esperado              |
      | Bulldog              | Producto K9-BD-01 visible       |
      | DragonInexistente999 | Sin coincidencias ni error 500  |
```
