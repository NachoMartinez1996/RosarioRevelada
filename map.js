// RR release 1.0.4
'use strict';
const RRMap=(()=>{
 const K=111320,C=Math.cos(33*Math.PI/180),ORIGIN=[-60.65,-32.95];
 const world=(lon,lat)=>[(lon-ORIGIN[0])*K*C,(ORIGIN[1]-lat)*K];
 const geo=(x,y)=>[ORIGIN[0]+x/(K*C),ORIGIN[1]-y/K];
 const hasGeo=r=>r.geo&&Number.isFinite(r.geo.lat)&&Number.isFinite(r.geo.lon)&&Math.abs(r.geo.lat)<=90&&Math.abs(r.geo.lon)<=180;
 function create({getRecords,prepare,viewPhoto}){
  const $=id=>document.getElementById(id),panel=$('localMap'),canvas=$('mapCanvas'),ctx=canvas.getContext('2d'),select=$('mapPhoto'),detail=$('mapSelection');
  let center=[0,0],scale=.025,width=0,height=0,frame=0,selected=null,source='',hits=[],preview=null,dragged=false;
  const points=()=>getRecords().filter(hasGeo),clamp=s=>Math.max(.000005,Math.min(5,s));
  const toScreen=(x,y)=>[(x-center[0])*scale+width/2,(y-center[1])*scale+height/2];
  const toWorld=(x,y)=>[(x-width/2)/scale+center[0],(y-height/2)/scale+center[1]];
  function invalidate(){if(!panel.hidden&&!frame)frame=requestAnimationFrame(()=>{frame=0;draw();});}
  function size(){const rect=canvas.getBoundingClientRect();width=rect.width;height=rect.height;const d=Math.min(2,window.devicePixelRatio||1);if(canvas.width!==Math.round(width*d)||canvas.height!==Math.round(height*d)){canvas.width=Math.round(width*d);canvas.height=Math.round(height*d);}return d;}
  function fitCoords(coords,minSpan=600){if(!coords.length)return city();size();let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;for(const [x,y] of coords){minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);}center=[(minX+maxX)/2,(minY+maxY)/2];scale=clamp(Math.min(Math.max(100,width-70)/Math.max(minSpan,maxX-minX),Math.max(100,height-70)/Math.max(minSpan,maxY-minY)));invalidate();}
  function setView(view){$('mapFit').setAttribute('aria-pressed',String(view==='collection'));$('mapCity').setAttribute('aria-pressed',String(view==='city'));}
  function city(){setView('city');fitCoords([world(-60.80,-33.06),world(-60.56,-32.83)]);}
  function fit(){const all=points();if(!all.length)return city();setView('collection');fitCoords(all.map(r=>world(r.geo.lon,r.geo.lat)));}
  function zoom(f,x=width/2,y=height/2){setView(null);const a=toWorld(x,y);scale=clamp(scale*f);const b=toWorld(x,y);center[0]+=a[0]-b[0];center[1]+=a[1]-b[1];invalidate();}
  function draw(){if(panel.hidden||!ctx)return;const d=size();if(!width||!height)return;ctx.setTransform(d,0,0,d,0,0);const css=getComputedStyle(document.documentElement),dark=document.documentElement.dataset.theme==='dark';
   const color=k=>css.getPropertyValue(k).trim();ctx.fillStyle=color('--soft');ctx.fillRect(0,0,width,height);
   const [w,n]=geo(...toWorld(-30,-30)),[e,s]=geo(...toWorld(width+30,height+30));
   const roads=RRGeo.visible(w,s,e,n),labels=[];ctx.strokeStyle=dark?'#516b6e':'#b5c7c4';ctx.lineWidth=scale>.12?2.2:scale>.03?1.1:.65;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();
   for(const r of roads){let prev=null,best=null;for(const p of r.points){const xy=toScreen(...world(p[0],p[1]));if(!prev)ctx.moveTo(...xy);else{ctx.lineTo(...xy);if(scale>=.16){const mx=(prev[0]+xy[0])/2,my=(prev[1]+xy[1])/2,len=Math.hypot(xy[0]-prev[0],xy[1]-prev[1]);if(mx>30&&mx<width-30&&my>15&&my<height-15&&len>45&&(!best||len>best.len))best={x:mx,y:my,len,name:r.name};}}prev=xy;}if(best)labels.push(best);}
   ctx.stroke();
   if(labels.length){ctx.font='11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color('--muted');const used=[],names=new Set();labels.sort((a,b)=>b.len-a.len);for(const l of labels){if(names.has(l.name))continue;const half=ctx.measureText(l.name).width/2+3;if(l.x-half<3||l.x+half>width-3||used.some(b=>Math.abs(b.y-l.y)<17&&Math.abs(b.x-l.x)<b.half+half))continue;ctx.lineWidth=3;ctx.strokeStyle=color('--soft');ctx.strokeText(l.name,l.x,l.y);ctx.fillText(l.name,l.x,l.y);used.push({...l,half});names.add(l.name);}}
   hits=[];const markers=points().sort((a,b)=>Number(a.id===selected)-Number(b.id===selected));for(const r of markers){const [x,y]=toScreen(...world(r.geo.lon,r.geo.lat));if(x<-15||x>width+15||y<-15||y>height+15)continue;const active=r.id===selected;ctx.beginPath();ctx.arc(x,y,active?10:7,0,Math.PI*2);ctx.fillStyle=active?(dark?'#ffcc8a':'#a65a17'):color('--accent');ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=color('--surface');ctx.stroke();hits.push({id:r.id,x,y});}
   const target=80/scale,pow=10**Math.floor(Math.log10(target)),meters=[1,2,5,10].map(v=>v*pow).filter(v=>v<=target).pop()||pow;const bar=$('mapScale');bar.style.width=Math.max(28,meters*scale)+'px';bar.textContent=meters>=1000?(meters/1000)+' km':meters+' m';
  }
  function external(r){const a=document.createElement('a');a.textContent='Abrir en OpenStreetMap (Internet)';a.href='https://www.openstreetmap.org/?mlat='+r.geo.lat+'&mlon='+r.geo.lon+'#map=18/'+r.geo.lat+'/'+r.geo.lon;a.target='_blank';a.rel='noopener';return a;}
  function item(tag,t){const e=document.createElement(tag);e.textContent=t;return e;}
  function showDetail(){if(preview){URL.revokeObjectURL(preview);preview=null;}detail.replaceChildren();const r=points().find(r=>r.id===selected);detail.hidden=!r;if(!r)return;detail.append(item('h3',r.title||'Sin título'),item('p',r.address||r.geo.lat.toFixed(5)+', '+r.geo.lon.toFixed(5)));if(r.photo instanceof Blob){preview=URL.createObjectURL(r.photo);const im=new Image();im.src=preview;im.alt=r.title||'Fotografía registrada';detail.append(im);}
   const row=item('div','');row.className='actions';const btn=item('button','Ver fotografía');btn.type='button';btn.className='secondary';btn.onclick=()=>viewPhoto(r);row.append(btn);if(navigator.onLine)row.append(external(r));else{const msg=item('span','OpenStreetMap requiere Internet.');msg.className='small';row.append(msg);}detail.append(row);}
  function choose(id,focus=false){const r=points().find(r=>r.id===id);selected=r?.id||null;select.value=selected||'';if(r&&focus){setView(null);fitCoords([world(r.geo.lon,r.geo.lat)],420);}showDetail();invalidate();}
  function refresh(){if(panel.hidden)return;const all=points().sort((a,b)=>b.date-a.date);select.replaceChildren(new Option('Elegí una fotografía',''),...all.map(r=>new Option((r.title||'Sin título')+' · '+(r.address||new Date(r.date).toLocaleDateString('es-AR')),r.id)));select.disabled=!all.length;if(!all.some(r=>r.id===selected))selected=null;select.value=selected||'';$('localMapStatus').textContent=all.length+' '+(all.length===1?'fotografía con ubicación':'fotografías con ubicación')+(RRGeo.count()?' · Calles disponibles sin Internet.':' · Sin calles descargadas; podés ver los marcadores.');$('mapPrepare').hidden=RRGeo.count()>0;$('mapAttribution').textContent=RRGeo.count()?'Cartografía: '+(source||'datos locales')+(source.includes('OpenStreetMap')?' · ODbL (openstreetmap.org/copyright)':''):'No hay cartografía de calles descargada.';showDetail();invalidate();}
  function open(id){panel.hidden=false;refresh();if(id)choose(id,true);else{choose(null);fit();}panel.scrollIntoView({behavior:'smooth',block:'start'});}
  $('openMap').onclick=()=>open();$('closeMap').onclick=()=>{panel.hidden=true;if(preview){URL.revokeObjectURL(preview);preview=null;}detail.replaceChildren();$('openMap').focus({preventScroll:true});};$('mapFit').onclick=fit;$('mapCity').onclick=city;$('mapPrepare').onclick=prepare;$('mapPlus').onclick=()=>zoom(1.5);$('mapMinus').onclick=()=>zoom(1/1.5);select.onchange=()=>choose(select.value,true);
  const pointers=new Map(),position=e=>{const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];};
  canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;if(!pointers.size)dragged=false;else dragged=true;pointers.set(e.pointerId,position(e));canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;const old=[...pointers.values()],p=position(e),prev=pointers.get(e.pointerId);pointers.set(e.pointerId,p);if(old.length===1){const dx=p[0]-prev[0],dy=p[1]-prev[1];if(dx||dy){dragged=true;setView(null);center[0]-=dx/scale;center[1]-=dy/scale;invalidate();}}else if(old.length===2){setView(null);const next=[...pointers.values()],mid=a=>[(a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2],dist=a=>Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);const a=mid(old),b=mid(next),anchor=toWorld(...a);scale=clamp(scale*dist(next)/Math.max(1,dist(old)));const after=toWorld(...b);center[0]+=anchor[0]-after[0];center[1]+=anchor[1]-after[1];invalidate();}});
  canvas.addEventListener('pointerup',e=>{if(!pointers.has(e.pointerId))return;const p=position(e);pointers.delete(e.pointerId);if(!dragged&&!pointers.size){const hit=[...hits].reverse().find(h=>Math.hypot(h.x-p[0],h.y-p[1])<=18);if(hit)choose(hit.id);}});for(const name of ['pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>pointers.delete(e.pointerId));
  canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY<0?1.2:1/1.2,...position(e));},{passive:false});
  canvas.addEventListener('keydown',e=>{const steps={ArrowLeft:[-70,0],ArrowRight:[70,0],ArrowUp:[0,-70],ArrowDown:[0,70]};if(steps[e.key]){e.preventDefault();setView(null);center[0]+=steps[e.key][0]/scale;center[1]+=steps[e.key][1]/scale;invalidate();}else if(['+','=','-'].includes(e.key)){e.preventDefault();zoom(e.key==='-'?1/1.5:1.5);}});
  if(typeof ResizeObserver==='function')new ResizeObserver(invalidate).observe(canvas);else window.addEventListener('resize',invalidate);new MutationObserver(invalidate).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  return {open,refresh,setSource:s=>{if(s)source=s;refresh();},network:()=>{if(!panel.hidden)showDetail();}};
 }
 return {create};
})();
