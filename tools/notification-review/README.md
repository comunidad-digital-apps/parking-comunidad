# Revision offline de incidencias Abiertas (N-01)

No conecta con Supabase, Resend, Edge ni Cron. No crea dispatches ni marca registros como aptos para enviar. Solo lee un JSON exportado por el operador y produce una clasificacion preliminar para revision humana.

Uso:

    node tools/notification-review/analyze-open-incidents.mjs --input /ruta/local/inventario.json --output /ruta/privada/revision
    node --test tools/preprod-tests/notification-open-backlog-audit.test.mjs

Salida privada: inventario_revision.csv, resumen_revision.md, resumen_revision.json. No subir CSV con matriculas a GitHub ni compartir correos personales en PR.

**Limitaciones importantes:** las 34 filas sin dispatch requieren recuperacion tecnica nueva; no se deben fabricar snapshots inmutables de eventos antiguos. Los 6 held requieren aprobacion individual. Las 14 live approved/pending **no** son automaticamente enviables: comprobar foto real, identidad, destinatarios, reserva y envios previos. Una referencia de foto y outbox legacy no prueban integridad o ausencia de envio por otros medios. El sistema exige autorizacion expresa para enviar.

[Plan integral](../../docs/PLAN_CIERRE_PENDIENTES_2026-12-11.md) | [Estado vigente](../../docs/ESTADO_OPERATIVO_2026-12-11.md).
