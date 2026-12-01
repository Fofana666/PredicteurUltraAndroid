#!/usr/bin/env node
/* Synchronise les empreintes de cache (?v=) des ressources de cours.
   Corrige l'anomalie des références obsolètes : les fichiers data/*.js et
   apps/*.js pouvaient être remplacés sans mettre à jour les ?v= de
   index.html, de sw.js (FILES/PRE) et de resource-map.js (__MATF/__APPF).
   Empreinte = sha1 du fichier réel (8 caractères), schéma exigé par les tests.
   resource-map.js est la source de vérité : les apps volontairement hors plan
   (par exemple une variante orpheline) ne sont jamais ajoutées au cache. */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f));
const sha1=f=>crypto.createHash('sha1').update(read(f)).digest('hex').slice(0,8);
const sansVersion=s=>s.replace(/\?v=$/,'');

/* Tables __MATF/__APPF de resource-map.js ; __IMGF n'est modifié que si une image change. */
const tables={};
let map=read('resource-map.js').toString();
for(const table of ['__IMGF','__MATF','__APPF']){
  const m=map.match(new RegExp('window\\.'+table+'=\\{[\\s\\S]*?\\};'));
  if(!m)throw Error('Table '+table+' introuvable dans resource-map.js');
  tables[table]=m;
}

function majTable(table){
  let block=tables[table][0];
  const absentes=[];
  block=block.replace(/"([^"]+)":"((?:img|data|apps)\/[^"?]+\?v=)([a-f0-9]{8})"/g,(full,key,prefix,old)=>{
    const file=sansVersion(prefix);
    if(!fs.existsSync(path.join(root,file))){absentes.push(prefix);return full;}
    const hash=sha1(file);
    return hash===old?full:`"${key}":"${prefix}${hash}"`;
  });
  map=map.slice(0,tables[table].index)+block+map.slice(tables[table].index+tables[table][0].length);
  return absentes;
}
const absentes=[...majTable('__IMGF'),...majTable('__MATF'),...majTable('__APPF')];
fs.writeFileSync(path.join(root,'resource-map.js'),map);

/* index.html : balises <script src="data/…|apps/…?v=…"> */
let html=read('index.html').toString();
html=html.replace(/src="((?:data|apps)\/[^"?]+\?v=)([a-f0-9]{8})"/g,(full,prefix,old)=>{
  const file=sansVersion(prefix);
  if(!fs.existsSync(path.join(root,file)))return full;
  const hash=sha1(file);
  return hash===old?full:`src="${prefix}${hash}"`;
});
fs.writeFileSync(path.join(root,'index.html'),html);

/* sw.js : entrées FILES/PRE des data et apps. */
let sw=read('sw.js').toString();
sw=sw.replace(/"((?:data|apps)\/[^"?]+\?v=)([a-f0-9]{8})"/g,(full,prefix,old)=>{
  const file=sansVersion(prefix);
  if(!fs.existsSync(path.join(root,file)))return full;
  const hash=sha1(file);
  return hash===old?full:`"${prefix}${hash}"`;
});
/* Ajoute dans FILES et PRE les ressources du plan (resource-map.js) absentes du cache. */
const plan=[];
for(const table of ['__MATF','__APPF']){
  for(const m of tables[table][0].matchAll(/"([^"]+)":"((?:data|apps)\/[^"?]+\?v=)([a-f0-9]{8})"/g)){
    plan.push(sansVersion(m[2])+'?v='+sha1(sansVersion(m[2])));
  }
}
const ajout=plan.filter(label=>!sw.includes(`"${label}"`));
if(ajout.length){
  sw=sw.replace(/(const FILES=new Set\(\[)/,h=>h+ajout.map(a=>`"${a}"`).join(',')+',');
  sw=sw.replace(/(const PRE=\[)/,h=>h+ajout.map(a=>`"${a}"`).join(',')+',');
}
fs.writeFileSync(path.join(root,'sw.js'),sw);

/* Le plan ayant pu être réécrit, sa propre empreinte est propagée partout. */
const mapHash=sha1('resource-map.js');
for(const [file,regex] of [
  ['index.html',/resource-map\.js\?v=[a-f0-9]{8}/g],
  ['sw.js',/resource-map\.js\?v=[a-f0-9]{8}/g]]){
  let src=read(file).toString();
  src=src.replace(regex,()=>'resource-map.js?v='+mapHash);
  fs.writeFileSync(path.join(root,file),src);
}

/* Bilan : aucune empreinte obsolète ne doit subsister nulle part. */
const verifie=(source,regex)=>{
  const bad=[];
  for(const m of read(source).toString().matchAll(regex)){
    const file=sansVersion(m[1]);
    if(fs.existsSync(path.join(root,file))&&sha1(file)!==m[2])bad.push(m[1]+m[2]);
  }
  return bad;
};
const restes=[
  ...verifie('resource-map.js',/"((?:img|data|apps)\/[^"?]+\?v=)([a-f0-9]{8})"/g),
  ...verifie('sw.js',/"((?:img|data|apps)\/[^"?]+\?v=)([a-f0-9]{8})"/g),
  ...verifie('index.html',/src="((?:data|apps)\/[^"?]+\?v=)([a-f0-9]{8})"/g)];
console.log('resource-map.js?v=',mapHash,'(propagé dans index.html et sw.js)');
console.log('ressources du plan ajoutées au cache :',ajout.length?ajout.join(', '):'aucune');
console.log('chemins du plan sans fichier local :',absentes.length?[...new Set(absentes)].join(', '):'aucun');
console.log('empreintes restées obsolètes :',restes.length?restes.join(', '):'aucune');
