/* Keeps the whole app on the phone so it opens with no signal. Raise the version when the app files change. */
var CACHE='binrun-v1';
var FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(FILES)}).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}));
  }).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  var req=e.request;
  if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
  e.respondWith(caches.open(CACHE).then(function(c){
    return c.match(req,{ignoreSearch:true}).then(function(hit){
      /* Answer from the phone at once; refresh the copy in the background when there is signal. */
      var net=fetch(req).then(function(res){if(res&&res.ok)c.put(req,res.clone());return res}).catch(function(){return null});
      if(hit){e.waitUntil(net);return hit}
      return net.then(function(res){return res||c.match('./index.html')});
    });
  }));
});
