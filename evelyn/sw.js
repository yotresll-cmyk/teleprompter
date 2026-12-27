// Guarda la app entera dentro del iPad para que abra sin internet.
// Usa su propio almacén (IndexedDB) para que ninguna otra app de esta web pueda borrárselo.
const VERSION='8b20f0651438',ARCH=['index.html','manifest.json','icono-180.png','icono-192.png','icono-512.png','lib/Sortable.min.js','lib/pdf.min.js','lib/pdf.worker.min.js'];
const TIPO={html:'text/html; charset=utf-8',json:'application/json',png:'image/png',js:'text/javascript; charset=utf-8'};
const abre=()=>new Promise((r,j)=>{const q=indexedDB.open('repertorio-evelyn-app',1);q.onupgradeneeded=()=>q.result.createObjectStore('a');q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});
const usa=async(modo,f)=>{const d=await abre();try{return await new Promise((r,j)=>{const t=d.transaction('a',modo),s=f(t.objectStore('a'));t.oncomplete=()=>r(s&&s.result);t.onerror=t.onabort=()=>j(t.error)})}finally{d.close()}};
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const todo=await Promise.all(ARCH.map(async a=>{const r=await fetch(a,{cache:'reload'});if(!r.ok)throw Error(a+' '+r.status);return[a,await r.arrayBuffer()]}));
 await usa('readwrite',s=>{for(const[a,b]of todo)s.put(b,a);s.put(VERSION,'version')});self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),base=new URL('./',self.location).pathname;
 if(e.request.method!=='GET'||u.origin!==self.location.origin||!u.pathname.startsWith(base))return;
 const a=u.pathname.slice(base.length)||'index.html';if(!ARCH.includes(a))return;
 e.respondWith(usa('readonly',s=>s.get(a)).catch(()=>null).then(b=>b?new Response(b,{headers:{'Content-Type':TIPO[a.split('.').pop()]}}):fetch(e.request)))});
