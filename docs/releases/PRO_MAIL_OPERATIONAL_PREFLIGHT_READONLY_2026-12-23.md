# PRO: paridad de preflight de correo operativo (solo lectura)

Esta promoción es exclusivamente de **código fuente** desde PRE a `main`, para la acción existente `operational-preflight`. La Edge `parking-notifications` v160 del Supabase compartido PRE/PRO **no se despliega** en este PR.

**Qué se añade:** import del inspector de metadatos de plantillas Resend (GET, sin envío), helper de lectura/validación del corte `PARKING_OUTBOX_SEND_NOT_BEFORE`, y handler ROOT activo de preflight que consulta configuración, recuentos de cola y gates de correo. Devuelve únicamente metadatos de las plantillas y contadores. No se envían correos, no se reservan despachos, no se altera estado de cola, no se tocan secretos ni se realizan escrituras de Storage o Supabase.

**Se conserva PRO:** `const OPERATIONAL_EMAILS_DISABLED = true;`, reportes semanales, acciones de PDF DOC-01, permisos y código de transporte. En la API el campo `killSwitchDisabled` resulta `false` mientras esté el corte operativo estricto, aunque otros gates sean `true`.

**Queda fuera:** `admin-email-test` (puede enviar), diagnóstico MailApp (requiere POST remoto, con consumo de nonce), emisión/rectificación PDF histórico, descargas documentales protegidas. Se revisarán por separado, sin portarlas automáticamente.

**Validación:** tests contractuales, `deno check` en CI. No habilitar F07.1 (ambos switches OFF), no instalar SQL y no redeplegar Edge. No implica autorización para envío ni publicación remota.
