# DOC-01 1713MST — reparación exact-byte escalonada (NO DESPLEGADA)

## Evidencias confirmadas por ROOT
- Expediente `bfbabee0-8795-410b-b934-af9264896cf3` / despacho `b55f9540-50a6-4278-89b1-ce69739b6164`.
- Cierre `sent/approved/live`, único, snapshot sellado, fotografía SHA256 verificada.
- PDF canónico descargado de **Storage real** de 533548 bytes. SHA256 remoto y archivo descargado coinciden (hash conservado fuera del repositorio).
- Re-render provisional `METADATA_ONLY_MATCH`; no regenerar ni sobrescribir el PDF original.
- `closing-<dispatch>.pdf` inexistente y `attachment_path` NULL.

## Implementación aislada
`tools/doc01/1713mst-exact-copy-staged.mjs` ofrece un algoritmo *in-memory/injected-gateway* que:
1. Requiere aprobación explícita en parámetro y SHA256 aportado por quien actúe (nunca almacenado en el repositorio).
2. Comprueba identidad, estado, snapshot, hashes de fotografías, exclusión F11.4, despacho único y ausencia de archivo/evento.
3. Descarga los bytes del canónico, comprueba firma, longitud y SHA256 original.
4. Relee el estado para abortar si varía. Crea ruta `closing-<dispatch_id>.pdf` mediante **create-only / upsert:false**; nunca reemplaza originales. Si existe un objeto, exige identidad binaria.
5. Descarga la copia y vuelve a comprobar bytes+SHA256. Finalmente solicita **un solo enlace y auditoría atómicos** mediante `bindAndAuditAtomic`, con precondiciones `sent/approved/live`, `attachment_path IS NULL`, evento esperado, identidad de comunidad y hash.
6. Informa si quedó un archivo huérfano debido a error del enlace, sin borrar ni sobrescribirlo.

**No hay adaptador real de Supabase en este PR.** El helper no está importado ni invocado desde la Edge Function ni conectado a un job o CLI; las pruebas usan almacenamiento/DB simulados. Eso es intencional: un enlace y auditoría verdaderamente atómicos requieren una operación transaccional SQL específica, con protección de ROOT, bloqueo de fila y auditoría. Simular dos escrituras independientes sin transacción sería inseguro.

## Condiciones para un PR ejecutable posterior
- Crear RPC SECURITY DEFINER específica con autorización ROOT, bloqueo de fila, comprobación de vínculo y despacho, validación de hash/cadena de custodia y una auditoría `audit_log` en la **misma transacción**.
- Validar el RPC con tests PostgreSQL reales y fallos concurrentes, denegar CONTROL/OWNER, prohibir sobrescritura, cambios a `sent`, puntuación, intentos, correos, fecha de cierre o snapshots.
- Implementar adaptador exclusivo para uso puntual y con aprobación específica; no añadir un endpoint público accidental, ni activación automática o cron.
- Revisión humana del plan exacto y autorización separada para cualquier despliegue y escritura en Supabase.

**Este PR NO repara ni altera el caso 1713MST**. Consolida el flujo y pruebas antes de tocar bases compartidas o documentos oficiales.
