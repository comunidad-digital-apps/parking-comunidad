# PRE — Mis incidencias: detalle consultable y PDF provisional

**Fecha:** 15/12/2026. **Motivo:** el propietario ve una fila y una acción «Ver PDF provisional», pero el listado no abre el expediente. También se necesita una pantalla base para F07.1 (respuestas/comentarios del propietario), todavía **no implementado**.

## Comportamiento propuesto

## Paridad visual y roles (ajuste posterior del mismo PR)

La vista del propietario **no debe ser un diseño independiente**. Se reutilizan las mismas clases y el **CSS del expediente de Administración** (`parking-case-v4`) desde una única función compartida `parkingIncidentCaseStyles()` en `assets/js/admin/incidents.js`. ADMIN sigue utilizando ese mismo estilo; no hay dos hojas de estilo divergentes.

Las dos vistas conservan la misma composición: **cabecera verde** con tipo, matrícula, estado, prioridad e intentos; **resumen de tres bloques**; dos columnas; **Identificación y origen** desplegable; **Hechos registrados y evidencias**; cronología de **Seguimientos** con fotos; **Resolución** cuando esté cerrada; y panel lateral para estado del vehículo/documentos. Se adapta de forma responsive según los mismos puntos de corte del estilo ADMIN.

Por permisos, PROPIETARIO **no recibe** funciones ni datos internos de gestión: corregir/unificar ROOT, resolver/cerrar, revocar/suspender QR, acceder a auditoría de actores, puntuación administrativa o visualizar expedientes ajenos. El contenido se construye con un **allowlist** de campos de la incidencia previamente autorizada por `ownerBundle`. Se deja un punto de integración sin botones ni formulario (`.parking-case-owner-replies`) para F07.1: cuando se implemente, necesitará endpoint autorizado, auditoría e historial separados de los seguimientos CONTROL.

Las acciones disponibles ahora son **Cerrar detalle**, **Abrir y descargar PDF provisional** (incidencia abierta) o **Descargar PDF final** (cerrada). El CSS compartido se prueba por contrato en el test offline, además de la ausencia de acciones de ADMIN. El aspecto final debe contrastarse **visualmente** en PRE frente al detalle de Administración y en móvil antes de promover a PRO.


- En **Propietario → Mis incidencias**, pulsar la **matrícula** o el botón **Ver detalle** abre el expediente de consulta. Al volver, los filtros siguen guardados.
- Detalle: referencia, matrícula, vivienda, fecha, tipo y situación, estado, prioridad, número de intentos, descripción, enlaces a todas las fotos disponibles, seguimientos con fecha, observación y fotos; resolución cuando esté cerrada.
- **No** hay control de escritura, respuesta, comentario ni modificación de puntuaciones. El detalle se construye solo con la incidencia presente en `ownerBundle().incidents`, recuperada con RLS y scope por vivienda o vehículo del PR #167. No hace un `listIncidents()` global ni admite cargar otro ID arbitrario.
- **PDF de una incidencia abierta:** el botón del listado abre el detalle y muestra el PDF dentro de la propia vista (`iframe`) tras crear un Blob mediante el renderer oficial ya existente, exigiendo disponibilidad de todas las fotografías; también ofrece descarga explícita. Si falta una fotografía, muestra un error en lugar de producir un documento incompleto. El Blob se libera al volver o antes de otra vista previa.
- **PDF de una incidencia cerrada:** conserva `openIncidentPdfForRow`, que obtiene el documento oficial con autorización del servidor y descarga el PDF. No reescribe los informes históricos ni modifica Storage.
- Se preservan enlaces de correos `viewPdf/openIncident`, que ya tienen su propia validación y descarga, sin cambiar el flujo del usuario.

## Seguridad y alcance

