// Uso: node scripts/preparar-cartografia.cjs /ruta/ejes.csv
// Ejecutar solamente sobre el recurso oficial cuya reutilización se haya comprobado.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),input=process.argv[2];
if(!input)throw Error('Indicá el CSV o GeoJSON oficial de Ejes de calles.');
const geo=vm.runInNewContext(fs.readFileSync(path.join(root,'geo.js'),'utf8')+'\nRRGeo;');
const roads=geo.parseFile(fs.readFileSync(input,'utf8'));
const features=roads.map(r=>({type:'Feature',properties:{NOMBRE:r.name,NUMERACION:r.block??null,ALTDESIZQ:r.ranges?.[0]?.[0]??null,ALTHASIZQ:r.ranges?.[0]?.[1]??null,ALTDESDER:r.ranges?.[1]?.[0]??null,ALTHASDER:r.ranges?.[1]?.[1]??null,BIS:r.bis?'SI':'NO',ALTLETRA:r.letter||''},geometry:{type:'LineString',coordinates:r.points}}));
const output={type:'FeatureCollection',features},validated=geo.parse(output),numbered=validated.filter(r=>r.block!=null||r.ranges?.length).length;
if(validated.length!==roads.length||numbered<1000||numbered/validated.length<.5)throw Error('Base incompleta o sin numeración suficiente; no se publica.');
const dir=path.join(root,'data');fs.mkdirSync(dir,{recursive:true});
fs.writeFileSync(path.join(dir,'rosario-ejes.geojson'),JSON.stringify(output));
fs.writeFileSync(path.join(dir,'cartografia.json'),JSON.stringify({format:'rr-municipal-v1',file:'rosario-ejes.geojson',count:validated.length,numbered,source:'Municipalidad de Rosario - Ejes de calles',sourceUrl:'https://datosabiertos.rosario.gob.ar/dataset/e08a2141-b07e-4b70-bb13-b226c00b6713'},null,2));
console.log(validated.length+' tramos; '+numbered+' con numeración. Revisar cobertura y licencia antes de publicar.');
