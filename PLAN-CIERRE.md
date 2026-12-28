# Hoja de ruta — Rosario Revelada
## v1.3.0 — exploración e investigación
- [x] Fotografías cercanas: radio de 100 m a 5 km, referencia GPS puntual, punto en plano o fotografía, distancia geodésica local y orden por proximidad. Combina filtros; no persiste la referencia GPS.
- [x] Colecciones temáticas múltiples por fotografía, editables, sugerencias de nombres existentes, filtro y búsqueda; independientes de categoría y serie temporal.
- [x] Estados de investigación (sin investigación, pendiente, en curso, investigada), anotaciones de preguntas/fuentes/conclusiones, contador y acceso directo a pendientes/en curso. Los registros antiguos con categoría Pendientes de investigación se interpretan como pendientes salvo estado explícito.
- [x] Nuevos campos incluidos en copia JSON v1 y exportación GeoJSON; sin migración destructiva ni cambios de IndexedDB.
- [ ] Validar en Android los filtros combinados, GPS puntual, selección manual y restauración de copias.
- [ ] Mantener pendiente la base municipal completa y la sincronización Firebase; no activar facturación.
 
## v1.2.1 — acceso a alturas
- [x] Consulta opcional Georef nacional, solo dirección escrita, con confirmación manual, tiempo límite y reutilización local de resultados guardados en fotos.
- [x] Preparación para alojar cartografía municipal validada en GitHub: conversor, índice y descarga desde la PWA cuando exista la base; advertencia antes de reemplazar mapa numerado con OSM.
- [ ] Obtener CSV real: el portal no respondió; no se publicaron datos ficticios. Verificar condiciones de reutilización y cobertura, ejecutar conversor y publicar ambos archivos.
- [ ] Verificar consulta Georef en Android (respuesta real/CORS no comprobados).
 
## v1.2.0 — memoria fotográfica
- [x] Importación múltiple en cola: revisar EXIF y editar cada foto; guardar, omitir o finalizar conservando las anteriores.
- [x] Series temporales por nombre normalizado, campo editable, sugerencias, búsqueda y copia JSON compatible con registros anteriores.
- [x] Antes y después: elegir dos fotografías de una serie o de toda la colección, mostrar cronológicamente en paralelo.
- [x] Horario de 24 horas HH:mm en galería, plano, comparación y edición (entrada independiente de la configuración AM/PM del sistema).
- [x] Ignacio confirmó búsqueda sin GPS y plano con tres fotografías.
- [ ] Pruebas reales de selección múltiple, comparaciones, restauración y teclado Android.
 
## v1.1.0 — ubicación flexible y memoria fotográfica
- [x] GPS automático configurable; ubicación manual en el plano y búsqueda local de cruces.
- [x] Búsqueda de alturas por rangos municipales (punto medio de cuadra, no puerta); requiere importar CSV/GeoJSON con NUMERACION y/o rangos. Mapas OSM antiguos conservados; no inventar alturas.
- [x] EXIF local (JPEG/TIFF/PNG eXIf): fecha original, GPS si existe; distinguir fecha de captura, importación, modificación y procedencia; editar manualmente.
- [ ] Verificar con CSV municipal real, fotografías de Android e iOS y pruebas de campo. HEIC y otros formatos sin EXIF compatible requieren entrada manual.
- [x] v1.2: importación múltiple, vincular fotografías y comparaciones temporales.
- [x] v1.3: fotos cercanas, colecciones temáticas, seguimiento de investigaciones.
- [ ] v2.0: Firebase (sin activar facturación), sincronización y compartición.
 
## v1.0.3–1.0.4
- [x] Plano interactivo local de calles, marcadores de fotos, zoom, desplazamiento, vista de Rosario y colección; correcciones offline.
 
## v1.0.2 — actualización coherente
- [x] Descargar recursos nuevos evitando reutilización de caché HTTP; validar la versión de HTML y scripts antes de activar el service worker. No borrar IndexedDB ni mapas.
- [x] Mostrar estado al aplicar la actualización, comprobar manualmente y evitar interrupciones de edición o descarga en curso.
- [x] Primera descarga real confirmada por Ignacio: 20.307 tramos con la interfaz v1.0.0.
- [ ] Confirmar en Android que la actualización llega al footer sin perder cartografía.

## v1.0.1 — primera prueba real (12/12/2026)
- [x] Ocultar solicitud de persistencia cuando ya está concedida.
- [x] Desglosar fotos, cartografía y estimación de datos de la app frente al total del origen.
- [x] Actualizar servidor alternativo de Overpass a private.coffee; consulta dividida en cuatro sectores con progreso real, errores visibles y guardado solo si todos se completan.
- [x] Importar CSV municipal con NOMBRE y GEOJSON, además de GeoJSON WGS84.
- [ ] Validar descarga real y CSV oficial en Android; obtener y alojar cartografía estática validada en GitHub Pages (no disponible todavía).

