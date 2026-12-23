# Auditoría efectiva de promoción PRE → PRO — 23/12/2026

**Repositorio:** `comunidad-digital-apps/parking-comunidad`  
**PRE:** `supabase-poc` @ `a6498fd47dbf30e54e8e1cbe5bc98fc3a0d317e3`  
**PRO:** `main` @ `e455597fc8ce0cab5652a8d21f6b83df17819c20`  
**Alcance:** comparación GitHub **solo lectura**; no hay merge, deploy, SQL, correos ni activaciones. GitHub Pages diferencia `/preproduccion` y la raíz PRO; **ambos comparten el mismo Supabase remoto**.

## Método y limitaciones

- Se compararon `GET /branches`, `GET /compare/main...supabase-poc`, y los árboles Git de ambas ramas (`git/trees/<ref>?recursive=1`), y se inspeccionaron archivos y tests concretos. Los blobs se compararon por SHA de Git.
- Las historias **divergen**: PRE tiene 222 commits por delante y 34 por detrás de main. **No** autoriza merge directo.
- La API de comparación devolvió **300 archivos truncados por el límite de la respuesta de diff**. Los árboles Git completos no estaban truncados y permitieron el inventario real.
- Inventario de diferencias en el árbol: **PRE-only** 298 archivos (89 docs, 143 tests/herramientas, 43 migraciones, 19 auxiliares Edge, 1 frontend y 3 otros); **PRO-only** 29 archivos (16 docs, 11 tests/herramientas, 2 workflows); **mismo path y blob diferente** 52 (14 frontend, 2 Edge, 15 tests/herramientas, 13 docs, 8 otros). Estos **conteos de archivos no equivalen a funcionalidades pendientes**.
- No se ejecutó prueba autenticada de navegador ni se comprobó el resultado de despliegue PRO. Los marcadores de código y pruebas existentes muestran paridad parcial, **no sustituyen QA funcional**.

## Ya presente en main: NO duplicar ni sobrescribir

| Dominio | Evidencia verificable en `main` | Decisión |
|---|---|---|
| F09 QR no disponible y atribución F11 | Merge `#234`, código y contrato `pro-f09-f11-dossier-release.test.mjs` | No volver a promover como funcionalidad nueva. |
| F10 acción/comentario obligatorios y F11 mantenimiento ADMIN/ROOT | Merge `#249`; test `pro-f10-f11-f062-parity.test.mjs` | Conservar implementación y permisos. |
| F06.2 propuesta y cierre **manual** | Test `pro-f10-f11-f062-parity.test.mjs` | No confundir con autocierre F07.1. |
| Selectores Situación y Causa en Corregir | Merge `#250`, `pro-f11-maintenance-situation-cause-selectors.test.mjs` | **Regresión crítica:** preservar selectores, opciones históricas y entrada personalizada. |
| F11.2 retractados y explicación de expedientes | Merges `#251`, `#252` | No sustituir con fichero PRE sin reconciliación. |
| Historial de matrículas del propietario | Merge `#253` | Mantener alcance de autorización y navegación. |
| Detalle de incidencias del propietario | Merge `#211`; `pro-owner-authorized-incident-history.test.mjs` | Mantener privacidad de actores y evidencias. |
| PDFs oficiales de cierre desde backend | Merge `#210`; `tools/doc01/audit_*READONLY.sql` y merges `#254`, `#255` | No reconstruir PDF histórico ni reemplazar canónico. |

## Diferencias efectivas que sí requieren decisión de promoción

### Bloque A — F07.1 configuración/indicación visual (candidato a PR frontend selectivo)

**PRE presente / PRO ausente** en:
- `assets/js/supabase/settings.js`: `IncidenciaAutoRegularizacionQRActiva`, `IncidenciaAutoRegularizacionVehiculoActiva`, `IncidenciaPlazoPropuestaActiva`, `IncidenciaPlazoPropuestaDias`, validación de plazo 1–90 días.
- `assets/js/admin/advanced.js`: controles y etiquetas de identidad/regularización.
- `assets/js/i18n.js`: `qrAutoRegularizationLabel`, `vehicleAutoRegularizationLabel`, `deadlineConfigDays` y textos asociados.
- `assets/js/admin/incidents.js`: propuesta visual F07.1 **sin cierre automático** y exclusión de los tres episodios F11.4 archivados.
- `assets/js/app.bundle.js`: bundle derivado; regenerarlo con la herramienta de `main`, nunca copiarlo a ciegas.

**Bloqueo de seguridad:** QR y vehículos están **OFF** en la única base compartida; portarlos podría exponer un interruptor capaz de activarlos en PRO. Antes de promover, demostrar QA con ambos OFF y acordar autorización/UX del control de activación. No activarlos en la promoción. Usar PR mínimo y conservar los selectores de Situación/Causa de PRO.

