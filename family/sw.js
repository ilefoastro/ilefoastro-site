/* Yoruba Family Keeper service worker: phone notifications only. */
self.addEventListener('install',function(e){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!=='fk-badge'}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
function getCount(){return caches.open('fk-badge').then(function(c){return c.match('count')}).then(function(r){return r?r.text():'0'}).then(function(t){return parseInt(t,10)||0}).catch(function(){return 0})}
function putCount(n){return caches.open('fk-badge').then(function(c){return c.put('count',new Response(String(n)))}).catch(function(){})}
self.addEventListener('push',function(e){
  var d={};try{d=e.data.json()}catch(x){d={title:'Family Keeper',body:e.data?e.data.text():''}}
  e.waitUntil((async function(){
    await self.registration.showNotification(d.title||'Family Keeper',{body:d.body||'',icon:'icon-192.png',badge:'icon-192.png',tag:d.tag||undefined,renotify:!!d.tag,data:{url:d.url||'./'}});
    try{
      var list=await self.clients.matchAll({type:'window',includeUncontrolled:true});
      var seen=list.some(function(c){return c.visibilityState==='visible'});
      if(!seen){var n=(await getCount())+1;await putCount(n);if(self.navigator&&self.navigator.setAppBadge)await self.navigator.setAppBadge(n)}
    }catch(x){}
  })());
});
self.addEventListener('notificationclick',function(e){
  e.notification.close();
  var u=(e.notification.data&&e.notification.data.url)||'./';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(list){
    for(var i=0;i<list.length;i++){var c=list[i];if('focus' in c){c.postMessage({fk:'open',url:u});return c.focus()}}
    return self.clients.openWindow(u);
  }));
});
