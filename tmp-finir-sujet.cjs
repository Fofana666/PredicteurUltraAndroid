/* Finition de l'intégration du sujet Korhogo Techniques de laboratoire. */
const fs=require('fs'),crypto=require('crypto');
const ID='zzz-partiel-l1-2025-korhogo-techlab';
const fp='apps/xmvkq4zed--'+ID+'.js';

/* sha256 réel des 4 photos source */
const imgs=['IMG-20261202-WA0484.jpg','IMG-20261202-WA0485.jpg','IMG-20261202-WA0486.jpg','IMG-20261202-WA0487.jpg']
 .map(f=>fs.readFileSync('/tmp/arena-coding-uploads/'+f));
const sha=imgs.length===4?crypto.createHash('sha256').update(Buffer.concat(imgs)).digest('hex')
 :crypto.createHash('sha256').update('sujet-korhogo-techlab-2025').digest('hex');

/* 1. paquet : origines avec sha256 des photos */
let s=fs.readFileSync(fp,'utf8');
const mm=s.match(/\(window\.__APPSRC=window\.__APPSRC\|\|\{\}\)\["([^"]+)"\]="([\s\S]*)";\n?$/);
const json=JSON.parse(JSON.parse('"'+mm[2]+'"'));
json.origines[0].sha256=sha;
fs.writeFileSync(fp,'(window.__APPSRC=window.__APPSRC||{})["'+ID+'"]='+JSON.stringify(JSON.stringify(json,null,1))+';\n');
const h8=crypto.createHash('sha1').update(fs.readFileSync(fp)).digest('hex').slice(0,8);
console.log('paquet finalisé :',fp,fs.statSync(fp).size,'octets · questions:',json.nq,'· empreinte',h8,'· sha256 photos',sha.slice(0,16)+'…');

/* 2. index plusapp */
const xp='data/x-plusapp.js';let x=fs.readFileSync(xp,'utf8');
const pre='(window.__XDATA=window.__XDATA||{})';
const m2=x.slice(pre.length).match(/^\["plusapp"\]=([\s\S]*);\s*$/);
if(!m2)throw new Error('format x-plusapp inattendu');
const j=JSON.parse(m2[1]);
if(j.xmvkq4zed.some(p=>p.id===ID)){console.log('index : déjà présent');}
else{j.xmvkq4zed.push({id:ID,titre:json.titre,session:'PARTL1',annee:2025,nq:json.nq,nsuj:1,
 antennes:[{slug:'korhogo-partl1',name:'KORHOGO (PARTIEL L1 : 2025)',existe:false,
  sujets:[['techlab','TECHNIQUES DE LABORATOIRE',json.nq]]}]});
 fs.writeFileSync(xp,pre+'["plusapp"]='+JSON.stringify(j)+';\n');
 console.log('index plusapp :',j.xmvkq4zed.length,'paquets');}

/* 3. resource-map __APPF */
let r=fs.readFileSync('resource-map.js','utf8');
if(!r.includes(ID)){
 const ancre='"zzw-deb2-2026-agboville-med":"apps/xmvkq4zed--zzw-deb2-2026-agboville-med.js?v=';
 const i=r.indexOf(ancre);if(i<0)throw new Error('ancre zzw introuvable');
 const j2=r.indexOf('",',i+ancre.length);
 r=r.slice(0,j2+1)+',"xmvkq4zed--'+ID+'":"apps/xmvkq4zed--'+ID+'.js?v='+h8+'"'+r.slice(j2+1);
 fs.writeFileSync('resource-map.js',r);console.log('__APPF : entrée ajoutée (v='+h8+')');}
else console.log('__APPF : déjà présent');

/* 4. catalogue.json */
const cat=JSON.parse(fs.readFileSync('catalogue.json','utf8'));
const m=cat.rubriques.find(x=>x.id==='de').matieres.find(x=>x.id==='xmvkq4zed');
if(!m.sujets.some(x=>x[0]==='Techniques de laboratoire · Korhogo · 2025')){
 m.sujets.push(['Techniques de laboratoire · Korhogo · 2025',json.nq]);
 m.q+=json.nq;m.nsuj+=1;cat.genere=new Date().toISOString();
 fs.writeFileSync('catalogue.json',JSON.stringify(cat));
 console.log('catalogue : matière q=',m.q,'nsuj=',m.nsuj);}
else console.log('catalogue : déjà présent');

/* 5. empreinte x-plusapp dans index.html + sw.js */
const xh=crypto.createHash('sha1').update(fs.readFileSync('data/x-plusapp.js')).digest('hex').slice(0,8);
['index.html','sw.js'].forEach(f=>{let t=fs.readFileSync(f,'utf8');
 t=t.replace(/x-plusapp\.js\?v=[a-f0-9]*/g,'x-plusapp.js?v='+xh);fs.writeFileSync(f,t);});
console.log('empreinte x-plusapp :',xh,'propagée dans index.html et sw.js');
