# Entrega de defectos — 2026-12-23

**Reportero:** Julio Delamar  
**Sistemas:** API Swagger Petstore (`https://petstore.swagger.io/v2`) y web JPetStore (`https://petstore.octoperf.com`)

Son dos aplicaciones distintas. Los defectos de API y los de la compra web se reportan por separado.

## Resumen

| ID | Sistema | Título | Prioridad | Severidad | Estado |
| :--- | :--- | :--- | :---: | :---: | :--- |
| BUG-PET-001 | API | ID inválido responde `404` y expone `NumberFormatException` | Media | Mayor | Abierto |
| BUG-PET-002 | API | `POST /pet` acepta una mascota sin `name` ni `photoUrls` | Alta | Mayor | Abierto |
| BUG-PET-003 | API | `POST /pet` guarda `status: volando` | Media | Mayor | Abierto |
| OBS-PET-001 | API | `GET /pet/-1` responde `404 Pet not found` | No declarado | No declarado | Observación |
| BUG-JP-01 | Web | La hora de la orden queda en `00:00:00` | No declarado | No declarado | Abierto |
| BUG-JP-02 | Web | El número completo de la tarjeta queda visible | No declarado | No declarado | Abierto |
| OBS-JP-01 | Web | El estado de la orden es solo `P` | No declarado | No declarado | Observación |

Las prioridades de BUG-PET-001 a BUG-PET-003 están escritas en el reporte de API. Las de la compra web quedaron `No declarado`.

## Detalle

- API: [`reporte-bugs-petstore-api.md`](reporte-bugs-petstore-api.md) y [`planilla-bugs-petstore-api.csv`](planilla-bugs-petstore-api.csv)
- Compra web: [`reporte-bugs-compra-jpetstore.md`](reporte-bugs-compra-jpetstore.md) y [`planilla-bugs-compra-jpetstore.csv`](planilla-bugs-compra-jpetstore.csv)
- Planilla única: [`planilla-bugs-entrega.csv`](planilla-bugs-entrega.csv)
