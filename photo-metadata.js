// RR release 1.3.11
'use strict';
// Portable photo copies: lossless JPEG/PNG metadata, no network or recompression.
const RRPhotoMeta=(()=>{
 const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true}),xmpPrefix=enc.encode('http://ns.adobe.com/xap/1.0/\0'),rrPrefix=enc.encode('RosarioRevelada-XMP\0');
 const ns='https://nachomartinez1996.github.io/RosarioRevelada/metadata/1/',MAX=60000;
 const starts=(a,b)=>a.length>=b.length&&b.every((v,i)=>a[i]===v);
 const dateOK=v=>Number.isFinite(v)&&Number.isFinite(new Date(v).getTime());
 const str=(v,max)=>typeof v==='string'?v.slice(0,max):'';
 const num=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max?v:null;
 function record(r){
  if(!r||typeof r.id!=='string'||!r.id||r.id.length>200||!dateOK(r.date))throw Error('Ficha inválida');
  const g=r.geo,geo=g&&num(g.lat,-90,90)!==null&&num(g.lon,-180,180)!==null?{lat:g.lat,lon:g.lon,accuracy:num(g.accuracy,0,100000000),capturedAt:dateOK(g.capturedAt)?g.capturedAt:null,source:str(g.source,80)||'rr-copy',...(typeof g.query==='string'?{query:str(g.query,250)}:{})}:null;
  return {id:r.id,date:r.date,dateSource:str(r.dateSource,60)||'legacy',dateOffset:/^[+-]\d{2}:\d{2}$/.test(r.dateOffset||'')?r.dateOffset:null,createdAt:dateOK(r.createdAt)?r.createdAt:r.date,updatedAt:dateOK(r.updatedAt)?r.updatedAt:r.date,geo,title:str(r.title,160),address:str(r.address,1000),category:str(r.category,80),notes:str(r.notes,20000),series:str(r.series,120),collections:Array.isArray(r.collections)?r.collections.filter(x=>typeof x==='string').slice(0,100).map(x=>str(x,200)):[],researchStatus:['none','pending','active','done'].includes(r.researchStatus)?r.researchStatus:'none',researchNotes:str(r.researchNotes,5000),addressSource:str(r.addressSource,100)||null};
 }
 function to64(arr){let s='';for(let i=0;i<arr.length;i+=8192)s+=String.fromCharCode(...arr.subarray(i,i+8192));return btoa(s);}
 const from64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 const gps=(n,pos,neg)=>Math.floor(Math.abs(n))+','+((Math.abs(n)%1)*60).toFixed(8)+(n<0?neg:pos);
 function xml(r){
  const fields=record(r), json=JSON.stringify({format:'rosario-revelada-photo',version:1,record:fields});
  // If existing fields exceed this representation, fall back to the complete ZIP.
  if(['title','address','category','notes','series','researchNotes'].some(k=>typeof r[k]==='string'&&r[k]!==fields[k])||Array.isArray(r.collections)&&JSON.stringify(r.collections)!==JSON.stringify(fields.collections))throw Error('Ficha demasiado extensa para una imagen');
  const b64=to64(enc.encode(json)),g=fields.geo;
  const out='<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:rr="'+ns+'" xmlns:exif="http://ns.adobe.com/exif/1.0/" xmlns:xmp="http://ns.adobe.com/xap/1.0/"><xmp:CreateDate>'+new Date(fields.date).toISOString()+'</xmp:CreateDate>'+(g?'<exif:GPSLatitude>'+gps(g.lat,'N','S')+'</exif:GPSLatitude><exif:GPSLongitude>'+gps(g.lon,'E','W')+'</exif:GPSLongitude>':'')+'<rr:Record>'+b64+'</rr:Record></rdf:Description></rdf:RDF></x:xmpmeta>';
  const bytes=enc.encode(out);if(bytes.length>MAX)throw Error('Ficha demasiado extensa para una imagen');return bytes;
 }
 function parseXML(bytes){
  if(bytes.length>MAX)return null;
  try{const s=dec.decode(bytes);if(!s.includes('xmlns:rr="'+ns+'"'))return null;const m=s.match(/<rr:Record>([A-Za-z0-9+/=]+)<\/rr:Record>/);if(!m)return null;const p=JSON.parse(dec.decode(from64(m[1])));if(p.format!=='rosario-revelada-photo'||p.version!==1)return null;return record(p.record);}catch(_){return null;}
 }
 // Parse JPEG marker streams, including subsequent progressive scans. Entropy
 // data is never decoded; only APP/COM blocks are changed.
 function jpeg(a){
  if(a.length<4||a[0]!==255||a[1]!==216)throw Error('JPEG inválido');
  let p=2,scan=false;const chunks=[];
  while(p<a.length){
   if(scan){const start=p;let found=false;while(p<a.length){if(a[p++]!==255)continue;const lead=p-1;while(p<a.length&&a[p]===255)p++;if(p===a.length)break;const m=a[p];if(m===0||(m>=208&&m<=215)){p++;continue;}p=lead;found=true;break;}if(p>start)chunks.push({start,end:p,marker:null});if(!found)throw Error('JPEG incompleto');scan=false;continue;}
   const start=p;if(a[p++]!==255)throw Error('JPEG inválido');while(p<a.length&&a[p]===255)p++;const m=a[p++];
   if(m===217){chunks.push({start,end:p,marker:m});return {chunks,end:p};}
   if(m===1||(m>=208&&m<=215)){chunks.push({start,end:p,marker:m});continue;}
   if(m===0||m===216||p+2>a.length)throw Error('JPEG inválido');
   const len=(a[p]<<8)|a[p+1],data=p+2,end=p+len;if(len<2||end>a.length)throw Error('JPEG incompleto');
   chunks.push({start,end,marker:m,data});p=end;if(m===218)scan=true;
  }
  throw Error('JPEG incompleto');
 }
 function seg(marker,payload){
  if(payload.length>65533)throw Error('Metadatos JPEG demasiado extensos');
  const b=new Uint8Array(payload.length+4),len=payload.length+2;b.set([255,marker,len>>8,len&255]);b.set(payload,4);return b;
 }
 const concat=(a,b)=>{const x=new Uint8Array(a.length+b.length);x.set(a);x.set(b,a.length);return x;};
 function jpegMeta(a,c){if(c.marker!==225&&c.marker!==239)return null;const b=a.subarray(c.data,c.end);if(c.marker===225&&starts(b,xmpPrefix))return {standard:true,record:parseXML(b.subarray(xmpPrefix.length))};if(c.marker===239&&starts(b,rrPrefix))return {standard:false,record:parseXML(b.subarray(rrPrefix.length)),own:true};return null;}
 // Preserve only EXIF orientation on privacy copies (not GPS, dates, serials,
 // EXIF thumbnails or comments). This avoids rotating many camera images.
 function orientation(b){
  try{if(!starts(b,enc.encode('Exif\0\0'))||b.length<14)return null;const d=new DataView(b.buffer,b.byteOffset+6,b.length-6),le=d.getUint16(0)===0x4949;if(!le&&d.getUint16(0)!==0x4d4d||d.getUint16(2,le)!==42)return null;const off=d.getUint32(4,le),n=d.getUint16(off,le);if(n>4096||off+2+n*12>d.byteLength)return null;for(let i=0;i<n;i++){const o=off+2+i*12;if(d.getUint16(o,le)===0x112&&d.getUint16(o+2,le)===3&&d.getUint32(o+4,le)===1){const v=d.getUint16(o+8,le);return v>=1&&v<=8?v:null;}}}catch(_){}return null;
 }
 const orientationExif=v=>Uint8Array.of(69,120,105,102,0,0,77,77,0,42,0,0,0,8,0,1,1,18,0,3,0,0,0,1,0,v,0,0,0,0,0,0);
 const pngSig=Uint8Array.of(137,80,78,71,13,10,26,10);
 const table=Uint32Array.from({length:256},(_,i)=>{for(let j=0;j<8;j++)i=i&1?0xedb88320^(i>>>1):i>>>1;return i>>>0;});
 function crc(a){let c=0xffffffff;for(const v of a)c=table[(c^v)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
 function png(a){
  if(!starts(a,pngSig))throw Error('PNG inválido');let p=8;const d=new DataView(a.buffer,a.byteOffset,a.byteLength),chunks=[];
  while(p+12<=a.length){const len=d.getUint32(p),data=p+8,end=p+12+len;if(end>a.length)throw Error('PNG incompleto');const type=String.fromCharCode(...a.subarray(p+4,p+8));if(!/^[A-Za-z]{4}$/.test(type))throw Error('PNG inválido');chunks.push({start:p,end,data,length:len,type});p=end;if(type==='IEND'){if(len||chunks[0]?.type!=='IHDR'||!chunks.some(c=>c.type==='IDAT'))throw Error('PNG inválido');return {chunks,end:p};}}
  throw Error('PNG incompleto');
 }
 function pngChunk(type,data){const out=new Uint8Array(data.length+12),d=new DataView(out.buffer);d.setUint32(0,data.length);out.set(enc.encode(type),4);out.set(data,8);d.setUint32(out.length-4,crc(out.subarray(4,out.length-4)));return out;}
 function pngText(a,c){
  if(c.type!=='iTXt'||c.length>MAX+100)return null;const b=a.subarray(c.data,c.end-4),z=b.indexOf(0);if(z<0)return null;const key=String.fromCharCode(...b.subarray(0,z));if(!['XML:com.adobe.xmp','RosarioRevelada'].includes(key))return null;
  if(new DataView(a.buffer,a.byteOffset,a.byteLength).getUint32(c.end-4)!==crc(a.subarray(c.start+4,c.end-4)))return null;
  if(b[z+1]!==0||b[z+2]!==0)return {standard:key==='XML:com.adobe.xmp',record:null,own:key==='RosarioRevelada'};
  const langEnd=b.indexOf(0,z+3),nameEnd=langEnd<0?-1:b.indexOf(0,langEnd+1);if(nameEnd<0)return null;
  return {standard:key==='XML:com.adobe.xmp',own:key==='RosarioRevelada',record:parseXML(b.subarray(nameEnd+1))};
 }
 const pngTextChunk=(key,data)=>pngChunk('iTXt',concat(enc.encode(key+'\0\0\0\0\0'),data));
 function kind(a){return a[0]===255&&a[1]===216?'jpeg':starts(a,pngSig)?'png':null;}
 async function read(blob){
  if(!blob||!['image/jpeg','image/jpg','image/png'].includes(blob.type))return null;
  try{const a=new Uint8Array(await blob.arrayBuffer()),k=kind(a);if(!k)return null;const layout=k==='jpeg'?jpeg(a):png(a);for(const c of layout.chunks){const m=k==='jpeg'?jpegMeta(a,c):pngText(a,c);if(m?.record)return m.record;}return null;}catch(_){return null;}
 }
 async function prepare(blob,r,include){
  const a=new Uint8Array(await blob.arrayBuffer()),k=kind(a);
  if(!k)throw Error('Formato no compatible con metadatos de fotografía');
  const x=include?xml(r):null,parts=[];
  if(k==='jpeg'){
   const layout=jpeg(a);parts.push(a.subarray(0,2));
   const otherXMP=layout.chunks.some(c=>{const m=jpegMeta(a,c);return m?.standard&&!m.record;});
   let added=false,orient=null;
   if(!include){for(const c of layout.chunks){if(c.marker===225){orient=orientation(a.subarray(c.data,c.end));if(orient)break;}}}
   for(const c of layout.chunks){
    const m=jpegMeta(a,c),app=c.marker>=224&&c.marker<=239,isJFIF=c.marker===224&&starts(a.subarray(c.data,c.end),enc.encode('JFIF\0')),isICC=c.marker===226&&starts(a.subarray(c.data,c.end),enc.encode('ICC_PROFILE\0')),isAdobe=c.marker===238&&starts(a.subarray(c.data,c.end),enc.encode('Adobe'));
    if(!added&&!app){if(include)parts.push(seg(otherXMP?239:225,concat(otherXMP?rrPrefix:xmpPrefix,x)));else if(orient&&orient!==1)parts.push(seg(225,orientationExif(orient)));added=true;}
    if(include){if(m?.record||m?.own)continue;}else if((app&&!isJFIF&&!isICC&&!isAdobe)||c.marker===254)continue;
    parts.push(a.subarray(c.start,c.end));
   }
   if(include&&layout.end<a.length)parts.push(a.subarray(layout.end));
  }else{
   const layout=png(a),otherXMP=layout.chunks.some(c=>{const m=pngText(a,c);return m?.standard&&!m.record;});parts.push(pngSig);
   const technical=new Set(['tRNS','gAMA','cHRM','sRGB','iCCP','sBIT','pHYs','bKGD','hIST','acTL','fcTL','fdAT','cICP','mDCV','cLLI']);
   let added=false,orient=null;if(!include){for(const c of layout.chunks){if(c.type==='eXIf'){orient=orientation(concat(enc.encode('Exif\0\0'),a.subarray(c.data,c.end-4)));if(orient)break;}}}
   for(const c of layout.chunks){
    const m=pngText(a,c);
    if(!added&&c.type==='IDAT'){if(include)parts.push(pngTextChunk(otherXMP?'RosarioRevelada':'XML:com.adobe.xmp',x));else if(orient&&orient!==1)parts.push(pngChunk('eXIf',orientationExif(orient).subarray(6)));added=true;}
    if(include){if(m?.record||m?.own)continue;}else if(c.type[0]===c.type[0].toLowerCase()&&!technical.has(c.type))continue;
    parts.push(a.subarray(c.start,c.end));
   }
   if(include&&layout.end<a.length)parts.push(a.subarray(layout.end));
  }
  const result=new Blob(parts,{type:k==='jpeg'?'image/jpeg':'image/png'});
  if(include){const recovered=await read(result);if(!recovered||JSON.stringify(recovered)!==JSON.stringify(record(r)))throw Error('No se pudo verificar la ficha embebida');}
  return result;
 }
 return {read,prepare,record};
})();
