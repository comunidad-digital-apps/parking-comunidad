# Inventario funcional PRE → PRO y bloqueos de promoción — 12/12/2026

**Estado: ANÁLISIS DE REPOSITORIO; NO ES UN GO DE PRODUCCIÓN.** Sin cambios de aplicación, SQL remoto, Edge, Cron, Resend, datos reales o Sheets. Revisar de nuevo ante commits posteriores.

## Referencias comprobadas

| Referencia | SHA / estado |
|---|---|
| `supabase-poc` (PRE) | `14c24524fdce9fabdb0cc79815e9e671638a7f13` |
| `main` (PRO) | `20a1be955b921c59cc87b4e3b90bc28abe9e2cbe` |
| Ancestro común | `583c8d67d5074e19ca6ab70462d52e966485081f` |
| PR release | [#125](https://github.com/floresderiviera/parking-comunidad/pull/125), OPEN/DRAFT, `mergeable=false` |
| Compare main...PRE | `diverged`: PRE 131 commits por delante y 9 propios de main; 256 ficheros en comparación |
| Inventario desde ancestro común | 47 archivos modificados por main, 256 por PRE; **42 rutas modificadas en ambas ramas**; 5 rutas solo main. La coincidencia de rutas no demuestra conflicto textual. |

## Matriz funcional (comprobada por lectura de las dos ramas)

| Área | PRO/main | PRE/supabase-poc | Acción antes de release |
|---|---|---|---|
| Inicio de propietarios — intercambio | Dispone de `ownerAssignSlot` y `ownerHome`, **no** de `ownerHomeSwapWizard` | `ownerHomeSwapWizard`, elección de coche/plaza, antes/después, confirmación, `ownerSwap.reserveOne/reserveCount` | Incorporar flujo UX y i18n sin alterar RPC de plazas ni regenerar QRs. Aceptación funcional del usuario en PRE; controles técnicos de QR/Control separados para R-01. |
| Incidencias: mantenimiento ROOT | Sin `rootIncidentMaintenancePreview/Apply` en router ni UI de corrección/unificación | UI ROOT de previsualización, fingerprint, confirmación y llamada RPC `parking_root_incident_maintenance` | Portar UI/adaptador conservando autorizaciones, auditoría y no reescribir snapshots/envíos previos. Backend compartido, NO volver a aplicar SQL. |
| Último QR y búsqueda matrícula | No activa `PARKING_LAST_SCAN_RPC_ENABLED` | El `index.html` habilita esta lectura **solo bajo `/preproduccion/`**; `supabase/incidents.js` pide last QR y separa búsqueda por matrícula | No cambiar la marca de PRE a PRO sin validar seguridad, carga y lectura correcta con ambos roles; no confundir búsqueda con QR escaneado. |
| Agrupación y atribución incidentes | Filtra agrupación por `ID_PropietarioAlHecho`, distinto de la lógica posterior de PRE | Utiliza `currentIncidentOwner` y distinguir vivienda vinculada con atribución posterior | Conservar atribución al hecho y puntaje histórico; verificar agrupaciones sin cambiar los datos del expediente. |
| Evidencia / integridad foto | `registerEvidence` sin mapa de huellas SHA-256 en cliente | Calcula SHA-256 al subir, cachea digest y comprueba conteo esperado antes de registrar | Verificar compatibilidad con la base compartida y fotos antiguas; no borrar ni volver a cargar evidencias sin necesidad. |
| Manual de usuario | Botón `userManualUrl()` abre PDF ES/EN | Botón abre el manual HTML compartido en `/docs/user-manual/manual.html?lang=es/en` | Actualizar solo el enlace. El deploy Pages PRE ya copia el manual compartido a raíz; su existencia no significa paridad del botón de PRO. |
| Herramientas de correo ROOT | No tiene panel `adminMailTestView` ni rutas `adminMailPreflight/adminMailTest` | Panel ROOT-only de test/preflight con gates; no accesible a ADMIN solo por ser ADMIN | Decidir expresamente si debe mostrarse en PRO; no usarla para envíos de prueba sin permiso, ni alterar circuitos automáticos. |
| Correos nuevos, histórico y semanal | Código Edge versionado en main más antiguo | Código Edge versionado en PRE más reciente, incluidos worker agrupado, cuota y prep documental | **Supabase es compartido**; la Edge remota v129 y los gates/Cron los verificó el operador aparte. Fusionar frontend/repositorio **no implica deploy Edge, activación adicional, ni un segundo envío**. No `db push` ni secret changes. |
| PDF oficial de cierre — **BLOQUEO ALTO** | `assets/js/admin/incidents.js`: `uploadIncidentCloseReports` genera/sube PDF al cerrar y ofrece `Preparar PDF oficial` si falta | Quita carga desde el cierre; `closeIncident` muestra éxito y luego descarga PDF guardado. `download-official-pdf` solo intenta preparar si `PARKING_DOCUMENT_PREPARATION_ENABLED=true` | **No sustituir a ciegas el módulo PRO**. Última evidencia del operador indica `documents.mode=DISABLED` y migración documental `20261209183000` no aplicada. Reconciliar ruta canónica de generación y comprobar el PDF de un cierre futuro autorizado; preservar descargas/IDs existentes y evitar alterar PDFs oficiales históricos. |
| Diseño de informe PDF | Generador incrustado en incidencias | Introduce `assets/js/admin/incident-pdf-renderer.js` y delega en él | No cambiar formato del PDF oficial ni regenerar expedientes ya cerrados sin revisión expresa. |
| Escáner/Control | `scanner/scanner.js` y `assets/js/control/control.js` | Idénticos por blob SHA en ambos refs al comparar | **No son una funcionalidad ausente**. Smoke funcional de escaneo y autorización sigue siendo gate de release. |
| Excel semanal vigente | `downloadCurrentWeeklyReport` ya está presente | También presente | **No es una funcionalidad nueva para PRO**. Verificar descarga con nombre/contenido correcto, más primera entrega del cron de informe semanal como circuito independiente. |
| Enlace directo PDF en correo | `downloadIncidentPdfFromEmailLink` existe | También existe | **No falta en PRO**. Comprobar el nombre y la autenticación; no cambiar el esquema del enlace. |

## Lo que debe preservarse de PRO (no perder al resolver conflictos)

1. `assets/js/admin/incidents.js`: preparación y subida del PDF oficial al cerrar o desde botón; su reemplazo por el flujo de PRE puede causar `PDF_NOT_FOUND` cuando preparación en servidor está apagada. Primero decidir contrato canónico.
2. Cinco archivos que main cambió y PRE no modificó desde el ancestro: `.github/workflows/parity-pre-pro-auth.yml`, `.github/workflows/release-pre-pro-frontend.yml`, `docs/releases/PARITY_PRE_PRO_READONLY.md`, `docs/releases/PRE_TO_PRO_20261204.md` y `tools/preprod-tests/incident-email-pdf-production-deeplink.test.mjs`.
3. Infraestructura Pages: ambos repos generan artefacto compuesto main (PRO) + supabase-poc (PRE); la publicación de PRE exitosa no reemplaza frontend `main`.
4. Configuración de lector `PARKING_LAST_SCAN_RPC_ENABLED` limitada a PRE; no habilitarla en PRO por un merge textual accidental.

## Trabajo de release (NO ejecutado)

1. Resolver conflictos en rama de integración aislada, conservando cambios exclusivos de main y seleccionando explícitamente código de PRE por funcionalidad. #125 no es apto para merge directo.
2. **Bloqueo PDF:** decidir con evidencia si el documento se genera al cierre en frontend, en worker server-side o bajo demanda, y probar generación/descarga/permiso/nombre de informe sin modificar expedientes reales no autorizados.
3. Revisar foto SHA, persistencia, lectura, permisos ROOT/ADMIN/OWNER/CONTROL y último QR separado de búsqueda por matrícula.
4. Ejecutar frontend test, i18n ES/EN, build reproducible y Deno; gate de DB aislada sin `db push`; Smoke Pages de PRE/PRO, E2E roles y QR físico; prueba de generación/descarga XLSX/PDF e idempotencia correos **solo lectura o con caso autorizado**.
5. Conservar cron, cortes, gates y política ADMIN del backend compartido. Los históricos `held` y `obsolete` no se liberan por promoción. No confundir código versionado con Estado Edge remoto.
6. Plan GO/NO-GO: aprobación específica, lista de archivos frontend, rollback por revert de main, comprobar Pages, sin tocar Sheets/Apps Script ni QR físicos.

**Criterio de aceptación:** evidencia de paridad funcional y de compatibilidad sin pérdida del PDF oficial; aprobación del operador antes de merge/deploy PRO. El presente documento registra brechas verificadas, no certidumbre de comportamiento E2E.