- PR solo frontend sobre `supabase-poc`. **PRE y PRO comparten Supabase**: no hay migración, RPC nueva, Edge, Cron, Resend, Auth, RLS ni subida/borrado de archivos.
- Los enlaces de evidencias se escapan para HTML, exigen HTTPS y se abren con `noopener noreferrer`. Los datos históricos del expediente se escapan antes de presentarse.
- Los botones del detalle son únicamente «Volver», «Abrir PDF provisional»/«Descargar PDF final», y la descarga de la previsualización. No existe «Responder» hasta F07.1.
- El PDF provisional sigue usando las funciones `generateIncidentPdf` y `renderOfficialIncidentPdf`; ninguna llamada de cierre, scoring, correo o generación de PDF oficial en backend.
- Se conserva el comportamiento administrador y el PDF oficial cerrado. Si el PDF falla, verificar carga de las fotografías y librería jsPDF en lugar de desactivar `strictPhotos`.

## Regresiones

`tools/preprod-tests/owner-incident-detail-readonly.test.mjs`: 5 pruebas aisladas (no utilizan datos reales) comprueban apertura de detalle de una incidencia autorizada, contenido y sanitización, seguimiento sin observación, fotos inválidas descartadas, resolución/PDF final, visor provisional y error por fotografía ausente. Se ejecutan en `npm test` con el resto del CI.

## Validación manual en PRE después de merge

1. Iniciar sesión con perfil de **PROPIETARIO real**, visitar «Mis incidencias» y pulsar matrícula y «Ver detalle» en un expediente autorizado.
2. Confirmar que se ven todos los seguimientos y enlaces a fotos; «Volver» retorna a la lista con filtros preservados.
3. En una abierta, pulsar «Abrir PDF provisional»; debe mostrarse un visor PDF en la misma página y una acción «Descargar PDF provisional». Comprobar si el navegador puede mostrar `blob:` en un iframe; si no, comprobar que la descarga funcione. Validar que el documento incluye las fotos disponibles.
4. Si hay una incidencia cerrada autorizada, verificar «Descargar PDF final» en detalle y listado; no crear incidencias nuevas ni modificar ninguna.
5. Con ADMIN/ROOT, comprobar que sus listas y documentos siguen intactos. Validar en móvil y escritorio.
6. No fusionar a PRO antes de pruebas reales. Si aparecen errores, conservar la trazabilidad y corregir el PR/retroceder solo frontend.

## Próxima fase: F07.1

Añadir **comentarios/respuestas del propietario** sobre el expediente, con actor, fecha/hora, RLS por vivienda y comunidad, historial inmutable, posible respuesta ADMIN y avisos solo tras aprobación. No utilizar `incident_followups` de CONTROL para las respuestas del propietario: son eventos de vigilancia con fotografía e incremento de intentos. El detalle de esta PR ofrece el punto de integración sin hacer escrituras prematuras.

## Privacidad del detalle PROPIETARIO — decisión de producto

La pantalla del propietario replica **la estructura visual del expediente de Administración**, **sin las herramientas operativas de CONTROL**: no hay botones para **«Escanear QR»**, **«Buscar matrícula»** ni para registrar un seguimiento. El campo informativo «Origen: QR / Matrícula» puede seguir indicando **cómo se detectó** un hecho histórico, pero no se convierte en herramienta de escaneo o búsqueda. No mostrar acciones ROOT ni edición/cierre.

**No revelar la identidad del personal:** la identidad de quien registra la incidencia, de quien realiza seguimientos y de quien la cierra **no se muestra** en la vista del propietario. Esto incluye nombre y correo, no solo el nombre visible. La atribución temporal se conserva (fecha/hora, número de intento, acción de cierre) para transparencia, pero no los autores.

Como medida de minimización de datos, `assets/js/supabase/owner.js::ownerBundle` también elimina antes de retornar la carga del propietario los campos `Usuario`, `NombreUsuario`, `UsuarioCierre`, `NombreUsuarioCierre`, `MergedBy`, el nombre del propietario histórico (se conserva su identificador técnico para los cálculos de cumplimiento) y `AccionesDisponibles`, y elimina `Usuario` / `NombreUsuario` de cada seguimiento. Las funciones ADMIN/ROOT, tablas y auditoría originales permanecen intactas. La vista solo muestra un **allowlist** de datos del expediente; no usa una plantilla ADMIN completa con botones ocultos mediante CSS.

