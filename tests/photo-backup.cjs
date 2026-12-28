// Tests for independent photo copies and the portable archive; no real photos.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const api=vm.runInThisContext(fs.readFileSync(require('node:path').join(__dirname,'../photo-backup.js'),'utf8')+'\nRRPhotoBackup');
(async()=>{
 const photo=new Blob([Uint8Array.of(1,2,3,4,5)],{type:'image/png'});
 const row={id:'a',date:1797120000000,photo,title:'Árbol',notes:'Nota',geo:{lat:-32.95,lon:-60.66},dateOffset:'-03:00'};
 assert.equal(api.fileName(row),'RosarioRevelada-2026-12-13-a.png');
 const result=await api.archive([row],11);assert.equal(result.incomplete,true);assert.equal(result.count,1);
 const restored=await api.unzip(result.blob);assert.equal(restored.expectedCount,11);assert.equal(restored.incomplete,true);assert.equal(restored.rows[0].notes,'Nota');assert.equal(restored.rows[0].dateOffset,'-03:00');assert.deepEqual(restored.rows[0].geo,row.geo);assert.equal(restored.rows[0].photo.type,'image/png');assert.deepEqual(new Uint8Array(await restored.rows[0].photo.arrayBuffer()),new Uint8Array(await photo.arrayBuffer()));
 const full=await api.archive([row,{...row,id:'b',photo:new Blob(['jpeg'],{type:'image/jpeg'})}],2);assert.equal(full.incomplete,false);assert.equal((await api.unzip(full.blob)).rows.length,2);
 const damaged=new Uint8Array(await result.blob.arrayBuffer());const nameLen=new DataView(damaged.buffer).getUint16(26,true);damaged[30+nameLen]^=0xff;await assert.rejects(()=>api.unzip(new Blob([damaged])),/dañado/);
 await assert.rejects(()=>api.unzip(result.blob.slice(0,-2)),/ZIP/);
 await assert.rejects(()=>api.archive([],11),/No hay fotografías/);
 const partial=await api.archive([row,{id:'bad',photo:new Blob()}],2);assert.equal(partial.incomplete,true);assert.equal(partial.count,1);
 let written=null,exists=false,aborted=false;const directory={queryPermission:async()=> 'granted',getFileHandle:async(name,opts)=>{if(!exists&&!opts?.create)throw Object.assign(new Error('missing'),{name:'NotFoundError'});exists=true;return {createWritable:async()=>({write:async data=>{written=data;},close:async()=>{},abort:async()=>{aborted=true;}}),getFile:async()=>written};}};
 assert.equal(await api.saveInFolder(directory,row),api.fileName(row));assert.equal(written,photo);assert.equal(aborted,false);await assert.rejects(()=>api.saveInFolder(directory,row),/Ya existe/);
 await assert.rejects(()=>api.saveInFolder({...directory,queryPermission:async()=> 'denied'},row),/permiso/);
 if(process.env.RR_ZIP_TEST_PATH)fs.writeFileSync(process.env.RR_ZIP_TEST_PATH,Buffer.from(await full.blob.arrayBuffer()));
 console.log('OK: originales íntegros, ZIP completo/parcial, metadatos, corrupción rechazada, copia externa verificada, colisión y permiso.');
})().catch(e=>{console.error(e);process.exitCode=1});
