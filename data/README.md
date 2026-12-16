# Cartografía municipal
La base real todavía no está incluida. No sustituir por datos inventados.
Fuente: Municipalidad de Rosario, Dirección de Cartografía, [Ejes de calles](https://datosabiertos.rosario.gob.ar/dataset/e08a2141-b07e-4b70-bb13-b226c00b6713). El portal no respondió al intentar recuperar el recurso completo el 12/12/2026.
Cuando se obtenga el CSV oficial y se comprueben las condiciones de reutilización, ejecutar desde la raíz:
`node scripts/preparar-cartografia.cjs ejes.csv`
Validar cobertura, alturas, cantidad de filas y atribución; publicar los dos archivos generados en esta carpeta. La PWA detectará el índice al abrir Cartografía sin conexión. No se descarga automáticamente ni se borra la base anterior.
Alternativa: Georef nacional en línea, de forma explícita por dirección, sin enviar fotografías ni GPS.

## Plano OSM independiente de Overpass
El flujo `Preparar plano vectorial de Rosario` genera `rosario-osm.geojson` desde el extracto de Argentina de Geofabrik (https://download.geofabrik.de/south-america/argentina.html). Datos © OpenStreetMap contributors, licencia ODbL 1.0 (https://www.openstreetmap.org/copyright). El archivo derivado se distribuye bajo la misma licencia. Contiene geometrías de calles nombradas, no alturas oficiales. La aplicación lo obtiene directamente del repositorio y lo conserva localmente. El archivo solo se publica si supera la validación de cobertura y formato; no se sustituye por datos ficticios. El flujo puede ejecutarse manualmente desde Actions.