Los informes PDF actuales no incluyen campos estructurados de autor/cerrador; conservar su flujo. **Límite:** las descripciones y observaciones son texto libre y podrían mencionar personas manualmente. Esta medida protege campos de identidad estructurados, no realiza una redacción automática que pudiera alterar evidencias.

Pruebas offline: `owner-bundle-vehicle-read-performance.test.mjs` comprueba ausencia de campos sensibles en el JSON del propietario y permanencia de seguimientos/fotos; `owner-incident-detail-readonly.test.mjs` comprueba que identidades sintéticas de personal no aparecen en HTML, que no hay botones CONTROL/ADMIN y que solo existen «Cerrar detalle»/«PDF». En ambos casos sin consultas ni modificaciones a Supabase remoto.

## Idiomas ES/EN

El detalle de PROPIETARIO debe estar traducido en ambos idiomas. Las etiquetas del expediente, cronología, evidencias, documentos, visor PDF y errores usan las **43 claves** de `PARKING_I18N.es.ownerIncidentCase` y `PARKING_I18N.en.ownerIncidentCase`; no se ignora ni desactiva la auditoría i18n. El usuario ve siempre el idioma elegido, conservando el diseño compartido `parking-case-v4`.

Validación: `npm test`, `npm run test:i18n`, `npm run check:frontend` y `npm run build:vite`; el bundle versionado `assets/js/app.bundle.js` se regenera a partir del fichero canónico `tools/frontend/build-bundle.mjs`.


## Revisión de paridad del listado — ajuste del mismo PR #168

- El listado adopta las clases visuales compartidas `admin-record-table` / `admin-incident-table` y muestra fecha, matrícula, vivienda, incidencia, prioridad, intentos, estado, acciones y resolución. Conserva los filtros por estado, período, texto, tipo y agrupación; añade prioridad y origen.
- No se copian columnas ADMIN de Último QR ni Última búsqueda. `ownerBundle` elimina `UltimoQR`, `UltimaBusquedaMatricula` y `UltimoControlError` del objeto propietario, además de los autores ya minimizados.
- La resolución de casos cerrados conserva acción, comentario y fecha/hora de cierre; elimina «Cerrada por» y la identidad de quien cerró. El listado mantiene apertura de detalle por matrícula o botón, enlaces a todas las fotos y PDF provisional/final.
- Búsqueda en allowlist: matrícula, vivienda, tipo, situación, causa, descripción, estado, resolución y seguimiento. No se busca en todos los campos brutos de la incidencia; las identidades y controles operativos no indexan resultados.
- Pruebas aisladas añadidas: contrato de columnas/filtros, render de caso cerrado con actores y fechas de CONTROL señuelo, búsqueda por texto permitido y no por autor, y payload propietario sin tiempos de escaneo/búsqueda. Todos los cambios están acotados a frontend/PRE, pruebas y documentación.
- Pendiente tras CI: merge manual en PRE, despliegue GitHub Pages, smoke y prueba funcional con usuario PROPIETARIO sin rol ADMIN, en ES/EN y móvil/escritorio; PRO requiere aprobación independiente.

## Corrección arquitectónica: misma pantalla, permisos distintos

Se sustituye la replicación manual del armazón por **componentes de presentación compartidos** en `assets/js/admin/incidents.js`: `parkingIncidentListTable()` compone la tabla y sus columnas por capacidad, y `parkingIncidentCaseFrame()` compone la cabecera, resumen y columnas del expediente. Ambas vistas (ADMIN y PROPIETARIO) llaman a estas mismas funciones. Los controladores siguen separados para garantizar que PROPIETARIO usa exclusivamente `ownerBundle` autorizado y que los botones administrativos nunca se entregan a esa vista. Así, compartir la pantalla no implica compartir fuentes globales de datos ni acciones de escritura.

La variante Propietario omite los campos de control QR/búsquedas y los autores; conserva fotos, seguimientos, resolución, PDF, filtros y lectura. La variante ADMIN conserva sus columnas, acciones y datos. Un selector visual no concede permisos.

**Validación adicional:** test offline de ambas variantes del mismo renderizador; CI del HEAD nuevo, inspección visual PRE en móvil/ES/EN y sesión de propietario real pendientes antes del merge. El refactor no implica despliegue ni promoción a PRO.