### Bloque B — Paridad de código fuente Edge y documentación operativa (candidato a PR separado, NO a deploy)

- `supabase/functions/parking-notifications/index.ts` es diferente; **PRE tiene** `inspect-doc01-1713mst-readonly`, protección F11.4 y lógica F11.3 que **no aparecen en main**.
- Hay 19 módulos auxiliares `supabase/functions/parking-notifications/*.ts` presentes solo en PRE (incluidos `official-event-pdf-server.ts`, `grouped-official-document-preparer.ts`, `official-pdf-readonly-inspector.ts`).
- La Edge Function `parking-notifications` **v160 ya se desplegó al Supabase compartido** desde PRE y la inspección ROOT 1713MST dio `METADATA_ONLY_MATCH`. **No redeplegar** al hacer PR de repositorio.
- Falta el PDF específico de evento de **1713MST** y su enlace (documento canónico intacto); **1234ABC** es un caso de prueba. Registrar como seguimiento documental independiente; sin regeneración ni reenvíos.

### Bloque C — Migraciones y pruebas SQL compartidas (sólo inventario, sin ejecutar)

- PRE tiene **43 archivos de migraciones que main no posee**. No copiar en masa: el Supabase **es el mismo** para PRE y PRO, algunas ya fueron ejecutadas desde SQL Editor.
- **F07.1** (`20261223170000`, `20261223173000`, `20261223180000`, `20261223181000`) está **instalado, reparado en historial remoto y auditado 4/4**, ambos interruptores OFF y sin cierres automáticos registrados.
- Las otras discrepancias antiguas de historial siguen pendientes de auditoría por versión, **sin autorización para reparar masivamente**.
- Los SQL F11.4 y la conservación inmutable de `7008MSC`, `84MSTL`, `3265NKS` no deben reejecutarse ni reabrir/cerrar casos. Separar las pruebas/referencias versionadas del mecanismo de despliegue de migraciones.

## Secuencia mínima recomendada de PRs

1. **PR F07.1 frontend selectivo → main:** portar solo settings, textos y propuesta visual relevantes con feature OFF, conservando selectores F11 de `#250` y tests de PRO. Ejecutar `npm test`, `check:frontend`, `build:vite`, tests de `pro-f10-f11-f062-parity`, `pro-f11-maintenance-situation-cause-selectors`, `pro-f09-f11-dossier-release` y smoke PRE/PRO. **No merge automático.**
2. **PR Edge source parity → main:** introducir los módulos y handlers necesarios de `parking-notifications` tras diff de lógica/seguridad con `main`; no tocar configuraciones de Resend, secretos, orígenes, permisos ni redeplegar Edge. Tests offline incluidos.
3. **PR archivo/operación SQL → main:** clasificar cada migración PRE-only como instalada/no instalada/obsoleta/no autorizada; trasladar documentación y tests sólo tras separar ejecución futura. **No usar `supabase db push` ni fusionar ramas globalmente.**
4. **Gate final PRO:** QA por roles ROOT/ADMIN/CONTROL/PROPIETARIO, creación/seguimiento/cierre/selector situación-causa, QR autorizado sin autocierre (OFF), registro sin autocierre, PDF oficial, privacidad, navegación propietario. Aprobación del usuario antes de merge/deploy. El próximo paso no es habilitar F07.1.

## Evidencia / consultas

- [Comparar árboles y commits GitHub](https://github.com/comunidad-digital-apps/parking-comunidad/compare/e455597fc8ce0cab5652a8d21f6b83df17819c20...a6498fd47dbf30e54e8e1cbe5bc98fc3a0d317e3)
- [Implementación PRO selectores F11 `#250`](https://github.com/comunidad-digital-apps/parking-comunidad/pull/250)
- [Implementación PRO F10/F11/F06.2 `#249`](https://github.com/comunidad-digital-apps/parking-comunidad/pull/249)
- [Implementación PRE F07.1 `#258`](https://github.com/comunidad-digital-apps/parking-comunidad/pull/258)
- [Documentación PRE de auditoría remota F07.1](https://github.com/comunidad-digital-apps/parking-comunidad/blob/a6498fd47dbf30e54e8e1cbe5bc98fc3a0d317e3/docs/F07_1_SHARED_SUPABASE_READONLY_AUDIT_2026-12-23.md)

**Nunca** promover `supabase-poc` a `main` mediante un merge indiscriminado ni suplantar archivos completos sin diff, porque PRO tiene cambios propios que PRE no hereda.
