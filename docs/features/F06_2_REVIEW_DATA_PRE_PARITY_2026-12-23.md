# F06.2: paridad selectiva hacia PRE

Rama objetivo: `supabase-poc`. Fuente funcional: PR #289 ya fusionado en `main`.

Se incorpora exclusivamente la bandeja de propuestas acreditadas en **Administración → Revisión de datos**, preservando el resto de las diferencias de PRE y su página de propietario.

- Se reutiliza `incident_can_regularize` y la consulta `listIncidentsPayload`. No se añade backend ni migraciones.
- ADMIN/ROOT visualizan propuestas solo con el interruptor de revisión vigente activado; para un expediente abierto «Matrícula no registrada» se requiere `RegularizacionDisponible===true` y `RegularizacionEstadoConsulta==='VERIFICADO'`. Los fallos de RPC se excluyen.
- El botón abre el expediente existente. Nunca cierra automáticamente, cambia puntos o envía correo.
- Se actualiza el `app.bundle.js` **solo en el bloque correspondiente a Revisión de datos**. No se reemplaza el bundle completo de PRE: previamente ya difería del concatenado reproducible en un fragmento ajeno (aprox. 112 bytes), que queda como deuda técnica independiente.
- Los dos interruptores F07.1 siguen OFF y no se modifica Supabase.

Smoke PRE tras fusionar: Revisión de datos con apartado de propuestas, cero si no hay evidencias acreditadas; revisar 2 errores de integridad separadamente; roles CONTROL y PROPIETARIO no ven la sección. Verificar que la pantalla PRO existente permanece idéntica.

## Adenda operativa posterior al PR #290 — 23/12/2026

- **GitHub:** #290 fusionado en `supabase-poc` (commit de merge `66572ab`), CI frontend y DB aislada OK; Pages PRE desplegado correctamente. #289 ya estaba integrado en `main`. No hubo cambios SQL ni activación de cierres por estas fusiones.
- **Aceptación visual PRE:** la sección ADMIN «Propuestas de regularización» aparece y muestra **0 propuestas acreditadas**. La captura no acredita por sí sola el número de casos realmente elegibles. Los avisos de integridad detectados en el mismo panel se resolvieron separadamente mediante F06-QR-01/#291 y F06-QR-02/#292, cuya auditoría real cerró con 0 filas y PRE 0/0/0.
- **Contrato vigente:** `assets/js/admin/advanced.js` solo muestra propuestas para casos Abierta + «Matrícula no registrada» con `RegularizacionDisponible===true` y `RegularizacionEstadoConsulta==='VERIFICADO'`, sin cierre automático; `NO_DISPONIBLE` se excluye. `assets/js/supabase/incidents.js` consulta `incident_can_regularize(uuid[])` en lotes para personal de administración. La versión posterior de la RPC aparece en la migración `20261222235900_f06_2_owner_habitual_temporary_manual_closure.sql`; **comprobar la definición instalada**, no inferirla del repositorio.
- **Configuración pendiente de verificar:** el mensaje «0 propuestas» implica que la UI siguió la rama de propuestas habilitadas al renderizar (el interruptor `IncidenciaPlazoPropuestaActiva` parece verdadero en su bootstrap). Verificar el valor real; NO confundir con `IncidenciaAutoRegularizacionQRActiva` ni `IncidenciaAutoRegularizacionVehiculoActiva`, que deben mantenerse OFF. No cambiar ningún interruptor desde esta adenda.

### Auditoría siguiente, estrictamente de lectura

En el SQL Editor del proyecto compartido, **sin guardar ni modificar registros**, verificar:

```sql
SELECT key, value
FROM public.community_settings
WHERE key IN (
  'IncidenciaPlazoPropuestaActiva',
  'IncidenciaAutoRegularizacionQRActiva',
  'IncidenciaAutoRegularizacionVehiculoActiva',
  'IncidenciaPlazoPropuestaDias'
)
ORDER BY key;

SELECT
  count(*) FILTER (WHERE state='Abierta' AND type='Matrícula no registrada'
    AND closed_at IS NULL AND merged_into_incident_id IS NULL)
    AS expedientes_abiertos_a_comprobar
FROM public.incidents;

SELECT md5(pg_get_functiondef('public.incident_can_regularize(uuid[])'::regprocedure))
  AS huella_rpc_elegibilidad,
  strpos(pg_get_functiondef('public.incident_can_regularize(uuid[])'::regprocedure),
    'private.parking_owner_regularization_valid') > 0 AS usa_verificacion_propietario;
```

