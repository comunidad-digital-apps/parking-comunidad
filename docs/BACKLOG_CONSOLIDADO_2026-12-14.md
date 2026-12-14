> **HISTÓRICO / reemplazado tras PR #161 (14/12/2026):** F01–F05 ya están validadas en PRO. La tabla antigua de pendientes se conserva como registro de requerimientos, **no como estado actual**. Consultar el [**backlog vigente y priorizado**](production/BACKLOG_PRIORIZADO.md), el [diseño F06/F07](production/DISENO_F06_F07.md) y el [estado PRO](production/README.md). No reabrir tareas cerradas por leer las filas históricas de abajo.

---

# Backlog consolidado — QR Parking Comunidad
**Corte:** 14/12/2026 · Repositorio `floresderiviera/parking-comunidad`

Documento operativo de pendientes; complementar con [estado vigente](PROJECT_STATUS_2026-12-14.md). No sustituye a la evidencia de tests, despliegues o pruebas remotas. **PRE y PRO comparten una única instancia Supabase**. No reabrir la migración ni duplicar funcionalidades.

## Terminado y comprobado

- PR #146/#147/#149: integración PRE → PRO, reparación del build/PDF y cierre documental inicial.
- PR #150: fotos en seguimientos PRE, fusionado; CI `49255005485` SUCCESS.
- PR #151: fotos en seguimientos PRO, fusionado; merge `f6c679dc8c2d51cb6aeea07acf57424f575e8b3b`, Deploy `49256258231` SUCCESS, Smoke Pages `49256419782` SUCCESS. Operador confirmó funcionamiento correcto.
- No volver a construir QR, intercambio de vehículos, PDF, notificaciones o manuales existentes.

## Backlog funcional (no marcar como corregido sin prueba)

| ID | Prioridad | Requisito | Estado conocido / alcance y aceptación |
|---|---|---|---|
| F01 | Alta | Seleccionar todos respeta los filtros | Reporte del operador: la selección incluye registros fuera de filtro. Investigar selección en listados concretos. Al seleccionar todos, incluir únicamente resultados filtrados y mostrar conteo. Definir explícitamente comportamiento en paginación y al cambiar filtros. |
| F02 | Alta | Filtros en móvil | Reporte del operador: no filtra en móvil. Reproducir con viewport/dispositivo; corregir el filtro existente, preservar su equivalencia con escritorio y añadir prueba de regresión. |
| F03 | Alta | Inicio → Acciones rápidas para permanencia, averías y viajes | **Funcionalidades existentes**; revisar accesibilidad desde Inicio, etiquetas, navegación y relación con solicitudes/avisos existentes. No crear formularios o flujos paralelos. |
| F04 | Alta | Si no se detecta QR, permitir buscar matrícula | **Búsqueda por matrícula existente**. Revisar accesibilidad del botón/fallback dentro del escáner actual cuando la lectura falla; no crear otro escáner ni registrar búsquedas como escaneos. |
| F05 | Media | Resultado CONTROL: reemplazar «Otra consulta» | **Resultado y acciones existentes**; actualmente `assets/js/control/control.js` contiene botón `#again` («Otra consulta»). Sustituir su navegación por las acciones «Escanear QR» y «Buscar por matrícula» reutilizando flujos actuales; probar móvil. |
| F06 | Alta (diseño previo) | Regularización y cierre configurable | Analizar «QR no presentado»/«Matrícula no registrada» frente a alta real o escaneo QR real. Una búsqueda de matrícula no prueba lectura de QR. No autocerrar por un evento aislado; definir regla verificable, período configurable en días, habilitar/deshabilitar, permisos y auditoría; considerar primero propuesta de cierre revisable por ADMIN/ROOT. No cambiar SQL sin evidencia/permiso. |
| F07 | Alta (diseño previo) | Alertas, reiteración y respuesta del propietario | Inventariar avisos, incidencias, seguimientos y notificaciones existentes. Definir plazo mínimo y repetición configurable, visibilidad, respuesta/comentario del propietario, acuse, deduplicación, escalado y efectos al cerrar expediente. No duplicar Resend ni permitir cierre unilateral por comentario. |

