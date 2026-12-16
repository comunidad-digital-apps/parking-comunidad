# Parking Comunidad — Plan de pruebas de preproducción Supabase

## Criterio de salida

La fase solo puede declararse completa si el sistema puede utilizarse de punta a punta con ADMIN, CONTROL, PROPIETARIO y ROOT, sin depender de `google.script.run` para lógica funcional productiva.

## 1. Datos

- Reconciliar último XLSX disponible contra staging.
- Repetir con XLSX fresco inmediatamente antes del futuro cutover.
- Verificar usuarios por `legacy_id` y email.
- Verificar viviendas por `legacy_id` y ubicación.
- Verificar vehículos, slot, estado, QR y vivienda.
- Verificar auditoría por `legacy_id`/identificador histórico.
- Cero FK rotas.
- Cero slot duplicado activo en una vivienda.
- Cero matrículas habituales duplicadas globalmente.

## 2. Auth JIT

Caso pendiente legacy:

1. login con password actual;
2. sesión 200;
3. logout;
4. segundo login;
5. login nativo Supabase;
6. misma contraseña;
7. credencial legacy retenida durante estabilización.

Fallos:

- password incorrecta;
- bloqueo según política;
- usuario inactivo/no autorizado.

## 3. ROOT

- Login con contraseña ROOT actual.
- Password errónea rechazada.
- ROOT ve Sistema.
- ADMIN no ve Sistema.
- ADMIN no puede otorgarse ROOT.
- ROOT no aparece como propietario/vivienda.
- ROOT no altera conteo de usuarios normales.
- Logout y refresh correctos.
- Acciones técnicas auditables.

## 4. ADMIN

### Viviendas

- listado;
- búsqueda;
- detalle;
- responsable;
- vehículos;
- edición permitida.

### Usuarios

- listado;
- viviendas asociadas;
- edición;
- cerrar sesiones;
- reset/generación password mediante Supabase Auth.

### Vehículos

- alta coche sin vehículos → Slot 1;
- alta segundo coche → Slot 2;
- tercer coche → Desasignado;
- alta moto → Activo sin slot/QR;
- matrícula duplicada en cualquier estado → bloquear;
- editar mismo vehículo sin falso duplicado;
- liberar slot;
- reasignar slot ocupado;
- suspensión;
- baja;
- reactivación por solicitud;
- revocar QR;
- renovar QR;
- reemplazo;
- acciones masivas.

### Configuración

- ADMIN modifica Identidad/comunidad.
- ADMIN no accede a Sistema.

### Auditoría

- lectura;
- acciones nuevas generan registro real.

## 5. CONTROL

### Scanner QR

- autorizado;
- QR revocado;
- Suspendido;
- Baja;
- Desasignado;
- moto → usar matrícula;
- vivienda no activa;
- token inexistente.

### Matrícula

- habitual válida;
- temporal vigente;
- temporal no vigente;
- matrícula no registrada;
- suspendido;
- baja;
- QR revocado en coche;
- moto válida.

### Incidencias

- crear desde resultado de control;
- foto/evidencia cuando aplique;
- seguimiento;
- no duplicar misma relación el mismo día.

## 6. PROPIETARIO

- login;
- solo sus viviendas;
- solo sus vehículos;
- alta/edición según permisos estables;
- auto-slot;
- moto;
- temporales;
- liberar/asignar slot dentro de permisos;
- solicitudes;
- incidencias visibles según contrato;
- no leer/modificar UUID ajeno.

## 7. Temporales

- mismo día permitido;
- `Hasta >= Desde`;
- no solapar mismo vehículo;
- no usar matrícula habitual propia;
- no usar matrícula habitual de otro vehículo Activo;
- no solapar misma temporal entre vehículos;
- Suspendido no puede crear/editar/extender;
- al dejar Activo se aplica regla estable de anulación vigente.

## 8. Incidencias vinculadas

### QR de A usado por B, distinto propietario autorizado

Esperar:

