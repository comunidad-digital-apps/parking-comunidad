# Validación, evidencia y brechas de producción

> **Adenda del 14/12/2026, evidencias de pantalla:** Google Drive informa último backup 03:33, retención 30 días y «BACKUP OK», pero «Automático NO INSTALADO». No se ha certificado restauración. Observabilidad cliente: 160 operaciones, media 1.998 ms, P95 4.947 ms, 9 errores y 70 operaciones >2s. Revisar [T05](RENDIMIENTO_SIMPLIFICACION.md) y [T01](OPERACION_Y_RECUPERACION.md). T02 y D03 retiradas; iCloud descartado como estrategia de backup. La muestra contiene también errores de validación de negocio y sesión caducada; no confundirlos con un fallo del servidor.


**Fecha:** 14/12/2026. **Commit PRO:** `85238ad2`. Criterio: un test de publicación no equivale a una prueba funcional autenticada, y el código versionado no certifica el estado de Supabase remoto.

## Matriz de verificación
| Tema | Evidencia actual | Conclusión y límite |
|---|---|---|
| Publicación GitHub Pages | Deploy [#49301683293](https://github.com/floresderiviera/parking-comunidad/actions/runs/49301683293) SUCCESS para `85238ad2` | Frontend PRO publicado |
| Disponibilidad pública | Smoke Pages [#49301905145](https://github.com/floresderiviera/parking-comunidad/actions/runs/49301905145) SUCCESS | HTTP, CSS, JS, ESM y scanner; no valida RLS |
| F01 seleccionar filtrados | PR [#156](https://github.com/floresderiviera/parking-comunidad/pull/156) fusionado y confirmación de operador | Validado funcionalmente |
| F02 filtros móvil | PR #156 fusionado y confirmación de operador | Validado funcionalmente |
| F03 permanencia desde Inicio | PR [#160](https://github.com/floresderiviera/parking-comunidad/pull/160) en PRE y [#161](https://github.com/floresderiviera/parking-comunidad/pull/161) en PRO; confirmación operador | Validado en PRO |
| F04 fallback a matrícula en escáner | PR #157/#158/#159 en PRE y #161 en PRO; confirmación operador | Validado en PRO |
| F05 acciones móviles CONTROL | PR #159 en PRE, #161 en PRO; confirmación operador | Validado en PRO |
| CI frontend promoción | [#49292593613](https://github.com/floresderiviera/parking-comunidad/actions/runs/49292593613) y [#49292593614](https://github.com/floresderiviera/parking-comunidad/actions/runs/49292593614): SUCCESS | Bundle, test y Vite aprobados |
| Regresión de roles en último smoke | Job «Regression PRE autenticada» del #49301905145: **SKIPPED** | No atribuir resultado E2E autenticado a ese release |
| PDFs y seguimiento | Fuentes `assets/js/admin/incidents.js`, `incident-pdf-renderer.js`, `owner/owner.js`; pruebas operatorias previas | Muestreo funcional; no certificación total de histórico |
| Correos actuales | Último corte operatorio en `docs/PROJECT_STATUS_2026-12-14.md` relata aceptación Resend | No comprobados en remoto durante esta auditoría |
| SQL y Edge desplegados | Migraciones y funciones versionadas + relatos operativos | Inventario remoto read-only **pendiente** |
| Backups | UI ROOT / Edge versionada; PR #41 no fusionada | Restauración integral no acreditada |

## Riesgos y verificaciones focalizadas
| Prioridad | Brecha | Prueba necesaria sin mutar PRO |
|---|---|---|
| Alta | F06: registro posterior, QR real o búsqueda | Validar `incident_last_control_times_for_ids`, vínculo inequívoco, fechas y autoría; una búsqueda no cierra un caso |
| Alta | F07: respuesta del propietario | RLS de lectura/escritura, autoría, fechas, vivienda histórica, texto malicioso, límites y auditoría |
| Alta | Retención/recuperación | Copia cifrada **restaurada** en entorno aislado con comprobación PostgreSQL, Auth y Storage; RPO/RTO |
| Alta | Atribución de sanciones | Comparar reglas v1 y snapshots SQL remotos con `parkingScore`, cierre «Datos corregidos», cambios de titular |
| Alta | Autenticación | E2E de ROOT/ADMIN/CONTROL/PROPIETARIO con permisos permitidos/prohibidos, segunda vivienda y otra comunidad |
| Media | Incidencia que se cierra sin PDF | Inspeccionar estado de archivo oficial y bloqueo de correo sin reabrir ni regenerar históricos |
| Media | Correo HTTP 520 de `6610MGS` | Conciliar ID del proveedor en lectura; no reintentar |
| Media | PR #148 SQL | Comparar `pg_get_functiondef` remota para RPC de cierre/seguimiento; sin `db push` |
| Media | Fotos huérfanas | Inventario Storage frente a `file_objects`; no borrar automáticamente |
| Baja | Etiqueta PDF vivienda sin identificar | Cambiar solo nuevas generaciones si se aprueba; PDF oficial anterior inmutable |
| Baja | Manuales y SVG | Confirmar cada pantalla; dibujos son ilustrativos, no capturas. PDF/DOCX archivados no reflejan última UI |

## Correo — datos históricos, no situación actual certificada
La fuente documental del 14/12 registró 79 `sent` con `provider_message_id`, entre ellos `live`, `recovery` y revisiones. También señaló 19 cierres antiguos que **no deben enviarse**, el caso `6610MGS` en conciliación HTTP 520 y `7396KRH` como creación histórica obsoleta. Las cifras son un **corte histórico** y pueden haber evolucionado; no son una consulta remota fresca.

## Evidencia necesaria para declarar una fase «terminada»
1. Especificación y casos límite acordados.
2. Pruebas automáticas aisladas sin escrituras comunes PRE/PRO.
3. Revisión de permisos y operaciones externas.
4. Prueba funcional con rol autorizado; evidencia sin PII.
5. CI / deploy / smoke según alcance y confirmación humana de resultado.
6. Registro de versión, decisión de rollback y actualización de este dossier.

## Restricciones de prueba
Sin registros de vehículos ficticios, incidencias ficticias, escaneos simulados contabilizados como reales, mensajes de prueba a propietarios, cierres masivos ni cambios de datos en la instancia compartida. Los tests de integración destructivos van en PostgreSQL/Supabase **aislado** y con identidades sintéticas.
