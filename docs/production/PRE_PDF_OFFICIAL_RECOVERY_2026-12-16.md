# PRE: recuperación manual de PDF oficial (16/12/2026)

## Alcance
Se recupera de PRO el flujo de dos clics para ADMIN/ROOT cuando el PDF canónico no existe en Storage:
1. `Ver / descargar PDF` solicita `downloadIncidentPdf`.
2. Si falta, muestra `Preparar PDF oficial` y exige un nuevo clic tras revisar el expediente.
3. El segundo clic invoca el mismo renderer que el PDF provisional (`generateIncidentPdf`) con fotografías obligatorias, valida tamaño de 10 MB y utiliza el endpoint protegido `uploadIncidentPdf`.
4. El servidor comprueba permiso, expediente cerrado, estado de outbox y ruta canónica inmutable; se descarga el archivo almacenado.
5. PROPIETARIO no puede preparar ni subir PDFs. Descarga exclusivamente el documento existente.

## Alcance excluido y riesgos
No hay cambios SQL, Edge, Cron, releases de dispatch, configuración de correos ni migraciones. No se crea un PDF automáticamente al visitar un expediente. No se reemplaza un documento existente.

**Advertencia de integridad histórica:** la recuperación manual de PRO reconstruye el PDF desde los datos actuales del expediente, NO desde un snapshot documental sellado del instante de cierre. No garantiza por sí sola la equivalencia histórica si el expediente fue modificado después. Los 20 cierres administrativos recientes deben revisarse antes de preparar y emitir documentos; los casos con discrepancias, fotografías inaccesibles o ausencia de evidencia completa deben permanecer bloqueados y documentarse, sin forzar generación ni emails.

Los snapshots originales para apertura/cierre y preparador documental PRE permanecen intactos. `incident.closed` en held no se modifica ni se envía por esta interfaz.

## Aceptación previa a merge
Ejecutar `npm test`, `npm run check:frontend`, `npm run build:vite`; probar roles ADMIN, ROOT y PROPIETARIO, PDF cerrado ya existente, ausente, múltiples fotografías y cierre histórico; verificar que no cambia estado, puntuación, Storage existente ni envíos. No desplegar ni fusionar desde el PR en borrador.
