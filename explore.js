// RR release 1.3.11
'use strict';
const RRExplore=(()=>{
const key=s=>String(s||'').normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('es-AR');
function collections(value){const list=Array.isArray(value)?value:typeof value==='string'?value.split(/\r?\n/):[],seen=new Set(),out=[];for(const raw of list){if(typeof raw!=='string')continue;const name=raw.trim().replace(/\s+/g,' ').slice(0,120),k=key(name);if(k&&!seen.has(k)){seen.add(k);out.push(name);}if(out.length>=50)break;}return out;}
function names(records){const found=new Map();for(const r of records)for(const n of collections(r.collections)){const k=key(n);if(!found.has(k))found.set(k,n);}return [...found.values()].sort((a,b)=>a.localeCompare(b,'es-AR'));}
const labels={none:'Sin investigación',pending:'Pendiente',active:'En investigación',done:'Investigada'};
function research(r){return Object.hasOwn(labels,r.researchStatus)?r.researchStatus:key(r.category)===key('Pendientes de investigación')?'pending':'none';}
function valid(p){return p&&Number.isFinite(p.lat)&&Number.isFinite(p.lon)&&Math.abs(p.lat)<=90&&Math.abs(p.lon)<=180;}
function distance(a,b){if(!valid(a)||!valid(b))return Infinity;const rad=Math.PI/180,x=(b.lat-a.lat)*rad,y=(b.lon-a.lon)*rad,h=Math.sin(x/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin(y/2)**2;return 6371008.8*2*Math.asin(Math.sqrt(Math.min(1,Math.max(0,h))));}
function nearby(records,center,radius){return records.map(record=>({record,distance:distance(center,record.geo)})).filter(x=>Number.isFinite(x.distance)&&x.distance<=radius).sort((a,b)=>a.distance-b.distance||b.record.date-a.record.date);}
function formatDistance(m){return m<1000?Math.round(m)+' m':(m/1000).toLocaleString('es-AR',{maximumFractionDigits:2})+' km';}
return {key,collections,names,labels,research,valid,distance,nearby,formatDistance};})();