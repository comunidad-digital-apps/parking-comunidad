# PRO: paridad de preflight PDF histórico — solo lectura

Promoción **únicamente de código fuente**, sin deploy de Edge: `parking-notifications` v160 ya corre en Supabase compartido. Se añaden los dos diagnósticos existentes en PRE como rutas independientes de solo lectura: `historical-pdf-preflight`, `historical-pdf-correction-preflight`.

Para reducir el riesgo, PRO no incorpora los endpoints PRE que podrían emitir o rectificar documentos. Los preflights exigen sesión ADMIN/ROOT, switch explícito independiente por modalidad y allowlist `PARKING_HISTORICAL_PDF_ALLOWED_IDS`; en ausencia de autorización la respuesta es `DISABLED` o `NOT_ALLOWLISTED`. Los tres casos históricos F11.4 protegidos devuelven `ARCHIVED_F11_4`. Los helpers inspeccionan metadatos/archivos, nunca escriben en esta ruta.

**Importante:** no implica que PRO sea idéntico al `index.ts` de la Edge v160 real: los guardarraíles y transportes propios de `main` se conservan. Se mantiene `OPERATIONAL_EMAILS_DISABLED = true;`, reportes semanales, preflight ROOT de correo y DOC-01.

No ejecutar preflight sin autorización ni usarlo como permiso de emisión. No reparar ni recrear PDFs históricos, no tocar 1713MST, no activar F07.1 (ambos OFF). El merge por sí solo no cambia el runtime remoto.
