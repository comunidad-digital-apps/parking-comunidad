# T05 — Auditoría de rendimiento y simplificación funcional

**Estado: INVESTIGACIÓN PRIORIZADA, sin cambios de código ni activación.** Corte: 14/12/2026, captura del panel ROOT «Configuración → Sistema → Observabilidad del navegador» y lectura estática de `main@b352da93f241afe968285611afa4deb41268d714`. No se ha ejecutado benchmark contra PRO ni inspeccionado el PostgreSQL remoto.

## Línea base observada en la captura
Los números describen **las últimas 160 llamadas registradas en ese navegador**, no todos los usuarios, y mezclan posibles cachés, repeticiones, cambios de sesión y validaciones de negocio. El panel registra el **tiempo total de `call()`**, incluidos reintentos, NO desglosa red/SQL/JS; no permite atribuir la causa a Supabase.

| Indicador | Observado |
|---|---:|
| Operaciones | 160 |
| Correctas / errores | 151 / 9 (94,4 % éxito) |
| Duración media | 1.998 ms |
| P95 global | 4.947 ms |
| Superiores a 2.000 ms | 70 de 160 (43,75 %) |

| Acción | Nº | Media | P95 aprox. | Prioridad |
|---|---:|---:|---:|---|
| `dashboard` | 19 | 4.114 ms | 6.036 ms | P0 |
| `listIncidentsPayload` | 11 | 4.311 ms | 5.643 ms | P0 |
| `ownerBundle` | 8 | 4.212 ms | 5.940 ms | P0 |
| `managerData` | 21 | 3.110 ms | 4.324 ms | P1 |
| `adminMailTest` | 16 | 2.388 ms | 5.106 ms | P2: SOLO medición read-only, NO modificar pruebas/envíos |
| `systemLegacyBridgeStatus` | 3 | 3.083 ms | 3.673 ms | P2 |
| `systemBackupStatus` | 2 | 3.281 ms | 3.514 ms | P2 |
| `listWeeklyReports` | 8 | 1.383 ms | 1.518 ms | P2, un error registrado |

**Errores:** la captura incluye varias validaciones deliberadas (`saveTemporaryPeriod` con matrícula ya registrada y `saveVehicle` que necesita aprobación) y sesiones caducadas. **No contar estos casos como fallos de rendimiento del servidor** sin clasificación por causa; un timeout real requiere diagnóstico separado.

## Causas candidatas verificadas en la fuente (NO causalidad medida)
1. **Dashboard**: `assets/js/supabase/dashboard.js::dashboard()` solicita en paralelo `app_dashboard`, viviendas, vehículos, solicitudes, `listIncidents()` y todos los períodos temporales. Las métricas se recalculan en JS, aunque ya existe un RPC de resumen. Probar cargar primero métricas compactas y pedir detalles solo al abrir listados, sin perder tarjetas/drill-down.
2. **Lista de incidencias**: `assets/js/supabase/incidents.js::listIncidents()` consulta `incidents`, `incident_followups`, `file_objects` y referencias completas; después resuelve rutas de evidencia y, si está activada la bandera, solicita `incident_last_control_times_for_ids` por lotes de 100. Probar lecturas paginadas/de campos necesarios, resoluciones diferidas de fotos y datos del detalle bajo demanda. Mantener acceso a TODO el histórico y relaciones.
3. **Inicio propietario**: `assets/js/supabase/owner.js::ownerBundle()` filtra sus incidencias **después** de llamar `listIncidents()` y repite una consulta de IDs de vehículos a pesar de haber consultado las filas de vehículos. Candidato de bajo riesgo: derivar IDs desde `vehicleRows` y, más adelante, cargar incidencias acotadas por ámbito validado con RLS (incluye atribución histórica/varias viviendas).
4. **Gestión ADMIN de vehículos**: `assets/js/supabase/admin-data.js::managerData({kind:'vehicles'})` carga vehículos, opciones, solicitudes y lista completa de incidencias aun para la tabla general. Ver qué necesita la pantalla al pintar; cálculos costosos o evidencia deben diferirse hasta abrir detalle.
5. **Caché**: `assets/js/supabase/runtime.js` usa TTL de 15 s, con `cached()` que almacena el valor **después** de finalizar; llamadas simultáneas ante caché fría pueden duplicar la misma lectura. Medir ocurrencias antes de introducir una promesa compartida por clave y garantizar invalidación ante escritura.
6. **Panel Sistema**: `systemLegacyBridgeStatus` y `systemBackupStatus` realizan llamadas a integración externa (~3 s observados). Revisar si deben actualizarse bajo demanda, no bloquear otras tarjetas ni retener las respuestas más allá de lo seguro. **No desactivar Drive/Docs ni los backups operativos.**
7. **Observabilidad**: `assets/js/core.js::call()` agrega la duración de posibles reintentos; falta distinguir esperas de 650 ms, tiempo de transporte, lectura de Storage, procesamiento de UI y render. Añadir trazas **agregadas y sin matrículas, emails, tokens ni identificadores personales**.

