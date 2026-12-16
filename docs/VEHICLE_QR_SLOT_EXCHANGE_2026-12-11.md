# QR permanente por vehículo e intercambio de plazas

**Propuesta PRE no desplegada.** Regla de negocio acordada el 11/12/2026:

- Activo: conserva QR propio y ocupa Slot 1/2, por lo que puede estacionar.
- Desasignado: conserva QR propio, sin plaza ni autorización de estacionamiento. Puede volver a un slot de la misma vivienda mediante RPC atómica sin regenerar QR.
- Suspendido y Baja: pierden plaza y se revoca permanentemente el QR previo. La vuelta requiere solicitud y aprobación administrativa; el vehículo reactivado recibe un QR nuevo aunque quede sin plaza.
- Moto: sin slot ni QR.
- Temporales: NO se permite una matrícula registrada de la misma comunidad en ningún estado (PR #123, test #037), sin excepciones.
- Reemplazar físicamente un coche nunca transfiere el QR del anterior al nuevo.
- Desasignados existentes que no tienen QR reciben uno nuevo al aplicar la migración; QR revocados nunca se regeneran por backfill.

## Comprobaciones antes de aplicar
Ejecutar SQL/pgTAP en base aislada, test Node, build frontend, revisiones de ADMIN/OWNER/CONTROL, intercambio real con QR físico en PRE y rollback planificado. Evitar `db push` porque la migración documental 20261209183000 sigue sin autorizar. No cambiar cron, correos, secrets, Sheet/Apps Script, QR impresos o `main`.

Pruebas: `supabase/tests/038_qr_retention_slot_exchange.sql` y `tools/preprod-tests/vehicle-qr-retention.test.mjs`.

## Manual y escenarios de aceptación

Manual de operación: [español](user-manual/Manual_Usuario_Parking_Comunidad_ES.md) / [inglés](user-manual/Community_Parking_User_Manual_EN.md). Abarca alta del tercer coche, consulta/imprensión del QR en reserva, intercambio de plaza entre vehículos de la **misma vivienda**, pérdida de autorización sin pérdida del QR, suspensión, baja, reactivación y Temporales.

**Escenarios mínimos para declarar validación:**
1. Con dos slots ocupados, dar de alta un tercer coche: queda Desasignado con QR original único y no autorizado.
2. Cambiar slot del tercero por el de otro coche: operación atómica, ambos tokens idénticos antes/después, solo uno autorizado por slot, registro de auditoría.
3. Liberar y recuperar slot sin cambiar `qr_token`; comprobar QR impreso original.
4. Escanear el QR del Desasignado: identifica matrícula/vehículo, resultado de control sin permiso. Nunca mostrar «AUTORIZADO» por tener token sin plaza.
5. Suspendido y Baja: invalidan token anterior, liberan slot y bloquean cambios por propietario. No recuperar QR antiguo por edición directa de estado o slot.
6. Solicitud de activación aprobada por ADMIN: nuevo token diferente al previo; coche no moto queda Desasignado, sin permiso hasta asignar Slot.
7. Reemplazo físico: QR del coche antiguo invalidado; nuevo coche con identidad QR diferente.
8. Intentar temporal de cualquier matrícula registrada de la misma comunidad en cualquiera de los cuatro estados: rechazado. Temporal no registrado sigue sujeto a fechas, solapamientos y permiso.
9. Repetir pruebas con dos viviendas y perfiles sin autorización; no permitir intercambios cruzados.
10. Confirmar ES/EN, bundle reproducible, pgTAP, CI de DB/frontend y lectura de la migración antes de fusionar.

**Estado de publicación:** todas las reglas anteriores son del **PR #126 candidato**, no del servicio desplegado. La migración `20261211143000` todavía no está autorizada ni aplicada. La base compartida y los correos no se alteraron por este trabajo.

**Gestión de documentación:** cualquier cambio posterior en este contrato debe actualizar los dos manuales Markdown y las versiones PDF/DOCX (con inspección visual) antes de cerrar su release.

### Colisión de triggers históricos resuelta en SQL propuesto

La migración `20261028010300_business_helpers.sql` creó el trigger `vehicles_normalize_state_fields` que, al ejecutarse **después** de `trg_vehicle_authorization_rules`, volvía a poner `qr_token=NULL` a cualquier Desasignado. El PR #126 elimina **solo el trigger contradictorio** y mantiene en `public.apply_vehicle_authorization_rules()` la normalización de Moto, Desasignado, Suspendido y Baja. No se suprime la comprobación de autorización ni los triggers de auditoría.

**Evidencia:** ejecución [GitHub CI aislada 48788040965](https://github.com/floresderiviera/parking-comunidad/actions/runs/48788040965): frontend y base de datos correctos después de resolver el conflicto; `pgTAP 038` comprueba ausencia del trigger antiguo y estabilidad del QR. La nueva migración `20261211143000` sigue **sin aplicarse** al Supabase compartido.

## Mejora UX: intercambio por vivienda desde el Inicio del propietario

La lógica transaccional y el contrato de QR ya están instalados en el Supabase compartido (migración `20261211143000` registrada). La siguiente mejora, **todavía no fusionada**, añade un acceso directo en la tarjeta de cada vivienda de Inicio cuando tiene un vehículo Desasignado con QR vigente. Selección de la matrícula de reserva → elegir Slot 1/2 en el formulario reutilizado → confirmar el coche saliente → actualizar el resumen. No añade SQL ni afecta a Resend.

El cliente revalida el estado/ocupante antes del envío y la RPC verifica permisos/estado/slot. Ambos QR se conservan. Se incluye el manual ES/EN y una comprobación estructural de Inicio. **E2E con coches reales pendiente** y no autorizado por la creación del PR.

## Flujo de intercambio guiado propuesto - Inicio → Mis viviendas (11/12/2026)

Tras la integración existente de #127 se propone una mejora exclusiva de frontend: acción «Cambiar coche de plaza» visible en la tarjeta de la vivienda activa, deshabilitada si no hay coche registrado Desasignado con QR activo. Un panel dentro de la tarjeta ofrece (1) selección de matrícula en reserva, (2) Slot 1/2 con ocupante visible, (3) resumen de plazas «Antes / Después», aviso de que la matrícula desplazada pierde autorización y confirmación con casilla. No permite escoger una matrícula ajena, una moto, un suspendido o un dado de baja. Se conserva el QR de ambos coches.

Se realiza un refetch `ownerData(true)` y se comprueba estado, vivienda, QR y ocupantes de ambas plazas antes de invocar la RPC atómica `assignVehicleSlot` existente. La aceptación del usuario habilita el único botón final; no hay mutación en la fase de selección. Una respuesta ambigua nunca se reintenta automáticamente. Se refresca Inicio tras la operación. Sin cambios SQL, QR existentes, tablas de datos, Cron, correos ni PRO. **No hay validación E2E con vehículos reales todavía.** El pequeño intervalo entre comprobación en cliente y RPC conserva riesgo residual de concurrencia; revisar backend si se exige CAS estricta por ID de ocupante.
