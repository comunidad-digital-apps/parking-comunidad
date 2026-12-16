# PRE: PDF oficial automático al cerrar (2026-12-16)

## Alcance
La misma transición de estado a `Cerrada` (manual o en el futuro por
tiempo/condición) dispara el trigger existente y congela la resolución.
El documento se genera después en Edge durante el cron de 15 minutos,
en dos rutas inmutables: `closing-<dispatch>.pdf` e
`informe-oficial.pdf`, con verificación de identidad de bytes.
El preparador no ejecuta envíos ni cambios de puntuación.

Una novedad: el snapshot documental de un evento **nuevo** `live`
se puede sellar con el correo `held` o `approved`, siempre que exista
apertura sellada y manifest completo de fotos con SHA-256. El documento
no cambia el estado ni `release_state` del dispatch.

## Seguridad de históricos
Los 22 cierres históricos `held` carecen de snapshot oficial de cierre;
no se reconstruyen desde datos mutables. No tocar cierres ni datos
históricos, no fabricar hashes, no enviar ni desbloquear correos.
Su recuperación manual controlada es independiente de este PR.

## Despliegue (NO realizado)
1. Revisar PR y CI, fusionar únicamente con autorización.
2. Aplicar nueva migración SQL únicamente con autorización y
   comprobación del estado remoto.
3. Desplegar Edge actualizada con aprobación.
4. Comprobar nuevo evento sintético `live` con foto SHA-256, cierre
   y email `held`: snapshots de apertura y cierre, PDF canónico y
   de evento, y correo sin enviar.
5. Validar reintento, fallo de foto y falta de snapshot.
6. Activar `PARKING_DOCUMENT_PREPARATION_ENABLED=true` solo cuando
   los controles anteriores hayan pasado y con aprobación explícita.

**No se activan** reglas de cierre por 7 días, por QR ni por otra
condición en este PR. La generación es asíncrona, no en la misma
transacción que cierra. El barrido ampliado reduce el bloqueo por
documentos fallidos; a mayor escala haría falta una cola persistente
con estado de fallo, reintentos y paginación.
