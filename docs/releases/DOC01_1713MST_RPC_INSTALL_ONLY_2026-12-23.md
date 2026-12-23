# DOC-01 1713MST — Instalación RPC solamente (sin vinculación)

La auditoría previa de GitHub detectó un fallo real en el PR #287: **`public.audit_log.entity_id` es UUID** desde `20261028011100_sheet_model_and_import_security.sql`, pero el RPC y fixture usaban texto. Esta entrega corrige el tipo y añade un preflight de esquema. El CI ejecuta el RPC corregido sobre PostgreSQL 16 desechable y no accede al Supabase compartido.

**El usuario autorizó la instalación del RPC privado, pero NO la reparación del PDF.**

Procedimiento de instalación manual una vez PR verde/fusionado:

1. Ejecutar `tools/doc01/1713mst_rpc_INSTALL_PREFLIGHT_READONLY.sql` en SQL Editor de Supabase compartido. Parar si `audit_entity_id_type != uuid`, si cualquier dependencia falta o `already_installed=true`. No ejecutar un segundo despliegue sin revisión.
2. Ejecutar **solo** `tools/doc01/1713mst_rpc_INSTALL_ONLY_REVIEWED.sql` en SQL Editor, desde el commit fusionado y revisado. El archivo usa transacción y contiene `CREATE OR REPLACE FUNCTION private...`, `REVOKE`, `GRANT` y `COMMIT`. No invoca la función.
3. Ejecutar `tools/doc01/1713mst_rpc_INSTALL_POSTCHECK_READONLY.sql`. Debe informar `rpc_exists=true`, `security_definer=true`, `service_role_can_execute=true`, `anon_can_execute=false`, `authenticated_can_execute=false`, `audit_entity_id_type=uuid`.
4. Detenerse, conservar salida de instalación y postcheck y solicitar una **autorización diferente** antes de copiar o vincular cualquier PDF.

No ejecutar `tools/doc01/STAGED_NOT_FOR_MIGRATIONS_1713mst_atomic_binding.sql` como instalador (termina en ROLLBACK), ni usar `supabase db push`. No habilitar el esquema `private` en la API de Supabase; la operación eventual requerirá un ejecutor SQL directo separado. No regenerar el canónico, no enviar correos ni modificar F07.1.

**Importante:** instalar una función SECURITY DEFINER agrega superficie de ejecución; revisar y ejecutar con privilegios administrativos apropiados y mantener grants mínimos. Que el SQL Editor muestre éxito no acredita la reparación documental. La operación queda pendiente.
