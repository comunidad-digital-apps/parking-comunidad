> **ACTUALIZACIÓN DE VIGENCIA — 14/12/2026, posterior al PR #161.** Este archivo conserva el **corte histórico anterior a F01–F05** y no debe usarse como único estado operativo. La fuente de verdad documental vigente es [**PRO: índice y evidencias**](production/README.md) (commit `main@85238ad2`, Deploy [#49301683293](https://github.com/floresderiviera/parking-comunidad/actions/runs/49301683293) y Smoke [#49301905145](https://github.com/floresderiviera/parking-comunidad/actions/runs/49301905145), ambos SUCCESS). F01/F02 fusionados mediante PR #156; F03/F04/F05 mediante PR #161; operador confirma correcto en PRO. **Este documento histórico contiene cifras y estados de emails relativos al momento en que se redactó**, no una lectura remota actual. Ver [backlog nuevo](production/BACKLOG_PRIORIZADO.md) y [brechas verificables](production/VALIDACION_Y_BRECHAS.md).

---

# Estado operativo QR Parking Comunidad — 14/12/2026

**Referencia vigente para continuidad y decisiones.** Los documentos de migración de octubre y los informes de release de diciembre conservan el registro histórico de cada etapa; no son instrucciones para repetir el cutover ni aplicar SQL.

## Entornos y publicación

