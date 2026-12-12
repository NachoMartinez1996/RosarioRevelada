# Instalación y estándar PWA
- GitHub Pages: Settings → Pages → Deploy from a branch → main / (root) → Save. URL esperada: https://nachomartinez1996.github.io/RosarioRevelada/
- Abrir con Internet una vez; esperar a que termine el service worker. En Cartografía descargar calles o importar archivo municipal. Después probar modo avión con GPS habilitado.
- Chrome/Android: aviso discreto con prompt nativo si está disponible o instrucciones manuales. Safari/iPhone: Compartir → Añadir a pantalla de inicio. En escritorio, icono de instalación.
- Detectar modo independiente con display-mode y navigator.standalone; ocultar avisos cuando instalada. Una pestaña normal no siempre puede detectar instalación previa.
- Tema Claro/Oscuro/Sistema, selector en pie, persistente por dispositivo, cambio inmediato sin tocar datos. Color de splash institucional #175b66 común; el navegador controla su actualización.
- Aviso de actualización propio; no recargar con edición pendiente. Incrementar VERSION en sw.js, data-release y footer en index.html y marcadores RR release en app.js, geo.js, map.js, exif.js, memory.js, address.js, explore.js y style.css en cada entrega. El service worker descarga con cache: reload y valida los marcadores antes de activar. Mantener IndexedDB intacta. Comprobar el footer después de aceptar el aviso.
- Compartir app con texto, enlace, QR local. No comparte datos personales. Confirmaciones de borrado/importación y avisos internos, salvo diálogos nativos de permisos/instalación.
- Prueba inicial: tomar una foto, guardar con GPS o manual, buscar, editar, cerrar/reabrir sin datos, exportar y restaurar. No borrar datos del sitio ni desinstalar sin copia.
