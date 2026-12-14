# Inventario funcional de PRO

**Base:** `main@85238ad2`. Se describe **lo implementado en la interfaz/adapter**, no se certifica el estado de cada RPC remota.

## Perfiles
| Perfil | Experiencia presente en PRO | Fuente |
|---|---|---|
| ROOT técnico | Supervisión avanzada mediante `IsRoot`, mantenimiento/correcciones de incidencias con previsualización, estado de servicios, backup/bridge y diagnóstico; no confundir con un rol asignable ordinario | `assets/js/auth-navigation.js`; `assets/js/supabase/router.js`; `assets/js/admin/advanced.js` |
| ADMIN | Resumen, viviendas, usuarios, vehículos, auditoría, solicitudes, incidencias, informes, exportaciones y configuración según permisos | `assets/js/admin/`; `assets/js/auth-navigation.js` |
| CONTROL | Escanear QR, buscar por matrícula, consultar incidencias abiertas, registrar nueva incidencia y seguimiento | `assets/js/control/control.js`; `assets/js/admin/incidents.js` |
| PROPIETARIO | Inicio, viviendas/plazas, QR, vehículos, temporales, intercambio/reemplazo, solicitudes, permanencias, incidencias y PDF | `assets/js/owner/owner.js` |

Los permisos efectivos dependen además de sesión, membresías y RLS de Supabase; la visibilidad de botones no certifica autorización.

## Inicio y vehículos de propietario
- **Inicio:** Mis viviendas con ocupación de slots y acceso a QR por plaza; Estado general; Pendientes; Acciones rápidas; Requiere tu atención.
- **F03 (PR #160 → #161):** acceso rápido a **Avisar permanencia** para vehículos activos, reutilizando `ownerLongStayRequest(v)`. Motivos: Viaje prolongado / Vehículo inmovilizado / Otro; fechas y comentario según formulario. Una permanencia abierta se indica como no seleccionable desde ese acceso.
- **Temporales:** gestión de matrícula temporal mediante formularios existentes; no equivale a la baja del QR habitual. Protección contra matrículas registradas debe verificarse en el RPC remoto.
- **Reemplazo y baja:** operaciones existentes, diferentes de liberar/intercambiar slots. El intercambio guiado tiene comprobación previa y confirmación; un QR de otro vehículo no se transfiere automáticamente.
- **Estados del coche:** Activo / Desasignado / Suspendido / Baja con reglas diferenciadas de QR y slot; motos no consumen slot y se consultan por matrícula.
- **Mis solicitudes:** bandeja filtrable con estados Abierta, Aprobada, Rechazada; activación, renovación QR y permanencia prolongada; ADMIN resuelve.

## CONTROL (F04/F05, PR #157/#158/#159 → #161)
- Lector autónomo en `scanner/` con `html5-qrcode`, selección de idioma, permisos de cámara, opción de foto y linterna cuando el dispositivo la soporta.
- **F04:** botón «Buscar por matrícula» arriba de la cámara; regresa a la pantalla de búsqueda sin fabricar un escaneo.
- El adapter `assets/js/supabase/control.js` invoca `resolve_parking_control` con `p_kind='QR'` o `'MATRICULA'`; son eventos distintos. La búsqueda de matrícula no demuestra presentación del QR.
- **F05:** desde el resultado móvil, accesos «Escanear QR» y «Buscar por matrícula» en una barra sobre el menú flotante Control / Incidencias; «Registrar nueva incidencia» permanece en la ficha.
- En una incidencia, los campos `UltimoQR` y `UltimaBusquedaMatricula` son distintos; se consulta `incident_last_control_times_for_ids` por lotes de hasta 100 IDs si la bandera está habilitada y existe la RPC remota.

## Incidencias y expedientes
- Alta con tipificación, prioridad y fotografías; seguimiento con fotografía requerida en el cliente, hasta 5 seleccionadas por operación, posibilidad de situaciones relacionadas y recuento de intentos.
- Bandejas ADMIN: por matrícula/vehículo, vivienda, propietario, agrupación por expediente, filtros y estado. Se conservan vínculos e histórico.
- Cierre ADMIN: selector contextual de acción, comentario opcional, previsualización de puntuación y confirmación adicional para acciones que modifican vehículos/QR.
- Opciones existentes: «Sin actuación», «Aviso al propietario», «Datos corregidos» cuando aplique, «Revocar QR», «Renovar QR», «Suspender vehículo», «Mantener suspensión» y «Otra», sujetas al tipo/estado. **«Aviso al propietario» en la resolución no envía automáticamente un email.**
- Tras cerrar se intenta preparar el **PDF oficial**; si falla, la incidencia puede quedar cerrada pero con el PDF pendiente, que exige tratamiento operativo. El PDF final existente no debe regenerarse ni sobrescribirse sin política aprobada.
- **PROPIETARIO puede consultar sus incidencias y descargar PDF provisional/final**, pero la vista actual es de consulta: no hay en el frontend de PRO una respuesta/comentario formal del propietario vinculada al expediente (pendiente F07).
- **ROOT** tiene previsualización y aplicación protegida para correcciones/unificaciones; no usarla como sistema de cierre masivo.

## Índice de cumplimiento actual
- Implementado en `assets/js/compliance.js`: ventana predeterminada de 365 días, distinta penalización por prioridad y por abierta/cerrada; algunas acciones de cierre están excluidas, entre ellas «Datos corregidos», «Infundada» y «Sin actuación».
- Las cerradas con snapshot `CompliancePoints` conservan el valor congelado; el frontend deduplica eventos compatibles y calcula recuperación limitada según reglas. Los parámetros tienen versión y pantalla de configuración ADMIN.
- «Aviso al propietario» **no figura entre las exclusiones**: cerrar indiscriminadamente como aviso puede mantener descuento de puntos. Las solicitudes no descuentan.
- No se ha certificado desde esta tarea la paridad del cálculo frontend con el trigger de snapshot instalado remotamente.

## Documentos, descargas y consultas
- Manual interactivo ES/EN de 19 apartados, disponible desde la aplicación.
- PDF provisional de incidencia y documento final de cierre; archivos bajo autorización. Exportación de incidencias, cola/informe semanal y descarga XLSX de semana vigente cuando corresponde.
- Herramientas ADMIN para consultar vivienda, usuario, vehículo, historial, métricas e índice; acciones en lote de vehículos con previsualización.
- No se evidencia en el código de CONTROL/ADMIN una integración que suspenda automáticamente **mandos físicos**. Suspender un vehículo o revocar un QR no prueba que exista control sobre un mando físico externo.

## Qué NO debe darse por implementado
Cierre automático por regularización; recordatorios escalonados con tiempos configurables por incidente; respuesta del propietario con trazabilidad; resolución masiva con una sola decisión de fondo sin revisar cada hecho; sanciones automáticas; motor Compliance v2; restauración independiente comprobada de PRO.
