#!/usr/bin/env node
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const hashes={};
for(const name of ['auth-config.js','auth-gate.js','auth-gate.css','cloud-client.js','engine.js','data.js','verification.js','access-gate.js','access-gate.css'])hashes[name]=crypto.createHash('sha1').update(fs.readFileSync(path.join(root,name))).digest('hex').slice(0,8);
for(const name of ['index.html','plus/index.html','unifiee/index.html','verification.html','sw.js']){
 const file=path.join(root,name);let source=fs.readFileSync(file,'utf8');
 for(const [asset,hash]of Object.entries(hashes))source=source.replace(new RegExp(asset.replaceAll('.','\\.')+'\\?v=[a-zA-Z0-9]+','g'),asset+'?v='+hash);
 if(name==='sw.js'&&!source.includes('"cloud-client.js?v=')){
  source=source.replace('const FILES=new Set([','const FILES=new Set(["cloud-client.js?v='+hashes['cloud-client.js']+'",');
  source=source.replace('const PRE=[','const PRE=["cloud-client.js?v='+hashes['cloud-client.js']+'",');
 }
 if(name==='sw.js')for(const asset of ['access-gate.js','access-gate.css']){
  if(!source.includes('"'+asset+'?v=')){
   source=source.replace('const FILES=new Set([','const FILES=new Set(["'+asset+'?v='+hashes[asset]+'",');
   source=source.replace('const PRE=[','const PRE=["'+asset+'?v='+hashes[asset]+'",');
  }
 }
 fs.writeFileSync(file,source);
}
console.log(hashes);