## v1.0.0
- [x] Captura, importación individual, GPS, edición y galería local.
- [x] IndexedDB, búsqueda, filtro, orden, paginación, exportación/importación sin reemplazar IDs.
- [x] Descarga de red vial OSM (área fija, sin enviar ubicación del usuario); importación de ejes municipales GeoJSON WGS84; búsqueda aproximada offline.
- [x] Claro/oscuro/sistema persistentes, color institucional de arranque, instalación, compartir URL/QR, avisos de actualización y decisiones con diálogos propios.
- [x] Exportación geográfica de puntos sin imágenes para futura colaboración.
- [ ] Pruebas reales en Android/Chrome, GPS sin datos, Safari/iOS, restauración de copia, tamaño de colecciones grandes, descarga cartográfica y precisión por barrio.
- [ ] Incluir cartografía municipal preempaquetada una vez validada la descarga, licencia, proyección y tamaño; mejorar detección de intersecciones reales y cuadras.
- [x] Importación múltiple y vinculación manual por series (v1.2); sugerencias por proximidad pendientes para v1.3.
- [ ] Firebase Auth + Firestore + Cloud Storage, cola de sincronización, control de acceso y resolución de conflictos. No habilitar facturación sin decisión explícita.
- [ ] Colecciones compartibles con selección de registros y consentimiento sobre fotos y ubicación.

## Decisiones técnicas
Cada registro tiene UUID, foto original Blob, date/createdAt/updatedAt, geo (lat/lon/accuracy/capturedAt/source), dirección editable y addressSource, título, notas, categoría. No se confunde ubicación actual con foto importada. No hay geocodificación remota por defecto. El mapa local se guarda separado; al instalar la PWA se cachea la interfaz. JSON v1 guarda fotos base64; GeoJSON usa [lon,lat]. Versionar caché y manifest en futuros cambios, no borrar IndexedDB al actualizar.
Fuente cartográfica alternativa: https://www.openstreetmap.org/copyright (ODbL); municipal: https://datosabiertos.rosario.gob.ar/dataset/e08a2141-b07e-4b70-bb13-b226c00b6713. Revisar condiciones de redistribución antes de empaquetar mapas.

## v1.3.10 — protección y rescate de fotografías (28/12/2026)
- [x] Copia externa automática configurable de las capturas nuevas; descarga manual desde editor y galería. Carpeta elegida con verificación de contenido cuando el navegador permite escritura; alternativa de descarga con estado explícito no confirmado.
- [x] ZIP independiente con fotos originales y fichas, exportación parcial identificada como INCOMPLETA y restauración validada por CRC sin reemplazar IDs. Conserva la exportación/importación JSON anterior y reutiliza la importación múltiple de fotos sueltas. Sin migrar ni recrear IndexedDB.
- [x] No disminuir el recuento esperado por un fallo de lectura; aumentarlo cuando se guarda una foto nueva durante una discrepancia. No considerar una colección incompleta como respaldo completo.
- [x] Pruebas locales: sintaxis JS, control estático PWA, ZIP/CRC/metadata/colisiones/permisos simulados con Node y ZIP abierto con Python. Se ampliaron pruebas Playwright; ejecución en CI y dispositivo real pendientes al preparar el cambio.
- [ ] Verificar descarga real de Android instalado, permiso de carpeta donde esté disponible, importación y conservación de las fotos reales. No se ha recuperado ninguna fotografía previa del teléfono ni establecido la causa de la discrepancia.

## v1.3.11 — copias con ficha y privacidad (28/12/2026)
- [x] Preferencia persistente para incluir la ficha RR y ubicación en las copias JPEG/PNG (por defecto activada), o producir copia sin metadatos personales. Almacén original intacto.
- [x] Importación de fotos sueltas recupera ID, GPS, dirección, fecha y campos RR; no duplica ni sobrescribe IDs existentes. ZIP individual para formatos/fichas incompatibles con metadatos embebidos; modo privado rechaza formatos no compatibles.
- [x] Verificación local: Node con dos imágenes ficticias JPEG/PNG que contienen GPS EXIF, ficha completa, sustitución de metadatos propios, privacidad y formato no compatible. Python/Pillow confirma píxeles idénticos y orientación conservada. Control estático PWA aprobado. Se amplió Playwright para reproducir la eliminación y recuperación de una fotografía; CI y Android instalado pendientes al preparar.
