# Paridad DOC-01 — preparación inmediata de PDF oficial en código fuente PRO

PR únicamente de **código fuente** basado en main `19492afb7b5a303e7aeb901c13c69b038b2fc10b`. Implementación de PRE ya existente y Edge real v160 desplegada previamente al Supabase compartido PRE/PRO.

- Se transporta el handler existente `prepare-official-pdf` sin reescribirlo.
- Conserva validación de roles ADMIN/ROOT, estado Cerrada, dispatch `incident.closed` `live` `approved/held`, snapshot oficial sellado, timestamps y rutas inmutables.
- Si no hay PDF o el evento no se puede enlazar, devuelve error. No debe reescribir PDFs oficiales incompatibles.
- El handler **puede escribir PDF y enlazar un dispatch cuando lo invoque el usuario autorizado**; su incorporación al repositorio no lo ejecuta ni modifica Supabase. No utilizarlo para reparar el caso 1713MST, cuya inspección quedó `METADATA_ONLY_MATCH` pero su evento no está enlazado, sin revisión documental específica.
- Conservar exactamente `OPERATIONAL_EMAILS_DISABLED = true` de PRO, envíos y lógica de informes semanales sin cambios. No activar cron, Resend, F07.1 (ambos OFF), ni alterar SQL o secretos.
- No redeplegar Edge v160: está publicada desde PRE. Solo reconciliar fuentes para no perder la funcionalidad si en el futuro se publica desde `main`.

Gate CI: tests estáticos y `deno check` del entrypoint; revisión de diff restringida a import, handler, test, workflow y este documento. Merge bajo revisión, no directo.
