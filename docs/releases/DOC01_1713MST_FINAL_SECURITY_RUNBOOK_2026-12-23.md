# DOC-01 — Gate final de instalación y ejecución puntual: 1713MST

## Alcance inmutable
- Incidencia `bfbabee0-8795-410b-b934-af9264896cf3` (1713MST); despacho `b55f9540-50a6-4278-89b1-ce69739b6164`.
- El PDF canónico de Storage y la descarga de ROOT coincidieron en SHA-256, 533.548 bytes; su fotografía y snapshot sellado también se comprobaron. **No publicar la huella privada en este repositorio público**.
- Falta el objeto de evento `closing-<dispatch>.pdf` y `attachment_path` sigue vacío en la última auditoría. El mensaje de correo ya consta como enviado y **no debe reenviarse**.
- No tocar F07.1 (ambos switches OFF), archivos F11.4, puntuación, incidente, estados ni fechas.

## Revisión de seguridad realizada
1. El PR #284 compiló/probó el RPC con PostgreSQL 16 desechable: autorización, cierre, snapshot, idempotencia, rollback, concurrencia.
2. El PR #285 preparó el adaptador de Storage; el #286 el preflight de fuentes SQL y hashes.
3. **Bloqueo encontrado y corregido ahora:** el adaptador intentaba llamar `schema('private').rpc` vía PostgREST y el preflight consultar una tabla privada vía PostgREST. El esquema `private` no debe exponerse. El preflight usa la función `public.parking_f11_4_has_archived_closure(uuid)` ya creada y concedida exclusivamente a `service_role`; la vinculación depende de un ejecutor **PostgreSQL directo** inyectado. No se crea wrapper HTTP ni se amplían privilegios.
4. El preflight sigue siendo una **biblioteca**, no un comando operativo que por sí mismo pruebe una sesión ROOT auténtica. La respuesta ROOT del inspector debe obtenerse desde la Edge desplegada (v163) bajo una sesión ROOT real, y su procedencia debe verificarse por el operador. Los tests con fixtures no certifican el entorno real.
5. Storage + SQL **no es transacción distribuida**. Si la copia se completa pero falla la vinculación, puede quedar archivo huérfano; registrar su existencia y SHA, jamás borrarlo o sobrescribirlo de oficio.

## Orden único de operación; NO ejecutarlo todavía

**Fase A — aprobación de instalación (acción distinta de fusionar Git):**
- Revisar con un segundo operador el SQL `tools/doc01/STAGED_NOT_FOR_MIGRATIONS_1713mst_atomic_binding.sql` y su hash de commit exacto.
- Confirmar el `project-ref` de la base compartida y la política de permisos. Nunca aplicar `supabase db push` ni copiar las 16 migraciones históricas.
- Ejecutar, solo tras autorización explícita, una versión de instalación del RPC sin el envoltorio `BEGIN/ROLLBACK`, bajo una transacción SQL controlada con comprobación previa/posterior de definición y grants. El script en el repo contiene deliberadamente `ROLLBACK`; ejecutarlo tal cual **no instala nada**.
- Verificar con catálogo que `private.parking_doc01_bind_1713mst_event` existe y que `anon/authenticated` carecen de EXECUTE. No exponer `private` en la lista de esquemas API.

**Fase B — aprobación distinta de reparación documental:**
- Releer el cierre y despacho actual, una única fila, snapshot v1, ausencia F11.4 y de archivos de evento; fallar si cambió el estado.
- Obtener la inspección ROOT genuine `inspect-doc01-1713mst-readonly`; calcular en el servidor Storage el SHA de los bytes del canónico y de todas las fotos, corroborar con la huella del archivo descargado.
- Copiar **esos mismos bytes** al nombre de evento con `upsert:false` y tipo `application/pdf`; comprobar SHA-256 del objeto de destino descargado y que el original no cambió.
- Solo entonces invocar **la función private mediante conexión PostgreSQL directa**, con el identificador de comunidad, ruta exacta de evento, SHA y una referencia de aprobación independiente; link y registro audit_log ocurren dentro de una única transacción.
- Releer PDF de ambos objetos, `attachment_path`, `audit_log`, `state` sent, `release_state` approved, `sent_at`, `attempts`, snapshot, cierre, puntuación y los 3 F11.4 intactos. Prohibido enviar/reemitir mails.
- Si cualquier paso falla, **STOP**; documentar si quedó un objeto huérfano y no ejecutar arreglos improvisados.

## Gates para aprobación humana
- **Aprobación 1:** instalación del RPC privado en el Supabase compartido. Todavía no otorgada.
- **Aprobación 2:** copia inmutable y vinculación auditada de 1713MST sobre Storage/DB. Todavía no otorgada.
- La fusión de este PR valida diseño, tests y runbook; **NO autoriza ninguna de las dos acciones anteriores**.

## Criterio final
Se considerará DOC-01 1713MST resuelto solo si el despacho apunta al PDF específico del evento, su SHA coincide con el original, existe una auditoría, no hay nuevo correo y todo lo demás sigue intacto. No afirmar que el PDF se adjuntó al correo enviado anteriormente.
