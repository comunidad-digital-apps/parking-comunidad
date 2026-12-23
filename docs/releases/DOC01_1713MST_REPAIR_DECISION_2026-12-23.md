# DOC-01 — 1713MST: revisión previa a eventual reparación documental

## Conclusión de la auditoría remota

- `bfbabee0-8795-410b-b934-af9264896cf3` / despacho `b55f9540-50a6-4278-89b1-ce69739b6164` (1713MST).
- Cierre `Cerrada`, `incident.closed` `live`, `sent`, `approved`, único y con fecha/snapshot sellado coincidentes.
- El PDF canónico privado existe con 533.548 bytes, creado el 17/12/2026 después del cierre.
- El objeto privado `closing-b55f9540-50a6-4278-89b1-ce69739b6164.pdf` **no existe**. `attachment_path` **NULL**.
- Inspector ROOT devolvió `METADATA_ONLY_MATCH`: diferencias de metadatos volátiles entre el canónico y un **render temporal** del snapshot. No es identidad binaria total. No sustituir el canónico ni reclamar que el render sea el documento original.
- Ningún episodio archivado F11.4 ni cierre duplicado de este evento.

## Diagnóstico técnico

El preparador habitual `prepareGroupedOfficialPdfs` compara el PDF canónico byte a byte contra una regeneración con jsPDF. Al diferir metadatos, puede bloquearlo como `OFFICIAL_PDF_CANONICAL_CONFLICT`; **no ejecutar ese preparador para corregir este expediente**.

Una reparación documental eventual tendría que **mantener el canónico exacto como fuente inmutable**. La opción a estudiar es copiar los bytes originales, sin modificación, a una nueva ruta de evento `closing-<dispatch_id>.pdf` solo si un revisor independiente verifica la identidad del canónico (SHA-256), la integridad de todas las fotos/snapshot y que no existe otro documento del evento. A continuación, en un paso independiente y con aprobación explícita, se podría vincular exclusivamente `attachment_path` mediante concurrencia optimista y lectura posterior de comprobación, sin alterar `state`, `release_state`, `attempts`, fechas, puntuación, incidente ni correo.

**No equivale a recrear un PDF histórico**: no se vuelve a renderizar, no se cambian bytes ni se reescribe el original. Aun así **es una intervención documental externa sensible**; queda expresamente **NO AUTORIZADA** por este PR. Antes de ejecutar cualquier paso hace falta definir la cadena de custodia del original, validar la legitimidad del enlace a un evento ya enviado y obtener aprobación por separado.

## Qué añade este PR

- Una función pura `tools/doc01/1713mst-repair-decision.mjs`, **offline**, que evalúa pruebas y siempre devuelve `authorizedToWrite:false`.
- Tests adversariales de snapshots, permisos de alcance, duplicados, objetos preexistentes y hashes. Un resultado favorable solo produce `MANUAL_DOCUMENTARY_REVIEW_CANDIDATE`, nunca una orden o un efecto.
- **No** hay endpoints remotos, SQL de reparación, acciones en Storage ni permisos nuevos.
- **No enviar o reenviar** notificaciones (Resend, MailApp), ni modificar PDF V1/V2, ni activar F07.1.

## Evidencia faltante antes de proponer una reparación real

La auditoría SQL solo comprobó **metadatos** y estado. No verificó un SHA-256 de los **533.548 bytes reales** ni la pertenencia criptográfica de cada foto al snapshot sellado, ni que una copia futura del documento canónico al nombre de evento respete todos los contratos de los consumidores. Esos pasos deben evaluarse primero **de forma aislada y solo lectura**. Si no pueden probarse, registrar el caso como excepción documental, sin reparación.
