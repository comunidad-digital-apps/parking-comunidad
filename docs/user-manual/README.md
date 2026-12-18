# Manual de usuario de Parking Comunidad / User guide

**Estado de documentación (14/12/2026, tras PR #161):** visor web ES/EN publicado, con mejoras F03/F04/F05 documentadas y confirmadas en PRO. La sección 13 ES/EN ya describe la experiencia de fotografías en seguimientos publicada el 14/12/2026; la revisión de correspondencia visual y funcional del resto de la interfaz sigue pendiente de una comprobación sistemática; las imágenes SVG son ilustraciones, no capturas. Consultar [estado operativo](../PROJECT_STATUS_2026-12-14.md).

Los usuarios de la comunidad disponen de **un único manual compartido**, con contenido en español e inglés. El botón de ayuda de la aplicación abre el visor publicado en GitHub Pages.

- **[Abrir manual en español](https://comunidad-digital-apps.github.io/parking-comunidad/docs/user-manual/manual.html?lang=es)**
- **[Open English user guide](https://comunidad-digital-apps.github.io/parking-comunidad/docs/user-manual/manual.html?lang=en)**

## Contenido

Las dos ediciones incluyen 19 apartados para tres perfiles: **propietarios**, **personal de control** y **administración**. Cubren acceso, recuperación de contraseña, navegación móvil, viviendas, vehículos, QR, plazas, matrículas temporales, reemplazos, solicitudes, incidencias, informes, auditoría y preguntas habituales.

Se han añadido **10 ilustraciones** de pantallas basadas en etiquetas y flujos reales del frontend, almacenadas en `media/*.svg`. Las imágenes son **orientativas** y utilizan exclusivamente datos ficticios; no deben presentarse como capturas auténticas ni reproducir identidades reales.

El texto público evita referencias a implementación, nombres de despliegues, identificadores internos y operaciones de administración privilegiada no destinadas a usuarios.

## Fuentes de contenido

- [Guía en español](Manual_Usuario_Parking_Comunidad_ES.md)
- [English guide](Community_Parking_User_Manual_EN.md)
- [Visor web](manual.html)

La publicación GitHub Pages actual (workflow de `main`) toma el **manual raíz de `main`** y publica una copia PRE bajo `/preproduccion/docs/user-manual/` desde `supabase-poc`. El botón de ayuda de ambos entornos apunta al visor **raíz**. El contenido debe mantenerse alineado en los dos frontends antes de cada release. Editar GitHub no actualiza el sitio hasta completar el despliegue. Ver [arquitectura de PRO](../production/ARQUITECTURA_Y_DATOS.md).

## Archivo documental

Los antiguos [PDF en español](Manual_Usuario_Parking_Comunidad_ES.pdf) y [PDF en inglés](Community_Parking_User_Manual_EN.pdf), así como sus [fuentes DOCX](source/), se conservan únicamente como archivo. No son el manual vigente de la aplicación. Esta decisión **no afecta al PDF oficial de cierre de incidencias**, que sigue siendo un documento operativo independiente.

## Mantenimiento

Al cambiar una función visible para usuarios: revisar el flujo real, actualizar ES y EN, añadir o modificar la imagen ilustrativa correspondiente, ejecutar `tools/preprod-tests/manual-user-coverage.test.mjs`, comprobar enlaces e idioma en GitHub Pages y verificar el botón de ayuda desde el sitio publicado. Evitar datos personales reales, información interna y cambios a las funcionalidades de correo o base de datos por una simple edición documental.