- Uso indebido: Cesión de QR sobre A.
- Uso indebido: Uso de QR ajeno sobre B.

### B suspendido/de baja/no autorizado

Añadir Acceso no autorizado correspondiente.

### Mismo propietario

- QR no corresponde con matrícula sobre observado.
- Si observado no autorizado, añadir Acceso no autorizado.

### Matrícula C no registrada usando QR A

- Cesión de QR.
- Matrícula no registrada.

### Repetición

- misma relación el mismo día: no duplicar;
- nuevo día: seguimiento;
- otro vehículo en mismo día: permitir nueva relación/seguimiento según evento.

## 9. Solicitudes

Solo tipos estables salvo decisión funcional expresa:

- Reactivación vehículo;
- Renovación QR;
- Permanencia prolongada.

Verificar:

- creación;
- Abierta;
- aprobación;
- rechazo;
- efectos reales sobre vehículo/QR;
- no solapar permanencias aprobadas;
- auditoría.

## 10. RLS y seguridad

Ataques directos por UUID:

- propietario → vivienda ajena;
- propietario → vehículo ajeno;
- propietario → solicitud ajena;
- control → administración;
- ADMIN → ROOT;
- anon → tablas privadas;
- cambio de membership/role no autorizado.

No aceptar una prueba basada únicamente en UI.

## 11. Drive / Docs

- Apps Script conserva acceso a carpeta.
- Verificar estructura.
- Generar documento de incidencia usando datos Supabase.
- Worker procesa cola.
- Documento vinculado correcto.
- Reprocesamiento idempotente.

## 12. Correos

- worker autorizado único;
- cuenta remitente correcta;
- prueba de email;
- alta nueva;
- reset de password nuevo;
- reintento de fallo;
- usuario JIT existente no recibe password nuevo sin acción administrativa.

## 13. Responsive

Móvil:

- login;
- CONTROL scanner;
- matrícula;
- incidencia rápida;
- vehículos legibles;
- menú adecuado por rol.

ADMIN móvil no necesita exponer auditoría/diagnóstico si el estable no lo hace.

## 14. Query parameter QR

Preproducción debe aceptar `?q=<token>` y conservarlo:

- entrada deslogueado;
- login;
- navegación;
- refresh;
- resolución final del QR.

## 15. Regresión de la versión estable

Utilizar como contrato las pruebas FIX11.29 y las regresiones funcionales vigentes.

No reutilizar expectativas históricas que fueron reemplazadas, especialmente el antiguo acceso de ADMIN a Sistema.

## 16. Criterio PREPRODUCCIÓN FUNCIONAL: SÍ

Todos los bloques críticos deben estar OK:

- datos;
- JIT;
- ROOT;
- RLS;
- ADMIN;
- CONTROL;
- PROPIETARIO;
- vehículos;
- QR;
- temporales;
- scanner;
- incidencias;
- solicitudes;
- auditoría;
- Drive/Docs;
- correos;
- responsive.

Lo único que debe quedar fuera es el cutover productivo y la última sincronización de datos.

## 17. QR permanente y swaps por vivienda — candidato PR #126 (pendiente de validación)

Estas pruebas se ejecutan **después** de revisar y aplicar la migración concreta en una base aislada. En la base compartida requieren autorización independiente.

