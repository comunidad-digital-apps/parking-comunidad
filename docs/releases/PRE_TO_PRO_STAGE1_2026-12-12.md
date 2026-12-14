# PRE → PRO · Fase 1: propietarios y vehículos (12/12/2026)

**DRAFT — NO FUSIONAR NI DESPLEGAR PRO.** Código preparado sobre la rama productiva `main`; no integra por arrastre toda `supabase-poc`.

## Alcance incorporado al código del PR

- `assets/js/owner/owner.js`: flujo PRE `ownerHomeSwapWizard` (intercambio por vivienda y slot, previsualización, confirmación) y tratamiento del QR propio del coche en reserva.
- `assets/js/admin/management.js`: compatibilidad de la ficha y lectura QR de coches desasignados, sin conceder autorización de estacionamiento.
- `assets/js/i18n.js` y `assets/css/app.css`: cadenas ES/EN y estilos del asistente.
- `assets/js/auth-navigation.js`: botón de manual al HTML compartido `/docs/user-manual/manual.html?lang=es/en`.
- `assets/js/admin/incidents.js`: exclusivamente funciones auxiliares `openIncidentPdfForRow` y `consumeIncidentPdfDeepLink` que requiere el módulo `owner.js` de PRE. **No se reemplaza el resto del módulo de incidencias de PRO**.
- `assets/js/app.bundle.js`: bundle reproducible desde los 13 módulos fuente, comprobado con un test nuevo. `index.html`: versión de caché del bundle/CSS.
- `tools/preprod-tests/pro-owner-swap-stage1.test.mjs`: comprobaciones estáticas y bundle. No accede a usuarios, bases de datos ni envío de correo.

## Preservación de PRO

- Se mantiene el flujo de producción que **cierra, genera y sube el PDF oficial** mediante `uploadIncidentCloseReports`. No se fuerza preparación documental por servidor ni se cambia el PDF canónico.
- No se cambia `PARKING_LAST_SCAN_RPC_ENABLED`: la lectura adicional del último QR sigue siendo exclusiva de PRE hasta una validación independiente.
- No se trasladan mantenimientos ROOT, correos ROOT, SQL, Edge Functions, Cron, secretos, migraciones, backups ni Compliance v2.
- PRE, PRO y backend compartido siguen con sus roles actuales; ningún dato o vehículo real modificado por la creación del PR.

## Gates para resolver este DRAFT (pendientes hasta evidencia)

1. CI `npm test`, `npm run check:frontend`, `npm run build:vite` y test específico de Fase 1 en verde.
2. Pruebas autenticadas en un entorno seguro de PROPIETARIO/ADMIN, por vivienda y varias viviendas: intercambio ida/vuelta, coche en reserva, conservación del token QR, Control rechazando reserva y ausencia de regeneración accidental.
3. Probar alta, reemplazo y baja de vehículos con el comportamiento nuevo; no tocar matrículas, QRs físicos ni expedientes reales sin selección y aprobación del operador.
4. Prueba de cierres con PDF oficial por ADMIN y descarga por propietario/ROOT, incluido enlace de correo y PDF provisional. El cierre productivo y el informe canónico deben seguir intactos.
5. Aprobar explícitamente antes de fusionar a `main`; el despliegue Pages sería automático tras merge. Rollback mediante revert del commit frontend, sin revertir SQL compartido.

**Relación con #125:** el PR general PRE → PRO sigue OPEN/DRAFT y en conflicto. Esta primera integración selectiva no lo reemplaza ni lo autoriza; no fusionar ambos PRs sin actualizar la estrategia y revisar solapamientos. Ver `docs/releases/GAP_PRE_PRO_2026-12-12.md` en PRE.


## Revisión estática adicional · 12/12/2026 ~01:20 Madrid

- GitHub revalidado: PR #146 continúa OPEN/DRAFT sobre `main@20a1be95`; PR #125 continúa OPEN/DRAFT y conflictivo. No hubo merge ni despliegue PRO.
- Se contrastó el diff de `assets/js/admin/incidents.js` contra `main`: `uploadIncidentCloseReports` y sus dos usos productivos (cierre y preparación explícita desde ADMIN) permanecen intactos. Fase 1 solo añade helpers de lectura/deep-link para propietario.
- Se comprobó el contrato de QR desasignado: el frontend ADMIN puede enviar `QR_Estado=''`, pero `save_parking_vehicle` conserva el valor actual cuando el campo llega vacío y el trigger vigente mantiene QR/token de `Desasignado`; `Suspendido/Baja` revocan.
- Commit de prueba `d7079b0affa24af08f1298e7bbe74c0b64ead0f5`: refuerza el test Stage1 para comprobar uso real de los helpers por propietario, lectura de PDF cerrado sin regeneración/subida y conservación exacta de los puntos productivos de `uploadIncidentCloseReports`.
- Esta revisión no accedió a usuarios reales, no modificó Supabase, correos, vehículos, incidencias, QR físicos ni PDFs históricos. CI del nuevo HEAD queda pendiente de observar tras esta actualización documental.

