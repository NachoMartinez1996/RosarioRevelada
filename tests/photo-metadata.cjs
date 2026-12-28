const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..');
const api=vm.runInThisContext(fs.readFileSync(path.join(root,'photo-metadata.js'),'utf8')+'\nRRPhotoMeta');
const exif=vm.runInThisContext(fs.readFileSync(path.join(root,'exif.js'),'utf8')+'\nRRExif');
const fixtures=require('./photo-fixtures.json');
(async()=>{
 const r={id:'photo-with-gps',date:1797120000000,dateOffset:'-03:00',dateSource:'camera',createdAt:1797120000000,updatedAt:1797120001000,geo:{lat:-32.948,lon:-60.67,accuracy:5,capturedAt:1797120000000,source:'device'},title:'Árbol histórico',address:'Casiano Casas (ficticia)',category:'Arquitectura',notes:'Averiguar el 🌳 y su historia.',series:'Serie A',collections:['Centro','Patrimonio'],researchStatus:'active',researchNotes:'Consultar archivo',addressSource:'approximate'};
 for(const type of ['jpeg','png']){
  const original=new Blob([Buffer.from(fixtures[type],'base64')],{type:'image/'+type});
  const camera=await exif.read(original);assert.ok(camera.geo,'fixture has original GPS');
  assert.equal(await api.read(original),null);
  const enriched=await api.prepare(original,r,true),read=await api.read(enriched);
  assert.deepEqual(read,api.record(r));assert.deepEqual((await exif.read(enriched)).geo,camera.geo,'original EXIF unchanged');
  assert.ok(Buffer.from(await enriched.arrayBuffer()).includes(Buffer.from('exif:GPSLatitude')));
  const edited={...r,notes:'Actualizada',geo:null};
  const updated=await api.prepare(enriched,edited,true);assert.deepEqual(await api.read(updated),api.record(edited));
  const priv=await api.prepare(enriched,r,false);
  assert.equal(await api.read(priv),null);assert.deepEqual(await exif.read(priv),{});
  const raw=Buffer.from(await priv.arrayBuffer());assert.ok(!raw.includes(Buffer.from('PRIVATE GPS TEST'))&&!raw.includes(Buffer.from('exif:GPSLatitude'))&&!raw.includes(Buffer.from('RosarioRevelada')));
  if(process.env.RR_META_FIXTURE_DIR){for(const [label,b] of [['original',original],['enriched',enriched],['private',priv]])fs.writeFileSync(path.join(process.env.RR_META_FIXTURE_DIR,label+'.'+type),Buffer.from(await b.arrayBuffer()));}
 }
 await assert.rejects(()=>api.prepare(new Blob(['not a jpg'],{type:'image/jpeg'}),r,true),/Formato/);
 await assert.rejects(()=>api.prepare(new Blob(['not a jpg'],{type:'image/jpeg'}),r,false),/Formato/);
 const tooLarge={...r,notes:'x'.repeat(21000)};await assert.rejects(()=>api.prepare(new Blob([Buffer.from(fixtures.jpeg,'base64')],{type:'image/jpeg'}),tooLarge,true),/extensa/);
 console.log('OK: JPEG y PNG, GPS original conservado, ficha completa, actualización de metadatos, privacidad sin GPS/fecha/notas, formatos no compatibles.');
})().catch(e=>{console.error(e);process.exitCode=1});
