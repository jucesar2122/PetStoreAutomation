---
trigger: always_on
---
# Reglas Globales de Orquestación QA (PetStoreAutomation)

Estas reglas rigen para todos los agentes y subagentes del ciclo QA definidos en `.agent/agents/`.

## 1. Separación Framework vs. Proyecto
- Los archivos dentro de `.agent/skills/` y `.agent/agents/` pertenecen al **framework reutilizable** (preparado para extraerse a `C:\`).
- Toda configuración específica del proyecto vive en `.agent/cycle.config.yaml`.
- Todos los artefactos generados (análisis, planes, matrices RTM, reportes, retrospectivas) se escriben en `docs/qa-cycle/` dentro del proyecto, **nunca** modificando las definiciones de las skills.

## 2. Política Estricta de "No declarado" y Cero Alucinaciones
- Ante cualquier dato faltante (contraseñas válidas, reglas de negocio, criterios de aceptación, endpoints), registrar explícitamente `"No declarado"`.
- Queda terminantemente prohibido inventar requisitos o asumir criterios para avanzar de etapa.

## 3. Respeto de Compuertas (Quality Gates)
- Antes de diseñar casos (`TC-XXX`) o escribir código en `tests/e2e/`, debe superarse `qa-quality-gate` con dictamen `PASS` (`habilita_diseno: true`).
- Si el dictamen es `BLOCK` (`DETENER_Y_ESPERAR`) o `HOLD` (`PAUSAR_Y_ESPERAR`), el flujo se detiene inmediatamente y no se delega a `qa-test-designer` ni a `qa-automation-engineer`.

## 4. Estándares Técnicos de PetStoreAutomation
- **Stack activo:** Playwright + TypeScript con patrón Page Object Model (`src/pages/*.ts`, `tests/e2e/*.spec.ts`).
- **Aserciones estrictas (Anti-False Green):** Prohibido usar bloques `if/else` defensivos en el flujo principal que oculten fallos de negocio o errores HTTP 500.
- **Idempotencia en paralelo:** Toda creación dinámica de usuarios debe usar identificadores únicos con componente aleatorio además de timestamp para evitar `DuplicateKeyException` entre workers.
- **Integridad de auditoría:** Ningún agente de ejecución o auditoría puede editar código de pruebas ni suavizar aserciones para forzar un estado verde.

## 5. Reglas de Oro: Planner, Generator y Healer
1. **Planner (Reglas de negocio antes que la página):**
   - Las reglas de negocio y criterios de aceptación se definen **antes** de inspeccionar la UI.
   - Si un análisis dice *"Documentar el comportamiento observado"* en lugar de validar contra una regla de negocio, **falta una decisión**: debe marcarse como `"No declarado"` y detener/pausar en `qa-quality-gate`.
2. **Generator (Reconciliación Pedido vs. Código):**
   - Al terminar de implementar, contar explícitamente **lo que se pidió** (`TC-XXX` en `TRACE-MATRIX.md`) frente a **lo que llegó al código** (`*.spec.ts`), reportando 0 casos huérfanos y 0 casos omitidos.
3. **Healer (Auditar el diff antes que el resultado verde):**
   - Antes de dar por bueno un test reparado, revisar **todo lo que cambió** en el código y confirmar que no se debilitaron aserciones ni se deshabilitaron validaciones. **Apagar un test no es arreglarlo.**
4. **Trazabilidad de pruebas silenciadas:**
   - Toda prueba silenciada o marcada como fallo esperado (`test.skip`, `test.fixme`, `test.fail`) **debe salir con un ticket formal (`DEF-XX`) y su causa raíz documentada**. Prohibido silenciar pruebas sin ticket.