## Misma experiencia: tarjetas y navegación

La cabecera del listado, las cuatro tarjetas de estado y las pestañas de vistas se renderizan desde `parkingIncidentOverviewHtml()` y `parkingIncidentViewbarHtml()` en el componente compartido. Las cifras de PROPIETARIO se computan exclusivamente desde `ownerBundle().incidents`, filtrado por viviendas y vehículos; no se consultan métricas globales. La navegación del propietario ofrece vivienda, matrícula y lista, excluyendo la vista administrativa agrupada por propietario. El filtro anterior `oi-group` se mantiene como estado interno para conservar agrupaciones y retorno al listado. Se añadieron tests del renderizado de ambas variantes y del alcance de las métricas. Se mantiene la validación visual PRE pendiente.

## Unificación real de pantalla y detalle (continuación PR #168)

- `ownerIncidents()` delega directamente en `incidents('', {owner:true})`. Ya no existe un listado ni un expediente alternativo del propietario. Ambos acceden al mismo controlador de interfaz y abren el mismo detalle `parkingIncidentCaseFrame`.
- La fuente de datos cambia por autorización, no por una vista alternativa: OWNER llama exclusivamente a `ownerData()`/`ownerBundle` (RLS y filtro por viviendas/vehículos); ADMIN conserva `listIncidentsPayload` y `listHousing`. Los datos nunca se mezclan en la cache administrativa.
- La variante Propietario no muestra identidad del personal, horas de QR/búsquedas, puntuación administrativa, edición/cierre, ROOT, exportación global ni informe semanal. Conserva lista, tarjetas, pestañas, filtros, agrupación por vivienda/matrícula, fotos, seguimientos, resolución, PDF provisional embebido o final autorizado y estado ES/EN.
- Se retiran `ownerIncidentDetailHtml` y `ownerIncidentOpenDetail` para evitar dos expedientes visuales; únicamente permanecen los helpers de traducción, fotografías y liberación de Blob empleados por el controlador compartido.
- Pruebas offline en la ruta real de `incidents('',{owner:true})` con mocks de propietario y datos señuelo: consultas autorizadas, ausencia de identidades y controles, detalle único, PDF cerrado y provisional, rol inválido y no escritura. Mismas restricciones previas: sin cambios SQL/Edge/Auth/Storage/Resend/Cron y sin promoción a PRO.

## ROOT: opciones de Situación y Causa (PR #168)

- La corrección ROOT ofrece Situación y Causa como selectores dependientes del tipo, con las situaciones ya usadas al registrar incidencias, causas conocidas y opciones históricas del mismo tipo. El valor almacenado siempre sigue disponible, aunque no pertenezca a la taxonomía actual, para impedir sobrescrituras silenciosas.
- Incluye «Otra opción (escribir)» en ambos campos, con entrada propia visible solo en ese caso y validación de valor no vacío. «Sin especificar» permite conservar/dejar en blanco de manera explícita.
- Cambiar Tipo actualiza las opciones sin borrar valores ya almacenados. Previsualización, fingerprint ROOT, motivo, confirmación y auditoría se mantienen; no se modifican PDFs/snapshots sellados.
- Pruebas offline de opciones por tipo y valores históricos, selectores, entrada personalizada, previsualización y límites ROOT. Sin SQL/Edge/Auth/Storage/Cron/Resend.

## PRE — Corrección UX: descarga directa de PDF de propietario (posterior a #169)

- En «Mis incidencias» y en el detalle, el botón de un caso abierto se denomina **Descargar PDF provisional** y ejecuta la generación y descarga en un único clic; no se crea iframe ni un enlace intermedio. El provisional conserva `requireAllPhotos:true` y jsPDF `save()`.
- Para casos cerrados permanece **Descargar PDF final** mediante `downloadIncidentPdf` autenticado, sin generar otro documento ni alterar PDFs sellados.
- El botón de la tabla descarga sin abrir automáticamente el expediente. ADMIN no cambia. Sin SQL, Edge, Cron, Auth, Storage, Resend ni escritura de datos. Incluye pruebas de los dos estados, de los permisos y de ausencia de vista previa embebida.
