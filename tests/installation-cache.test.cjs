const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname,'..');
const read = file => fs.readFileSync(path.join(root,file),'utf8');
function worker(cache, fetcher = async () => new Response('nouveau')) {
  const events = {}, opened = [];
  const context = {
    self:{registration:{active:true,scope:'https://example.test/app/'},addEventListener:(name,fn)=>(events[name] ||= []).push(fn),skipWaiting:async()=>{}},
    caches:{open:async name=>{opened.push(name);if(name==='ri-files')throw Error('un cours indisponible');return cache;}},
    Request:class {constructor(value,options){this.url=value.url||value;Object.assign(this,options);}},
    URL,Response,location:{origin:'https://example.test'},fetch:fetcher,setTimeout(){},console
  };
  vm.runInNewContext(read('sw.js'),context);
  return {events,opened,context};
}

test('le navigateur reçoit un nouveau chemin de manifeste sans changer l’identité de l’application',()=>{
  const current=JSON.parse(read('manifest-install-v3.webmanifest'));
  const legacy=JSON.parse(read('manifest.json'));
  assert.deepEqual(current,legacy);
  assert.equal(current.id,'./');assert.equal(current.start_url,'./');
  assert.match(read('index.html'),/rel="manifest" href="manifest-install-v3.webmanifest"/);
  assert.match(read('index.html'),/updateViaCache:'none'/);
});

test('le téléchargement facultatif des cours ne peut plus bloquer la mise à jour du logo',async()=>{
  let core=[];const {events,opened}=worker({addAll:async urls=>{core=urls.map(r=>r.url);},match:async()=>new Response(read('index.html'))});
  const waits=[];for(const handler of events.install)handler({waitUntil:p=>waits.push(p)});
  await Promise.all(waits);
  assert.deepEqual(opened,['ri-core-'+JSON.parse(read('version.json')).v]);
  assert.ok(core.includes('manifest-install-v3.webmanifest'));
  assert.ok(core.includes('icons/infirmiere-192-v2.png'));
});

test('en ligne le nouveau manifeste remplace la copie en cache',async()=>{
  let stored=false;const {events}=worker({match:async()=>new Response('ancien'),put:async()=>{stored=true;}});
  let response;
  events.fetch[0]({request:{url:'https://example.test/app/manifest-install-v3.webmanifest',method:'GET'},respondWith:p=>{response=p;}});
  assert.equal(await (await response).text(),'nouveau');assert.equal(stored,true);
});

test('hors ligne les icônes déjà téléchargées restent disponibles',async()=>{
  const {events}=worker({match:async()=>new Response('icône locale')},async()=>{throw Error('hors ligne');});
  let response;
  events.fetch[0]({request:{url:'https://example.test/app/icons/infirmiere-192-v2.png',method:'GET'},respondWith:p=>{response=p;}});
  assert.equal(await (await response).text(),'icône locale');
});

test('la page de test Gmail contourne même le cache du portail déjà installé',()=>{
 const {events}=worker({match:()=>{throw Error('Le portail ne doit pas être lu');}});
 let intercepted=false;
 for(const handler of events.fetch)handler({request:{method:'GET',mode:'navigate',url:'https://example.test/app/unifiee/test-gmail.html'},respondWith(){intercepted=true;}});
 assert.equal(intercepted,false);
 const html=read('unifiee/test-gmail.html');
 assert.match(html,/src="\.\.\/test-connexion\/auth-gate.js"/);
 assert.match(html,/src="\.\.\/test-connexion\/auth-config.js"/);
 assert.ok(!html.includes('engine.js'));
 assert.ok(!html.includes('id="splash"'));
});

test('une page d’une autre version n’est jamais gardée : la nouvelle version attend le prochain essai',async()=>{
  const supprimes=[];const {events,context}=worker({addAll:async()=>{},match:async()=>new Response('<script>window.__REL={"v":"ancienne"}</script>')});
  context.caches.delete=async name=>{supprimes.push(name);};
  const waits=[];for(const handler of events.install)handler({waitUntil:p=>waits.push(p)});
  await assert.rejects(Promise.all(waits),/version/);
  assert.deepEqual(supprimes,['ri-core-'+JSON.parse(read('version.json')).v]);
});

test('le bouton « Mettre à jour » lit toujours la version en ligne',()=>{
  const {events}=worker({match:()=>{throw Error('cache interdit');}});let pris=false;
  for(const handler of events.fetch)handler({request:{method:'GET',url:'https://example.test/app/version.json?maj=123'},respondWith(){pris=true;}});
  assert.equal(pris,false);
});
