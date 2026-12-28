// RR release 1.3.11
'use strict';
const RRMemory=(()=>{
const pad=n=>String(n).padStart(2,'0');
function dateParts(value){const d=new Date(value);return {day:d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),time:pad(d.getHours())+':'+pad(d.getMinutes())};}
function parseDate(day,time){if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time))return NaN;const d=new Date(day+'T'+time);if(!Number.isFinite(d.getTime()))return NaN;const p=dateParts(d);return p.day===day&&p.time===time?d.getTime():NaN;}
function formatDate(value){const p=dateParts(value),[y,m,d]=p.day.split('-');return d+'/'+m+'/'+y+' · '+p.time;}
const seriesKey=s=>String(s||'').trim().replace(/\s+/g,' ').normalize('NFC').toLocaleLowerCase('es-AR');
function seriesNames(records){const names=new Map();for(const r of records){const n=String(r.series||'').trim(),k=seriesKey(n);if(k&&!names.has(k))names.set(k,n);}return [...names.values()].sort((a,b)=>a.localeCompare(b,'es-AR'));}
function ordered(records,key=''){return records.filter(r=>!key||seriesKey(r.series)===key).slice().sort((a,b)=>a.date-b.date||String(a.id).localeCompare(String(b.id)));}
function pair(records,first,second){const a=records.find(r=>r.id===first),b=records.find(r=>r.id===second);return a&&b&&a.id!==b.id?ordered([a,b]):[];}
return {dateParts,parseDate,formatDate,seriesKey,seriesNames,ordered,pair};})();