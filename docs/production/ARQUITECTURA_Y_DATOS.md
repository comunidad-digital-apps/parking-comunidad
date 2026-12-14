# Arquitectura, datos y dependencias de PRO

## Topología observada

```text
GitHub Pages — PRO (/parking-comunidad/, fuente main)
  index.html + CSS + app.bundle.js (14 módulos concatenados)
  supabase/entry.js (módulo ESM / adapter)
  scanner/ (lector QR autónomo)
                  |
             Supabase Auth
                  |
        Supabase PostgreSQL + RLS
     [viviendas, vehículos, QR, eventos,
      incidencias, seguimientos, solicitudes,
      auditoría, versiones de reglas]
                  |
       Edge Functions / Storage privado
                  |
     Informes PDF/XLSX y notificaciones
```

**PRE** se publica en `/parking-comunidad/preproduccion/` desde `supabase-poc`; la fuente frontend es distinta, pero **ambos entornos usan el mismo Supabase remoto**. No hacer pruebas con escrituras ficticias en PRE como si hubiera base aislada.

## Frontend y compilación
- `.github/workflows/deploy-pages.yml` obtiene `main` y `supabase-poc`, construye sus frontends por separado y publica un único artefacto Pages con carpetas PRO y PRE.
- `tools/frontend/build-bundle.mjs` concatena 14 módulos fuente en `assets/js/app.bundle.js`; `vite.config.mjs` y `npm run build:vite` producen los assets servidos. El bundle debe concordar con la fuente real de `main`, nunca copiar íntegramente el de PRE.
- `assets/js/auth-navigation.js`: sesión, menú, perfil activo, enlaces de incidencias/solicitudes y manual; `assets/js/core.js`: helpers comunes; `assets/js/admin/`, `owner/`, `control/`: pantallas.
- `assets/js/supabase/entry.js` y `router.js`: capa de acciones; los módulos del mismo directorio invocan Supabase mediante sesión y comprobaciones. No se debe trasladar lógica privilegiada a JS público.
- `scanner/` emplea lector independiente y vuelve con token QR o modo búsqueda; `assets/js/supabase/control.js` diferencia `QR` de `MATRICULA`.

## Modelo de entidades conocido por código
| Dominio | Tablas o recursos referenciados |
|---|---|
| Comunidad y acceso | `communities`, `community_members`, `profiles`, `community_settings`; Supabase Auth |
| Parking | `dwellings`, `vehicles`, `temporary_periods` |
| Incidencias | `incidents`, `incident_followups`, `file_objects`, `audit_log` |
| Control | `qr_controls`, `plate_controls`; RPC `resolve_parking_control` |
| Solicitudes | `requests` y RPC de creación/resolución |
| Índice | `compliance_rule_versions`, snapshot de deducción por incidencia; RPC de lectura y edición de reglas |
| Documentos/notificaciones | `parking_weekly_reports`, `parking_notification_outbox`, otras colas de dispatch/Resend mencionadas en el historial operativo; Storage privado |

**Advertencia de inventario:** son referencias en código/migraciones, **no una certificación de esquema** remoto, tablas, índices, políticas RLS o estado de migraciones aplicadas. El `main` versionado contiene una secuencia histórica de migraciones que no necesariamente incluye todos los cambios remotos operados en diciembre.

## Operaciones de backend identificadas
- Acceso: `resolve_parking_control` (kind QR / MATRICULA), `incident_last_control_times_for_ids` por lotes si está instalada.
- Incidencias: listado, creación, seguimiento con fotografía, cierre, PDF, corrección/unificación ROOT mediante RPC protegida.
- Propietario: `ownerBundle`, solicitudes, temporales, asignación/liberación e intercambio de plazas y renovación QR.
- Administración: configuración, índice, auditoría, importación controlada, Excel semanal, mantenimiento del sistema y controles de backup.
- Edge Functions versionadas en `main`: `parking-admin`, `parking-notifications`, `parking-backup`, `legacy-auth-migrate`. La disponibilidad y **versión desplegada** de cada una requieren contraste remoto. No debe inferirse funcionamiento por la sola presencia en GitHub.

## Notificaciones: discrepancia de fuentes que no se debe ocultar
El archivo `main:supabase/functions/parking-notifications/index.ts` contiene `OPERATIONAL_EMAILS_DISABLED = true` para su **circuito histórico de outbox/Gmail**. La documentación operativa del 14/12 registra mensajes efectivamente aceptados por proveedor Resend en `parking_notification_dispatch`, con cola y políticas posteriores. Son **circuitos/versiones diferentes**. No concluir que los correos actuales estén desactivados ni que el archivo de `main` sea la Edge remota activa. Hacer inventario remoto read-only de versión, Cron y colas antes de modificar notificaciones.

## QR, atribución y puntuación
- Una matrícula registrada con posterioridad puede aparecer como **coincidencia actual**; no prueba retrospectivamente vivienda ni propietario en el momento del hecho. El cliente conserva `responsible_at_event_user_id` y datos del hecho.
- El QR leído identifica un evento real de QR; una búsqueda por matrícula no lo sustituye. Los tiempos se presentan por separado en `assets/js/supabase/incidents.js`.
- El índice actual emplea `assets/js/compliance.js` y snapshots cerrados. No activar propuesta v2 de PR #10 sin reglas, paridad JS/SQL y política histórica aprobadas.

## Seguridad y alcance
- ROOT es identidad técnica especial; `ADMIN`, `CONTROL`, `PROPIETARIO` son perfiles de interfaz. RLS y autorizaciones de funciones deben validarse con sesiones reales.
- Fotografías, PDF e informes requieren revisar permisos y rutas de Storage. No presentar enlaces de descarga como públicos por defecto.
- Apps Script/Sheet y puente legado permanecen como dependencias con historia propia. Su presencia en código no autoriza cutover, reimportación ni cambio de URL/QR físico.

## Manual visible
`assets/js/auth-navigation.js` apunta al visor **raíz** `docs/user-manual/manual.html?lang=es|en`. El workflow actual publica esa ruta desde `main`, junto con su Markdown; publica la copia PRE en `/preproduccion/docs/user-manual/`. La afirmación histórica de «manual raíz siempre tomado de PRE» en `docs/user-manual/README.md` debe considerarse superada por el workflow actual. Los PDF/DOCX del repositorio son archivo y **no** el manual web vigente.
