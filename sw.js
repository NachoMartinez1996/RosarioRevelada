const VERSION='1.3.11';
const CACHE='rosario-revelada-v'+VERSION;
const ASSETS=["pwa-offline.js","./pwa-latest.js?v=1",'index.html','pwa-contact.js?v=1','style.css','app.js','geo.js','map.js','exif.js','memory.js','address.js','explore.js','photo-backup.js','photo-metadata.js','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png','qr.svg'];
const url=path=>new URL(path,self.registration.scope).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 try{
  for(const path of ASSETS){
   const res=await fetch(url(path),{cache:'reload'});
   if(!res.ok)throw Error('No se pudo descargar '+path);
   if(path==='index.html'||path==='app.js'||path==='geo.js'||path==='map.js'||path==='exif.js'||path==='memory.js'||path==='address.js'||path==='explore.js'||path==='photo-backup.js'||path==='photo-metadata.js'||path==='style.css'){
    const body=await res.clone().text();
    const marker=path==='index.html'?'data-release="'+VERSION+'"':path==='style.css'?'/* RR release '+VERSION:'// RR release '+VERSION;
    if(!body.includes(marker))throw Error('Archivo de otra versión: '+path);
   }
   await cache.put(url(path),res);
  }
  const html=await cache.match(url('index.html'));
  await cache.put(url(''),html);
 }catch(e){await caches.delete(CACHE);throw e;}
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('rosario-revelada-v')&&k!==CACHE)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')event.waitUntil(self.skipWaiting());});
self.addEventListener('fetch',event=>{if(new URL(event.request.url).pathname===new URL("pwa-release.json",self.registration.scope).pathname)return;
 const u=new URL(event.request.url);
 if(event.request.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope))return;
 if(event.request.mode==='navigate'){event.respondWith(caches.open(CACHE).then(c=>c.match(url('index.html'))).then(res=>res||fetch(event.request)));return;}
 event.respondWith(caches.open(CACHE).then(c=>c.match(event.request)).then(res=>res||fetch(event.request)));
});
// Actualizar estos datos en cada publicación.
self.addEventListener('message',event=>{if(event.data?.type==='PWA_GET_RELEASE_NOTES'&&event.ports[0])event.ports[0].postMessage({"type":"PWA_RELEASE_NOTES","version":"1.3.11","notes":"Copias fotográficas recuperables JPEG/PNG con ficha y GPS sin recomprimir; opción de privacidad sin metadatos personales, recuperación de ficha desde imagen y ZIP individual para otros formatos.","history":[["1.3.2","Agregamos Contacto y sugerencias para enviar ideas, consultas o informes de errores con el nombre y la versión de la aplicación."],["1.3.3","La búsqueda comprueba la última publicación, permite saltar versiones intermedias y muestra las novedades acumuladas disponibles antes de instalar. Se conservan los datos."],["1.3.4","Aviso comprobable de preparación sin conexión para la aplicación base; se verifica por separado el plano descargado y su numeración. Se corrigen las marcas de versión de los recursos."],["1.3.5","Acceso fijo a Sacar foto desde cualquier sección, con espacio para no tapar el contenido. La descarga de calles divide sectores ante errores temporales del servidor y conserva la cartografía anterior si falla."],["1.3.6","Clasificación rápida de fotografías: desplegables de títulos, categorías, direcciones anteriores, series y colecciones sugeridas. Se pueden personalizar los textos, guardar desde arriba y editar las fichas en cualquier momento."],["1.3.7","Recuperación automática y manual del plano desde una copia OSM alojada en GitHub cuando esté disponible; respaldo cartográfico local separado de la caché de versiones. Se conservan las fotos y la cartografía válida."],["1.3.8","Se solicita automáticamente almacenamiento persistente; se detectan discrepancias en el recuento de fotografías y se evita mostrar o exportar como completa una colección posiblemente incompleta."],["1.3.9","Pie fijo con versión, compartir y buscar actualización; preferencias, instalación y preparación sin conexión quedan en un menú. La cámara conserva su acceso rápido y no se modifican fotos ni planos."],["1.3.10","Protección de fotografías: copia externa al capturar, descarga de originales, ZIP con imágenes y fichas, rescate de colecciones incompletas y restauración sin reemplazar registros."],["1.3.11","Copias fotográficas recuperables JPEG/PNG con ficha y GPS sin recomprimir; opción de privacidad sin metadatos personales, recuperación de ficha desde imagen y ZIP individual para otros formatos."]]});});

// Protocolo de comprobación de la caché de esta versión.
self.addEventListener('message',event=>{if(event.data?.type!=='PWA_OFFLINE_CHECK'||!event.ports[0])return;
event.waitUntil((async()=>{const port=event.ports[0];try{const missing=[];const cache=await caches.open(CACHE);for(const path of ASSETS){const u=new URL(path,self.registration.scope);const response=await cache.match(u.href);if(!response||!response.ok)missing.push(u.origin===self.location.origin?decodeURIComponent(u.pathname.slice(new URL(self.registration.scope).pathname.length))+u.search:u.href);}port.postMessage({version:"1.3.11",missing});}catch{port.postMessage({version:"1.3.11",error:true});}})());});
