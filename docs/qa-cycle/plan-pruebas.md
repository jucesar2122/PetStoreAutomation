# Plan de Pruebas de QA: PetStoreAutomation (JPetStore)

## 1. Información General y Metadatos

| Atributo | Detalle |
| :--- | :--- |
| **Proyecto** | `PetStoreAutomation` |
| **Módulo / Componente** | Suite Integral E2E (Sign In, Sign Up, Catálogo, Buscador, Carrito, Checkout y Resiliencia) |
| **Versión del Plan** | `v1.0` |
| **Fecha de Emisión** | `2026-12-06` |
| **Autor / Rol** | Julio Delamar — QA Engineer (`qa-test-designer`) |
| **Documento Fuente** | `.agent/cycle.config.yaml` + Specs reales en `tests/e2e/` + Inspección real de `https://petstore.octoperf.com` |
| **Calendario / Hitos** | Evaluación de ciclo QA con Coach (Sprint de certificación) |
| **Recursos Asignados** | Arquitectura multi-agente QA (4 agentes + 7 subagentes) + Playwright TypeScript |

---

## 2. Alcance de las Pruebas (Scope)

### 2.1. Dentro de Alcance (In-Scope)
| ID | Módulo / Funcionalidad | Descripción del Alcance de Prueba | Fuente / Evidencia |
| :---: | :--- | :--- | :--- |
| `SCP-01` | **Sign In (`/account`)** | Elementos visuales, verificación de ausencia de *Remember Me*, rechazo de credenciales inválidas, campos vacíos y navegación a registro. | `tests/e2e/signin.spec.ts` |
| `SCP-02` | **Sign Up (`/account/new`)** | Registro exitoso con datos dinámicos idempotentes, validaciones negativas (usuario duplicado, contraseñas distintas, campos obligatorios). | `tests/e2e/signup.spec.ts` |
| `SCP-03` | **Catálogo y Buscador (`/catalog`)** | Navegación por categorías/productos y búsqueda por palabra clave válida, sin resultados y vacía. | `src/pages/CatalogPage.ts` |
| `SCP-04` | **Carrito de Compras (`/cart`)** | Agregar ítems, verificar descripción/ID en tabla `#Cart`, actualizar cantidad, remover ítem y recálculo de subtotal. | `src/pages/CartPage.ts` |
| `SCP-05` | **Checkout y Resiliencia (`/order/new`)** | Flujo estricto de compra completa hasta `Order #XXXX`, acceso sin sesión e inyección de fallo HTTP 500 (`page.route`). | `tests/e2e/e2e-order.spec.ts`, `tests/e2e/cart-resilience.spec.ts` |
| `SCP-06` | **Pruebas Manuales y Exploratorias** | Layout visual, claridad de mensajes de error, accesibilidad por teclado (`Tab`) y sesiones exploratorias. | Criterios de modalidad `manual` |
| `SCP-07` | **API Pet (`https://petstore.swagger.io/v2`)** | Consultar, crear, actualizar y eliminar mascotas según el contrato Swagger 1.0.9. Es un servicio distinto de la web JPetStore. Agregado el 2026-12-23. | `tests/api/pet.spec.ts`, `docs/qa-cycle/quality-gate-api.md` |

### 2.2. Fuera de Alcance (Out-of-Scope)
| ID | Elemento Excluido | Justificación Técnica / Operativa |
| :---: | :--- | :--- |
| `OOS-01` | Pruebas de carga, estrés y volumetría masiva | El entorno `https://petstore.octoperf.com` es un servidor demo compartido en la nube; no debe someterse a tráfico de estrés. |
| `OOS-02` | Pruebas de penetración / seguridad ofensiva | Fuera del alcance funcional E2E y restringido sobre entornos externos públicos. |
| `OOS-03` | Procesamiento real de pasarela de pagos | JPetStore utiliza tarjeta ficticia de demostración (`999 9999 9999 9999`) sin integración bancaria real. |

---

## 3. Matriz de Evaluación de Riesgos

| ID | Riesgo Identificado | Categoría | Probabilidad | Impacto | Nivel | Estrategia de Mitigación |
| :---: | :--- | :---: | :---: | :---: | :---: | :--- |
| `RSK-01` | Colisión de `userId` al correr pruebas en paralelo (`DuplicateKeyException` en `ACCOUNT`) | Técnico | Alta | Alto | **Crítico** | Generación dinámica con timestamp + sufijo aleatorio (`U + slice(-5) + random(36)`) en `e2e-order`, `signup` y `cart-resilience`. |
| `RSK-02` | "Falsos verdes" (*False Green*) por ramas `if/else` permisivas en checkout | Automatización | Media | Alto | **Alto** | Eliminar ramas blandas en `TC-E2E-01` y validar con inyección de fallo HTTP 500 que el test falle en rojo ante caída del backend. |
| `RSK-03` | Discrepancias entre documentación heredada y DOM real (ej. `Remember Me` inexistente, `Confirm` como `<input type="submit">`) | Alcance | Media | Medio | **Medio** | Ejecutar Discovery en modo lectura y compuerta `qa-quality-gate` antes de diseñar o automatizar. |
| `RSK-04` | Latencia variable del servidor demo público en Firefox | Operativo | Media | Medio | **Medio** | Timeout global de `60000ms` en `playwright.config.ts` y *auto-waiting* nativo sin `waitForTimeout`. |

