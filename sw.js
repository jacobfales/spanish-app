'use strict';
// Cambia esta versión cuando cambies el HTML, CSS, JS o los iconos.
const CACHE = 'spanish-v178';
const ASSETS = ['./','index.html','gramatica.html','aprende.html','app.css','look.css','app.js','reglas.js','practica.html','examen.html','examen.js','examen-datos.js','temas.js','palabras.js','preguntas.js','lecciones.js','porque.js','en.js','reglas-page.js','hoy.js','dias.js','mover.js','nav.js','manifest.webmanifest','vocab.json','anki_days.json','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('spanish-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==self.location.origin)return;
 if(['vocab.json','anki_days.json'].some(f=>url.pathname===new URL(f,self.registration.scope).pathname)){
  event.respondWith((async()=>{const cache=await caches.open(CACHE);try{const response=await fetch(event.request);if(!response.ok)throw Error('No disponible');await cache.put(event.request,response.clone());return response;}catch{return (await cache.match(event.request))||Response.error();}})());return;
 }
 event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match(event.request,{ignoreSearch:url.pathname.endsWith('.html')}))||fetch(event.request)));
});
