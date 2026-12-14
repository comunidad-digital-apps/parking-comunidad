# Diseño propuesto F06/F07: ciclo de incidencias y comunicaciones

**Estado: BORRADOR DE NEGOCIO. No implementado ni aprobado.** Los parámetros son valores iniciales para debatir, **no reglas ya activadas**. El objetivo es reducir la carga administrativa sin anular antecedentes ni imponer sanciones automáticas.

## Principios
1. El **hecho original** sigue existiendo aunque el vehículo se registre o presente su QR después; corregir no es demostrar que la incidencia nunca ocurrió.
2. «Buscar matrícula» **no es** «Escanear QR». La validación siempre conserva origen, hora y vínculo comprobable.
3. Una coincidencia actual de matrícula **no atribuye automáticamente propietario o vivienda en la fecha del hecho**.
4. La respuesta del propietario **no es** un seguimiento del personal de CONTROL: este último actualmente exige fotografía; se necesita un canal diferenciado y limitado por RLS.
5. Cada incidencia tiene su decisión, justificación, deducción y documento. Un expediente puede agruparlas para gestión, pero no borrar hechos ni consolidar indiscriminadamente puntos.
6. La actuación sobre vehículo/QR necesita revisión expresa; la suspensión de mandos físicos no está integrada ni demostrada.

## F06 · Regularización verificable
| Ajuste propuesto | Valor inicial | Configurable | Acción automática |
|---|---:|---|---|
| `enabled` | OFF | Sí, global y por tipo | Ninguna si OFF |
| Tipos | QR no presentado / Matrícula no registrada | Sí | Solo esos tipos en piloto |
| `minimum_open_days` | 2 | 0–14 días | Permitir propuesta a revisión, **no cerrar** |
| `quick_correction_window_days` | 3 | 1–14 días | Clasificar como corrección temprana si se verifica dentro del plazo |
| `clean_observation_days` | 2 | 0–14 días | Evitar propuesta si hubo otra incidencia reciente relevante |
| Propuestas repetidas | 1 por versión de regla y evidencia | Sí | Deduplícase; sin spam |

**Matrícula no registrada:** un alta válida posterior, misma matrícula normalizada y comunidad, vehículo único, fecha de alta verificable y sin identidad ambigua puede generar propuesta «Regularizada». Si hay cambio de propietario/vivienda, matrículas temporales, ambigüedad o registros retroactivos, **revisión manual obligatoria**.

**QR no presentado:** un **escaneo real** posterior del QR del vehículo puede apoyar «Regularización observada», pero no revoca la infracción inicial. Un simple `MATRICULA` nunca activa propuesta de QR. El resultado del control y la fecha se conservan; ante anomalías se rechaza la propuesta.

**Resultado de F06:** una tarjeta ADMIN con fecha del hecho, evidencia nueva, fuente (`QR` / alta), plazo, actividad posterior, reincidencias, propuesta, descuento simulado y botones «Revisar», «Descartar propuesta» y «Resolver con motivo». Nunca cerrar directamente desde un job automático en la primera versión.

### Criterio de descuento
- **Corrección temprana sin reincidencia y con evidencia suficiente:** ADMIN puede elegir «Datos corregidos»; en la fórmula actual se excluye el descuento al cierre. Debe documentar el motivo.
- **Incumplimiento confirmado, reiteración o gravedad:** cerrar con una actuación adecuada **y mantener penalización** según reglas/snapshot del caso.
- **Infundada/anulada:** 0 puntos, pero conserva expediente y auditoría.
- **«Aviso al propietario»:** no usar como sinónimo de cierre inocuo; **no está excluido** en el scoring actual y no envía correo por sí mismo.
- **Cierre con acción real sobre vehículo:** preservar confirmación del objetivo específico, estado QR/slot, PDF oficial y efecto en score. No cerrar por el cambio de estado si la acción falló.

## F07 · Respuesta del propietario y nuevas alertas
### Respuesta
- Añadir desde **Mis incidencias** una acción «Responder al expediente» para incidencias abiertas del ámbito autorizado; mostrar todas las respuestas con fecha, autor, texto y acuse de recepción a ADMIN.
- Guardar respuesta en un registro **distinto de los seguimientos CONTROL** (propuesta: entidad/tabla de respuestas con RLS y auditoría). No reutilizar `save_parking_incident_followup` eludiendo su fotografía obligatoria.
- Texto sugerido hasta 2.000 caracteres, control de tamaño/rate limit, prevención de contenido HTML, y **sin archivos en la primera versión**. Validación en servidor. La respuesta no cambia estado ni puntos ni cierra el caso.
- ADMIN puede marcar «Leída / En revisión / Contestada». El propietario recibe visibilidad del estado sin necesidad de emails adicionales. En casos cerrados, mostrar respuestas históricas de solo lectura.
- Debe funcionar con varias viviendas, cambio de titularidad y eventos sin propietario atribuible sin revelar datos de terceros.

