# DOC-01 — Preflight integrado solo lectura, 1713MST

## Único objetivo
Resolver la última dependencia del PR #285: producir desde **consultas reales, Storage privado y el inspector ROOT existente** las evidencias exigidas por el orquestador. El módulo está en `tools/doc01/1713mst-readonly-preflight.mjs`, **no es un comando ejecutable** ni está conectado a Edge/CLI. El cliente Supabase y la respuesta del inspector ROOT se inyectan desde un proceso autorizado en una fase posterior.

El preflight comprueba los IDs exactos; incidente Cerrada sin absorción; despacho sent/approved/live; fechas y snapshot congelado; un solo despacho de cierre; cero archivos F11.4 archivados; SHA-256 real del PDF original de 533548 bytes; archivo de evento ausente; todas las fotos del manifiesto con sus hashes calculados a partir de Storage privado; y respuesta del inspector ROOT con hash, resultado y número de fotos concordantes. En cualquier fallo de consulta, sesión o Storage se detiene: jamás interpreta un error de permiso como ausencia del objeto.

**Limitación expresa:** `inspectorReadOnly` debe proporcionar la respuesta genuina de la acción ROOT ya desplegada `inspect-doc01-1713mst-readonly`; no se puede acreditar procedencia criptográfica de un objeto Javascript inyectado. El procedimiento operativo futuro debe aislar esa llamada y los permisos del operador. `preflightCode='SOURCE_VERIFIED_READ_ONLY'` es una validación de datos recibidos, NO una autorización de escrituras. No se exportan los bytes ni se publica la huella privada en el repositorio.

## Qué NO hace
No instala SQL, no modifica PDFs, no copia Storage, no reenvía correo, no cambia F07.1, no despliega Edge y no ejecuta la reparación. El RPC y el adaptador siguen guardados fuera de `supabase/migrations` y de los entrypoints de producción.

## Próxima fase, agrupada
Tras validar CI, el siguiente paso no debería abrir más PRs preparatorios: realizar revisión específica de seguridad y preparar un procedimiento **único** de instalación de RPC + ejecución puntual con preflight nuevamente actualizado, copia sin overwrite, hash de lectura posterior y enlace auditado. La instalación y la operación sobre producción precisan autorización separada, incluso si se fusiona este PR.