---

## 4. Estrategia, Enfoque y Priorización de Automatización

* **Niveles de Prueba:** Sistema E2E en UI (Chromium y Firefox) + Resiliencia/Intercepción de red (`page.route`).
* **Tipos de Prueba:** Funcionales positivas/negativas, Valores Límite (BVA), Resiliencia HTTP 500, Regresión y Exploratorias Manuales.
* **Técnicas ISTQB:** Partición de Equivalencia (EP), Análisis de Valores Límite (BVA), Transición de Estados y Conjetura de Errores.

### 4.1. Priorización: Qué automatizamos primero y cuáles siguen

| Ola / Prioridad | Qué incluye | Casos | Justificación | Estado |
| :--- | :--- | :--- | :--- | :---: |
| **Ola 1 — Críticos y Smoke (Primero)** | Autenticación básica, registro happy path, compra E2E completa y resiliencia HTTP 500 en checkout | `TC-SIGNIN-01`..`04`, `TC-SIGNUP-01`, `TC-E2E-01`, `TC-CART-500` | Cubren el flujo de negocio principal (*core revenue path*) y evitan falsos verdes ante fallos de servidor. | ✅ **Implementado (14/14 Passed)** |
| **Ola 2 — Alta Prioridad (Siguientes)** | Buscador de catálogo, gestión avanzada de carrito (cantidades/eliminar), negativos de registro y seguridad básica de `/order/new` sin sesión | `TC-SEARCH-01`..`03`, `TC-CART-01`..`03`, `TC-SIGNUP-02`..`04`, `TC-ORDER-01`..`02` | Amplían la cobertura sobre reglas de negocio y validaciones de entrada donde suelen ocurrir regresiones funcionales. | ✅ **Implementado (36/36 Passed total)** |
| **Manual / Exploratorio** | Sesiones exploratorias (botón Atrás, doble clic), layout visual, claridad de errores y accesibilidad con teclado | `TC-MAN-01`..`04` | Requieren criterio humano/visual; automatizarlos genera alto mantenimiento y falsos positivos. | 🧑‍💻 **Ejecución Manual** |

---

## 5. Criterios de Aceptación y Gobernanza del Proceso

### 5.1. Criterios de Entrada (Entry Criteria)
1. Compuerta `qa-quality-gate` en estado `PASS` (`habilita_diseno: true`) para nuevas funcionalidades.
2. Entorno `https://petstore.octoperf.com` accesible y Smoke Test (`TC-SIGNIN-01`) exitoso.
3. Datos dinámicos idempotentes configurados para ejecución paralela.

### 5.2. Criterios de Suspensión y Reanudación
* **Suspensión:** Caída prolongada del servidor demo (`HTTP 502/503` sostenido) o bloqueo de más del 30% de casos `Must`.
* **Reanudación:** Restablecimiento del entorno verificado mediante ejecución de `signin.spec.ts`.

### 5.3. Criterios de Salida (Exit Criteria / Definition of Done)
1. **100%** de casos de prioridad `Must` ejecutados y en estado `Passed` en Chromium y Firefox.
2. **>= 95%** de casos `Should` en estado `Passed`.
3. **0** defectos abiertos de severidad Crítica o Bloqueante sin mitigación/reporte `DEF-XX`.
4. **100%** de trazabilidad en `docs/qa-cycle/TRACE-MATRIX.md`.

---

## 6. Recursos, Ambientes y Entregables

| Elemento | Estado / Detalle |
| :--- | :--- |
| **Ambiente de Prueba** | `https://petstore.octoperf.com` (Spring Boot JPetStore Demo) |
| **Stack de Automatización** | Playwright v1.49+ / TypeScript / Page Object Model (`chromium` + `firefox`) |
| **Entregables de QA** | `docs/qa-cycle/plan-pruebas.md`, `docs/qa-cycle/TRACE-MATRIX.md`, `docs/qa-cycle/casos-prueba.md`, `docs/qa-cycle/state.md` |
| **Gobernanza Agéntica** | `.agent/cycle.config.yaml` + `.agent/agents/` + `.agent/skills/` |