- CI del commit `e093e8f4`: workflow específico Stage1 falló por escape doble en regex del test introducido en esta revisión; workflow semanal frontend pasó. Se corrige **solo el test**, sin cambios funcionales, en el commit siguiente. Revalidar ambos checks antes de cualquier GO.

## Revisión estática de integración — autenticación, permisos y Control (12/12/2026)

- Revalidado PR #146 `2f4f0f7d` contra `main@20a1be95`: sin conflictos y sin merge. Ambos checks frontend del commit `2f4f0f7d` concluyeron **success**; Supabase Preview **skipped**. La antigua anotación de CI pendiente/fallido se refiere a commits superados, no al HEAD validado.
- Comparación de contenido GitHub: `assets/js/core.js`, `assets/js/control/control.js`, `assets/js/supabase/router.js` y `assets/js/supabase/vehicles.js` son byte-idénticos entre `main` y la rama del PR. No se alteró la autenticación API ni el adaptador de permisos/vehículos ni el consumidor de escaneo.
- El asistente `ownerHomeSwapWizard` toma exclusivamente vehículos de la vivienda activa, excluye motos, exige reserva `Desasignado` con QR vigente, muestra antes/después, exige aceptación, recarga el estado antes de escribir y llama **una sola vez** a `assignVehicleSlot`; ante respuesta ambigua no reintenta automáticamente.
- `activeUiRole` comprueba la pertenencia del rol antes del cambio; la navegación conserva rutas permitidas en `restoredStartView`. La navegación de PDFs privados mantiene el circuito autenticado. La verificación de autorización real también depende de RPC/RLS/Edge y no queda certificada por comparación estática.
- Control conserva `scanQr` → `parkingControl('QR',...)`, y solo representa acceso permitido cuando el resultado del backend es `AUTORIZADO`. No se ha realizado escaneo E2E postintegración, por lo que queda pendiente acreditar con prueba autorizada que un `Desasignado` con QR conservado sea rechazado.
- Resultado de esta revisión: **sin incompatibilidad nueva detectada en los módulos revisados**. No equivale a certificar E2E autenticado, RLS en remoto ni aprobación de release. No se han tocado vehículos, incidentes, PDFs, Supabase, correo, Sheets ni PRO.

## Preparación de migración integral — bloque de adaptadores cliente (12/12/2026)

**Nueva decisión del operador:** promover en fases técnicas todo el frontend de PRE hacia PRO, manteniendo el backend compartido y el PDF oficial productivo, sin publicar nada hasta aprobación. El PR #146 permanece como candidato de trabajo; el PR #125 conflictivo no se fusiona.

Se incorporan desde PRE únicamente dos módulos **JavaScript cliente**, fuera del bundle:
- `assets/js/supabase/reference-data.js`: lectura de viviendas del propietario actual e incidencias de su cartera sin reatribuir responsable histórico.
- `assets/js/supabase/requests.js`: etiquetado de actor ROOT en solicitudes y resoluciones sin alterar registros.

No se tocan funciones Edge, SQL, RPC, RLS, datos, Cron, Resend, Docs oficiales ni Sheets. **El resto del frontend todavía no está integrado**; especialmente `admin/incidents.js` necesita reconciliación explícita de PRE con la generación/subida `uploadIncidentCloseReports` de PRO. Faltan `core.js`, auditoría, cumplimiento, otros adaptadores, ROOT, idiomas, evidencias, rutas, test de integración y nueva comprobación CI. No habilitar flags PRE-only ni regenerar PDF oficiales. Sin GO para merge/deploy.

- **Bloque siguiente:** `assets/js/core.js` de PRE integrado en la rama candidata: utilidades de fecha/zona horaria Madrid para filtros e informes. `assets/js/app.bundle.js` actualizado sustituyendo exactamente el segmento fuente anterior por el nuevo; no se ha modificado el PDF ni el backend. CI pendiente del nuevo HEAD.

- **Bloque siguiente:** `assets/js/records-shared.js` sincronizado con PRE (presentación de fecha/hora Madrid y períodos temporales); bundle sincronizado sin alterar rutinas PDF oficiales. CI pendiente.

- **Bloque siguiente:** `assets/js/admin/audit.js` sincronizado con PRE (filtros y fechas de auditoría por calendario Madrid); bundle reproducible de fuentes de la rama. Sin cambios de backend, documentos PDF, datos o permisos.

## Bloque manual íntegro ES/EN trasladado a rama de release

Se incorpora **byte a byte** el conjunto de 14 archivos vigentes `docs/user-manual/**` desde el árbol de PRE `2c5fa7d6`: manual ES, EN, README, visor HTML y 10 SVG. No se reescriben contenidos ni imágenes. Los 2 PDF y 2 DOCX antiguos se mantienen como históricos en PRE; no se copian para evitar presentar versiones desactualizadas como actuales. Comprobar el enlace Pages compartido después de un merge autorizado.

