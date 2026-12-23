# Reporte de defectos — Compra en JPetStore

| Atributo | Detalle |
| :--- | :--- |
| **Aplicación** | JPetStore, `https://petstore.octoperf.com` |
| **Módulo** | Carrito, pago, confirmación y `My Orders` |
| **Caso relacionado** | `TC-E2E-01` |
| **Fecha de ejecución** | `2026-12-23` |
| **Reportero** | Julio Delamar |
| **Entorno** | Demo pública. El pago usa un número de tarjeta ficticio. |
| **Prioridad y severidad** | `No declarado` |

La compra del Bulldog `EST-6` sí se registra. En la orden `221314` la confirmación mostró `Thank you, your order has been submitted.` y el total `$18.50`. Los defectos siguientes aparecen después de confirmar.

---

## BUG-JP-01: La hora de la orden se guarda como `00:00:00`

**Título:** [Web] [My Orders] La fecha de la orden pierde la hora y queda en `00:00:00`.

**Módulo:** Órdenes / `My Orders`

**Prioridad / Severidad:** `No declarado` / `No declarado`

**Pasos para reproducir:**
1. Iniciar sesión en `https://petstore.octoperf.com`.
2. Agregar el ítem `EST-6` (Male Adult Bulldog) al carrito.
3. Ir a `Proceed to Checkout`.
4. Completar el pago con tarjeta `4444555566667777` y vencimiento `12/28`.
5. Pulsar `Continue` y luego `Confirm`.
6. Anotar la fecha y hora de la pantalla de confirmación.
7. Abrir `My Account` → `My Orders` y entrar al detalle de esa orden.

**Resultado esperado:** La lista y el detalle de la orden conservan la misma fecha y hora que mostró la confirmación.

**Resultado obtenido:** En la orden `221314`, la confirmación mostró `2026/12/23 18:19:10`. La lista `My Orders` y el detalle `order/view?orderId=221314` mostraron `2026/12/23 00:00:00`.

**Evidencia:** Ejecución del `2026-12-23`. Confirmación con hora `18:19:10`; historial y detalle con hora `00:00:00`.

---

## BUG-JP-02: El número completo de la tarjeta queda visible

**Título:** [Web] [Confirmación de orden] El comprobante y el detalle muestran el número completo de la tarjeta.

**Módulo:** Checkout / Confirmación / Detalle de orden

**Prioridad / Severidad:** `No declarado` / `No declarado`

**Pasos para reproducir:**
1. Completar una compra con la tarjeta `4444555566667777` y vencimiento `12/28`.
2. Pulsar `Confirm`.
3. Revisar `Payment Details` en la confirmación.
4. Abrir `My Account` → `My Orders` y el detalle de la misma orden.

**Resultado esperado:** El comprobante identifica el medio de pago, por ejemplo el tipo de tarjeta, sin mostrar el número completo.

**Resultado obtenido:** La confirmación y el detalle de la orden `221314` muestran `Card Type: Visa`, `Card Number: 4444555566667777` y `Expiry Date (MM/YYYY): 12/28`. El formulario indica `Use a fake number!`, y aun así el número queda visible entero.

**Evidencia:** Ejecución del `2026-12-23` sobre la orden `221314`.

---

## Observación, sin cerrarla como defecto

**OBS-JP-01:** El detalle de la orden muestra `Status: P`. La ayuda `https://petstore.octoperf.com/help.html` no explica ese código. El significado de `P` queda `No declarado`.

**No son defectos de este flujo:**
- El carrito muestra el perro y `$18.50` antes de pagar. En ese paso el pago todavía no ocurrió.
- El checkout solo ofrece Visa, MasterCard y American Express. No hay pago en efectivo.

---

## Texto corto para la planilla

| ID | Título | Resultado esperado | Resultado obtenido |
| :--- | :--- | :--- | :--- |
| BUG-JP-01 | La hora de la orden queda en `00:00:00` | Misma fecha y hora de la confirmación | Confirmación `18:19:10`; `My Orders` y el detalle `00:00:00` |
| BUG-JP-02 | El número completo de la tarjeta queda visible | Identificar el pago sin mostrar el número entero | Se ve `4444555566667777` en la confirmación y en el detalle |
| OBS-JP-01 | El estado de la orden es solo `P` | Un estado entendible o documentado | La pantalla muestra `Status: P` y la ayuda no lo explica |
