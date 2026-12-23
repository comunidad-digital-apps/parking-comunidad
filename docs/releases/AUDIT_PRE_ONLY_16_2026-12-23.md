# Auditoría PRE → PRO: 16 migraciones sin registro en historial remoto

**Fecha de referencia:** 23/12/2026. **PRO main:** `1630db2271c722c59f72d597f1be9aa9d3b07998`.
**Resultado actual:** 65 archivos versionados en `main`; 81 en PRE (`supabase-poc`); 16 fuentes exclusivas de PRE.
La consulta compartida por el operador en `supabase_migrations.schema_migrations` registró 64 versiones, **ninguna de estas 16**.

## Diferencia inversa: una migración local de PRO sin registro remoto

El cruce completo incluye **una versión existente en `main`, ausente del historial remoto aportado**: `20261216173000_root_incident_followup_actor_control.sql`. Su cabecera declara que la función ROOT fue instalada directamente por SQL Editor el 16/12 y que el archivo se preparó solo para conservar su fuente. Esto es **una afirmación histórica del archivo, no una prueba independiente del estado remoto**.

Hay por tanto **17 discrepancias de registro/origen** a clasificar: 16 fuentes exclusivas de PRE y esta versión exclusiva de `main` sin registro. La consulta `tools/release/audit_pro_only_actor_READONLY.sql` comprueba esa versión y la existencia del actor funcional **sin instalarlo, registrarlo ni modificarlo**. No hacer `migration repair` automático.

## Advertencia fundamental
Estas son **fuentes SQL históricas**, no 16 tareas pendientes de instalación. El SQL Editor permite aplicar funciones sin registrar una versión en `schema_migrations`; además, migraciones posteriores pueden sustituir el cuerpo de una función. Los tests offline y el smoke autenticado de PRO verificaron F10/F11, QR no disponible y DOC-01 en casos concretos, pero **no certifican por sí mismos que el SQL exacto de cada migración esté instalado**.

**Prohibido resolver la discrepancia con `db push`, un merge general de PRE, `migration repair` o scripts de instalación.** Las 16 fuentes permanecen fuera de `main` hasta completar la clasificación y aprobar explícitamente una decisión por versión.

## Matriz de clasificación inicial (a verificar con SQL read-only)

| Versión | Área | Qué aporta | Interpretación inicial |
|---|---|---|---|
| `20261209183000` | DOC-01 | Sello oficial de eventos | `SUSTITUIDA_PARCIALMENTE` |
| `20261215132000` | F10 | Observación opcional del seguimiento | `VERIFICAR_RPC_ACTUAL` |
| `20261216150000` | CONTROL | Autoría funcional ROOT en controles | `VERIFICAR_TRIGGERS` |
| `20261217100000` | DOC-01 | Preparación documental independiente del correo | `SUSTITUIDA_PARCIALMENTE` |
| `20261218000000` | F09 | Tipo QR no disponible | `VALIDADO_EN_UI_VERIFICAR_CONSTRAINT` |
| `20261220014205` | F10 | Cierre con acción y comentario obligatorios | `VALIDADO_EN_UI_VERIFICAR_RPC` |
| `20261221100000` | DOC-01 | Registro inmutable de emisión histórica V1 | `VERIFICAR_TABLA_INMUTABLE` |
| `20261221123000` | DOC-01 | Rectificación visual histórica V2 | `VERIFICAR_TABLA_INMUTABLE` |
| `20261221150817` | F06.2 | Elegibilidad inicial conservadora | `SUSTITUIDA_POR_VERSION_POSTERIOR` |
| `20261222120000` | F11 | Primera atribución de vivienda | `SUSTITUIDA_POR_F11_1` |
| `20261222173500` | F11.1 | Atribución a cualquier incidencia sin vivienda | `VALIDADO_EN_UI_VERIFICAR_RPC` |
| `20261222200000` | F11.2 | Bloqueo temporal de unificaciones mixtas | `SUSTITUIDA_POR_F11_2_LOGICA` |
| `20261222213000` | F11.2 | Vínculos lógicos de expedientes | `VERIFICAR_TABLA_Y_RPC` |
| `20261222231500` | F11.3 | Notificación al asignar vivienda | `VERIFICAR_TRIGGER_SIN_ENVIOS` |
| `20261222233000` | F06.2 | Candidatos por alta de vehículo del propietario | `SUSTITUIDA_PARCIALMENTE` |
| `20261222235900` | F06.2 | Candidatos habituales/temporales y cierre manual | `VERIFICAR_FUNCIONES_Y_TRIGGERS` |

### Hallazgos de dependencias y obsolescencia
- **DOC-01:** `20261209183000` crea sellos, manifiestos y corte documental; `20261217100000` reemplaza la lógica de los sellos. Las tablas inmutables V1/V2 son otras dos migraciones. La existencia de los objetos no prueba ni su definición exacta ni el orden de instalación.
- **F11:** `20261222120000` es el RPC inicial de asignación de vivienda; `20261222173500` amplía su alcance. La versión temporal `20261222200000` bloquea estados mixtos hasta `20261222213000`, que añade vínculo lógico independiente del cierre histórico. No ejecutar la temporal sobre una base que ya utiliza los vínculos.
- **F06.2:** `20261221150817` devuelve una elegibilidad conservadora; la rama posterior `20261222233000` crea candidatos por OWNER y `20261222235900` añade matrículas temporales, validación y sustitución del gate de cierre. No restaurar la función antigua.
- **F09/F10:** controles visibles en PRO no equivalen a prueba de que el constraint o el RPC tengan todas las defensas backend; por eso el preflight consulta sus objetos sin ejecutar cierres.
- **F11.3:** la existencia del trigger de asignación no autoriza emitir, reenviar ni procesar el outbox; enviar correos requiere autorización independiente.

## Prueba propuesta
Ejecutar **solo con autorización del operador** `tools/release/audit_pre_only_16_READONLY.sql` en SQL Editor sobre el Supabase compartido. El script emplea `BEGIN TRANSACTION READ ONLY`, consulta catálogo PostgreSQL e historial; devuelve una fila por versión con indicadores de presencia. **No invoca** las funciones de negocio, no consume correos, no inserta ni modifica datos.

Interpreta las respuestas:
- `registrada_en_historial_remoto=false` + indicador `true`: *objeto presente, versión sin registro*. No etiquetar `INSTALADA` automáticamente.
- Indicador `false`: *objeto/firma/trigger no detectado*. Puede ser una funcionalidad ausente, reemplazada o renombrada; requiere revisión de definición y uso actual, no instalación directa.
- Las migraciones con `SUSTITUIDA...` son **peligrosas de reejecutar** sin comparar los cuerpos PL/pgSQL vigentes.
- El smoke PRO 11/11 y el PDF idéntico de 5678ABC **siguen siendo evidencias funcionales**, separadas de esta auditoría estructural.

## Próxima decisión
Con el resultado, producir un dictamen por versión: `histórica/sustituida`, `objeto presente y comportamiento verificado`, `pendiente de validación técnica`, o `ausencia real que requiere PR específico`. Cualquier intervención en base compartida requiere una aprobación explícita por separado.