**Inventario real por hashes de punta contra PRE:** ya coinciden 40 archivos de frontend/manual; diferencias pendientes incluyen `admin/advanced.js`, `admin/incidents.js`, `compliance.js`, `supabase/evidence.js`, `supabase/incidents.js`, `supabase/router.js`, `app.bundle.js`, `index.html`, además de los dos módulos PRE `mail-test.js` y `incident-pdf-renderer.js` que requieren resolver sus contratos. Los cambios de fechas/auditoría estaban ya incorporados en ambas puntas, por eso sus commits previos fueron de sincronización/documentación, **no promoción de código diferente**. Ningún merge, despliegue o modificación del backend.

- **Bloque de puntuación cliente:** `assets/js/compliance.js` de PRE integrado en la rama candidata. Incluye agrupación por viviendas actuales y unicidad de incidencias para el índice de propietario, manteniendo el motor de puntuación. `assets/js/app.bundle.js` sincronizado; el adaptador `reference-data.js` ya fue migrado. No se modifican atributos históricos en base de datos ni el backend. Falta integrar `admin/advanced.js` antes de considerar completa la UI de índices.

## Bloque de cliente Supabase para incidencias y evidencias (frontend)

Se incorporan conjuntamente las versiones de PRE de `assets/js/supabase/evidence.js`, `assets/js/supabase/incidents.js` y `assets/js/supabase/router.js`: hashes/conteos para fotos nuevas, consultas controladas de incidencias y endpoints de gestión ROOT con permiso verificado en el router. **Estas son librerías JavaScript ejecutadas en el navegador; NO son migraciones SQL, RPC nuevas, Edge, Cron ni secretos.** El flag `PARKING_LAST_SCAN_RPC_ENABLED` permanece desactivado en la página PRO. Las capacidades del backend compartido ya existentes se reutilizan.

Inspeccionada previamente la sección de `downloadIncidentPdf` del router: conserva la autorización y llamada `download-official-pdf`; `scanQr` y `closeIncident` siguen las mismas rutas. `admin/incidents.js` de PRO se mantiene intacto para generar/subir PDF al cerrar y preparar explícitamente el oficial desde el botón. Integración de la UI ROOT, panel correo y diferencias PDF de PRE siguen pendientes de revisión. No GO ni merge.

## Avance: detalle de vivienda e índice de propietario

Integrada de PRE la presentación del índice de **cartera de viviendas actuales** en `assets/js/admin/advanced.js`: una vivienda alinea índices; varias viviendas combinan incidencias únicas sin inferir responsable al hecho. Reutiliza el helper y adaptador cliente ya migrados. Se conserva la configuración existente de PRO y **se excluye expresamente el panel ROOT de pruebas de correo**, que podría ofrecer acciones de envío y requiere autorización separada. Bundle sincronizado. No se modifica la puntuación persistida ni el backend.

## Integración frontend de incidencias — preservación explícita de PDF PRO

Se integra `assets/js/admin/incidents.js` basado en PRE para disponer de los últimos cambios de cartera, asociación de matrículas, último QR vs búsqueda y mantenimiento de incidencias ROOT. **Se han sustituido explícitamente los siguientes tramos con el código PRODUCTIVO preexistente de PRO:** `generateIncidentPdf`, `uploadIncidentCloseReports`, el bloque de cierre con generación/subida y el botón de preparación/descarga del PDF final. También se conserva el helper autenticado de lectura del PDF de PRO. El único renderer alternativo `admin/incident-pdf-renderer.js` de PRE NO se incorpora porque crearía una segunda vía documental.

Guardas estáticas previas al commit: se exige `uploadIncidentCloseReports` exactamente 3 referencias (definición + cierre + preparación manual), las dos llamadas operativas de PRO, acceso a helper PDF del propietario y ausencia de `renderOfficialIncidentPdf` externo. Se regenera `assets/js/app.bundle.js` sustituyendo el módulo fuente completo para mantenerlo reproducible. **CI/E2E del nuevo HEAD quedan pendientes; no es una validación de cierre real ni un GO para producción.** No se reescriben documentos históricos ni se modifica Supabase.

## Gate adicional para promoción integral

El test `tools/preprod-tests/pro-owner-swap-stage1.test.mjs` ahora exige también: integridad SHA/conteo de fotografías entre adaptadores, RPC ROOT en router, circuito de descarga autenticada, interfaz ROOT de incidencias, puntuación de cartera, manual ES/EN e ilustraciones, y **ausencia del renderer PDF alternativo y panel de pruebas operativas de correo**. El generador oficial de PRO continúa protegido por comprobaciones preexistentes del cierre y preparación. Estos son checks estáticos, no validación manual de datos/roles/entrega; requieren CI en verde del HEAD actualizado.
