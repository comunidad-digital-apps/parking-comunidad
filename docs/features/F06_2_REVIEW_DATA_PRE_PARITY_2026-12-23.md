# F06.2: paridad selectiva hacia PRE

Rama objetivo: `supabase-poc`. Fuente funcional: PR #289 ya fusionado en `main`.

Se incorpora exclusivamente la bandeja de propuestas acreditadas en **Administración → Revisión de datos**, preservando el resto de las diferencias de PRE y su página de propietario.

- Se reutiliza `incident_can_regularize` y la consulta `listIncidentsPayload`. No se añade backend ni migraciones.
- ADMIN/ROOT visualizan propuestas solo con el interruptor de revisión vigente activado; para un expediente abierto «Matrícula no registrada» se requiere `RegularizacionDisponible===true` y `RegularizacionEstadoConsulta==='VERIFICADO'`. Los fallos de RPC se excluyen.
- El botón abre el expediente existente. Nunca cierra automáticamente, cambia puntos o envía correo.
- Se actualiza el `app.bundle.js` **solo en el bloque correspondiente a Revisión de datos**. No se reemplaza el bundle completo de PRE: previamente ya difería del concatenado reproducible en un fragmento ajeno (aprox. 112 bytes), que queda como deuda técnica independiente.
- Los dos interruptores F07.1 siguen OFF y no se modifica Supabase.

Smoke PRE tras fusionar: Revisión de datos con apartado de propuestas, cero si no hay evidencias acreditadas; revisar 2 errores de integridad separadamente; roles CONTROL y PROPIETARIO no ven la sección. Verificar que la pantalla PRO existente permanece idéntica.
