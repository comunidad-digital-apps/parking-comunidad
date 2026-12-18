# QR Parking Comunidad — documentación de la versión PRO

**Corte documental:** 14 de diciembre de 2026. **Frontend PRO:** release #161 (commit `85238ad2`); **dossier:** PR #162 ya fusionado (commit `main@b352da93`). El backlog T01/T05 se documenta en un PR separado sin cambios de aplicación.

## Lectura en orden
1. [Inventario funcional y perfiles](INVENTARIO_FUNCIONAL.md) — qué ofrece el frontend de PRO.
2. [Arquitectura, datos e integraciones](ARQUITECTURA_Y_DATOS.md) — componentes y límites de la evidencia.
3. [Operación, despliegues y recuperación](OPERACION_Y_RECUPERACION.md) — procedimientos y protecciones.
4. [Matriz de validación y brechas](VALIDACION_Y_BRECHAS.md) — comprobado, comunicado y pendiente.
5. [Backlog depurado](BACKLOG_PRIORIZADO.md) — iniciativas que valen la pena y las que no.
6. [Diseño F06/F07](DISENO_F06_F07.md) — regularización, avisos, comentarios, puntuación y resoluciones.
7. [Decisión sobre PR abiertos](DECISION_PR_ABIERTOS.md) — estados y cierres propuestos.
8. [Rendimiento y simplificación](RENDIMIENTO_SIMPLIFICACION.md) — nueva línea T05: datos observados, hipótesis y fases de medición.

## Versión y evidencias
| Elemento | Evidencia verificable | Alcance |
|---|---|---|
| Frontend PRO | rama `main` en commit `85238ad2`, merge PR [#161](https://github.com/comunidad-digital-apps/parking-comunidad/pull/161) | Fuente publicada desde GitHub Pages |
| Deploy | [GitHub Actions #49301683293](https://github.com/comunidad-digital-apps/parking-comunidad/actions/runs/49301683293): SUCCESS | Construcción, artefactos y publicación |
| Smoke público | [#49301905145](https://github.com/comunidad-digital-apps/parking-comunidad/actions/runs/49301905145): SUCCESS | HTTP, enlaces del frontend, scanner y rutas públicas PRE/PRO |
| Validación de operador | Confirmación funcional F01–F05 en la conversación de 14/12/2026 | No equivale a una auditoría E2E de seguridad |
| PRE | `supabase-poc@f4090409075a0a0ffa158b3ec61c399d38ca7205` | Fuente separada del frontend, **mismo backend Supabase** |

**URLs:** [PRO](https://comunidad-digital-apps.github.io/parking-comunidad/) · [PRE](https://comunidad-digital-apps.github.io/parking-comunidad/preproduccion/) · [manual ES](https://comunidad-digital-apps.github.io/parking-comunidad/docs/user-manual/manual.html?lang=es) · [manual EN](https://comunidad-digital-apps.github.io/parking-comunidad/docs/user-manual/manual.html?lang=en).

## Qué significa «está en PRO»
- **Código frontend publicado:** contrastado con `main`, el workflow de Pages y su ejecución SUCCESS.
- **Función disponible en UI:** sustentada por el código de la rama y por la comprobación manual cuando se indica.
- **Backend operativo:** no se deduce de los archivos SQL, las Edge Functions versionadas ni del estado de una PR. PRE y PRO consultan un único Supabase remoto; para certificar funciones, Cron, RLS o secretos hace falta un inventario **de solo lectura** de ese entorno.
- **Envío aceptado por proveedor:** no equivale a recepción definitiva en buzón; nunca reenviar históricos sin conciliación.

## Condiciones no negociables
No fusionar `supabase-poc` íntegra ni el PR #125; no ejecutar `db push`, migraciones, cambios de Auth/Storage/Cron, activar workers, generar históricos o enviar/reintentar correos como parte de una corrección documental. Proteger PDFs oficiales de cierre y evidencia histórica; no sobrescribirlos. PRs separados y pruebas antes de promover a PRO.

## Fuentes de verdad
- **Frontend:** `index.html`, `scanner/`, `assets/js/`, `assets/css/` y `.github/workflows/deploy-pages.yml` de `main`.
- **Reglas operativas conocidas:** `docs/PROJECT_STATUS_2026-12-14.md` y `docs/BACKLOG_CONSOLIDADO_2026-12-14.md` son **cortes históricos**, parcialmente desactualizados después de los PR #156–#161. Este índice y sus anexos los complementan y prevalecen para estado de frontend y backlog a fecha de corte.
- **Manual de usuario vigente:** los Markdown ES/EN publicados mediante `docs/user-manual/manual.html`. PDF/DOCX del repositorio son archivo histórico.
- **Supabase remoto:** es la única prueba del SQL y Edge realmente instalados; no se ha auditado desde esta tarea.

## Atribución funcional ROOT en incidencias/seguimientos — 16/12/2026

**REMOTO informado por operador:** la función `private.parking_incident_actor(uuid)` se sustituyó directamente en el único Supabase de PRE/PRO para registrar el único CONTROL activo de la comunidad cuyo email coincide con el login visible de ROOT. Los usuarios autenticados no ROOT conservan su propio UUID de membresía. No se fusionaron cuentas Auth. El mapeo devolvió una sola correspondencia válida. Se regularizaron exactamente **70 incidencias y 74 seguimientos** históricos del 01–16/12 (hora Madrid), con 0 `created_by` sin autor en las comprobaciones; otros usuarios conservaron sus registros. **No repetir el backfill.**

**CÓDIGO versionado en PR selectivo:** `supabase/migrations/20261216173000_root_incident_followup_actor_control.sql`, con test pgTAP `supabase/tests/042_root_incident_followup_actor_control.sql`. No contiene updates históricos. La función también es utilizada por rutas de cierre (`closed_by`, `resolved_by`); validar dichos consumidores, no asumir que solo afecta a altas. Este es un cambio exclusivamente SQL/documentación, **no** promoción general de PRE a PRO.

**Pendiente:** prueba autenticada de alta y seguimiento ROOT posteriores al cambio, verificación de cierres/solicitudes, reconciliar historial de migraciones remotas antes de cualquier nuevo despliegue. PRE y PRO comparten base: **no ejecutar `db push` ni SQL manual al fusionar**. El estado SQL remoto no queda demostrado solo por GitHub; la evidencia procede de consultas comunicadas por el operador. Los totales del Excel por día necesitan una exportación posterior, pues se observó pasar de 144 a 145 seguimientos.
