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

## Protección de fotografías (1.3.10)
- Al guardar una foto nueva tomada desde la cámara, se conserva en IndexedDB y se solicita una copia original independiente. Está activada por defecto y es configurable en Preferencias. En navegadores con acceso de escritura a carpetas, se puede elegir una carpeta y la aplicación verifica los bytes escritos. En Android, si no se concede ese acceso, se solicita una descarga; revisar Descargas y mover las imágenes a Pictures/Rosario Revelada si se quiere una carpeta de galería. No se puede garantizar el destino ni la finalización de las descargas desde una PWA.
- Descargar original desde la ficha o desde el editor antes de guardar. Eliminar una ficha no borra copias externas.
- Exportar fotos y fichas (ZIP): imágenes originales y coleccion.json, incluidas notas y ubicaciones. No se sube nada a Internet. Si hay discrepancia de recuento, el ZIP permite rescatar lo legible, marcado INCOMPLETA. Si no se puede leer ninguna foto, no se crea un respaldo vacío. ZIP sin compresión, máximo 1 GB y 10.000 entradas; para colecciones mayores, descargar originales individualmente.
- Importar ZIP de RR conserva IDs y no sobrescribe registros existentes; valida estructura y sumas de integridad antes de escribir. La importación JSON anterior sigue disponible. Recuperar fotos sueltas reutiliza la importación múltiple y EXIF; si no hay fichas originales, habrá que volver a completar las notas que no estén en la imagen.
- No borres los datos del navegador para resolver una discrepancia. No se puede recuperar desde el código una fotografía cuyo único original haya sido eliminado.

## Fichas recuperables y privacidad (1.3.11)
- Preferencias → Protección de fotografías: opción "Incluir ficha, coordenadas y metadatos en las copias fotográficas", activada por defecto. Las copias JPEG/PNG contienen una ficha RR versionada en metadatos XMP (con GPS XMP estándar cuando no hay un paquete XMP previo; si lo hay, se preserva y se usa un bloque RR independiente). Conservan el EXIF original, los píxeles y la calidad; RR recupera los datos de su propia ficha antes que los EXIF de cámara. Otros lectores podrían no mostrar las coordenadas XMP ni la ficha RR.
- Al importar una foto suelta con ficha recuperable, revisar dirección, GPS, fecha, anotaciones, categoría, series, colecciones y estado; guardar para restaurarla. El identificador se conserva y no se reemplaza una ficha con el mismo ID. Si se edita una ficha después de descargarla, descargar nuevamente la foto para actualizar su copia.
- Al desactivar la opción, las copias JPEG/PNG eliminan los metadatos personales EXIF, XMP, textos, fecha y GPS de cámara/RR, conservando información técnica de color y orientación. No cambian las fotos ya descargadas y no pueden ocultar datos que estén visibles en los píxeles. Otros formatos o fichas que no caben en una imagen se respaldan como ZIP individual cuando la inclusión está activada; con inclusión de metadatos desactivada y formato no compatible no se exporta un archivo que pudiera revelar información personal. El original permanece en RR.
- "Descargar foto" aplica la preferencia; "Original sin modificar" requiere confirmación porque puede contener GPS. Las copias completas JSON/ZIP siempre incluyen fichas y coordenadas, con aviso de privacidad. No se sube información a Internet. Los metadatos no reconstruyen una foto o ficha que ya se perdió.
