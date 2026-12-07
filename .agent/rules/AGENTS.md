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