## Documentación y operaciones

| ID | Pendiente | Estado / restricción |
|---|---|---|
| D01 | Manuales ES/EN e ilustraciones | Sección 13 actualizada documentalmente en esta rama; pendiente comprobar el visor y la correspondencia visual del conjunto. Reutilizar archivos existentes. |
| D02 | Estado de publicación y continuidad | Actualizado documentalmente en esta rama. Verificar los SHA publicados antes de cada nuevo release. |
| D03 | PR #148 SQL | Sigue DRAFT/OPEN. Comparar definiciones reales de RPC `close_parking_incident` y `save_parking_incident_followup` con reglas de texto opcional, fotos y protección de expedientes absorbidos. Sin acceso/lectura SQL remota no puede declararse resuelto. No fusionar por intuición. |
| D04 | PR #125 antiguo | Sigue DRAFT/OPEN. Evaluar cierre administrativo, **no fusionar** ni repetir migración. |
| D05 | Resend HTTP 520 `6610MGS` | Conciliación de aceptación del proveedor en modo lectura; **no reintentar** sin aclarar si fue aceptado. |
| D06 | Vivienda «No identificada» en PDF | Mejora opcional para PDFs nuevos; no alterar el PDF oficial ni regenerar el histórico. |
| D07 | Fotos huérfanas en Storage | Examinar subida previa al guardado, quitar y cancelar; plan de limpieza segura solo tras inventario y reglas de retención. No borrar evidencias sin autorización. |
| D08 | Backup y restauración | Documentar cobertura, frecuencia, retención y prueba de recuperación, sin modificar infraestructura por esta tarea. |

## Verificaciones focalizadas (no auditoría general)

| ID | Comprobar antes de implantar | Relación |
|---|---|---|
| V01 | Fotografías seleccionadas/subidas y canceladas no crean seguimiento; detectar referencias ausentes/objetos huérfanos sin borrar automáticamente | D07 |
| V02 | Comentarios opcionales realmente aceptados por RPC remotas, a pesar de divergencias anteriores | D03 |
| V03 | Separación trazable alta de vehículo / búsqueda matrícula / escaneo QR real | F04, F06 |
| V04 | Alertas, respuestas y follow-up existentes antes de crear reglas nuevas | F07 |
| V05 | Paridad PRE/PRO en módulos afectados por cada PR y sus smoke tests | F01–F07 |
| V06 | Respaldo y recuperación comprobables antes de cambiar procesos comunes de backend | D08 |

## Evoluciones futuras, fuera del alcance inmediato

- E01: sellado documental; no introducir worker alternativo, no regenerar históricos.
- E02: Compliance v2; iniciativa independiente, sin mezclar con correcciones actuales.

## Decisiones vinculantes

- Los **19 cierres históricos** de Resend siguen pendientes por decisión expresa: **no enviarlos**, no cambiar estado ni forzar cola.
- No enviar creación histórica `7396KRH`, no liberar retenidos y no reintentar `6610MGS` sin conciliación.
- Los PDF oficiales y fotografías anteriores se conservan; no reemplazar su generador.
- No crear incidencias/vehículos ficticios en backend común; no alterar QR, credenciales, Edge, Cron ni Storage por pruebas de frontend.
- Cada PR debe ser acotado y con verificación de CI. PRE primero; PRO únicamente con autorización.

## Orden recomendado

1. Cerrar documentos D01/D02 y revisar PR #125/#148 sin fusionar.
2. Verificaciones focalizadas V01/V02/V03/V04/V06 cuando corresponda y siempre en modo lectura.
3. Corregir F01 + F02 en la UI actual.
4. Mejorar F04 + F05, y F03, reutilizando rutas y funciones existentes.
5. Definir y aprobar reglas de F07 + F06 antes de desarrollar automatizaciones.
6. Conciliar D05, valorar D06/D07/D08 y después E01/E02.
