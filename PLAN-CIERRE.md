# Hoja de ruta — Rosario Revelada
## v1.0.0
- [x] Captura, importación individual, GPS, edición y galería local.
- [x] IndexedDB, búsqueda, filtro, orden, paginación, exportación/importación sin reemplazar IDs.
- [x] Descarga de red vial OSM (área fija, sin enviar ubicación del usuario); importación de ejes municipales GeoJSON WGS84; búsqueda aproximada offline.
- [x] Claro/oscuro/sistema persistentes, color institucional de arranque, instalación, compartir URL/QR, avisos de actualización y decisiones con diálogos propios.
- [x] Exportación geográfica de puntos sin imágenes para futura colaboración.
- [ ] Pruebas reales en Android/Chrome, GPS sin datos, Safari/iOS, restauración de copia, tamaño de colecciones grandes, descarga cartográfica y precisión por barrio.
- [ ] Incluir cartografía municipal preempaquetada una vez validada la descarga, licencia, proyección y tamaño; mejorar detección de intersecciones reales y cuadras.
- [ ] EXIF, importación múltiple, mapa interactivo local, fotos relacionadas por ubicación.
- [ ] Firebase Auth + Firestore + Cloud Storage, cola de sincronización, control de acceso y resolución de conflictos. No habilitar facturación sin decisión explícita.
- [ ] Colecciones compartibles con selección de registros y consentimiento sobre fotos y ubicación.

## Decisiones técnicas
Cada registro tiene UUID, foto original Blob, date/createdAt/updatedAt, geo (lat/lon/accuracy/capturedAt/source), dirección editable y addressSource, título, notas, categoría. No se confunde ubicación actual con foto importada. No hay geocodificación remota por defecto. El mapa local se guarda separado; al instalar la PWA se cachea la interfaz. JSON v1 guarda fotos base64; GeoJSON usa [lon,lat]. Versionar caché y manifest en futuros cambios, no borrar IndexedDB al actualizar.
Fuente cartográfica alternativa: https://www.openstreetmap.org/copyright (ODbL); municipal: https://datosabiertos.rosario.gob.ar/dataset/e08a2141-b07e-4b70-bb13-b226c00b6713. Revisar condiciones de redistribución antes de empaquetar mapas.
