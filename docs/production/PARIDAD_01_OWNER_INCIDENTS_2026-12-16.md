# PARIDAD-01 — Primera integración selectiva de incidencias del propietario (16/12/2026)

## Contexto verificado
- PRE: `supabase-poc@7cc7276e388c374b3a2c809744a4f66aa06251cd`
- PRO base: `main@8a01b3562a7f393a95be6be5680e229839c9aa83`
- Comparación GitHub: 160 commits exclusivos PRE y 20 exclusivos PRO; NO merge masivo.
- PRE ya utiliza el controlador compartido `incidents('', {owner:true})`; PRO usa `ownerIncidents()` independiente. Esta entrega no trasplanta el controlador ADMIN: reduce el riesgo de regresión en producción.

## Alcance de esta primera integración (rama, sin desplegar)
- Añade botón **Abrir expediente** a cada fila de `Mis incidencias` de PRO.
- Presenta detalle del expediente seleccionado con vivienda, matrícula, fecha/hora, estado, situación, descripción, fotos iniciales, seguimientos, fotos de seguimiento, resolución y acceso al PDF existente.
- El detalle opera exclusivamente sobre incidencias previamente obtenidas de `ownerBundle`. No llama a `listIncidentsPayload` global ni realiza escrituras.
- Corrige exposición previa de la identidad de cierre en la tabla de propietarios: presenta únicamente la fecha/hora. El detalle tampoco muestra autorías de CONTROL/ADMIN.
- La búsqueda visible del propietario deja de indexar indiscriminadamente todas las propiedades de los objetos devueltos; usa campos funcionales explícitos.
- Conserva filtros, ordenación, agrupaciones, enlaces PDF y navegación existente en PRO; no modifica el controlador de ADMIN.

## Pendiente antes de aceptar PARIDAD-01
- CI, pruebas autenticadas de PROPIETARIO/ADMIN/CONTROL/ROOT, comprobación RLS y revisión de privacidad de URLs de fotos.
- Comparar visualmente en móvil/desktop con PRE, ajustar componentes compartidos y traducciones ES/EN en cambios posteriores, sin desplazar funcionalidad propia de PRO.
- Verificar acceso y descarga de PDF abierto provisional y cerrado final; PARIDAD-02 abordará las rutas documentales #183/#184.
- Comprobar que la proyección `ownerBundle` no permite acceso a expedientes ajenos (incluyendo vivienda asignada posteriormente y enlaces directos).

## Restricciones activas
- PRO sin merge ni despliegue; Supabase compartido sin cambios; no correos ni cierres; no pruebas con incidencias ficticias.
- PR #185: validación funcional con nueva incidencia real post-cutover **pendiente**. Flag documental no acreditada.
- 22 despachos históricos `held/pending`: protegidos.
- Caso 5202LWC: sin eliminación acreditada, pendiente de decisión específica.

## Backlog preservado
- PARIDAD-01: presente PR, **parcial**. PARIDAD-02 PDF #183/#184, PARIDAD-03 ES/EN, PARIDAD-04 ROOT y PARIDAD-05 auditoría final.
- F06.1 validación regularización QR/alta tardía; F06.2 propuesta asistida de cierre (**sin autocierre**); F06 7 días **stand-by**.
- F07.1 respuestas propietario en el mismo expediente con RLS y alertas; F07.2 alertas y recordatorios, email OFF inicialmente.
- F08 cierre por lote con auditoría y PDF individual.
- T01 backup cifrado Google Drive y restauración aislada; T03 scoring/permisos; T04 inventario de Storage huérfano sin borrado; T05 medir rendimiento antes de optimizar.
- D02 manuales ES/EN; ledger migraciones/cutover; ROOT atribución controles; anomalía histórica de autoría.
- No fusionar PR #10 compliance v2 ni PR #41 iCloud. No reintentar históricos ni regenerar PDFs sellados.

## Actualización siguiente
Registrar CI, smoke, cambios definitivos y riesgos al completar cada etapa, sin dar por validado lo que solo esté codificado.