### Recordatorios: propuesta conservadora
| Configuración | Valor inicial |
|---|---|
| `reminders_enabled` | OFF |
| Primer recordatorio | día 7 desde apertura sin respuesta ni resolución |
| Segundo recordatorio | día 14, solo si sigue sin resolver |
| Máximo automático | 2 por incidencia |
| Escalado a revisión ADMIN | día 21, dentro de la bandeja (no sanción) |
| Si propietario responde | suspender recordatorios hasta revisión |
| Incidencias cerradas/anuladas/fusionadas | ninguna notificación pendiente |
| Varias incidencias mismo destinatario | **resumen agrupado**, no N correos independientes |
| Envío por email | OFF inicialmente; probar primero avisos en UI/dry-run y aprobar por separado |

Un recordatorio debe guardar `incident_id`, nivel, versión de política, destinatario autorizado y resultado del intento; clave de idempotencia para evitar duplicados. No reutilizar ni liberar dispatch históricos de Resend por activar F07.

### Reiteración
- Propuesta de señal de atención en expediente si **nuevo hecho comprobado del mismo tipo y sujeto atribuible** dentro de **90 días**; no contar como reincidencia la mera consulta de matrícula ni todos los seguimientos administrativos.
- El sistema actual ya tiene `Intentos`, seguimiento y un índice v1; distinguir *nuevo hecho con evidencia* de un nuevo comentario del mismo caso.
- Mostrar último hecho, número de hechos y evolución. La elevación de gravedad o el aumento de puntos necesita **regla aprobada** y pruebas sobre vivienda vs. propietario.

## Resolución de expedientes de varias incidencias
**Sí a un asistente de cierre por lote, no a una «misma resolución forzada».** Válido solo si el usuario selecciona incidencias y el sistema enseña previsualización individual: tipo, vehículo/QR afectado, actuación disponible, consecuencia, deducción, informe PDF y estado de correo. La acción conjunta conserva N decisiones y N snapshots documentales, con identificador de operación común y resultado parcial si una falla.

**No aplicar «Suspender vehículo» en lote** salvo comprobación de cada identidad/acción y confirmación de ADMIN/ROOT; no afirmar suspensión de mandos físicos. Preferir un cierre individual asistido para casos heterogéneos.

## Estados propuestos (conceptuales)
```text
Abierta → (evidencia nueva) → Propuesta de regularización (revisable)
        → (respuesta propietario) → Pendiente revisión ADMIN
        → ADMIN resuelve:
           Datos corregidos / Infundada → Cerrada (sin descuento)
           Incumplimiento confirmado / otra actuación → Cerrada (con score según reglas)
        → PDF oficial y notificación bajo política aprobada
```
«Propuesta de regularización» y «Pendiente revisión» pueden empezar como **etiquetas derivadas**, sin alterar el estado operativo `Abierta`/`Cerrada` ni migrar datos históricos.

## Seguridad, configuración y despliegue
- Feature flags OFF iniciales, editables solo por ADMIN/ROOT con versión, autor, razón, fecha, validación de rango y auditoría. **No programar jobs ni cambiar Cron hasta aprobar la configuración.**
- Si requieren nuevas tablas/RPC, preparar migración con RLS, índices/idempotencia y fixtures Supabase **aisladas**; no aplicarla como parte de un PR frontend.
- Probar cambios de hora Europe/Madrid, matrícula ambigua, fecha de alta posterior, QR no propio, suspensión/baja, historial absorbido, cambio de propietario, duplicados, fallos de PDF/email y concurrencia.
- Piloto sugerido: primero solo panel ADMIN en modo simulación; después comentarios en UI; más tarde recordatorios si se aprueban destinatarios, cadencias y reglas.

## Decisiones de producto pendientes
1. ¿La corrección en 72 h puede motivar 0 puntos, **solo por decisión ADMIN**?
2. ¿Reiteración por matrícula, vivienda, responsable histórico o combinación según atribución? **No imputar al propietario actual hechos no acreditados.**
3. ¿Puede responder el propietario tras cierre, o solo consultar el histórico? Recomendado: comentarios de solo lectura al cerrar.
4. ¿Qué motivos de cierre permiten no penalizar, cuáles mantienen el descuento y cuáles modifican QR/vehículo?
5. ¿Las alertas se muestran primero in-app, antes de autorizar un email? Recomendación: **sí**.

**Ningún valor de esta propuesta implica consentimiento para despliegue ni envío.**
