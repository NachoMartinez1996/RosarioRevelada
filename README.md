# Rosario Revelada
Una ciudad por descubrir, a cada paso.

Archivo fotográfico local, georreferenciado y privado. PWA sin dependencias de interfaz ni cuenta obligatoria. Publicación: GitHub Pages desde main / raíz.

- Cámara y galería, coordenadas GPS opcionales, fecha, categoría, notas, ubicación editable.
- IndexedDB: originales y metadatos. Buscar, filtrar, ordenar, paginar, editar, eliminar.
- Descargar calles de OpenStreetMap por sectores o importar CSV municipal (NOMBRE/GEOJSON) o GeoJSON WGS84 desde Cartografía. Se almacena localmente y se busca el segmento más próximo; dos calles cercanas sugieren esquina (no garantiza intersección).
- Plano local interactivo de calles con marcadores de todas las fotos georreferenciadas, selección de registros, zoom, desplazamiento y acceso opcional a OpenStreetMap en línea. Reutiliza la cartografía guardada; no descarga teselas ni requiere bibliotecas externas. No incluye edificios, parques ni otros detalles que no estén en los ejes de calles.
- Exportación/importación JSON con imágenes; GeoJSON de puntos sin fotos.
- Claro, oscuro, sistema; instalador, compartir, QR y actualización propia.

Primera apertura y descarga de calles necesitan conexión. El GPS depende del equipo y sus permisos. La app no sube tus fotos ni tus coordenadas. No borrar datos del sitio sin copia. Lectura local de EXIF en JPEG, TIFF y PNG con bloque eXIf; fecha original y GPS si existen, modificación del archivo como fecha aproximada. HEIC y otros formatos sin parser específico permiten edición manual. Geocodificación directa local de intersecciones y alturas (estas últimas requieren importar CSV municipal con rangos de numeración); selección manual sobre el plano y GPS automático configurable. No se implementó Firebase aún.
Ver PLAN-CIERRE.md y PWA-INSTALACION.md.
- Importación múltiple con revisión secuencial, series temporales editables y comparación cronológica de dos fotografías, local y sin Internet. Fecha y hora en formato de 24 horas.

- Alternativa explícita de geocodificación Georef nacional con Internet (solo dirección escrita); resultados guardados reutilizables localmente. Preparación de cartografía municipal estática: ver data/README.md. El archivo real aún no se ha incorporado.

- Exploración local: fotos cercanas a una referencia (GPS puntual, plano u otra foto), colecciones temáticas múltiples y seguimiento de investigaciones con estados y notas; filtros combinables y exportación compatible. Las distancias son en línea recta y la referencia GPS no se almacena.
