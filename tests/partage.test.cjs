const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f));
test('WhatsApp et Twitter annoncent la nouvelle image publique, avec ses dimensions réelles',()=>{
 const html=read('index.html').toString();
 const url='https://fofana666.github.io/PredicteurUltraAndroid/partage-infirmiere-v2.jpg';
 for(const tag of ['og:image','og:image:secure_url','twitter:image'])assert.ok(html.includes(`${tag}" content="${url}"`));
 assert.ok(!html.includes('/partage.jpg"'));
 const jpg=read('partage-infirmiere-v2.jpg');
 assert.equal(jpg.readUInt16BE(0),0xffd8);
 let pos=2,dim;
 while(pos<jpg.length){const marker=jpg.readUInt16BE(pos);pos+=2;const size=jpg.readUInt16BE(pos);if(marker===0xffc0){dim=[jpg.readUInt16BE(pos+3),jpg.readUInt16BE(pos+5)];break;}pos+=size;}
 assert.deepEqual(dim,[630,630]);
 assert.deepEqual(read('partage.jpg'),jpg);
});
test('le bouton WhatsApp utilise une URL versionnée sans modifier le chemin d’installation',()=>{
 const engine=read('engine.js').toString(),calls=[];
 const link=engine.match(/const lienApp=\(\)=>[^;]+;/)[0];
 const start=engine.indexOf('window.riPartagerApp=function()');
 const end=engine.indexOf('window.riTelechHTML=',start);
 const ctx={location:{origin:'https://fofana666.github.io',pathname:'/PredicteurUltraAndroid/index.html'},window:{open:(...args)=>calls.push(args)},Tx:(key,fallback)=>fallback,encodeURIComponent};
 vm.runInNewContext(link+engine.slice(start,end),ctx);
 ctx.window.riPartagerApp();
 const text=new URL(calls[0][0]).searchParams.get('text');
 assert.ok(text.endsWith('https://fofana666.github.io/PredicteurUltraAndroid/?partage=infirmiere-v2'));
 assert.equal(calls[0][2],'noopener');
});