1. Vivienda con Slot 1 y 2 ocupados; nuevo coche propio queda Desasignado, con QR individual legible e imprimible, sin autorización.
2. Cambiar Slot 1 entre un Activo y el Desasignado: operación transaccional, ocupación única, ambos `qr_token` estables. Escanear los dos QR físicos y comparar resultados.
3. Liberar Slot y recuperarlo: no cambia QR ni identidad; si hay conflicto de plaza, exige confirmación.
4. Escanear QR de Desasignado: `VEHICULO DESASIGNADO`, no `AUTORIZADO`. Diferenciar escaneo QR de búsqueda de matrícula y dejar trazabilidad.
5. Suspendido y Baja liberan Slot e invalidan el token. Propietario no puede volver a activar o asignar el vehículo de forma directa.
6. Tras **solicitud aprobada por ADMIN**, reactivación genera QR nuevo, diferente al anterior, y coche Desasignado sin plaza. QR físico antiguo nunca vuelve a autorizar.
7. Reemplazo físico de coche no hereda QR anterior.
8. En `temporary_periods`, impedir matricular como temporal un vehículo ya registrado en cualquier estado, incluyendo Baja. Mantener temporales legítimos y rechazo de solapamiento.
9. Control de permisos: PROPIETARIO no intercambia coches de viviendas ajenas, ADMIN no ignora revocaciones, CONTROL únicamente comprueba y registra.
10. Comprobación del manual [ES](user-manual/Manual_Usuario_Parking_Comunidad_ES.md) / [EN](user-manual/Community_Parking_User_Manual_EN.md), exactitud de mensajes y funcionamiento móvil.
11. `supabase test db` con `037_temporary_plate_registered_any_state.sql` y `038_qr_retention_slot_exchange.sql`, `node --test tools/preprod-tests/vehicle-qr-retention.test.mjs`, `npm run test:local-gate`, `npm run check:frontend`.
12. **No declarar GO** hasta CI de DB/frontend correcto, revisión de migración, despliegue autorizado, E2E real y regeneración/verificación de manuales PDF/DOCX.

No incluir en esta aceptación activación de correos, weekly, `recovery/held`, cambios de `main`, migración documental ni cutover Sheet→Supabase.

## 18. Acceso directo desde Inicio → Mis viviendas (mejora posterior a #126)

**Pruebas previas al merge del PR de interfaz:**

1. Vivienda con Slot 1 y Slot 2 ocupados y un Desasignado con QR Activo: aparece «Intercambiar vehículos» solo en la tarjeta de esa vivienda.
2. Vivienda sin Desasignados elegibles, suspendidos/Baja/motos o QR revocados: no se presenta la acción.
3. Propietario con varias viviendas: lista exclusivamente vehículos Desasignados **de la vivienda elegida**, sin coincidencia por matrícula de otra vivienda.
4. Elegir coche y Slot 1, comprobar matrícula actual en la confirmación; al cancelar no cambiar nada.
5. Cambiar la ocupación desde otro navegador entre apertura y confirmación: UI detiene la operación y refresca datos. El backend sigue siendo la autoridad.
6. Con autorización operativa específica para prueba real: confirmar intercambio, verificar estado y QR de ambas matrículas, comprobar CONTROL y restaurar asignación original. La creación del PR no autoriza este paso.
7. Validar traducciones ES/EN, responsive, prueba `tools/preprod-tests/owner-home-redesign.mjs`, `npm run test:local-gate` y bundle reproducible.

Este PR **no** cambia Supabase, correos, secretos, Cron, informes, ni `main`; el despliegue debe ser en PRE y luego revisión separada para PRO.

## 19. T05 — Rendimiento y no regresión en PRE (nuevo 14/12/2026)

**Plan completo:** [T05 — Rendimiento y simplificación](PRE_T05_RENDIMIENTO_2026-12-14.md).

1. Registrar medidas base PRE y PRO (rol, caché fría/caliente, escenarios equivalentes), solo lectura y concurrencia moderada; NO ejecutar cargas agresivas contra el Supabase compartido.
2. Verificar que la optimización no reduzca datos, periodos visibles, fotografías bajo demanda, permisos RLS, agrupación histórica, PDFs, reglas de puntaje o flujos actuales de CONTROL/PROPIETARIO.
3. Antes de cada PR comprobar la paridad de archivos fuente con `main`; no copiar un bundle completo entre ramas.
4. Cada optimización: pruebas automatizadas, medición antes/después, CI, merge manual a `supabase-poc`, Deploy/Smoke PRE y aprobación del operador.
5. Promoción a PRO exclusivamente mediante PR selectivo separado, sin SQL/Edge/Resend/Cron/Storage ni migraciones por defecto.