La auditoría devuelve configuración, recuentos y una huella, no matrículas, datos personales ni candidatos privados. Aún falta una prueba E2E de propuesta realmente acreditada con fixture aislada y permisos ADMIN/ROOT/CONTROL/PROPIETARIO. No crear registros ficticios en Supabase compartido.

## Resultado real de F06.2 — 23/12/2026, auditado por SQL Editor

**Estado: validación del resultado vacío en PRE, NO aceptación E2E completa.** El operador compartió consultas de solo lectura ejecutadas contra el proyecto Supabase compartido PRE/PRO:

| Comprobación | Valor observado |
|---|---|
| `IncidenciaPlazoPropuestaActiva` | `"true"` en `community_settings.value` (`jsonb`) |
| `IncidenciaAutoRegularizacionQRActiva` | `"false"` |
| `IncidenciaAutoRegularizacionVehiculoActiva` | `"false"` |
| `IncidenciaPlazoPropuestaDias` | `7` |
| Incidencias abiertas «Matrícula no registrada» (sin cierre y sin fusión) | **13** |
| Con candidato registrado en `private.parking_owner_regularization_candidates` | **0** |
| `private.parking_owner_regularization_valid(id) = true` | **0** |
| Con candidato pero no elegibles | **0** |
| Sin candidato registrado | **13** |
| Huella instalada de `public.incident_can_regularize(uuid[])` | MD5 `de105ea20311d426e49220ece6d0c0da` |
| La RPC instalada referencia `private.parking_owner_regularization_valid` | `true` |
| UI ADMIN/PRE → Revisión de datos | **0 propuestas acreditadas**, sin fallo visible |

**Conclusión verificable:** el panel PRE es coherente con la evidencia persistida. Ninguna de las 13 incidencias abiertas tiene candidato registrado ni elegibilidad acreditada para proponer cierre manual. Esto no demuestra que las trece estén regularizadas ni permite cerrarlas. Sin escrituras de datos ni cambios de configuración en esta auditoría.

**Cobertura ya existente (backend aislado):** `supabase/tests/046_owner_regularization_manual_close.sql` incluye fixture con OWNER y ADMIN y comprueba alta de matrícula temporal por propietario, candidato registrado, `incident_can_regularize=true`, no elegibilidad de expediente no vinculado y cierre manual autorizado. Forma parte de `supabase test db`; verificar su resultado en el CI de cada cambio.

**Pendiente de aceptación funcional E2E:** comprobar que una propuesta positiva aparece realmente en la pantalla ADMIN/ROOT y abre el expediente existente; validar el caso habitual y temporal en interfaz, el fallo de RPC sin propuestas y la segregación de roles CONTROL/PROPIETARIO. No crear registros ficticios ni cerrar expedientes reales. Verificar PRO sin inferir su UI por compartir base de datos. No insertar candidatos ficticios ni cerrar incidencias reales.

**Separación F07.1:** el plazo de 7 días es una ventana desde la **creación de incidencia** para acreditar regularización, no un umbral de cierre por antigüedad. Ambos interruptores de autocierre siguen **OFF**. El interruptor de propuesta `true` no permite cierre automático.

## QA de interfaz F06.2 — navegador aislado, 23/12/2026

Se incorpora `tools/preprod-tests/f06-2-verified-review-ui.spec.js` y su ejecución obligatoria en el workflow PRE `housing-case-validation.yml`. Utiliza el **bundle real** `assets/js/app.bundle.js` con Chromium Playwright en `http://parking.test/` (interceptado localmente, sin autenticar contra Supabase ni visitar PRE/PRO reales). Simula exclusivamente respuestas de lectura `consistencyReport` y `listIncidentsPayload`. Cualquier acción distinta provoca un error en la fixture.