## Inventario funcional: candidatos a simplificar, no eliminar sin pruebas
| Elemento | Evidencia | Decisión |
|---|---|---|
| `systemSheetsRealBenchmark` | El adapter lanza error explícito («Google Sheets ya no es el backend») | Buscar referencias UI/test. Si no tiene usuarios ni llamadas válidas, retirar el punto de menú/acción obsoleta en PR separado. |
| `systemPerformanceHistory` | Devuelve `{health:[],history:[]}` sin consulta | Revisar si se muestra al usuario; documentar como placeholder o retirar después de tests, nunca como métricas reales. |
| `systemRecordClientPerformance` | Devuelve `{ok:true}` sin persistencia | Identificar consumidor y dejar claro que **no almacena mediciones remotas**. Evaluar retirada o implementación de telemetría limitada. |
| Google Drive/Docs y puente legacy | En captura figuran «ACTIVO» / «BRIDGE OK» | **No retirar** sin comprobar dependencias de informes, PDF y backup. |
| Backups Mac/iCloud del PR #41 | Propuesta DRAFT no fusionada | Fuera del destino elegido Google Drive. Recomendar cierre sin merge; **no afecta a copias** actuales. |

## Plan por incrementos pequeños y medibles
1. **T05.0 — Medición reproducible de solo lectura** (primero): cada rol pertinente, vista fría y caliente, varias rondas en el mismo dispositivo/conexión, separación de red/servidor/JS y tamaño de respuestas. Clasificar errores esperados frente a errores técnicos. Respetar límites de carga de Supabase; evitar concurrencia agresiva en PRO.
2. **T05.1 — Inicio PROPIETARIO:** eliminar la segunda consulta de IDs de vehículos (si los tests confirman equivalencia) y estudiar incidencias por ámbito; medir beneficio y permisos antes/después.
3. **T05.2 — Dashboard ADMIN:** eliminar lecturas redundantes solo después de comprobar el contrato de `app_dashboard`; mostrar métricas principales rápido y cargar detalles al abrirlos.
4. **T05.3 — Incidencias:** paginación segura, lazy-loading de adjuntos y metadatos de último QR/última matrícula, sin cortar histórico, puntaje, PDF o exportaciones.
5. **T05.4 — Vehículos/managerData + caché:** separar datos del listado y detalle, coalescer llamadas simultáneas, invalidar tras escrituras.
6. **T05.5 — Simplificación:** auditoría de uso de opciones heredadas y retiro **solo** de las obsoletas, con pruebas por rol y manual actualizado.

## Criterios de aceptación
- Comparación A/B por acción, rol, entorno, caché fría/caliente, número de registros y dispositivo; registrar número y tamaños de peticiones.
- Objetivo orientativo a acordar después de T05.0: reducir P95 global del escenario representativo respecto de 4.947 ms, y disminuir porcentaje >2 s sin reducir seguridad ni datos. **No prometer una reducción antes de medir**.
- `npm test`, tests E2E de scopes RLS, listas filtradas, PDF, seguimiento, atribución histórica, QR/búsqueda diferenciados; fixtures aisladas, no crear datos reales en PRE/PRO compartidas.
- PR DRAFT independiente por mejora, deploy a PRE solo con merge autorizado; posterior promoción selectiva a PRO después de pruebas funcionales.
- Ningún cambio en SQL, Edge, Cron, Auth, datos, correo, backup o eliminación de funciones sobre la base de estas capturas por sí solas.
