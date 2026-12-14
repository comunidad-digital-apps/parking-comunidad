# Backlog depurado — qué merece inversión y qué no

**Corte:** 14/12/2026 · Basado en `main@85238ad2`, PR abiertos y feedback funcional. Este backlog reemplaza la valoración previa de F01–F07 pero **no borra su historial**.

## Cerrado y no reabrir
| ID | Entrega confirmada | Evidencia |
|---|---|---|
| F01 | Selección «todos» respeta los filtros de listados | PR #156, PRO y operador |
| F02 | Filtros móviles funcionan | PR #156, PRO y operador |
| F03 | Inicio → Avisar permanencia/avería/viaje | PR #160/#161, PRO y operador |
| F04 | Buscar matrícula desde escáner QR | PR #157/#158/#159/#161, PRO y operador |
| F05 | Dos acciones CONTROL sobre menú inferior | PR #159/#161, PRO y operador |

No reconstruir QR, intercambios, registro de vehículos, sistema de PDF, bandejas, automatismos de email o manual web ya existentes.

## Prioridad de producto recomendada
| Orden | Iniciativa | Valor | Complejidad / riesgo | Decisión |
|---|---|---|---|---|
| P0 | Respuesta del propietario **dentro de la incidencia** | Alto: canal trazable y menos gestión informal | Media; nueva entidad/RLS, visibilidad y privacidad | **Sí, diseñar y desarrollar en PR separado** |
| P0 | Backup restaurable + auditoría de privilegios | Muy alto: reduce riesgo de pérdida y exposición | Alta; infraestructura, claves y ensayos | **Sí, antes de automatizaciones con impacto** |
| P1 | F06: propuesta de regularización basada en hechos | Alto: libera trabajo ADMIN y reconoce correcciones rápidas | Alta; evidencia fiable, tiempo y puntuación | **Sí, pero solo propuesta revisable, sin autocierre** |
| P1 | F07: recordatorios limitados y escalado | Medio-alto: reduce incidencias abandonadas | Media-alta; destinatarios, deduplicación, email | **Sí, después de comentarios y con feature flag OFF** |
| P1 | Resolución conjunta asistida por expediente | Alto para administración con casos repetidos | Alta; decisiones heterogéneas, PDF, snapshots y efectos QR | **Sí, segunda fase; previsualizar cada incidencia** |
| P1 | Conciliar `6610MGS` / salvaguardas de colas | Alto riesgo operativo, alcance pequeño | Baja si es solo consulta | **Sí, revisión puntual sin reenvíos** |
| P2 | Auditoría de SQL remoto y depuración PR #148 | Evita aplicar un parche innecesario | Baja/Media | **Sí, read-only** |
| P2 | Manuales visuales, estado documental y referencias | Facilita soporte y reduce dudas | Baja | **Sí, mantenimiento** |
| P2 | Inventario de Storage huérfano | Higiene y coste | Media; riesgo de borrar pruebas | **Solo diagnóstico, sin limpieza automática** |
| P3 | Vivienda «No identificada» en PDF nuevo | Mejor presentación | Baja, pero histórico delicado | **Opcional** |
| P3 | Sellado documental adicional / Compliance v2 | Beneficio todavía no justificado frente a complejidad | Alto y con impacto histórico | **Posponer** |

## Iniciativas que NO haría ahora
- **Auto-cerrar incidencias solo por alta de matrícula o escaneo posterior.** Ninguno acredita que la falta inicial no ocurrió. Primero proponer revisión y fijar política verificable.
- **Marcar todas las incidencias como «Aviso al propietario».** En el motor actual esa acción puede descontar puntos; no equivale a anulación. Desvirtúa los expedientes.
- **Suspender todos los vehículos/mandos por defecto al cerrar un expediente.** Es una medida de impacto alto; no existe evidencia de control físico integrado de mandos. Debe ser decisión explícita, contextual y reversible según reglas.
- **Enviar un email por cada seguimiento o recordatorio programado sin límites.** Riesgo de spam, duplicados y revivir colas históricas.
- **Rehacer el scoring con PR #10 v2 en esta fase.** El motor v1 ya soporta reglas, snapshots y exclusiones; conviene decidir primero cuándo una incidencia está fundada, corregida o anulada.
- **Fusionar PRE completa / PR #125, o aplicar PR #148 por intuición.** Alto riesgo sin beneficio.
- **Regenerar PDFs históricos ni purgar evidencias sin inventario.**

## Secuencia propuesta para el siguiente ciclo
1. Acordar política de F06/F07: estados, plazos, respuestas, evidencias, impacto en puntaje y competencia ADMIN/ROOT.
2. Auditar respaldos, reglas SQL remotas y roles en modo lectura; preparar fixtures aisladas para las nuevas funciones.
3. Implementar **respuesta del propietario** y registro auditable sin notificaciones nuevas.
4. Incorporar previsualización F06 y configuración desactivada por defecto; probar regularizaciones rápidas, incorrectas y ambiguas.
5. Añadir recordatorios F07, opt-in, límites y deduplicación. Reutilizar infraestructura de dispatch **solo tras verificar despliegue remoto**.
6. Implementar resolución por lote con preview individual, control de puntuación y contrato de PDF/outbox.
7. Promover selectivamente, con CI y aprobación explícita. Cerrar/documentar PR obsoletos.

## Tamaño sugerido de entrega
Un PR por incremento atómico, con pruebas para cada transición de estado, permisos, ventanas temporales y eventos duplicados. No mezclar cambios de UX del propietario, SQL de scoring, workers de correo ni cierres masivos en un solo PR.

Para criterios, flujos y parámetros de partida, consultar [Diseño F06/F07](DISENO_F06_F07.md).