Casos cubiertos: propuesta positiva acreditada para ADMIN y ROOT, visualización del expediente y click que fija el ID y navega a `incidents`; exclusión de no acreditados, absorbidos, cerrados y otros tipos; fallo RPC `NO_DISPONIBLE` y payload inválido sin falsos candidatos; interruptor de propuestas OFF; acceso denegado en vista para CONTROL/PROPIETARIO; escape de HTML y refresco con cambios. No se pulsa un cierre ni se generan datos remotos. `go('incidents')` se intercepta en el harness para verificar su argumento y el foco, por lo que la carga real del detalle dentro del navegador sigue fuera de este test.

La cobertura positiva de backend ya existe por separado en `supabase/tests/046_owner_regularization_manual_close.sql` y se ejecuta con `supabase test db` aislado. **Aún pendiente**: E2E con aplicación + adaptador + PostgREST aislados y roles JWT reales, y aceptación visual de PRO. No activar F07.1 ni modificar las 13 incidencias reales.

## Contrato de integración F06.2: HTTP/JWT/PostgREST local — 24/12/2026

El nuevo script `tools/f06_2/postgrest-isolated.test.mjs`, integrado en el job PostgreSQL de `housing-case-validation.yml`, prueba con **PostgREST local** y JWT firmados para identidades ficticias reales de PROPIETARIO, ADMIN, ROOT y CONTROL. Reutiliza el setup de `supabase/tests/046_owner_regularization_manual_close.sql` y amplía una incidencia habitual, sin duplicar la prueba PgTAP de cierre manual. Comprueba acreditación habitual y temporal creada por propietario, autorización de consulta ADMIN/ROOT, aislamiento CONTROL/PROPIETARIO/anon, permanencia de expedientes Abiertos y ambos flags de autocierre en OFF.

**Guardias de seguridad:** ejecución únicamente en runner desechable de GitHub Actions con `CI=true`; base y API limitadas a `127.0.0.1:54322` y `localhost/127.0.0.1:54321`; JWT/anon key recuperados solo de `supabase status -o env` y no impresos. No se toca Supabase compartido. El runner se destruye tras la comprobación; los datos sintéticos son exclusivamente locales.

**Límite:** este test verifica integración HTTP/JWT/PostgREST/SQL real local, pero no carga una sesión Supabase real en Chromium; la interfaz se prueba por separado mediante `f06-2-verified-review-ui.spec.js`. Tampoco sustituye la verificación visual independiente PRO. No activar F07.1.

**Secuencia CI protegida:** la prueba HTTP con fixture persistente se ejecuta **después** del PgTAP transaccional y de F11; así no contamina su entorno de validación. La fixture ROOT y las dos claves de configuración OFF se siembran con triggers deshabilitados exclusivamente durante esas escrituras locales de superusuario; el flujo habitual de PROPIETARIO/ADMIN, la RPC y las validaciones de roles se ejercitan con triggers habilitados y JWT reales. Ninguna lógica de aplicación se omite en las acciones que se están verificando.

## Navegador + adaptador de incidencias + PostgREST local

El paso `tools/preprod-tests/f06-2-postgrest-browser-isolated.spec.js` se ejecuta **después** de la fixture HTTP/JWT local. Monta en Chromium el bundle real `assets/js/app.bundle.js` y la implementación real `assets/js/supabase/incidents.js`; un cliente mínimo de transporte PostgREST en el test usa JWT de los cuatro roles y consulta el servicio HTTP local real. La `app_bootstrap`, el listado de incidencias y `incident_can_regularize` se consultan realmente. Dos propuestas acreditadas (habitual y temporal) deben aparecer para ADMIN y ROOT, y quedar ocultas a CONTROL/PROPIETARIO; el botón fija el ID y solicita abrir la lista de incidencias. Errores de RPC producen lista vacía. La vista de consistencia, la resolución de imágenes y el destino de navegación se simulan/inspeccionan para evitar escrituras y descargas.

**Límite honesto:** el flujo prueba el adaptador `ParkingSupabaseIncidents`, pero usa transporte PostgREST de pruebas en lugar de la biblioteca `supabase-js` de producción, no hace login por formulario ni ejecuta un cierre. Se conserva PgTAP para la autorización de cierre manual. Esto no sustituye aceptación visual de PRO ni una sesión real completa, pero une navegador, lógica de mapeo, JWT, RPC y RLS con la misma base local aislada. No modifica Supabase remoto.
