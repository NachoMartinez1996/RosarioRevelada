// RR release 1.3.10
'use strict';
// Independent originals and a portable, uncompressed ZIP (no external libraries).
const RRPhotoBackup=(()=>{
 const MAX=1024*1024*1024, MAX_ENTRIES=10000, enc=new TextEncoder(), dec=new TextDecoder('utf-8',{fatal:true});
 const extension=type=>({'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/heic':'heic','image/heif':'heif','image/gif':'gif','image/avif':'avif','image/tiff':'tiff','image/bmp':'bmp','image/svg+xml':'svg'}[type]||'img');
 const validPhoto=r=>!!r&&typeof r.id==='string'&&r.id.length>0&&r.photo instanceof Blob&&r.photo.size>0&&/^image\/[a-z0-9.+-]+$/i.test(r.photo.type);
 const safe=s=>String(s).replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,100)||'foto';
 const fileName=r=>'RosarioRevelada-'+new Date(Number.isFinite(r.date)?r.date:0).toISOString().slice(0,10)+'-'+safe(r.id)+'.'+extension(r.photo.type);
 const table=Uint32Array.from({length:256},(_,i)=>{for(let j=0;j<8;j++)i=i&1?0xedb88320^(i>>>1):i>>>1;return i>>>0;});
 async function crc(blob){let c=0xffffffff;for(let offset=0;offset<blob.size;offset+=1048576){const data=new Uint8Array(await blob.slice(offset,offset+1048576).arrayBuffer());for(const b of data)c=table[(c^b)&255]^(c>>>8);}return (c^0xffffffff)>>>0;}
 const view=(n)=>new DataView(new ArrayBuffer(n));
 const bytes=v=>new Uint8Array(v.buffer);
 const u16=(v,i,n)=>v.setUint16(i,n,true),u32=(v,i,n)=>v.setUint32(i,n,true);
 async function makeZip(entries){
  if(entries.length>MAX_ENTRIES||entries.reduce((n,e)=>n+e.blob.size+enc.encode(e.name).length*2+76,22)>MAX)throw Error('La colección es demasiado grande para un ZIP móvil (límite 1 GB). Descargá originales individuales o usá una copia JSON si el dispositivo lo permite.');
  let offset=0;const parts=[],central=[],names=new Set();let centralSize=0;
  for(const {name,blob} of entries){
   if(names.has(name))throw Error('Nombre repetido de archivo');names.add(name);
   const n=enc.encode(name),sum=await crc(blob),local=view(30),dir=view(46);
   u32(local,0,0x04034b50);u16(local,4,20);u16(local,6,0x800);u16(local,12,33);u32(local,14,sum);u32(local,18,blob.size);u32(local,22,blob.size);u16(local,26,n.length);
   u32(dir,0,0x02014b50);u16(dir,4,20);u16(dir,6,20);u16(dir,8,0x800);u16(dir,14,33);u32(dir,16,sum);u32(dir,20,blob.size);u32(dir,24,blob.size);u16(dir,28,n.length);u32(dir,42,offset);
   parts.push(bytes(local),n,blob);central.push(bytes(dir),n);offset+=30+n.length+blob.size;centralSize+=46+n.length;
  }
  const end=view(22);u32(end,0,0x06054b50);u16(end,8,entries.length);u16(end,10,entries.length);u32(end,12,centralSize);u32(end,16,offset);
  return new Blob([...parts,...central,bytes(end)],{type:'application/zip'});
 }
 async function archive(rows,expected,extraMissing=0){
  const files=[],metadata=[],ids=new Set();let skipped=0;
  for(const r of rows){
   if(!validPhoto(r)||!Number.isFinite(r.date)||ids.has(r.id)){skipped++;continue;}ids.add(r.id);
   const {photo,...fields}=r, name='fotos/'+String(files.length+1).padStart(5,'0')+'-'+fileName(r);
   files.push({name,blob:photo});metadata.push({...fields,photoFile:name,photoType:photo.type});
  }
  if(!metadata.length)throw Error('No hay fotografías legibles para rescatar.');
  const expectedCount=Math.max(Number.isSafeInteger(expected)?expected:0,rows.length+extraMissing),incomplete=metadata.length<expectedCount||skipped>0;
  const manifest={format:'rosario-revelada-zip',version:1,exportedAt:Date.now(),incomplete,expectedCount,records:metadata};
  files.push({name:'coleccion.json',blob:new Blob([JSON.stringify(manifest,null,2)],{type:'application/json'})});
  return {blob:await makeZip(files),count:metadata.length,incomplete,expectedCount};
 }
 async function unzip(file){
  // Accept only the STORE archives produced by Rosario Revelada. Validate offsets,
  // matching local/central headers and CRC; never extract arbitrary filesystem paths.
  if(file.size<22||file.size>MAX)throw Error('ZIP inválido o demasiado grande.');
  const take=async(o,n)=>{if(o<0||n<0||o+n>file.size)throw Error('ZIP incompleto.');return new DataView(await file.slice(o,o+n).arrayBuffer());};
  const e=await take(file.size-22,22),s32=(v,i)=>v.getUint32(i,true),s16=(v,i)=>v.getUint16(i,true);
  const count=s16(e,10),start=s32(e,16),size=s32(e,12);
  if(s32(e,0)!==0x06054b50||s16(e,4)||s16(e,6)||s16(e,8)!==count||s16(e,20)||count>MAX_ENTRIES||start+size!==file.size-22)throw Error('ZIP no compatible. Usá el ZIP original generado por Rosario Revelada.');
  let pos=start,localOffset=0;const entries=new Map();
  for(let i=0;i<count;i++){
   const c=await take(pos,46),len=s16(c,28),extra=s16(c,30),comment=s16(c,32),n=s32(c,24),off=s32(c,42),sum=s32(c,16);
   if(s32(c,0)!==0x02014b50||s16(c,8)!==0x800||s16(c,10)!==0||s32(c,20)!==n||extra||comment||s16(c,34)||off!==localOffset||!len||len>256||pos+46+len>start+size)throw Error('ZIP no compatible o dañado.');
   const name=dec.decode((await take(pos+46,len)).buffer);pos+=46+len;
   if(!/^(coleccion\.json|fotos\/[a-zA-Z0-9_.-]+)$/.test(name)||entries.has(name))throw Error('Entrada ZIP inválida.');
   const l=await take(off,30);
   if(s32(l,0)!==0x04034b50||s16(l,6)!==0x800||s16(l,8)!==0||s32(l,14)!==sum||s32(l,18)!==n||s32(l,22)!==n||s16(l,26)!==len||s16(l,28)||dec.decode((await take(off+30,len)).buffer)!==name||off+30+len+n>start)throw Error('ZIP dañado.');
   const blob=file.slice(off+30+len,off+30+len+n);if(await crc(blob)!==sum)throw Error('Archivo ZIP dañado: '+name);
   entries.set(name,blob);localOffset=off+30+len+n;
  }
  if(pos!==start+size||localOffset!==start)throw Error('ZIP incompleto.');
  const meta=entries.get('coleccion.json');if(!meta||meta.size>30*1024*1024)throw Error('Faltan metadatos válidos.');
  const manifest=JSON.parse(await meta.text());
  if(manifest.format!=='rosario-revelada-zip'||manifest.version!==1||!Array.isArray(manifest.records)||manifest.records.length!==entries.size-1||typeof manifest.incomplete!=='boolean'||!Number.isSafeInteger(manifest.expectedCount)||manifest.expectedCount<manifest.records.length||manifest.incomplete!==(manifest.expectedCount>manifest.records.length))throw Error('Metadatos ZIP inválidos.');
  const used=new Set(),ids=new Set();
  const rows=manifest.records.map(r=>{
   if(!r||typeof r.id!=='string'||!r.id||ids.has(r.id)||!Number.isFinite(r.date)||typeof r.photoFile!=='string'||!r.photoFile.startsWith('fotos/')||used.has(r.photoFile)||typeof r.photoType!=='string'||!/^image\/[a-z0-9.+-]+$/i.test(r.photoType))throw Error('Registro ZIP inválido.');
   const blob=entries.get(r.photoFile);if(!blob||!blob.size)throw Error('Falta una fotografía del ZIP.');
   ids.add(r.id);used.add(r.photoFile);const {photoFile,photoType,...fields}=r;return {...fields,photo:blob.slice(0,blob.size,photoType)};
  });
  return {rows,incomplete:manifest.incomplete,expectedCount:manifest.expectedCount};
 }
 async function saveInFolder(dir,r){
  if(await dir.queryPermission({mode:'readwrite'})!=='granted')throw Error('La carpeta necesita permiso de escritura.');
  const name=fileName(r);
  try{await dir.getFileHandle(name);throw Error('Ya existe un archivo con ese nombre; no se sobrescribió.');}
  catch(e){if(e.name!=='NotFoundError')throw e;}
  const f=await dir.getFileHandle(name,{create:true}),writer=await f.createWritable();
  try{await writer.write(r.photo);await writer.close();}catch(e){try{await writer.abort();}catch(_){}throw e;}
  const check=await f.getFile();if(check.size!==r.photo.size||await crc(check)!==await crc(r.photo))throw Error('No se pudo verificar la copia externa.');
  return name;
 }
 return {validPhoto,fileName,archive,unzip,saveInFolder};
})();
