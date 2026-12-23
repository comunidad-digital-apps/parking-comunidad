# PRO: hotfix de errores de ejecución en incidencias (23/12/2026)

La comprobación visual en PRO evidenció dos excepciones independientes en `app.bundle.js`:
1. `ReferenceError: ownerMode is not defined` al abrir acción/detalle de una incidencia ADMIN/CONTROL (línea render/detalle ~6187). PRE define `ownerMode` dentro de `incidents('',{owner:true})`, pero la función `incidents()` de PRO no tiene esa variable. Se reemplaza la condición por `hasUiRole('ADMIN')` para el aviso informativo F07.1 (solo gestión ADMIN/ROOT) sin habilitar cierre automático.
2. `ReferenceError: async is not defined` durante inicialización de la vista propietario por una línea `async // ...` delante de `function ownerIncidentReadonlyEvidence`. El token `async` se ejecutaba como expresión suelta. Se elimina el token huérfano sin alterar el contenido de la función.

Se conservan los selectores de Situación/Causa, F10/F11, privacidad propietario, los switches F07.1 OFF y la lógica PDF. El bundle se corrige con exactamente los mismos reemplazos que sus módulos fuente. PR de **frontend únicamente**; no toca SQL, Edge, permisos, datos, correos ni migraciones.

**Pendiente independiente**: PRE tiene una vista `Mis incidencias` basada en la pantalla compartida `incidents('',{owner:true})`, mientras PRO mantiene `ownerIncidents()` con tabla propia y detalle autorizado. La diferencia de UX se estudiará como un PR separado sin copiar la función completa de PRE, ya que supondría sustituir la implementación ADMIN y perder los cambios específicos de PRO.