- Repositorio: `floresderiviera/parking-comunidad`.
- PRE: GitHub Pages `/parking-comunidad/preproduccion/`, fuente `supabase-poc`.
- PRO: GitHub Pages `/parking-comunidad/`, fuente `main`.
- Supabase: backend compartido entre PRE y PRO. **No asumir aislamiento de datos, migraciones, RPC o Edge Functions.**
- PRO `main@f6c679dc8c2d51cb6aeea07acf57424f575e8b3b` (14/12/2026; PR #151).
- PR #146 fusionado: promoción frontend PRE→PRO y renderer PDF canónico, conservando el circuito oficial de almacenamiento y descarga autenticada de PRO.
- PR #147 fusionado: corrección de `vite.config.mjs`, incorporando `incident-pdf-renderer.js` al bundle Vite. Deployment `49247089318` y Smoke Pages `49247197462`: **success**.
- Se ha comprobado con el operador que se ven correctamente el último QR real frente a la búsqueda por matrícula y las principales funcionalidades de propietarios/administración/CONTROL. No afirmar que esto sustituye una campaña E2E exhaustiva de roles/RLS.

## PDF e incidencias

- PDF provisional: dos ejemplares de la misma incidencia contrastados PRE/PRO, misma presentación y datos; diferente hora de generación.
- PDF final cerrado: dos ejemplares de la misma incidencia contrastados PRE/PRO, mismo contenido. Es una **muestra**, no certificación de todo el histórico.
- PDF oficial de cierre, archivo histórico, acceso autenticado y enlaces: preservar los contratos existentes de PRO. No regenerar masivamente ni reescribir PDFs oficiales.
- Comentarios de creación/seguimiento/cierre: **opcionales**, según comprobación funcional del operador.
- Fotografías por creación y seguimiento: interfaz limitada a **máximo 5 por operación**; backend **sin límite superior de cinco** según comportamiento confirmado por el operador. No presentar esto como validación SQL remota.
- Mantener la regla funcional de fotografía obligatoria en seguimiento, pendiente de acreditar de forma autónoma a nivel RPC antes de modificar SQL.
- Presentación opcional pendiente: en informes sin vivienda aparece `—`; valorar `No identificada` para informes nuevos si se aprueba, sin modificar los almacenados.

## Resend: operación y backlog histórico

- Los correos automáticos actuales están saliendo, confirmado por el operador y por el estado `sent`/`provider_message_id` de `parking_notification_dispatch`.
- La consulta compartida el 14/12/2026 indicó: **79** envíos marcados `sent` con ID de proveedor; por origen: `live` 42, `recovery` 6, `reviewed_correction` 2, `reviewed_open` 29. Aceptación por proveedor no equivale por sí sola a entrega final en buzón.
- `parking_recovery_queue` no devolvió filas en la consulta del operador.
- `recovery`: 6 enviados y 5 `held/pending`; **no liberar los retenidos**.
- `reviewed_open`: 29 enviados, 4 obsoletos y 1 `failed` para matrícula `6610MGS` con `MANUAL_RECONCILIATION_REQUIRED` / HTTP 520. No reintentar sin aclarar si Resend aceptó el mensaje.
- `reviewed_correction`: 2 enviados.
- `live` histórico: 19 `incident.closed` `approved/pending`, cero intentos; **decisión explícita del operador: NO enviar esos cierres antiguos**. No cambiar estados ni liberar colas por esta decisión documental.
- Otra creación histórica `7396KRH` está `approved/pending` pero la incidencia ya está cerrada: no enviar creación retrospectiva sin revisión explícita.
- `live`: 2 cierres `held/pending` y 3 creaciones obsoletas; no liberarlos. Informe semanal del 14/12: 1 `sent`.
- `parking_notification_outbox` es un circuito histórico distinto: un resumen anterior mostró 164 pendientes y 139 obsoletos. **No equiparar** estos registros a mensajes que deban reintentarse por Resend.
- No enviar pruebas por ADMIN. Los controles de prueba, cuando existan y estén habilitados, deben ser exclusivos de ROOT. No activar envíos históricos ni modificar Resend/Cron sin aprobación.

## Estado de SQL

- PR #148 `fix/optional-incident-comments-sql-20261214` está **DRAFT, abierto, no fusionado**.
- La rama de recuperación original tenía errores SQL y pruebas defectuosas. El PR #148 preparó una versión corregida, pero **no se ha probado sobre PostgreSQL/Supabase local ni comparado íntegramente con las definiciones RPC remotas actuales**.
- Como el operador confirma que comentarios opcionales y fotos ya funcionan, no se ha demostrado una necesidad de aplicar la migración. **No fusionar ni ejecutar SQL de #148.** Primero comparar funciones actuales en remoto mediante consultas de solo lectura y determinar si corresponde cerrar el PR como redundante.
- La fuente de verdad del SQL activo es el Supabase remoto; GitHub por sí solo no confirma qué migraciones se aplicaron.

## Publicación y validación posterior — 14/12/2026

- PR #149 fusionado: cierre documental de la primera integración PRE → PRO.
- PR #150 fusionado en `supabase-poc`: mejora de fotografías en «Registrar seguimiento» con cámara, galería, acumulación de hasta cinco por operación, miniaturas y eliminación individual. HEAD del PR `041ea2807c3fa46dd8716da30b4911219d5c1f37`; CI aislado run `49255005485`: **success**. Deploy PRE run `49255475859`: **success**.
- PR #151 fusionado en `main`: misma experiencia de fotografías y corrección de paridad de la cadena ES/EN. HEAD del PR `9c5b0827caaa9504b974978c29545e0932058c08`, merge `f6c679dc8c2d51cb6aeea07acf57424f575e8b3b`. Runs `49256051535` y `49256051516`: **success**; Deploy PRO `49256258231` y Smoke Pages `49256419782`: **success**.
- El operador confirmó funcionamiento correcto en PRE y PRO. No equiparar estas pruebas con una auditoría E2E exhaustiva de roles y seguridad.
- Se preservan las fotografías anteriores; la selección/subida por sí sola no debe crear seguimientos. La comprobación de objetos de Storage huérfanos por eliminación o cancelación queda pendiente.
- Manuales vigentes ES/EN: actualizada la sección 13 con el flujo de fotografías. Las imágenes existentes siguen siendo ilustrativas. La revisión visual integral permanece pendiente.
- Backlog único y criterios de aceptación: `docs/BACKLOG_CONSOLIDADO_2026-12-14.md`. **F03/F04/F05 ya existen**; exclusivamente revisar y mejorar, no duplicar.

## Pendientes acotados

1. Cerrar administrativamente PR #148 si se acredita que es innecesario; no hay autorización para fusionarlo.
2. Mantener el error `6610MGS` en conciliación manual, sin reintento; respetar retenciones y cierres históricos sin envío.
3. Revisar manuales ES/EN y sus ilustraciones orientativas frente a la interfaz actual. Ya existen visor web, fuentes Markdown y archivos PDF/DOCX históricos; **no duplicar manuales** ni presentar SVG como capturas reales.
4. Si el operador lo aprueba, mejorar etiqueta de vivienda desconocida en PDF futuro.
5. Para cierre técnico completo, documentar por separado cualquier validación E2E de seguridad/roles/backups pendiente; no inventar evidencias.

## Fuentes y referencias

- `MIGRATION_STATUS.md`: cronología inicial de migración; leer junto a este documento.
- `docs/FINAL_MIGRATION_VALIDATION.md`: reconciliación de octubre, **no snapshot actual**.
- `docs/releases/PRE_TO_PRO_STAGE1_2026-12-12.md`: historial de preparación del PR #146; sus avisos `DRAFT / NO MERGE` corresponden a **etapas previas al merge**.
- `docs/user-manual/README.md`: visor, contenidos vigentes y archivo histórico de PDF/DOCX.
- `docs/EMAIL_POLICY_MANUAL_ONLY.md`: política temporal antigua; consultar el bloque Resend de este documento para el estado actual.
- GitHub Actions: `https://github.com/floresderiviera/parking-comunidad/actions/runs/49247089318`, `https://github.com/floresderiviera/parking-comunidad/actions/runs/49247197462`.

**Control de cambios de esta actualización:** solo documentación. No afecta al despliegue, correo, SQL, datos ni seguridad.

## Atribución funcional ROOT en incidencias/seguimientos — 16/12/2026

**REMOTO informado por operador:** la función `private.parking_incident_actor(uuid)` se sustituyó directamente en el único Supabase de PRE/PRO para registrar el único CONTROL activo de la comunidad cuyo email coincide con el login visible de ROOT. Los usuarios autenticados no ROOT conservan su propio UUID de membresía. No se fusionaron cuentas Auth. El mapeo devolvió una sola correspondencia válida. Se regularizaron exactamente **70 incidencias y 74 seguimientos** históricos del 01–16/12 (hora Madrid), con 0 `created_by` sin autor en las comprobaciones; otros usuarios conservaron sus registros. **No repetir el backfill.**

**CÓDIGO versionado en PR selectivo:** `supabase/migrations/20261216173000_root_incident_followup_actor_control.sql`, con test pgTAP `supabase/tests/042_root_incident_followup_actor_control.sql`. No contiene updates históricos. La función también es utilizada por rutas de cierre (`closed_by`, `resolved_by`); validar dichos consumidores, no asumir que solo afecta a altas. Este es un cambio exclusivamente SQL/documentación, **no** promoción general de PRE a PRO.

**Pendiente:** prueba autenticada de alta y seguimiento ROOT posteriores al cambio, verificación de cierres/solicitudes, reconciliar historial de migraciones remotas antes de cualquier nuevo despliegue. PRE y PRO comparten base: **no ejecutar `db push` ni SQL manual al fusionar**. El estado SQL remoto no queda demostrado solo por GitHub; la evidencia procede de consultas comunicadas por el operador. Los totales del Excel por día necesitan una exportación posterior, pues se observó pasar de 144 a 145 seguimientos.
