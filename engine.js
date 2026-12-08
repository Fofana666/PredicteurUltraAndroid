"use strict";
/* ============================================================
   RÉVISION INFAS — PORTAIL UNIFIÉ · MOTEUR (présent dans toutes les versions)
   Données : #app-data · Modifications : #app-edits · Applis complètes : #app-src-<id>
   L'éditeur (#ed-js) est séparé et retiré de la version lecture seule.
   Règle : tout texte affiché passe par T()/Tx() avec une clé littérale entre apostrophes.
   ============================================================ */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const jsq=s=>esc(String(s).replace(/\\/g,'\\\\').replace(/'/g,"\\'"));
const clone=o=>JSON.parse(JSON.stringify(o));
const nrm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,' ').replace(/[^a-z0-9]+/g,' ').trim();
const DATA0=window.__APPDATA||JSON.parse($('#app-data').textContent);
const EMB=JSON.parse(($('#app-edits')||{}).textContent||'{}');
const META=Object.assign({appId:'revInfas',brand:['RÉVISION','INFAS'],welcome:'Bienvenue',tagline:'En marche vers la maîtrise et l’excellence',signature:'Créé par <b>Fofana Mohamed</b> · INFAS',title:'Révision INFAS',defaultPalette:0,sujet:50},DATA0.meta||{});
const APPID=META.appId, SKEY=APPID+'_progress_v1', EKEY=APPID+'_edits_v1', HKEY=APPID+'_edits_hist_v1';
/* numéros (Studio RI, lot 2B étape 1) : version du moteur = ce qu'il sait lire ; FORMAT_MAX = format de configuration le plus récent qu'il lit */
const MOTEUR_VERSION=2, FORMAT_MAX=2;
let RO=true, EDITMODE=false;
function blankE(){return{rev:0,ui:null,oui:null,blkv:0,nocol:false,covers:{},soonk:{},icons:'emoji',custom:{},appColors:true,texts:{},layout:{},tiles:{},menu:null,palette:null,font:null,fontH:null,fontFiles:[],fontApps:false,gts:1,shape:null,look:null,content:{},studio:null}}
function normE(e){const b=blankE();e=e&&typeof e==='object'?clone(e):{};Object.keys(b).forEach(k=>{if(e[k]!==undefined&&e[k]!==null)b[k]=e[k]});if(!Array.isArray(b.fontFiles))b.fontFiles=[];b.base=e.base;b.rev=e.rev||0;return b}
let E=normE(EMB);

/* ---------- textes modifiables ---------- */
const TREG={};
function tget(k,d){const t=E.texts;return t&&Object.prototype.hasOwnProperty.call(t,k)?t[k]:d}
function tfill(s,v){return v?String(s).replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?v[k]:m):String(s)}
function T(k,d,v){if(!TREG[k])TREG[k]={d,v:v?Object.keys(v):[]};return '<span data-t="'+k+'">'+tfill(tget(k,d),v)+'</span>'}
function Tx(k,d,v){if(!TREG[k])TREG[k]={d,v:v?Object.keys(v):[],plain:1};return tfill(tget(k,d),v).replace(/<[^>]+>/g,'')}

/* ---------- contenu (données + corrections de l'éditeur) ---------- */
let DATA,MAT,MATI,QI,QBM,FIL;const XD={},IMGR={};let IMGN=0;
function regX(id,x){if(!x)return;(x.res&&x.res.ch||[]).forEach(c=>c.imgs=(c.imgs||[]).map(i=>{if(String(i[0]).startsWith('data:')){const k='x'+(IMGN++);IMGR[k]=i[0];return[k,i[1]]}return i}));XD[id]=x}
function loadXDom(){Object.keys(window.__XDATA||{}).forEach(k=>{try{regX(k,window.__XDATA[k])}catch(e){}});$$('script[id^="app-xdata-"]').forEach(s=>{try{regX(s.id.slice(10),JSON.parse(s.textContent))}catch(e){}})}
function applyContent(){const c=E.content||{};
 const d={meta:DATA0.meta,niveaux:(c.niveaux&&c.niveaux.length?c.niveaux:DATA0.niveaux).slice(),filieres:clone(DATA0.filieres),mat:clone(DATA0.mat).concat(Array.isArray(c.newMat)?clone(c.newMat).map(m=>Object.assign(m,{added:1})):[]),q:Object.assign({},DATA0.q),res:Object.assign({},DATA0.res||{}),cards:Object.assign({},DATA0.cards||{}),course:Object.assign({},DATA0.course||{})};
 d.mat.forEach(m=>{const x=XD[m.id];if(!m.added||!x)return;d.q[m.id]=x.q||[];d.res[m.id]=x.res||{ch:[],comp:[]};d.cards[m.id]=x.cards||[];if(x.course){const n=Math.max((x.ch||[]).length,1);d.course[m.id]=Array.from({length:n},(z,i)=>x.course[i]||'')}if(!(m.ch||[]).length)m.ch=x.ch||[]});
 if(c.fil)d.filieres.forEach(f=>Object.assign(f,c.fil[f.id]||{}));
 if(c.mat)d.mat.forEach(m=>Object.assign(m,c.mat[m.id]||{}));
 if(Array.isArray(c.matOrder)){const o=c.matOrder;d.mat.sort((a,b)=>{const i=o.indexOf(a.id),j=o.indexOf(b.id);return(i<0?999:i)-(j<0?999:j)})}
 QI={};QBM={};
 d.mat.forEach(m=>{let arr=(d.q[m.id]||[]).map((q,i)=>Object.assign({id:m.id+'.'+i,m:m.id},q));
  if(c.q)arr=arr.map(q=>c.q[q.id]?Object.assign({},q,c.q[q.id],{id:q.id,m:m.id}):q);
  if(Array.isArray(c.qAdd))arr=arr.concat(c.qAdd.filter(q=>q.m===m.id));
  if(Array.isArray(c.qDel)){const s=new Set(c.qDel);arr=arr.filter(q=>!s.has(q.id))}
  arr.forEach(q=>QI[q.id]=q);QBM[m.id]=arr});
 DATA=d;MAT=d.mat;MATI={};MAT.forEach(m=>MATI[m.id]=m);FIL={};d.filieres.forEach(f=>FIL[f.id]=f);d.mat.forEach(m=>{const v=visCh(m);if(v)QBM[m.id]=QBM[m.id].filter(q=>v.has(q.c))});
 DATA=d;MAT=d.mat;MATI={};MAT.forEach(m=>MATI[m.id]=m);FIL={};d.filieres.forEach(f=>FIL[f.id]=f)}
const XL={},XP={};function needX(mid){return!!(window.__MATF||{})[mid]&&!XL[mid]}function ensureX(mid){if(!needX(mid))return Promise.resolve();if(XP[mid])return XP[mid];return XP[mid]=new Promise(ok=>{const sc=document.createElement('script');sc.src=window.__MATF[mid];sc.onload=()=>{XL[mid]=1;ok()};sc.onerror=()=>{XL[mid]=1;delete XP[mid];ok()};document.head.appendChild(sc)})}window.__MATX=function(mid,x){XL[mid]=1;DATA0.res[mid]=x.res||{ch:[],comp:[]};DATA0.course[mid]=x.course||[];if(typeof DATA!=='undefined'&&DATA){DATA.res[mid]=DATA0.res[mid];DATA.course[mid]=DATA0.course[mid]}if(x.xd&&typeof XD!=='undefined'&&XD[mid]){XD[mid].res=x.res;XD[mid].course=x.course;const _m=MATI[mid];const _n=Math.max(((_m&&_m.ch)||[]).length,1);const _a=Array.from({length:_n},(z,i)=>(x.course||{})[i]||'');DATA0.course[mid]=_a;if(typeof DATA!=='undefined'&&DATA)DATA.course[mid]=_a}try{delete CAPS[mid]}catch(e){}};
function groups(){const G=clone((E.content&&Array.isArray(E.content.groups)&&E.content.groups.length)?E.content.groups:(DATA0.groups||[]));const seen=new Set();G.forEach(g=>{g.subs=g.subs||[];g.subs.forEach(s=>{s.mats=(s.mats||[]).filter(id=>MATI[id]&&!seen.has(id));s.mats.forEach(id=>seen.add(id))})});
 const rest=MAT.filter(m=>!seen.has(m.id)).map(m=>m.id);if(rest.length)G.push({id:'_autres',n:Tx('grp.other','AUTRES COURS'),e:'📚',col:'#6B7B76',subs:[{id:'_s',n:'',mats:rest}]});return G}
const matOf=id=>MATI[id]||{id,title:id,short:id,emo:'📘',col:'#888',fil:[],niv:'L1',ch:[]};
const chName=(m,i)=>((matOf(m).ch||[])[i])||'';
function typeLabel(q){if(q.s)return Tx('type.cas','Cas clinique');if(q.t==='vf')return Tx('type.vf','Vrai / Faux');if(q.t==='open')return Tx('type.open','Question ouverte');return Tx('type.qcm','QCM')}
function typeCls(q){return q.s?'cas':q.t}

/* ---------- progression de l'étudiant ---------- */
let S;
function progressKey(){return window.RICloud?.uid()?RICloud.key(SKEY):SKEY}
function load(){let d={};try{d=JSON.parse(localStorage.getItem(progressKey())||'{}')||{}}catch(e){}
 return Object.assign({name:'',avatar:'🧑🏾‍⚕️',fil:'',niv:'',extra:[],onb:false,start:'',xp:0,streak:{last:'',count:0},qs:{},diff:{},fav:{},exams:[],cur:null,hours:{},theme:null,lastMat:'',sujMode:'suj',lt:{},sess:{},done:[]},d)}
function save(){try{localStorage.setItem(progressKey(),JSON.stringify(S))}catch(e){}}
function today(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function touchStreak(){const t=today();if(S.streak.last===t)return;const y=new Date(Date.now()-864e5);const ys=y.getFullYear()+'-'+String(y.getMonth()+1).padStart(2,'0')+'-'+String(y.getDate()).padStart(2,'0');S.streak.count=(S.streak.last===ys)?S.streak.count+1:1;S.streak.last=t;save()}
function levels(){return[[0,Tx('level.1','Recrue')],[500,Tx('level.2','Externe')],[1500,Tx('level.3','Interne')],[3500,Tx('level.4','Major de promo')],[6000,Tx('level.5','Chef de clinique')],[10000,Tx('level.6','Professeur')],[16000,Tx('level.7','Légende de l’INFAS')]]}
function level(){const LV=levels();let i=0;LV.forEach((l,k)=>{if(S.xp>=l[0])i=k});const cur=LV[i][0],nxt=LV[i+1]?LV[i+1][0]:cur+6000;return{n:i+1,name:LV[i][1],pct:Math.min(100,(S.xp-cur)/(nxt-cur)*100)}}
const AVATARS=['🧑🏾‍⚕️','👩🏾‍⚕️','👨🏾‍⚕️','👩🏿‍⚕️','👨🏿‍⚕️','👩🏾‍🎓','👨🏾‍🎓','🧕🏾','🤰🏾','👩🏾‍🔬','🦸🏾‍♀️','🦸🏾‍♂️','🩺','💉','🧠','🫀','🦁','🦋','⭐','🎓'];

/* ---------- filière, année, cours disponibles ---------- */
const nivIdx=n=>DATA.niveaux.indexOf(n);
function filBase(f){const F=FIL[f];return F&&F.like?F.like:f}
function chLvl(m,i){const l=(m.chLvl||{})[i];return l&&nivIdx(l)>=0?l:m.niv}
function nivMin(m){let b=nivIdx(m.niv);(m.ch||[]).forEach((c,i)=>{const k=nivIdx(chLvl(m,i));if(k>=0&&k<b)b=k});return b<0?0:b}
function isBase(m){if(!S.fil||!S.niv)return true;return(m.fil||[]).includes(filBase(S.fil))&&nivMin(m)<=nivIdx(S.niv)}
function visCh(m){if(!S||!S.niv||!m||!m.chLvl||!Object.keys(m.chLvl).length)return null;if(!isBase(m))return null;const me=nivIdx(S.niv);const v=new Set();(m.ch||[]).forEach((c,i)=>{const k=nivIdx(chLvl(m,i));if(S.prevCh===false?k===me:k<=me)v.add(i)});return v.size===(m.ch||[]).length?null:v}
function chVisible(mid,i){const v=visCh(MATI[mid]);return!v||v.has(i)}
function myMats(){return MAT.filter(m=>!m.off&&(isBase(m)||S.extra.includes(m.id)))}
function otherMats(){return MAT.filter(m=>!m.off&&!isBase(m))}

/* ---------- palettes (7, dont 3 blanches), police, formes ---------- */
const PALETTES_DEF=[
 {n:'Vert médical',h1:'#0A3D2C',h2:'#12634A',acc:'#0E7A5F',acc2:'#2BB39A',bg:'#EAF2EE'},
 {n:'Bleu nuit & or',h1:'#0E1F45',h2:'#23407E',acc:'#E89B00',acc2:'#4C8DFF',bg:'#EEF2FA'},
 {n:'Bordeaux & ambre',h1:'#45101F',h2:'#7A1E35',acc:'#E8902E',acc2:'#F2C14E',bg:'#F8F1EE'},
 {n:'Rouge & noir',h1:'#141414',h2:'#4A1015',acc:'#D7263D',acc2:'#FF7A7A',bg:'#F6F1F1'},
 {n:'Blanc & émeraude',h1:'#0F5132',h2:'#1E7A4C',acc:'#16A34A',acc2:'#34D399',bg:'#FFFFFF',w:1},
 {n:'Blanc & azur',h1:'#0B3A6E',h2:'#1D5FA8',acc:'#2563EB',acc2:'#38BDF8',bg:'#FFFFFF',w:1},
 {n:'Blanc & corail',h1:'#5A1E12',h2:'#A3402B',acc:'#F0614A',acc2:'#FFB199',bg:'#FFFFFF',w:1},
 {n:'Violet néon (sombre)',h1:'#090820',h2:'#2B1466',acc:'#7030EF',acc2:'#DB1FFF',bg:'#0C0A22',card:'#171338',d:1},
 {n:'Bleu glacier',h1:'#03195B',h2:'#0B2CB1',acc:'#1951FC',acc2:'#3781FC',bg:'#EEF6FE'},
 {n:'Rideau bleu nuit (sombre)',h1:'#021A3A',h2:'#0A3E91',acc:'#19C3F5',acc2:'#0A5BD8',bg:'#04122A',card:'#0B2148',d:1},
 {n:'Space vert néon (sombre)',h1:'#050805',h2:'#1A2410',acc:'#C4E62B',acc2:'#8FB31A',bg:'#070A06',card:'#121810',d:1},
 {n:'Feu rouge-orange',h1:'#5A0006',h2:'#920004',acc:'#F3500A',acc2:'#F37100',bg:'#FFF3EC'},
 {n:'Blanc & orange vif',h1:'#1C1C1C',h2:'#3A2A1A',acc:'#FF4F00',acc2:'#FFC400',bg:'#FFFFFF',w:1}];
const PALETTES=()=>(Array.isArray(META.palettes)&&META.palettes.length?META.palettes:PALETTES_DEF);
function hx(h){h=String(h).replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');return[0,2,4].map(i=>parseInt(h.substr(i,2),16)||0)}
function mixc(a,b,t){const A=hx(a),B=hx(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')}
function lum(h){const[r,g,b]=hx(h);return(0.299*r+0.587*g+0.114*b)/255}
function authorPalette(){const P=PALETTES(),p=E.palette;if(p&&p.custom)return p.custom;const i=p&&p.pal!=null?p.pal:(META.defaultPalette||0);return P[i]||P[0]}
function palette(){const P=PALETTES(),t=S&&S.theme;if(t&&t.custom)return t.custom;if(t&&t.pal!=null&&P[t.pal])return P[t.pal];return authorPalette()}
const SHAPES={carre:'4px',arrondi:'12px',doux:'22px',tres:'34px',pilule:'40px',feuille:'30px 6px 30px 6px'};
const STYLES={plat:{sh:'none',bd:'none'},ombre:{sh:'0 6px 22px rgba(0,0,0,.09)',bd:'none'},relief:{sh:'0 6px 0 color-mix(in srgb,var(--h1) 60%,transparent),0 16px 26px rgba(0,0,0,.2)',bd:'1px solid rgba(255,255,255,.55)'},verre:{sh:'0 8px 30px rgba(0,0,0,.12)',bd:'1px solid rgba(255,255,255,.75)',bf:'blur(12px)'},contour:{sh:'none',bd:'2px solid var(--h2)'},neo:{sh:'8px 8px 16px rgba(0,0,0,.13),-8px -8px 16px rgba(255,255,255,.95)',bd:'none'},flottant:{sh:'0 24px 46px -12px rgba(0,0,0,.38)',bd:'none'}};
function shapeVars(o){const v={},a={};if(!o)return{v,a};
 if(o.r&&SHAPES[o.r]){v['--shR']=SHAPES[o.r];a.shr=1}
 if(o.st&&STYLES[o.st]){const s=STYLES[o.st];v['--shSh']=s.sh;v['--shBd']=s.bd;v['--shBf']=s.bf||'none';a.shs=1}
 if(o.bg&&o.bg!=='auto'){let bg=null,base=null;const c1=o.c1||'#ffffff',c2=o.c2||'#dddddd';
  if(o.bg==='couleur'){bg=c1;base=c1}else if(o.bg==='degrade'){bg='linear-gradient('+(o.ang||135)+'deg,'+c1+','+c2+')';base=mixc(c1,c2,.5)}
  else if(o.bg==='teinte'){bg='var(--tint3)';base='#ffffff'}else if(o.bg==='verre'){bg='rgba(255,255,255,.55)';base='#ffffff'}
  else if(o.bg==='motif'){bg='radial-gradient(color-mix(in srgb,var(--coral) 25%,transparent) 1.6px,transparent 1.8px) 0 0/14px 14px,#ffffff';base='#ffffff'}
  else if(o.bg==='transparent'){bg='transparent'}
  if(bg){v['--shBg']=bg;v['--shInk']=base?(lum(base)>.55?'#16231F':'#ffffff'):'inherit';a.shb=1}}
 return{v,a}}
function fontFaces(){return(E.fontFiles||[]).filter(f=>f&&f.data).map(f=>'@font-face{font-family:"'+String(f.name).replace(/["\\]/g,'')+'";src:url('+f.data+');font-display:swap}').join('\n')}
function applyLook(){const t=palette(),r=document.documentElement.style,set=(k,v)=>r.setProperty(k,v);
 set('--h1',t.h1);set('--h2',t.h2);set('--coral',t.acc);set('--turq',t.acc2);set('--bg',t.bg);
 set('--mint',mixc(t.acc2,'#ffffff',.82));set('--peach',mixc(t.acc,'#ffffff',.82));set('--line',mixc(t.h2,'#ffffff',.84));
 set('--tint',mixc(t.h2,'#ffffff',.86));set('--tint2',mixc(t.h2,'#ffffff',.93));set('--tint3',mixc(t.acc,'#ffffff',.9));set('--blob',t.acc2+'59');
 if(t.w){set('--hdrA','#ffffff');set('--hdrB',mixc(t.acc,'#ffffff',.9));set('--hdrInk',t.h1);set('--hdrSh','0 4px 18px rgba(0,0,0,.07)');set('--brand1a',t.h2);set('--brand1b',t.acc2);set('--b2a',t.acc);set('--b2b',t.h1);set('--sigB',t.acc);
  set('--navBg','#ffffff');set('--navInk',mixc(t.h1,'#ffffff',.4));set('--navOn',t.h1);set('--cardBd','1px solid '+mixc(t.h2,'#ffffff',.85))}
 else{set('--hdrA',t.h1);set('--hdrB',t.h2);set('--hdrInk','#ffffff');set('--hdrSh','none');set('--brand1a',mixc(t.acc2,'#ffffff',.6));set('--brand1b',mixc(t.acc2,'#ffffff',.15));set('--b2a',mixc(t.acc,'#ffffff',.45));set('--b2b',t.acc);set('--sigB',mixc(t.acc,'#ffffff',.15));
  set('--navBg',t.h1);set('--navInk',mixc(t.h1,'#ffffff',.72));set('--navOn','#ffffff');set('--cardBd','none')}
 const q=s=>'"'+String(s).replace(/["\\]/g,'')+'"';
 if(t.d){const cd=t.card||mixc(t.bg,'#ffffff',.08);set('--card',cd);set('--ink','#F2F0FA');set('--soft',mixc('#ffffff',t.bg,.35));set('--line',mixc(cd,'#ffffff',.14));set('--tint',mixc(cd,'#ffffff',.08));set('--tint2',mixc(cd,'#ffffff',.04));set('--tint3',mixc(cd,t.acc,.18));set('--mint',mixc(cd,t.acc2,.3));set('--peach',mixc(cd,t.acc,.3));set('--hdrB',mixc(t.h2,t.acc,.25));set('--navBg',mixc(t.h1,'#000000',.2));set('--cardBd','1px solid '+mixc(cd,'#ffffff',.1));document.body.classList.add('dark')}else{['--card','--ink','--soft'].forEach(k=>r.removeProperty(k));document.body.classList.remove('dark')}
 const f=E.font&&E.font.family;if(f)set('--font',q(f));else r.removeProperty('--font');
 const fh=E.fontH&&E.fontH.family;if(fh)set('--fontH',q(fh));else r.removeProperty('--fontH');
 set('--gts',String(E.gts||1));const lk=E.look||{};[['ink','--ink'],['soft','--soft'],['card','--card']].forEach(([k,v])=>{if(lk[k])set(v,lk[k]);else if(!t.d)r.removeProperty(v)});
 set('--fw',String(lk.fw||400));set('--fst',lk.it?'italic':'normal');set('--ls',(lk.ls||0)+'px');set('--lh',String(lk.lh||1.45));
 let st=$('#emb-fonts');if(!st){st=document.createElement('style');st.id='emb-fonts';document.head.appendChild(st)}st.textContent=fontFaces();
 const sv=shapeVars(E.shape);['--shR','--shSh','--shBd','--shBf','--shBg','--shInk'].forEach(k=>{if(sv.v[k]!=null)set(k,sv.v[k]);else r.removeProperty(k)});
 ['shr','shb','shs'].forEach(k=>{if(sv.a[k])document.body.setAttribute('data-'+k,'1');else document.body.removeAttribute('data-'+k)});
 const m=$('meta[name=theme-color]');if(m)m.content=t.w?'#ffffff':t.h1;document.title=Tx('meta.title',META.title)}
function toast(m,t=2200){const e=$('#toast');if(!e)return;e.textContent=m;e.style.display='block';clearTimeout(toast._t);toast._t=setTimeout(()=>e.style.display='none',t)}

/* ---------- icônes : emoji ou traits fins (au choix) ---------- */
function icoStyle(){return(S&&S.icons)||E.icons||'emoji'}
function ico(n,emo){const st=icoStyle();if(st==='emoji'||!ICONS[n])return emo;return `<svg class="ico ico-${st}" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${n}"/></svg>`}
const ICONS={home:'<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/><path d="M10 20v-5h4v5"/>',folder:'<path d="M3 6.5h6.5l2 2.2H21V19H3z"/>',clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3.2 2"/>',chart:'<path d="M3.5 20.5h17"/><path d="M6.5 17v-4M10.5 17V9.5M14.5 17v-6M18.5 17V6"/><path d="M5.5 10.5 10 6.5l4 3 5.5-5.5"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1.2-4.2 4.2-6.2 8-6.2s6.8 2 8 6.2"/>',edit:'<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17z"/><path d="m14.5 7 3 3"/>',doc:'<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/><path d="M9 11h7M9 14.5h7M9 18h5"/>',cards:'<path d="M5 7h12v14H5z"/><path d="M8 4h11v14"/>',app:'<rect x="3" y="4" width="18" height="15" rx="2"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="m21 16-5-5-9 8"/>',star:'<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 3c0 5.4-7.5 10-7.5 10z"/>',page:'<path d="M6 3h12v18H6z"/><path d="M9 8h6M9 12h6M9 16h4"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',check:'<circle cx="12" cy="12" r="8.5"/><path d="m8 12.3 2.8 2.7L16.5 9"/>'};
Object.assign(ICONS,{
 pin:'<path d="M9 3h6l-1 6 4 4H6l4-4z"/><path d="M12 13v8"/>',
 ok:'<circle cx="12" cy="12" r="8.5"/><path d="m8 12.3 2.8 2.7L16.5 9"/>',
 xc:'<circle cx="12" cy="12" r="8.5"/><path d="m9 9 6 6M15 9l-6 6"/>',
 starf:'<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z"/>',
 cap:'<path d="M2.5 9 12 4.5 21.5 9 12 13.5z"/><path d="M6.5 11v4.5c1.5 1.6 3.4 2.4 5.5 2.4s4-.8 5.5-2.4V11"/><path d="M21.5 9v5"/>',
 books:'<path d="M4 4h4v16H4zM10 4h4v16h-4z"/><path d="m16 5 3.8-1 3 15.4-3.8 1z"/>',
 book:'<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3"/>',
 bookopen:'<path d="M3 5c3-1 6-1 9 1v14c-3-2-6-2-9-1z"/><path d="M21 5c-3-1-6-1-9 1v14c3-2 6-2 9-1z"/>',
 baby:'<circle cx="12" cy="5.5" r="2.5"/><path d="M9 21v-6.5c0-2 1-4.5 3-5.5 2.5 0 4.5 2 4.5 4.5S14.7 18 12.5 18H11"/><path d="M14.5 21v-3"/>',
 repeat:'<path d="M4 11V9a3 3 0 0 1 3-3h12"/><path d="m16 3 3 3-3 3"/><path d="M20 13v2a3 3 0 0 1-3 3H5"/><path d="m8 21-3-3 3-3"/>',
 steth:'<path d="M6 3v5a4 4 0 0 0 8 0V3"/><path d="M10 12v3a5 5 0 0 0 10 0v-2"/><circle cx="20" cy="11" r="2"/>',
 bulb:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V17h5v-1.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
 target:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
 trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H4.5a3 3 0 0 0 3.5 4M16 6h3.5a3 3 0 0 1-3.5 4"/><path d="M12 13v4M8.5 20h7M9.5 17h5"/>',
 cal:'<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
 note:'<path d="M5 3h10l4 4v14H5z"/><path d="M8 9h8M8 13h8M8 17h5"/>',
 party:'<path d="m3 21 5-14 9 9z"/><path d="M14 3v2M19 5l-1.5 1.5M21 10h-2M15 8.5c1-1 2.5-1.5 4-1"/>',
 video:'<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3z"/>',
 x:'<path d="M6 6l12 12M18 6 6 18"/>',
 syringe:'<path d="m18 3 3 3M19.5 4.5 15 9"/><path d="m16 8-9 9-3 1 1-3 9-9z"/><path d="m10 10 2 2M7.5 12.5l2 2"/>',
 butterfly:'<path d="M12 7v13"/><path d="M12 9C10 4 4 3 4 7c0 3 3 4.5 8 5-4 .5-7 2-6 4.5 1 2.3 5 .5 6-2.5"/><path d="M12 9c2-5 8-6 8-2 0 3-3 4.5-8 5 4 .5 7 2 6 4.5-1 2.3-5 .5-6-2.5"/>',
 clip:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M9 10h6M9 14h6M9 18h4"/>',
 smile:'<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14.5c1 1.3 2.2 2 3.5 2s2.5-.7 3.5-2"/><path d="M9 9.5h.01M15 9.5h.01"/>',
 flag:'<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>',
 ambulance:'<path d="M2.5 16V8h11v8"/><path d="M13.5 10.5h4.5l3 3V16h-7.5"/><circle cx="7" cy="17" r="1.8"/><circle cx="17" cy="17" r="1.8"/><path d="M8 10v4M6 12h4"/>',
 scalpel:'<path d="M4 20 15 9l2 2-9 9z"/><path d="M15 9c1-3 3-5 6-6-1 3-3 5-4 8"/>',
 micro:'<path d="M7 20h11M9 17h6"/><path d="m10 3 4 2-4 8-4-2z"/><path d="M12 13a5 5 0 0 1 5 5"/>',
 heart:'<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 3c0 5.4-7.5 10-7.5 10z"/>',
 sprout:'<path d="M12 21v-9"/><path d="M12 12C12 7 8 5 4 5c0 4 3 7 8 7z"/><path d="M12 14c0-4 3-6 7-6 0 4-3 6-7 6z"/>',
 rocket:'<path d="M12 15c-2-2-2.5-6 0-11 2.5 5 2 9 0 11z"/><path d="M9.5 12.5 6 15l1 3 3-1.5M14.5 12.5 18 15l-1 3-3-1.5"/><path d="M11 19.5h2"/>',
 flame:'<path d="M12 21c-4 0-6.5-2.6-6.5-6 0-4 3.5-6 4-10 3 2 3.5 4 3.5 6 1-1 1.5-2.5 1.5-3.5 2 1.5 4 4 4 7.5 0 3.4-2.5 6-6.5 6z"/>',
 bolt:'<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"/>',
 mountain:'<path d="m2.5 20 7-12 4 6.5 2-3 6 8.5z"/><path d="m8 10.5 1.5 1.5 1.5-1.5"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 music:'<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
 ext:'<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5H5V6h5"/>',
 flow:'<rect x="3" y="3" width="7" height="6" rx="1.5"/><rect x="14" y="15" width="7" height="6" rx="1.5"/><path d="M6.5 9v4.5a2 2 0 0 0 2 2H14"/>',
 bars:'<path d="M3.5 20.5h17"/><path d="M7 17v-6M12 17V6M17 17v-9"/>',
 scale:'<path d="M12 4v16M7 20h10M5 7h14"/><path d="m5 7-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/>',
 tap:'<path d="M9 11V5a1.5 1.5 0 0 1 3 0v5l5 1c1.5.3 2.3 1.6 2 3l-1 5H10l-4-5c-.8-1 0-2.5 1.3-2.2L9 13"/>',
 palette:'<path d="M12 3a9 9 0 0 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4.5-4-8-9-8z"/><path d="M7.5 11h.01M10 7.5h.01M14.5 7.5h.01"/>',
 save:'<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h7V3M8 21v-6h8v6"/>',
 down:'<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
 up:'<path d="M12 15V3M7 8l5-5 5 5M4 20h16"/>',
 trash:'<path d="M4 6.5h16M9 6.5V4h6v2.5"/><path d="M6 6.5 7 21h10l1-14.5"/><path d="M10 10.5v7M14 10.5v7"/>',
 ribbon:'<path d="M12 4c-2 0-3.5 1.6-3.5 3.6 0 2.2 1.5 4.2 3.5 6.4 2-2.2 3.5-4.2 3.5-6.4C15.5 5.6 14 4 12 4z"/><path d="M10 12 5.5 20.5M14 12l4.5 8.5"/>',
 bug:'<path d="M9 7.5a3 3 0 0 1 6 0"/><rect x="7.5" y="7.5" width="9" height="12" rx="4.5"/><path d="M12 10v9M3.5 11h4M16.5 11h4M4 17l3.5-1.5M20 17l-3.5-1.5M5 5l3 2.5M19 5l-3 2.5"/>',
 ear:'<path d="M7 9a5 5 0 0 1 10 0c0 3-3 4-3 7a3 3 0 0 1-6 0"/><path d="M10 9a2 2 0 0 1 4 0c0 1.5-2 2-2 3.5"/>',
 bottle:'<path d="M10 3h4v3h-4z"/><path d="M8.5 9a2.5 2.5 0 0 1 2.5-3h2a2.5 2.5 0 0 1 2.5 3v12h-7z"/><path d="M8.5 13h7"/>',
 globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.5 3.5 5.5 3.5 8.5s-1 6-3.5 8.5c-2.5-2.5-3.5-5.5-3.5-8.5s1-6 3.5-8.5z"/>',
 pill:'<rect x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-45 12 12)"/><path d="m9.5 9.5 5 5"/>',
 notebook:'<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M5 7H3M5 12H3M5 17H3M9 3v18"/>',
 timer:'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 1.5M9.5 2.5h5"/>',
 hand:'<path d="M7 11V6.5a1.5 1.5 0 0 1 3 0V11M10 10V4.5a1.5 1.5 0 0 1 3 0V10M13 10V5.5a1.5 1.5 0 0 1 3 0V12M16 9.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-3l-2.5-4a1.5 1.5 0 0 1 2.5-1.6L7 14"/>',
 muscle:'<path d="M4 15c0-4 3-7 5-9l2 2-1.5 2c2 0 4 1 5 3 1.5-1 4-1 5 1 1 3-2 5-5 5H9c-3 0-5-1-5-4z"/>'});
const EMOMAP={'📌':'pin','✅':'ok','⭐':'starf','☆':'starf','🎓':'cap','📝':'note','📚':'books','🤰':'baby','🏠':'home','🔁':'repeat','🃏':'cards','🩺':'steth','🧠':'bulb','🎯':'target','🏆':'trophy','🗓':'cal','📅':'cal','📈':'chart','👤':'user','📒':'notebook','🎉':'party','✍':'edit','📖':'bookopen','🕒':'clock','⏰':'timer','⏱':'timer','🎬':'video','🖼':'app','❌':'xc','💡':'bulb','👏':'party','📘':'book','💉':'syringe','🦋':'butterfly','📁':'folder','📋':'clip','🧒':'smile','🏁':'flag','✏':'edit','🚑':'ambulance','🔪':'scalpel','🔬':'micro','🫀':'heart','🌱':'sprout','🚀':'rocket','📄':'page','👋':'hand','🔥':'flame','⚡':'bolt','🏔':'mountain','➕':'plus','🎵':'music','🔀':'flow','💪':'muscle','📊':'bars','⚖':'scale','👆':'tap','🎨':'palette','💾':'save','⬇':'down','⬆':'up','🗑':'trash','🎗':'ribbon','🦟':'bug','👂':'ear','🧴':'bottle','🧸':'smile','🌍':'globe','💊':'pill','⚙':'gear','🔍':'search','🔎':'search','❓':'xc','🦠':'bug','🦴':'scalpel','🍽':'flame','💧':'bottle','👶':'baby','🧪':'bottle','📍':'pin','🔔':'flame','❤':'heart','🏥':'ambulance','🩹':'plus','🧬':'flow','🔢':'bars','🔤':'note','✨':'party','🥇':'trophy','🥈':'trophy','🥉':'trophy','🎮':'target','⏳':'timer','🌟':'starf','📷':'app','🗂':'folder','📂':'folder','🔒':'save','🔓':'save'};
const EMORX=/(\p{Extended_Pictographic})(️)?(?:\p{Emoji_Modifier})?(?:‍\p{Extended_Pictographic}️?(?:\p{Emoji_Modifier})?)*/gu;
const NOICO='.ava,.avgrid,.ed-panel,.ed-ov,.ed-bar,.ed-tb,.ed-tt,script,style,textarea,input,select,svg,.icp,.pbox .avgrid';
function iconize(root){const st=icoStyle();if(st==='emoji'||!root)return;const w=document.createTreeWalker(root,4,{acceptNode:n=>{const p=n.parentElement;if(!p||p.closest(NOICO))return 2;EMORX.lastIndex=0;return EMORX.test(n.nodeValue)?1:2}});const L=[];let n;while(n=w.nextNode())L.push(n);
 L.forEach(t=>{EMORX.lastIndex=0;const v=t.nodeValue;let h='',last=0,ch=false,m;while(m=EMORX.exec(v)){const k=EMOMAP[m[1]];if(!k)continue;h+=esc(v.slice(last,m.index))+`<svg class="ico ico-${st}" viewBox="0 0 24 24" aria-label="${esc(m[0])}"><use href="#i-${k}"/></svg>`;last=m.index+m[0].length;ch=true}
  if(!ch)return;h+=esc(v.slice(last));const sp=document.createElement('span');sp.className='icw';sp.innerHTML=h;t.replaceWith(sp)})}
function iconSprite(){if($('#icoSprite'))$('#icoSprite').remove();const d=document.createElement('div');d.id='icoSprite';d.style.display='none';d.innerHTML='<svg xmlns="http://www.w3.org/2000/svg">'+Object.keys(ICONS).map(k=>`<symbol id="i-${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]}</symbol>`).join('')+'</svg>';document.body.appendChild(d)}

/* ---------- maîtrise ---------- */
function mStat(mid){const qs=QBM[mid]||[];let seen=0,ok=0;qs.forEach(q=>{const s=S.qs[q.id];if(s){seen++;if(s.l)ok++}});return{seen,ok,total:qs.length,pct:qs.length?Math.round(ok/qs.length*100):0}}
function mLevel(pct){const L=[[0,'🌱',Tx('mlv.1','Débutant')],[20,'📘',Tx('mlv.2','Apprenti')],[40,'🎯',Tx('mlv.3','Confirmé')],[60,'🚀',Tx('mlv.4','Avancé')],[80,'🏆',Tx('mlv.5','Expert')]];let r=L[0],i=0;L.forEach((l,k)=>{if(pct>=l[0]){r=l;i=k}});return{e:r[1],n:r[2],i:i+1}}
function ring(pct,col){const r=21,C=2*Math.PI*r;return `<svg class="ring" viewBox="0 0 54 54"><circle cx="27" cy="27" r="${r}" fill="none" style="stroke:var(--tint)" stroke-width="7"/><circle cx="27" cy="27" r="${r}" fill="none" stroke="${col||'var(--coral)'}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-pct/100)}" transform="rotate(-90 27 27)"/><text x="27" y="31" text-anchor="middle" font-size="12" font-weight="800" style="fill:var(--ink)">${pct}%</text></svg>`}
function diffIds(mid){return Object.keys(S.diff).filter(id=>QI[id]&&(!mid||QI[id].m===mid))}
function sujSize(){return Math.max(10,+(E.content&&E.content.sujet)||META.sujet||50)}
function sujets(mid){const qs=(QBM[mid]||[]).slice().sort((a,b)=>a.c-b.c);const n=Math.max(1,Math.ceil(qs.length/sujSize()));const out=Array.from({length:n},()=>[]);qs.forEach((q,i)=>out[i%n].push(q.id));return out}
function correctText(q){if(q.t==='vf')return q.v?Tx('quiz.true','Vrai'):Tx('quiz.false','Faux');if(q.t==='open')return q.r||'';return(q.o||[])[q.a]}

/* ---------- écrans, blocs, mise en page ---------- */
const BLK={},AFTER={};
function B(id,label,html,o){BLK[id]=Object.assign({id,label,html,portable:true},o||{})}
let VIEW='home',VSTACK=[],ctx={};
const SIG=()=>T('meta.signature',META.signature);
function header(where){return `<header class="hdr"><div class="sig top">${SIG()}</div><div class="wel">${T('meta.welcome',esc(META.welcome))}</div><h1 class="brand"><span class="b1">${T('meta.brand1',esc(META.brand[0]))}</span> <span class="b2">${T('meta.brand2',esc(META.brand[1]))}</span></h1><div class="sub">${T('meta.tagline',esc(META.tagline))}</div>${where?`<div class="where">${where}</div>`:''}</header>`}
function miniHeader(small,title,backHtml){return `<header class="hdr mini">${backHtml||`<button class="back" onclick="back()">${Tx('ui.back','← Retour')}</button>`}<div class="tt"><small>${small}</small><div class="mt">${title}</div><div class="sig">${SIG()}</div></div></header>`}
const FOOT=()=>`<div class="foot">${SIG()}</div>`;
const SCREENS={
 welcome:{n:'1 · Connexion',onb:1,blocks:['welcome.hero','welcome.form']},
 filiere:{n:'2 · Filière',onb:1,blocks:['filiere.ask']},
 annee:{n:'3 · Année d’étude',onb:1,blocks:['annee.ask']},
 autres:{n:'4 · Autres cours',onb:1,blocks:['autres.ask']},
 home:{n:'Accueil',main:1,hdr:()=>header(''),blocks:['home.hello','home.resume','home.step','home.mat','home.fav','home.diff']},
 matieres:{n:'Matières',main:1,hdr:()=>header(T('matieres.where','📚 Mes matières')),blocks:['matieres.list','matieres.more']},
 recherche:{n:'Recherche',main:1,hdr:()=>header(T('rech.where','🔎 Recherche & analyse')),blocks:['recherche.locale','recherche.sites','recherche.ia','recherche.photo']},
 programme:{n:'Programme',main:1,hdr:()=>header(T('programme.where','🗓️ Programme d’étude')),blocks:['programme.choose','programme.today','programme.week','programme.me','programme.table','programme.gen']},
 stats:{n:'Statistiques',main:1,hdr:()=>header(T('stats.where','📈 Statistiques')),blocks:['stats.kpis','stats.mat','stats.exams']},
 profile:{n:'Profil',main:1,hdr:()=>header(T('profile.where','👤 Profil')),blocks:['profile.identity','profile.cursus','profile.colors','profile.data']},
 matiere:{n:'Fiche matière',ctx:1,hdr:()=>{const m=matOf(ctx.id);return miniHeader(esc((m.fil||[]).join(' · '))+' · '+esc(m.niv),esc(m.emo+' '+m.short))},blocks:['matiere.badge','matiere.actions','matiere.links','matiere.diff']},
 sujets:{n:'Faire les quiz',ctx:1,hdr:()=>{const m=matOf(ctx.id);return miniHeader(T('sujets.small','Faire les quiz'),esc(m.emo+' '+m.short))},blocks:['sujets.list']},
 resumes:{n:'Résumés de cours',ctx:1,hdr:()=>{const m=matOf(ctx.id);return miniHeader(T('resumes.small','Résumés de cours'),esc(m.emo+' '+m.short))},blocks:['resumes.main']},
 examcfg:{n:'Mode chronométré',ctx:1,hdr:()=>{const m=matOf(ctx.id);return miniHeader(T('examcfg.small','Sujet chronométré'),esc(m.emo+' '+m.short))},blocks:['examcfg.main']},
 flashcfg:{n:'Flashcards',ctx:1,hdr:()=>{const m=matOf(ctx.id);return miniHeader(T('flashcfg.small','Flashcards'),esc(m.emo+' '+m.short))},blocks:['flashcfg.main']},
 flash:{n:'Session de flashcards',ctx:1,nonav:1,hdr:()=>{const m=matOf(FL?FL.mid:ctx.id);return miniHeader(FL&&!FL.mid?esc(FL.label):esc(m.emo+' '+m.short),FL&&FL.i<FL.deck.length?T('flash.num','Carte {i}/{n}',{i:FL.i+1,n:FL.deck.length}):T('flash.done','Session terminée'),`<button class="back" onclick="endFlash()">${Tx('flash.quit','✕ Terminer')}</button>`)},blocks:['flash.main']},
 heures:{n:'Heures de cours',ctx:1,hdr:()=>{const m=matOf(ctx.id);return miniHeader(T('heures.small','Heures de cours'),esc(m.emo+' '+m.short))},blocks:['heures.intro','heures.list']},
 diff:{n:'Notions difficiles',ctx:1,hdr:()=>miniHeader(T('diff.small','À revoir'),T('diff.title','📌 Notions difficiles')),blocks:['diff.list']},
 quiz:{n:'Quiz',ctx:1,nonav:1,hdr:()=>{const q=curQ();return miniHeader(esc(matOf(q.m).emo+' '+matOf(q.m).short)+' · '+esc(QZ.label||''),T('quiz.qnum','Question {i}/{n}',{i:QZ.idx+1,n:QZ.ids.length}),`<button class="back" onclick="quitQuiz()">${Tx('quiz.quit','✕ Quitter')}</button>`)},blocks:['quiz.main']},
 exam:{n:'Examen',ctx:1,nonav:1,hdr:()=>miniHeader(T('exam.small','📝 Sujet type examen')+' · <span class="timer" id="tmr"></span>',T('exam.qnum','Question {i}/{n}',{i:EX.idx+1,n:EX.ids.length}),`<button class="back" onclick="askRI('${jsq(Tx('exam.abandon','Abandonner l’examen ?'))}',function(){finishExam(true)})">✕</button>`),blocks:['exam.main']},
 result:{n:'Résultat',ctx:1,hdr:()=>miniHeader(T('result.small','Résultat'),esc(RES?RES.label:'')),blocks:['result.score','result.review','result.actions']},
 appview:{n:'Application complète',ctx:1,raw:1,blocks:[]}};
const MENU_DEF=[{v:'home',i:'🏠',l:'Accueil'},{v:'matieres',i:'📚',l:'Matières'},{v:'recherche',i:'🔎',l:'Recherche'},{v:'programme',i:'🗓️',l:'Programme'},{v:'stats',i:'📈',l:'Stats'},{v:'profile',i:'👤',l:'Profil'}];
function menu(){return Array.isArray(E.menu)&&E.menu.length?E.menu:MENU_DEF}
const NAVI={home:'home',matieres:'folder',programme:'clock',stats:'chart',profile:'user'};
function buildNav(){const n=$('#nav');if(!n)return;n.innerHTML=menu().map(m=>`<button data-v="${esc(m.v)}"><span class="i">${ico(NAVI[m.v]||'star',esc(m.i))}</span><span class="nl">${esc(m.l)}</span></button>`).join('');$$('#nav button').forEach(b=>b.onclick=()=>tab(b.dataset.v))}
function layoutOf(sc){const l=E.layout&&E.layout[sc];if(Array.isArray(l))return l;return((SCREENS[sc]||{}).blocks||[]).map(id=>BLK[id]&&BLK[id].opt?{id,inst:id,hidden:true}:{id,inst:id})}
function bstyle(b,d){let s='--ts:'+(b.ts||1)+';';if(d.grid)s+='--cols:'+(b.cols||3)+';';else if(b.bs&&b.bs!==1)s+='zoom:'+b.bs+';';const sv=shapeVars(b.shape);Object.keys(sv.v).forEach(k=>s+=k+':'+sv.v[k]+';');try{s+=ouVars(b)}catch(e){}
 const SP=[0,6,12,20,32];if(SP[b.m]!=null)s+='margin-top:'+SP[b.m]+'px;margin-bottom:'+SP[b.m]+'px;';if(SP[b.p]!=null)s+='padding:'+SP[b.p]+'px;';const AL={l:'left',c:'center',r:'right'}[b.al];if(AL)s+='text-align:'+AL+';';return s}
function battrs(b){const sv=shapeVars(b.shape);return Object.keys(sv.a).map(k=>' data-'+k+'="1"').join('')+(b.w==='h'||b.w==='t'?' data-w="'+b.w+'"':'')}
function go(v,c={},push=true){if(VIEW==='appview')closeApp();if(push&&VIEW){VSTACK.push({v:VIEW,c:ctx,y:window.scrollY});try{history.pushState({pt:VSTACK.length},'')}catch(e){}}VIEW=v;ctx=c;DRAWER=false;if(MATSC.includes(v))PANE=true;render();window.scrollTo(0,c.y||0)}
function back(){render._dir='back';const p=VSTACK.pop();if(VIEW==='appview')closeApp();if(!p){VIEW='home';ctx={};PANE=false;render();return}VIEW=p.v;ctx=p.c;if(VIEW==='home')PANE=false;render();setTimeout(()=>window.scrollTo(0,p.y||0),0)}
function tab(v){VSTACK=[];PANE=false;go(v,{},false)}
window.addEventListener('popstate',()=>{{const co=document.getElementById('calc-ov');if(co&&!co.classList.contains('hidden')){co.classList.add('hidden');try{history.pushState({pt:1},'')}catch(e){}return}if(document.getElementById('gs')){gsClose();return}const rk=document.getElementById('rkup');if(rk){rk.remove();try{history.pushState({pt:1},'')}catch(e){}return}}if(VIEW==='appview'){try{history.pushState({pt:1},'')}catch(e){}leaveApp();return}if(VSTACK.length)back();else if(VIEW!=='home'&&S&&S.onb)tab('home')});
const MATSC=['matiere','sujets','resumes','heures','examcfg','diff','result','flashcfg'];let PANE=false;
const CONTSC=MATSC.concat(['quiz','exam','flash']);let DRAWER=false;
function sideOn(){return S.side!==false}
let LASTC=null;
function hasC(){return!!(LASTC||(S.lastMat&&MATI[S.lastMat]))}
function toggleA(){const cont=CONTSC.includes(VIEW);
 if(cont){if(isWide()){S.side=!sideOn();save()}else DRAWER=!DRAWER;render();return}
 if(VIEW==='home'&&hasC()){S.side=false;save();openC();return}
 tab('home')}
function toggleC(){const cont=CONTSC.includes(VIEW);
 if(cont){S.side=true;save();PANE=false;tab('home');return}
 if(VIEW==='home'&&hasC()){if(isWide()){PANE=!PANE;render()}else openC();return}}
function openC(){const c=LASTC||{v:'matiere',c:{id:S.lastMat}};VSTACK=[];go(c.v,c.c,false)}
function togglePane(){toggleA()}
function closeDrawer(){DRAWER=false;render()}
function isWide(){const w=!!(window.matchMedia&&window.matchMedia('(min-width:1000px)').matches);if(LASTW===null)LASTW=w;return w}
function renderBody(sc){const present=[];const body=layoutOf(sc).map(b=>{const d=BLK[b.id]||custBlk(b.id);if(!d)return'';if(b.hidden&&!EDITMODE)return'';const _ou=uiOf(b)==='s';let h='';try{h=(_ou&&d.oneui?d.oneui():d.html())||''}catch(e){console.error(b.id,e);h=''}
  if(!h&&!EDITMODE)return'';if(!present.includes(d))present.push(d);
  return `<section class="blk${b.hidden?' blk-hid':''}${_ou?' oui':''}" data-n="${present.length}" data-inst="${esc(b.inst)}" data-bid="${esc(b.id)}" style="${bstyle(b,d)}"${battrs(b)}>${h||'<div class="emptyblk">'+esc(d.label)+' — vide ici</div>'}</section>`}).join('');return{body,present}}
function render(){if(!window.RIAuth||!window.RIAuth.allowed()){if(window.RIAuth)window.RIAuth.show();return}if(window.RIAccess&&!window.RIAccess.allowed())return;if(ctx&&ctx.id&&needX(ctx.id)){const _v=VIEW;document.body.classList.add('xload');ensureX(ctx.id).then(()=>{document.body.classList.remove('xload');if(VIEW===_v)render()});if(VIEW!=='matiere')return}let sc=SCREENS[VIEW]?VIEW:'home';if(sc!==VIEW)VIEW=sc;const spec=SCREENS[sc];
 if(!S.onb&&!spec.onb&&!EDITMODE){VIEW=sc='welcome'}
 const sp=SCREENS[sc];
 const root=VSTACK.length?VSTACK[0].v:VIEW;$$('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===VIEW||b.dataset.v===root));
 const nav=$('#nav');if(nav)nav.classList.toggle('hide',!!(sp.nonav||sp.onb||sp.raw));
 const lay=$('#layout'),side=$('#side'),app=$('#app');
 if(sp.raw){const pb=$('#paneBtns');if(pb)pb.style.display='none';document.body.classList.remove('haspane','drawer-on');lay.classList.remove('split');side.classList.remove('drawer');side.innerHTML='';app.className='app nonav';app.innerHTML=appViewHTML();iconize(app);appViewAfter();return}
 const {body,present}=renderBody(sc);
 if(sp.onb){app.className='app nonav';lay.classList.remove('split');side.innerHTML='';app.innerHTML=`<div class="onb">${body}<div class="foot">${SIG()}</div></div>`}
 else{app.className='app'+(sp.nonav?' nonav':'');let hd='';try{hd=sp.hdr()}catch(e){console.error(e);hd=header('')}
  app.innerHTML=hd+'<div class="wrap" id="main">'+body+FOOT()+'</div>';
  const lastM=S.lastMat&&MATI[S.lastMat]?S.lastMat:'';
  const wide=isWide(),cont=CONTSC.includes(VIEW);
  const split=wide&&S.onb&&((cont&&sideOn())||(VIEW==='home'&&PANE&&hasC()));const drawer=!wide&&S.onb&&cont&&DRAWER;
  lay.classList.toggle('split',split);side.classList.toggle('drawer',drawer);document.body.classList.toggle('drawer-on',drawer);
  if(split||drawer){const saveV=VIEW,saveC=ctx;let sideSc='home',sideCtx={};
   if(VIEW==='home'){if(LASTC&&MATSC.includes(LASTC.v)&&LASTC.v!=='result'){sideSc=LASTC.v;sideCtx=LASTC.c}else{sideSc='matiere';sideCtx={id:lastM}}}
   VIEW=sideSc;ctx=sideCtx;let sb='';const r2=renderBody(sideSc);try{sb=SCREENS[sideSc].hdr()}catch(e){}
   side.innerHTML=(drawer?`<button class="drawer-x" onclick="closeDrawer()">${esc(Tx('pane.drawer.close','✕ Fermer le volet accueil'))}</button>`:'')+sb+'<div class="wrap">'+r2.body+'</div>';r2.present.forEach(d=>{if(d.after)try{d.after(side)}catch(e){console.error(e)}});VIEW=saveV;ctx=saveC;
   if(sideSc==='home'){side.classList.add('right');lay.insertBefore(app,side)}else{side.classList.remove('right');lay.insertBefore(side,app)}}
  else side.innerHTML=''}
 paneBtn(sp);
 const ak=VIEW+'|'+JSON.stringify(ctx||{});if(ak!==render._ak){render._ak=ak;app.classList.remove('anim','back');void app.offsetWidth;app.classList.add('anim');if(render._dir==='back')app.classList.add('back')}render._dir='';
 present.forEach(d=>{if(d.after)try{d.after(app)}catch(e){console.error(d.id,e)}});
 if(AFTER[sc])try{AFTER[sc]()}catch(e){console.error(e)}
 iconize($('#app'));iconize($('#side'));iconize($('#nav'));
 if(window.PORTAIL_EDITOR&&!RO)window.PORTAIL_EDITOR.decorate(sc)}
function paneBtn(sp){let g=$('#paneBtns');if(!g){g=document.createElement('div');g.id='paneBtns';g.className='panebtns';g.innerHTML='<button id="paneC" class="panebtn2"></button><button id="paneBtn" class="panebtn2"></button>';document.body.appendChild(g);$('#paneBtn').onclick=toggleA;$('#paneC').onclick=toggleC}
 const wide=isWide(),cont=CONTSC.includes(VIEW),split=$('#layout').classList.contains('split');
 if(cont&&MATSC.includes(VIEW))LASTC={v:VIEW,c:ctx};
 const can=S.onb&&!sp.onb&&!sp.raw&&(cont||VIEW==='home');
 g.style.display=can?'flex':'none';document.body.classList.toggle('haspane',!!can);g.classList.toggle('mini',!wide);
 const aOn=VIEW==='home'||(cont&&(wide?split:DRAWER)),cOn=cont||(VIEW==='home'&&split);
 const bA=$('#paneBtn'),bC=$('#paneC');bC.style.display=(cont||hasC())?'':'none';
 bA.classList.toggle('on',aOn);bC.classList.toggle('on',cOn);
 bA.innerHTML='<span>'+ico('home','🏠')+'</span>'+(wide?'<em>'+esc(Tx('pane.a','Volet accueil'))+'</em>':'');bC.innerHTML='<span>'+ico('page','📄')+'</span>'+(wide?'<em>'+esc(Tx('pane.c','Volet contenu'))+'</em>':'');
 bA.title=(aOn?Tx('pane.a.close','Fermer le volet accueil'):Tx('pane.a.open','Ouvrir le volet accueil'));bC.title=(cOn?Tx('pane.c.close','Fermer le volet contenu'):Tx('pane.c.open','Ouvrir le volet contenu'));
 let bg=$('#drawerBg');if(!bg){bg=document.createElement('div');bg.id='drawerBg';bg.className='drawer-bg';bg.onclick=closeDrawer;document.body.appendChild(bg)}bg.style.display=document.body.classList.contains('drawer-on')?'block':'none'}
let LASTW=null;window.addEventListener('resize',()=>{clearTimeout(render._r);render._r=setTimeout(()=>{const w=isWide();if(w===LASTW)return;LASTW=w;const a=document.activeElement;if(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))return;if(VIEW!=='appview'&&VIEW!=='quiz'&&VIEW!=='exam')render()},250)});
/* grille de tuiles réordonnables */
function grid(gid,tiles){const ord=E.tiles&&E.tiles[gid];let list=tiles.slice();
 if(Array.isArray(ord)){const m={};tiles.forEach(t=>m[t.id]=t);list=ord.filter(o=>m[o.id]).map(o=>Object.assign({},m[o.id],{hidden:!!o.hidden}));tiles.forEach(t=>{if(!ord.some(o=>o.id===t.id))list.push(t)})}
 return `<div class="grid" data-grid="${gid}">${list.filter(t=>!t.hidden||EDITMODE).map(t=>`<button class="tile sf${t.hidden?' tile-hid':''}${t.cls?' '+t.cls:''}" data-tile="${esc(t.id)}" style="--tc:${t.c||'var(--coral)'}" onclick="${t.on}">${t.st?`<span class="st">${t.st}</span>`:''}<span class="e">${t.e}</span><span><span class="l" style="display:block">${t.l}</span><span class="n" style="display:block">${t.n}</span></span></button>`).join('')}</div>`}

/* volets ajoutés par le formateur (texte, encadré, bouton, image) */
function custBlk(id){if(!String(id).startsWith('cust.'))return null;const k=id.slice(5),c=(E.custom||{})[k];if(!c)return null;return{id,label:'Volet : '+(c.title||c.type),portable:true,cust:k,html:()=>custHTML(c,k)}}
function custHTML(c,k){const t=c.title?`<h3>${esc(c.title)}</h3>`:'';
 if(c.type==='note')return `<div class="card sf cnote" style="--nc:${esc(c.col||'#E8772E')}">${c.emo?`<span class="ce">${esc(c.emo)}</span>`:''}<div>${t}<div class="custx" data-cx="${esc(k)}">${c.html||''}</div></div></div>`;
 if(c.type==='button')return `<button class="btn ${c.style||'coral'}" onclick="custGo('${jsq(k)}')">${esc((c.emo?c.emo+' ':'')+(c.title||'…'))}</button>`;
 if(c.type==='image')return `<figure class="card sf cimg">${t}${c.img?`<img loading="lazy" decoding="async" src="${c.img}" alt="">`:''}${c.html?`<figcaption class="custx" data-cx="${esc(k)}">${c.html}</figcaption>`:''}</figure>`;
 return `<div class="card sf">${t}<div class="custx" data-cx="${esc(k)}">${c.html||''}</div></div>`}
function custGo(k){const c=(E.custom||{})[k];if(!c)return;const g=c.go||'';if(g.startsWith('mat:'))openMat(g.slice(4));else if(g.startsWith('http'))window.open(g,'_blank');else if(SCREENS[g])go(g,{})}

/* ======================= CONNEXION & FILTRES ======================= */
function dots(i){return `<div class="dots">${[0,1,2,3].map(k=>`<i class="${k===i?'on':''}"></i>`).join('')}</div>`}
B('welcome.hero','Bienvenue (connexion)',()=>`<div class="hero sf"><div class="sig">${SIG()}</div><div class="wel" style="margin-top:14px">${T('welcome.title','Révision Infos · Bienvenue')}</div><h1 class="brand" style="font-size:calc(46px*var(--gts,1)*var(--ts,1))"><span class="b1">${T('meta.brand1',esc(META.brand[0]))}</span><br><span class="b2">${T('meta.brand2',esc(META.brand[1]))}</span></h1><div class="sub" style="font-size:calc(17px*var(--gts,1)*var(--ts,1));margin-top:12px">${T('meta.tagline',esc(META.tagline))}</div></div>${dots(0)}`);
B('welcome.form','Se connecter (nom)',()=>`<div class="card sf"><div class="bigq" style="font-size:calc(22px*var(--gts,1)*var(--ts,1))">${T('welcome.ask','Se connecter')}</div><div class="muted small" style="margin-bottom:10px">${T('welcome.help','Entre ton nom pour commencer. Ta progression reste enregistrée sur cet appareil.')}</div>
 <input class="tin" id="wName" autocomplete="name" placeholder="${esc(Tx('welcome.ph','Ton prénom et ton nom'))}" value="${esc(S.name)}">
 <button class="btn coral" style="margin-top:12px" id="wGo">${T('welcome.go','Se connecter →')}</button></div>`,{after:r=>{const b=$('#wGo',r),i=$('#wName',r);if(!b)return;const go2=()=>{const v=i.value.trim();if(!v){toast(Tx('toast.name','Écris ton nom pour continuer'));i.focus();return}S.name=v;if(!S.start)S.start=today();save();go('filiere',{},false)};b.onclick=go2;i.onkeydown=e=>{if(e.key==='Enter')go2()}}});
B('filiere.ask','Question filière',()=>`<div class="hero sf"><div class="sig">${SIG()}</div><div class="wel" style="margin-top:10px">${T('filiere.title','Filtre · Révision Infos')}</div></div>${dots(1)}
 <div class="qlab">${T('filiere.qst','Qst :')}</div> <div class="bigq">${T('filiere.q','Quelle est votre filière ?')}</div>
 <div class="choices">${DATA.filieres.map(f=>`<button class="choice sf ${S.fil===f.id?'on':''}" onclick="pickFil('${jsq(f.id)}')"><span class="ce">${esc(f.e||'🎓')}</span><span><b>${esc(f.id)}</b><small>${esc(f.n||'')}</small></span></button>`).join('')}</div>`);
function pickFil(f){S.fil=f;PLANC=null;S.extra=S.extra.filter(id=>MATI[id]);save();go('annee',{},false)}
B('annee.ask','Question année',()=>`<div class="hero sf"><div class="sig">${SIG()}</div><div class="wel" style="margin-top:10px">${T('annee.title','Filtres')}</div></div>${dots(2)}
 <div class="qlab">${T('annee.qst','Qst :')}</div> <div class="bigq">${T('annee.q','Année d’étude ?')}</div>
 <div class="choices n3">${DATA.niveaux.map(n=>`<button class="choice sf ${S.niv===n?'on':''}" onclick="pickNiv('${jsq(n)}')"><b>${esc(n)}</b><small>${esc(Tx('annee.lic','Licence {n}',{n:n.replace(/\D/g,'')}))}</small></button>`).join('')}</div>
 <button class="btn ghost" style="margin-top:16px" onclick="go('filiere',{},false)">${T('ui.prev','← Étape précédente')}</button>`);
function pickNiv(n){S.niv=n;save();recalc();go('autres',{},false)}
let CAHIER=null;
B('autres.ask','Accès à d’autres cours',()=>{const base=MAT.filter(m=>!m.off&&isBase(m)),oth=otherMats();const yes=CAHIER!==null;
 const grp={};oth.forEach(m=>{const k=(m.fil||[]).join(' / ')+' · '+m.niv;(grp[k]=grp[k]||[]).push(m)});
 return `<div class="hero sf"><div class="sig">${SIG()}</div><div class="wel" style="margin-top:10px">${T('autres.title','Filière {fil} · {niv}',{fil:esc(S.fil),niv:esc(S.niv)})}</div></div>${dots(3)}
 <div class="card sf"><h3>${T('autres.base','✅ Tes cours disponibles ({n})',{n:base.length})}</h3>${base.length?base.map(m=>`<div class="pill" style="display:inline-block;margin:0 6px 6px 0">${esc(m.emo+' '+m.short)}</div>`).join(''):`<div class="empty">${T('autres.none','Aucun cours pour ce choix pour l’instant.')}</div>`}</div>
 ${oth.length?`<div class="bigq">${T('autres.q','Voulez-vous avoir accès à d’autres cours ?')}</div><div class="muted small">${T('autres.help','Cours d’autres filières ou d’autres années.')}</div>
 <div class="row2" style="margin-top:12px"><button class="choice sf ${yes?'on':''}" style="justify-content:center" onclick="{CAHIER=S.extra.slice();render()}"><b style="font-size:22px">${T('autres.yes','Oui')}</b></button><button class="choice sf" style="justify-content:center" onclick="{CAHIER=null;S.extra=[];finishOnb()}"><b style="font-size:22px">${T('autres.no','Non → Aller')}</b></button></div>
 ${yes?`<div class="card sf cahier" style="margin-top:14px"><h3>${T('autres.cahier','📒 Cahier des cours')}</h3><div class="muted small">${T('autres.cahier.help','Coche les cours à ajouter à ton espace.')}</div>${Object.keys(grp).map(k=>`<div class="grp">${esc(k)}</div>${grp[k].map(m=>`<label class="ck ${CAHIER.includes(m.id)?'on':''}"><input type="checkbox" data-mx="${esc(m.id)}" ${CAHIER.includes(m.id)?'checked':''}><span style="font-size:24px">${esc(m.emo)}</span><span><b>${esc(m.title)}</b><br><small class="muted">${(QBM[m.id]||[]).length} ${Tx('ui.questions','questions')}</small></span></label>`).join('')}`).join('')}</div>`:''}`
 :`<div class="card sf"><div class="muted">${T('autres.all','Tous les cours sont déjà disponibles pour toi.')}</div></div>`}
 <button class="btn coral" style="margin-top:14px" onclick="{if(CAHIER)S.extra=CAHIER.slice();finishOnb()}">${T('autres.go','Aller →')}</button>
 <button class="btn ghost" onclick="go('annee',{},false)">${T('ui.prev','← Étape précédente')}</button>`},{after:r=>$$('[data-mx]',r).forEach(c=>c.onchange=()=>{const id=c.dataset.mx;if(c.checked){if(!CAHIER.includes(id))CAHIER.push(id)}else CAHIER=CAHIER.filter(x=>x!==id);c.closest('.ck').classList.toggle('on',c.checked)})});
function finishOnb(){S.onb=true;CAHIER=null;save();recalc();toast(Tx('toast.welcome','Bienvenue {name} 🎉',{name:S.name}));tab('home')}

/* ======================= ACCUEIL ======================= */
B('home.hello','Bonjour & bienvenue',()=>{const L=level();return `<div class="card sf hello"><button class="ava" onclick="profileModal()" title="${esc(Tx('home.editme','Modifier mon nom et mon avatar'))}">${S.avatar}</button><div style="flex:1;min-width:0"><div class="nm" onclick="profileModal()" style="cursor:pointer">${T('home.hello','Bonjour {name} et bienvenue parmi nous 👋',{name:esc(S.name||Tx('home.anon','futur(e) soignant(e)'))})}</div><div class="lv">${T('home.level','Niv. {n} · {lname} · {xp} XP · 🔥 {streak} j',{n:L.n,lname:esc(L.name),xp:S.xp,streak:S.streak.count})}</div><div class="pills">${S.fil?`<span class="pill">${esc(S.fil)}</span>`:''}${S.niv?`<span class="pill o">${esc(S.niv)}</span>`:''}</div><div class="bar"><i style="width:${L.pct}%"></i></div></div></div>`});
B('home.resume','Reprendre le quiz',()=>{const c=S.cur;if(!c||!c.ids||c.idx>=c.ids.length)return'';return `<div class="card sf resume" onclick="resumeQuiz()"><div class="ic">▶</div><div style="flex:1"><b>${T('home.resume','Continuer : {label} · {i}/{n}',{label:esc(matOf(c.mid).short+' · '+c.label),i:c.idx,n:c.ids.length})}</b></div></div>`});
/* ---------- programmes d'étude : 3 mois, 6 mois (standard), 1 an ---------- */
function PROGS(){return{
 '3m':{n:Tx('prog3.n','Essentiel · 3 mois'),d:Tx('prog3.d','Maîtriser l’essentiel en 3 mois, rythme intensif'),e:'⚡',w:13,ph:[
  {f:1,t:4,n:Tx('prog3.s1','Essentiel'),o:Tx('prog3.o1','Lire les résumés et faire la moitié des sujets'),c:'#2B7BD8',det:[Tx('prog3.d1a','Lire le résumé de chaque matière avant ses quiz'),Tx('prog3.d1b','Un sujet de 50 questions par jour de révision'),Tx('prog3.d1c','Marquer 📌 chaque notion oubliée')]},
  {f:5,t:8,n:Tx('prog3.s2','Compléter'),o:Tx('prog3.o2','Finir tous les sujets et combler les lacunes'),c:'#D8467A',det:[Tx('prog3.d2a','Terminer les sujets restants'),Tx('prog3.d2b','Revoir chaque jour les notions difficiles'),Tx('prog3.d2c','Étudier les tableaux comparatifs')]},
  {f:9,t:11,n:Tx('prog3.s3','Entraînement'),o:Tx('prog3.o3','Sujets en mode chronométré'),c:'#1FAE6B',det:[Tx('prog3.d3a','Refaire en chronométré les sujets sous 12/20'),Tx('prog3.d3b','Mélanger les matières d’un jour à l’autre'),Tx('prog3.d3c','Comprendre chaque erreur avec la correction')]},
  {f:12,t:13,n:Tx('prog3.s4','Projet'),o:Tx('prog3.o4','Viser la note maximale'),c:'#E8772E',det:[Tx('prog3.d4a','Vider la liste des notions difficiles'),Tx('prog3.d4b','Dernier tour des résumés et des images'),Tx('prog3.d4c','Se reposer la veille de l’évaluation')]}]},
 '6m':{n:Tx('prog6.n','Standard · 6 mois'),d:Tx('prog6.d','Le programme conseillé : complet et régulier'),e:'⭐',w:26,ph:[
  {f:1,t:8,n:Tx('prog6.s1','Essentiel'),o:Tx('prog6.o1','Maîtriser l’essentiel (mois 1 – 2)'),c:'#2B7BD8',det:[Tx('prog6.d1a','Revoir les notions du cours avec les résumés'),Tx('prog6.d1b','Identifier les notions oubliées'),Tx('prog6.d1c','Se concentrer sur l’essentiel')]},
  {f:9,t:17,n:Tx('prog6.s2','Compléter'),o:Tx('prog6.o2','Approfondir les notions manquantes (mois 3 – 4)'),c:'#D8467A',det:[Tx('prog6.d2a','Programme ciblé sur les points faibles'),Tx('prog6.d2b','Révision des notions difficiles'),Tx('prog6.d2c','Entraînement avec Q&A')]},
  {f:18,t:22,n:Tx('prog6.s3','Entraînement'),o:Tx('prog6.o3','Préparation aux évaluations (mois 5)'),c:'#1FAE6B',det:[Tx('prog6.d3a','Faire des QCM après chaque chapitre'),Tx('prog6.d3b','Résoudre des sujets complets'),Tx('prog6.d3c','Suivre des tests chronométrés')]},
  {f:23,t:26,n:Tx('prog6.s4','Projet'),o:Tx('prog6.o4','Atteindre une note maximale (mois 6)'),c:'#E8772E',det:[Tx('prog6.d4a','Développer une méthode personnelle'),Tx('prog6.d4b','S’entraîner régulièrement'),Tx('prog6.d4c','Se préparer pour une excellente note et un bon classement')]}]},
 '12m':{n:Tx('prog12.n','Approfondi · 1 an'),d:Tx('prog12.d','Pour tout maîtriser en profondeur, à son rythme'),e:'🏔️',w:52,ph:[
  {f:1,t:13,n:Tx('prog12.s1','Essentiel'),o:Tx('prog12.o1','Maîtrise de l’essentiel (0 – 3 mois)'),c:'#2B7BD8',det:[Tx('prog12.d1a','Revoir les notions du cours'),Tx('prog12.d1b','Identifier les notions oubliées'),Tx('prog12.d1c','Se concentrer sur l’essentiel')]},
  {f:14,t:26,n:Tx('prog12.s2','Compléter'),o:Tx('prog12.o2','Approfondir les notions manquantes (3 – 6 mois)'),c:'#D8467A',det:[Tx('prog12.d2a','Programme ciblé sur les points faibles'),Tx('prog12.d2b','Révision des notions difficiles'),Tx('prog12.d2c','Entraînement avec Q&A')]},
  {f:27,t:44,n:Tx('prog12.s3','Entraînement'),o:Tx('prog12.o3','Préparation aux évaluations (6 – 10 mois)'),c:'#1FAE6B',det:[Tx('prog12.d3a','Faire des QCM après chaque chapitre'),Tx('prog12.d3b','Résoudre des annales'),Tx('prog12.d3c','Suivre des tests chronométrés')]},
  {f:45,t:52,n:Tx('prog12.s4','Projet'),o:Tx('prog12.o4','Atteindre une note maximale (10 – 12 mois)'),c:'#E8772E',det:[Tx('prog12.d4a','Développer une méthode personnelle'),Tx('prog12.d4b','S’entraîner régulièrement'),Tx('prog12.d4c','Se préparer pour une excellente note et un bon classement')]}]}}}
function progId(){return PROGS()[S.prog]?S.prog:'6m'}
function weekNow(){if(!S.start)return 1;return Math.max(1,Math.floor((Date.now()-new Date(S.start).getTime())/(864e5*7))+1)}
function phaseNow(){const P=PROGS()[progId()],w=weekNow();let i=P.ph.findIndex(p=>w>=p.f&&w<=p.t);if(i<0)i=P.ph.length-1;return{P,i,ph:P.ph[i],w,over:w>P.w}}
function planStats(){const mats=myMats();let tot=0;mats.forEach(m=>tot+=(QBM[m.id]||[]).length?sujets(m.id).length:0);const done=S.done||[];const uniq=new Set(done.filter(x=>MATI[x.mid]).map(x=>x.mid+'#'+x.k)).size;
 const {P,i,w}=phaseNow();const wk0=new Date(new Date(S.start||today()).getTime()+(w-1)*7*864e5).getTime();const thisWeek=done.filter(x=>x.t>=wk0).length;
 let target;if(i<=1){const left=Math.max(0,tot-uniq),weeks=Math.max(1,P.ph[1].t-w+1);target=Math.max(1,Math.ceil((left+thisWeek)/weeks))}else if(i===2){target=Math.max(1,Math.ceil(tot*.5/Math.max(1,P.ph[2].t-P.ph[2].f+1)))}else target=Math.max(1,Math.ceil(tot*.25/Math.max(1,P.ph[3].t-P.ph[3].f+1)));
 return{tot,uniq,thisWeek,target}}
B('home.step','Mon programme (résumé)',()=>{const {P,i,ph,w}=phaseNow(),st=planStats();return `<div class="card sf step" onclick="tab('programme')"><div class="n" style="background:${ph.c}">${i+1}</div><div class="tx"><small class="muted">${T('home.step.lbl','{prog} · semaine {w}/{tw}',{prog:esc(P.n),w:Math.min(w,P.w),tw:P.w})}</small><b>${esc(ph.n)} — ${esc(ph.o)}</b><small class="muted">${T('home.step.week','Aujourd’hui : {s} séance(s) · cette semaine : {d}/{t} sujet(s) →',{s:plan().filter(x=>x.d===todayIdx()).length,d:st.thisWeek,t:st.target})}</small><div class="bar"><i style="width:${Math.min(100,st.thisWeek/st.target*100)}%"></i></div></div></div>`});
function matTile(m){const st=mStat(m.id),lv=mLevel(st.pct);return{id:m.id,e:esc(m.emo),l:esc(m.short),n:esc(lv.e+' '+st.pct+'% · '+m.niv),c:m.col,st:S.fav[m.id]?'⭐':'',on:`openMat('${jsq(m.id)}')`}}
B('home.mat','Matières par groupe',()=>{const mine=new Set(myMats().map(m=>m.id));const G=groups().map(g=>Object.assign(g,{subs:g.subs.map(s=>Object.assign(s,{mats:s.mats.filter(id=>mine.has(id))})).filter(s=>s.mats.length)})).filter(g=>g.subs.length);
 const open=S.gOpen||{};
 return `<div class="secT">${T('home.mat','Matières')}<span class="ln"></span></div>`+G.map((g,gi)=>`<details class="grp sf" style="--gc:${esc(g.col||'var(--coral)')}" data-g="${esc(g.id)}" ${open[g.id]===false?'':'open'}><summary><span class="ge">${esc(g.e||'📁')}</span><b>${esc(g.n)}</b><small>${g.subs.reduce((a,s)=>a+s.mats.length,0)} ${esc(Tx('grp.n','cours'))}</small></summary>${(()=>{const solo=g.subs.filter(s=>s.mats.length===1),multi=g.subs.filter(s=>s.mats.length>1);
  return (solo.length?grid('g.'+g.id,solo.map(s=>{const t=matTile(MATI[s.mats[0]]);if(s.n&&nrm(s.n)!==nrm(MATI[s.mats[0]].short))t.n=esc(s.n)+' · '+t.n;return t})):'')+multi.map(s=>`<div class="sgrp">${esc(s.n)}</div>${grid('g.'+g.id+'.'+s.id,s.mats.map(id=>matTile(MATI[id])))}`).join('')})()}</details>`).join('')
 +(otherMats().length?`<button class="btn light" style="margin-top:4px" onclick="CAHIER=S.extra.slice();go('autres')">${T('home.mat.add','➕ Autres cours (cahier des cours)')}</button>`:'')},{grid:1,after:r=>$$('details.grp',r).forEach(d=>d.addEventListener('toggle',()=>{const g=d.dataset.g,avant=!(S.gOpen&&S.gOpen[g]===false);if(avant===d.open)return;/* ouverture à l'affichage : rien n'est enregistré */S.gOpen=S.gOpen||{};S.gOpen[g]=d.open;save()}))});
function openMat(id){S.lastMat=id;save();go('matiere',{id})}
B('home.fav','Cours mis en favoris',()=>{const L=myMats().filter(m=>S.fav[m.id]);return `<div class="card sf"><h3>${T('home.fav','⭐ Liste des cours mis en favoris')}</h3>${L.length?L.map(m=>`<div class="li" onclick="openMat('${jsq(m.id)}')"><span class="em">${esc(m.emo)}</span><span class="tx"><b>${esc(m.title)}</b><small>${mStat(m.id).pct}% ${Tx('ui.mastered','maîtrisé')}</small></span><span class="go">›</span></div>`).join(''):`<div class="empty">${T('home.fav.empty','Touche ☆ dans une matière pour l’ajouter ici.')}</div>`}</div>`});
B('home.diff','Notions difficiles à revoir',()=>{const L=myMats().map(m=>({m,n:diffIds(m.id).length})).filter(x=>x.n);const tot=L.reduce((a,x)=>a+x.n,0);
 return `<div class="card sf"><h3>${T('home.diff','📌 Liste des notions difficiles à revoir')}</h3>${L.length?L.map(x=>`<div class="li" onclick="go('diff',{id:'${jsq(x.m.id)}'})"><span class="em">${esc(x.m.emo)}</span><span class="tx"><b>${esc(x.m.short)}</b><small>${T('home.diff.n','{n} notion(s) à revoir',{n:x.n})}</small></span><span class="go">›</span></div>`).join('')+`<button class="btn coral" onclick="startDiff('')">${T('home.diff.all','🔁 Tout revoir ({n})',{n:tot})}</button>`:`<div class="empty">${T('home.diff.empty','Les questions ratées et celles marquées 📌 apparaîtront ici.')}</div>`}</div>`});

function profileModal(){if(EDITMODE)return;let o=$('#pmod');if(o)o.remove();o=document.createElement('div');o.id='pmod';o.className='pmod';
 o.innerHTML=`<div class="pbox"><h3>${esc(Tx('pm.title','👤 Mon profil'))}</h3><div class="muted small">${esc(Tx('pm.help','Ce profil est utilisé partout, y compris dans chaque application complète.'))}</div><input class="tin" id="pmName" value="${esc(S.name)}" placeholder="${esc(Tx('welcome.ph','Ton prénom et ton nom'))}" style="margin:10px 0"><div class="avgrid">${AVATARS.map(a=>`<button class="${S.avatar===a?'on':''}" data-pa="${a}">${a}</button>`).join('')}</div><div class="row2"><button class="btn coral" id="pmOk">${esc(Tx('profile.save','Enregistrer'))}</button><button class="btn light" id="pmX">${esc(Tx('pm.cancel','Annuler'))}</button></div></div>`;
 document.body.appendChild(o);let av=S.avatar;$$('[data-pa]',o).forEach(b=>b.onclick=()=>{av=b.dataset.pa;$$('[data-pa]',o).forEach(x=>x.classList.toggle('on',x===b))});
 $('#pmX',o).onclick=()=>o.remove();o.onclick=e=>{if(e.target===o)o.remove()};$('#pmOk',o).onclick=()=>{const v=$('#pmName',o).value.trim();if(v)S.name=v;S.avatar=av;save();o.remove();toast(Tx('toast.profile','Profil enregistré ✅'));render()};setTimeout(()=>$('#pmName',o).focus(),50)}

/* ======================= MATIÈRES ======================= */
B('matieres.list','Liste des matières',()=>{const mine=new Set(myMats().map(m=>m.id));const L=[];groups().forEach(g=>g.subs.forEach(s=>s.mats.forEach(id=>{if(mine.has(id))L.push(Object.assign({},MATI[id],{_g:g.n+(s.n?' › '+s.n:'')}))})));let lastG='';return L.length?L.map(m=>{const gh=m._g!==lastG?`<div class="sgrp" style="margin-top:12px">${esc(m._g)}</div>`:'';lastG=m._g;return gh+(()=>{const st=mStat(m.id),lv=mLevel(st.pct);return `<div class="li sf" style="background:#fff;box-shadow:var(--sh);padding:14px" onclick="openMat('${jsq(m.id)}')"><span class="em" style="background:${esc(m.col)};color:#fff">${esc(m.emo)}</span><span class="tx"><b>${esc(m.title)}</b><small>${esc((m.fil||[]).join(' · ')+' · '+m.niv)} · ${(QBM[m.id]||[]).length} ${Tx('ui.questions','questions')} · ${lv.e} ${esc(lv.n)}</small></span>${ring(st.pct,m.col)}</div>`})()}).join(''):`<div class="card sf empty">${T('matieres.none','Aucune matière. Ajoute des cours avec le bouton ci-dessous.')}</div>`});
B('matieres.more','Ajouter d’autres cours',()=>otherMats().length?`<button class="btn light" onclick="{CAHIER=S.extra.slice();go('autres')}">${T('matieres.more','📒 Accéder à d’autres cours (cahier des cours)')}</button>`:'');

/* ======================= FICHE MATIÈRE (interface contenu appli) ======================= */
B('matiere.badge','Titre, niveau & badge',()=>{const m=matOf(ctx.id),st=mStat(m.id),lv=mLevel(st.pct);return `<div class="card sf"><div class="mhead" style="--tc:${esc(m.col)}"><div class="big">${esc(m.emo)}</div><div style="flex:1;min-width:0"><div class="t">${esc(m.title)}</div><div class="muted small">${esc(m.sub||'')}</div><span class="lvb">${lv.e} ${T('matiere.lvl','Niveau {i} · {n}',{i:lv.i,n:esc(lv.n)})}</span></div><button class="star" title="${esc(Tx('matiere.fav','Favori'))}" onclick="toggleFav('${jsq(m.id)}')">${S.fav[m.id]?'⭐':'☆'}</button></div>
 <div style="display:flex;align-items:center;gap:12px;margin-top:14px">${ring(st.pct,m.col)}<div class="small">${T('matiere.stat','{ok}/{total} questions maîtrisées · {seen} déjà vues',{ok:st.ok,total:st.total,seen:st.seen})}</div></div></div>`});
function toggleFav(id){if(S.fav[id])delete S.fav[id];else S.fav[id]=1;save();toast(S.fav[id]?Tx('toast.fav','⭐ Ajouté aux favoris'):Tx('toast.unfav','Retiré des favoris'));render()}
B('matiere.actions','Les 5 actions',()=>{const m=matOf(ctx.id),n=(QBM[m.id]||[]).length,ns=sujets(m.id).length;
 return `<button class="act sf" onclick="go('sujets',{id:'${jsq(m.id)}'})"><span class="dot"><span>${ico('edit','✍️')}</span></span><span><b>${T('matiere.a1','FAIRE les quiz')}</b><small>${T('matiere.a1.s','{n} questions en {s} sujets d’environ {k}',{n,s:ns,k:sujSize()})}</small></span><span class="arr">›</span></button>
 <button class="act exam sf" onclick="go('resumes',{id:'${jsq(m.id)}'})"><span class="dot"><span>${ico('doc','📋')}</span></span><span><b>${T('matiere.a2','Voir les résumés de cours')}</b><small>${T('matiere.a2.s','Résumés, tableaux, comparatifs, images et schémas')}</small></span><span class="arr">›</span></button>
 <button class="act sf" onclick="go('flashcfg',{id:'${jsq(m.id)}'})"><span class="dot"><span>${ico('cards','🃏')}</span></span><span><b>${T('matiere.a5','Faire les flashcards')}</b><small>${T('matiere.a5.s','{n} cartes · répétition espacée',{n:cardsOf(m.id).length})}</small></span><span class="arr">›</span></button>
 <button class="act sf" onclick="go('appview',{id:'${jsq(m.id)}'})"><span class="dot"><span>${ico('app','📖')}</span></span><span><b>${T('matiere.a3','Voir le cours complet')}</b><small>${T('matiere.a3.s','Sommaire, cours, quiz, flashcards, tableaux, images… dans la même appli')}</small></span><span class="arr">›</span></button>
 <button class="act sf" onclick="go('heures',{id:'${jsq(m.id)}'})"><span class="dot"><span>${ico('clock','🕒')}</span></span><span><b>${T('matiere.a4','Voir les heures de cours')}</b><small>${T('matiere.a4.s','Planning selon ton programme ({p})',{p:esc(PROGS()[progId()].n)})}</small></span><span class="arr">›</span></button>`});
function ytId(u){const m=String(u).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);return m?m[1]:''}
function linksOf(mid,ch){return(((E.content.links||{})[mid])||[]).filter(l=>ch==null?true:l.ch===ch)}
function linkHTML(l,i,mid){const id=ytId(l.url);return `<a class="ytl" href="${esc(l.url)}" target="_blank" rel="noopener" onclick="return playYt(this.href,'${jsq(l.title||'')}')">${id?`<span class="yth" style="background-image:url(https://img.youtube.com/vi/${id}/mqdefault.jpg)"><i>▶</i></span>`:'<span class="yth"><i>▶</i></span>'}<span class="ytx"><small>${l.t==='musique'?esc(Tx('yt.music','🎵 Version musicale')):esc(Tx('yt.video','🎬 Vidéo explicative'))}${l.ch!=null&&l.ch!==''?' · '+esc(Tx('resumes.ch','Ch. {n}',{n:+l.ch+1})):''}</small><b>${esc(l.title||l.url)}</b></span></a>`}
function playYt(url,title){if(EDITMODE)return false;const id=ytId(url);if(!id)return true;if(!/^https?:$/.test(location.protocol)){window.open(url,'_blank');return false}let o=$('#ytp');if(o)o.remove();o=document.createElement('div');o.id='ytp';o.className='ytp';
 o.innerHTML=`<div class="ytbox2"><div class="ytbar"><b>${esc(title||Tx('yt.video','🎬 Vidéo explicative'))}</b><button class="btn coral" style="width:auto;margin:0;padding:9px 14px" id="ytX">${esc(Tx('yt.close','✕ Fermer'))}</button></div><div class="ytfr"><iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1&modestbranding=1" title="YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div><div class="ytalt">${esc(Tx('yt.alt','La vidéo ne démarre pas ?'))} <a href="${esc(url)}" target="_blank" rel="noopener">${esc(Tx('yt.open','Ouvrir sur YouTube ↗'))}</a></div></div>`;
 document.body.appendChild(o);const close=()=>o.remove();$('#ytX',o).onclick=close;o.onclick=e=>{if(e.target===o)close()};return false}
B('matiere.links','Liens YouTube (musique, vidéos)',()=>{const mid=ctx.id,L=linksOf(mid);const ed=!RO&&EDITMODE;if(!L.length&&!ed)return'';return `<div class="card sf"><h3>${T('yt.h','🎬 Vidéos & versions musicales')}</h3>${L.map((l,i)=>linkHTML(l,i,mid)).join('')||`<div class="empty">${T('yt.none','Aucun lien pour ce cours.')}</div>`}${ed?`<button class="btn light" onclick="PORTAIL_EDITOR.linkModal('${jsq(mid)}')">${esc('＋ Ajouter un lien YouTube')}</button>`:''}</div>`});
B('matiere.diff','Notions à revoir (matière)',()=>{const n=diffIds(ctx.id).length;if(!n)return'';return `<button class="btn light" onclick="go('diff',{id:'${jsq(ctx.id)}'})">${T('matiere.diff','📌 {n} notion(s) difficile(s) à revoir',{n})}</button>`});

/* ======================= SUJETS DE 50 ======================= */
B('sujets.list','Sujets / chapitres',()=>{const m=matOf(ctx.id),mode=S.sujMode||'suj';let h=`<div class="seg"><button class="${mode==='suj'?'on':''}" onclick="S.sujMode='suj';save();render()">${T('sujets.bysuj','Par sujet')}</button><button class="${mode==='ch'?'on':''}" onclick="S.sujMode='ch';save();render()">${T('sujets.bych','Par chapitre')}</button></div>`;
 if(mode==='suj'){const L=sujets(m.id);h+=`<div class="muted small" style="margin-bottom:8px">${T('sujets.help','Chaque sujet suit l’ordre du cours : toutes ses questions s’affichent, avec la correction dès que tu réponds.')}</div><label class="timed"><input type="checkbox" ${S.timed?'checked':''} onchange="S.timed=this.checked;save()"> ${T('sujets.timed','⏱️ Mode chronométré (1 min par question, correction à la fin)')}</label>`+L.map((ids,k)=>{let seen=0,ok=0;ids.forEach(id=>{const s=S.qs[id];if(s){seen++;if(s.l)ok++}});const done=seen===ids.length;
  return `<div class="suj sf ${done?'done':''}" onclick="startSujet('${jsq(m.id)}',${k})"><div class="no"><small>${esc(Tx('sujets.no','SUJET'))}</small>${k+1}</div><div class="tx"><b>${T('sujets.t','Sujet {k} · {n} questions',{k:k+1,n:ids.length})}</b><small>${T('sujets.s','{seen}/{n} faites · {ok} justes',{seen,n:ids.length,ok})}</small><div class="bar"><i style="width:${Math.round(seen/ids.length*100)}%"></i></div></div><span class="go" style="font-weight:900;color:var(--coral);font-size:20px">▶</span></div>`}).join('')}
 else{h+=(m.ch||[]).map((c,i)=>{const ids=(QBM[m.id]||[]).filter(q=>q.c===i).map(q=>q.id);if(!ids.length)return'';let ok=0;ids.forEach(id=>{if((S.qs[id]||{}).l)ok++});return `<div class="suj sf" onclick="startChap('${jsq(m.id)}',${i})"><div class="no" style="background:${esc(m.col)}">${i+1}</div><div class="tx"><b>${esc(c)}</b><small>${T('sujets.ch.s','{n} questions · {ok} justes',{n:ids.length,ok})}</small></div><span class="go" style="font-weight:900;color:var(--coral);font-size:20px">▶</span></div>`}).join('')}
 return h});

/* ======================= MOTEUR DE QUIZ ======================= */
let QZ=null;
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function startQuiz(mid,ids,label,mode,k,week){ids=ids.filter(id=>QI[id]);if(!ids.length){toast(Tx('toast.noq','Aucune question ici'));return}
 QZ={mid,ids:shuffle(ids),idx:0,ans:{},perm:{},label,mode:mode||'suj',ok:0,k,week};S.cur=QZ;save();go('quiz',{})}
function startSujet(mid,k){if(S.timed){startTimed(mid,sujets(mid)[k],Tx('quiz.lbl.suj','Sujet {k}',{k:k+1}),k);return}startQuiz(mid,sujets(mid)[k],Tx('quiz.lbl.suj','Sujet {k}',{k:k+1}),'suj',k)}
function startChap(mid,i){startQuiz(mid,(QBM[mid]||[]).filter(q=>q.c===i).map(q=>q.id),Tx('quiz.lbl.ch','Chapitre {k}',{k:i+1}),'ch')}
function startDiff(mid){const ids=diffIds(mid);startQuiz(mid||(QI[ids[0]]||{}).m,ids,Tx('quiz.lbl.diff','Notions à revoir'),'diff')}
function resumeQuiz(){QZ=S.cur;if(!QZ)return;go('quiz',{})}
function curQ(){return QI[QZ.ids[QZ.idx]]||{m:QZ.mid,q:'',t:'qcm',o:[]}}
function permOf(q){if(!QZ.perm[q.id])QZ.perm[q.id]=shuffle((q.o||[]).map((x,i)=>i));return QZ.perm[q.id]}
function rec(q,ok){const s=S.qs[q.id]||{n:0,k:0};s.n++;if(ok)s.k++;s.l=ok?1:0;s.t=Date.now();S.qs[q.id]=s;
 if(!ok)S.diff[q.id]=1;else if(QZ&&QZ.mode==='diff')delete S.diff[q.id];S.xp+=ok?10:2;touchStreak();save()}
function imgSrc(n){const _f=(window.__IMGF||{})[n];if(_f&&!document.getElementById('img-'+n))return _f;if(String(n)[0]==='x'){if(IMGR[n])return IMGR[n];const e=document.getElementById('img-'+n);return e?e.textContent:''}const e=document.getElementById('img-'+n);return e?e.textContent:''}
function extrasHTML(q,noImg){let h='';
 if(!noImg&&q.img!=null&&imgSrc(q.img)){const cap=imgCap(q.m,q.img);h+=`<figure class="xfig"><img loading="lazy" decoding="async" src="${imgSrc(q.img)}" alt="" onclick="zoomImg('${q.img}','${jsq(cap)}')">${cap?`<figcaption>🖼️ ${esc(cap)}</figcaption>`:''}</figure>`}
 const L=[['mn','🧠',Tx('x.mn','Technique de mémorisation')],['kid','🧒',Tx('x.kid','Astuce : expliqué simplement')],['rf','📌',Tx('x.rf','À retenir')],['sc','🔀',Tx('x.sc','Schéma')]];
 const rows=L.filter(l=>q[l[0]]).map(l=>`<div class="xrow x-${l[0]}"><div class="xh">${l[1]} ${esc(l[2])}</div><div>${esc(q[l[0]])}</div></div>`).join('');
 return h||rows?`<div class="xbox">${h}${rows}</div>`:''}
const CAPS={};function imgCap(mid,n){if(needX(mid)){ensureX(mid);return''}if(!CAPS[mid]){CAPS[mid]={};const R=DATA.res[mid];if(R)R.ch.forEach(c=>(c.imgs||[]).forEach(i=>CAPS[mid][i[0]]=i[1]))}return CAPS[mid][n]||''}
function zoomImg(n,cap){let o=$('#lb');if(!o){o=document.createElement('div');o.id='lb';o.className='lb';o.onclick=()=>o.classList.remove('on');document.body.appendChild(o)}o.innerHTML=`<img loading="lazy" decoding="async" src="${imgSrc(n)}" alt=""><div class="cap">${esc(cap||'')}</div><button class="btn coral" style="width:auto;margin:10px auto 0">${esc(Tx('lb.close','✕ Fermer'))}</button>`;o.classList.add('on')}
function courseHTML(mid,c){const L=(DATA.course||{})[mid];const t=L&&L[c];if(t&&t.length>40)return t;return resChapHTML0(mid,c)}
function readCourse(mid,c,qid){if(needX(mid))return ensureX(mid).then(()=>readCourse(mid,c,qid));const m=matOf(mid);const q=qid?QI[qid]:null;let o=$('#crd');if(o)o.remove();o=document.createElement('div');o.id='crd';o.className='crd';
 const words=q?[...new Set(nrm((q.t==='qcm'?q.o[q.a]:q.t==='open'?q.r:'')+' '+(q.x||'')).split(' ').filter(w=>w.length>5))].slice(0,12):[];
 o.innerHTML=`<div class="crbox"><div class="crbar"><div class="tt"><small>${esc(m.emo+' '+m.short)} · ${esc(Tx('read.ch','Chapitre {n}',{n:c+1}))}</small><b>${esc(chName(mid,c))}</b></div><button class="btn coral" id="crX" style="width:auto;margin:0;padding:9px 14px">${esc(Tx('read.close','✕ Retour au quiz'))}</button></div>${words.length?`<div class="crhint">${esc(Tx('read.hint','Les passages liés à la réponse sont surlignés.'))}</div>`:''}<div class="crtx" id="crTx">${courseHTML(mid,c)}</div></div>`;
 document.body.appendChild(o);const tx=$('#crTx',o);
 if(words.length){const rx=new RegExp('('+words.map(w=>w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','i');const w=document.createTreeWalker(tx,4);const L=[];let n;while(n=w.nextNode())if(rx.test(nrm(n.nodeValue)))L.push(n);
  L.slice(0,60).forEach(t=>{const p=t.parentElement;if(p&&!p.classList.contains('hlq'))p.classList.add('hlq')});const f=tx.querySelector('.hlq');if(f)setTimeout(()=>f.scrollIntoView({block:'center'}),80)}
 iconize(o);$('#crX',o).onclick=()=>o.remove();o.onclick=e=>{if(e.target===o)o.remove()}}
/* ---------- énoncé d'un cas : texte, vrais tableaux et images, tels que dans le sujet ----------
   Tableau : lignes qui commencent par « | » (| A | B |). Une ligne |---|---| sous la 1re ligne en fait l'en-tête.
   Cellule « < » : fusionnée avec la cellule de gauche ; « ^ » : fusionnée avec la cellule du dessus.
   Image : ligne [[image:clé|légende]] ; clé = image de l'appli (img-<clé>) ou fichier d'un paquet de sujets
   (plus-applis/<appli>/img/<fichier> → clé pa<appli>_<nom>). Tout le reste est du texte (échappé). */
function riCasImg(k,mid){k=String(k||'').trim();const n=k.replace(/\.[a-z0-9]+$/i,'').replace(/[^A-Za-z0-9_]/g,'_');let s='';
 try{s=imgSrc(k)}catch(e){}if(!s&&mid){try{s=imgSrc('pa'+mid+'_'+n);if(s)k='pa'+mid+'_'+n}catch(e){}}return{k,s}}
function riCasTab(R,head){const n=Math.max(1,...R.map(r=>r.length)),own=[],rows=R.map((r,ri)=>{own[ri]=[];const row=[];
  for(let c=0;c<n;c++){const v=r[c]==null?'':r[c];
   if(v==='<'&&c>0&&own[ri][c-1]){const o=own[ri][c-1];if(o.r===ri)o.cs++;own[ri][c]=o;continue}
   if(v==='^'&&ri>0&&own[ri-1][c]){const o=own[ri-1][c];if(o.c===c&&o.r+o.rs===ri)o.rs++;own[ri][c]=o;continue}
   const o={v,cs:1,rs:1,r:ri,c};own[ri][c]=o;row.push(o)}return row});
 return '<div class="ri-tabw"><table class="ri-tab">'+rows.map((row,ri)=>'<tr>'+row.map(o=>{const tg=head&&ri===0?'th':'td';
  return '<'+tg+(o.cs>1?' colspan="'+o.cs+'"':'')+(o.rs>1?' rowspan="'+o.rs+'"':'')+'>'+esc(o.v)+'</'+tg+'>'}).join('')+'</tr>').join('')+'</table></div>'}
function riCasHTML(s,mid){s=String(s==null?'':s);if(s.indexOf('|')<0&&s.indexOf('[[')<0)return esc(s);
 const L=s.split('\n'),out=[];let i=0,txt=[];const flush=()=>{if(txt.length){out.push('<div class="ri-cast">'+esc(txt.join('\n'))+'</div>');txt=[]}};
 const cells=l=>{let x=l.trim();if(x[0]==='|')x=x.slice(1);if(x.slice(-1)==='|')x=x.slice(0,-1);return x.split('|').map(y=>y.trim())};
 const sep=l=>/^\s*\|?(\s*:?-{2,}:?\s*\|)+\s*(:?-{2,}:?\s*)?$/.test(l)||/^\s*\|?\s*:?-{3,}:?\s*\|?\s*$/.test(l);
 while(i<L.length){const l=L[i];
  if(/^\s*\|.*\|\s*$/.test(l)){flush();const rows=[];let head=0;while(i<L.length&&/^\s*\|.*\|\s*$/.test(L[i])){if(sep(L[i])){if(rows.length===1)head=1}else rows.push(cells(L[i]));i++}out.push(riCasTab(rows,head));continue}
  const m=/^\s*\[\[(?:image|img):([^\]|]+)(?:\|([^\]]*))?\]\]\s*$/.exec(l);
  if(m){flush();const I=riCasImg(m[1],mid),cap=(m[2]||'').trim();
   out.push(I.s?'<figure class="xfig ri-casimg"><img loading="lazy" decoding="async" src="'+I.s+'" alt="'+esc(cap)+'" loading="lazy" onclick="zoomImg(\''+jsq(I.k)+'\',\''+jsq(cap)+'\')">'+(cap?'<figcaption>'+esc(cap)+'</figcaption>':'')+'</figure>':'<div class="muted small">🖼️ '+esc(cap||m[1])+'</div>');i++;continue}
  txt.push(l);i++}
 flush();return out.join('')}
(function(){const st=document.createElement('style');st.textContent='.ri-cast{white-space:pre-line}.ri-tabw{overflow-x:auto;margin:8px 0;-webkit-overflow-scrolling:touch}.ri-tab{border-collapse:collapse;width:100%;font-size:.92em;background:var(--card,#fff);color:var(--ink,#16231F)}.ri-tab th,.ri-tab td{border:1px solid #9aa8a3;padding:6px 8px;vertical-align:top;text-align:left}.ri-tab th{background:rgba(0,0,0,.06);font-weight:800;color:var(--ink,#16231F)}.qq .ri-tab{font-size:.78em;font-weight:600;line-height:1.35}.qq .ri-tab th{font-weight:800}.ri-casimg{margin:8px 0}.ri-casimg img{max-width:100%;height:auto;border-radius:8px;background:#fff;cursor:zoom-in}';(document.head||document.documentElement).appendChild(st)})();
function qCard(q,body){return `<div class="card sf"><span class="qtype ${typeCls(q)}">${esc(typeLabel(q))}</span><span class="qch">${esc(chName(q.m,q.c))}</span>${q.s?`<div class="scen">${riCasHTML(q.s,q.m)}</div>`:''}${q._casRap||''}<div class="qq">${riCasHTML(q.q,q.m)}</div>${body}</div>`}
B('quiz.main','Question',()=>{if(!QZ)return'';if(QZ.idx>=QZ.ids.length)return'';const q=curQ(),a=QZ.ans[q.id],L='ABCDEFGH';let body='';
 if(q.t==='qcm'){const P=permOf(q);body=P.map((oi,k)=>{let c='';if(a){if(oi===q.a)c='ok';else if(oi===a.sel)c='ko'}return `<button class="opt ${c}" ${a?'disabled':''} onclick="ansQ(${oi})"><span class="k">${L[k]}</span><span>${esc(q.o[oi])}</span></button>`}).join('')}
 else if(q.t==='vf'){body=`<div class="vfrow">${[[1,Tx('quiz.true','Vrai')],[0,Tx('quiz.false','Faux')]].map(([v,l])=>{let c='';if(a){if(v===q.v)c='ok';else if(v===a.sel)c='ko'}return `<button class="opt ${c}" ${a?'disabled':''} onclick="ansQ(${v})">${esc(l)}</button>`}).join('')}</div>`}
 else{body=a?`<div class="fb neu"><b>${T('quiz.yours','Ta réponse :')}</b> ${esc(a.txt||'—')}</div>`:`<textarea class="tin" id="openA" rows="3" placeholder="${esc(Tx('quiz.open.ph','Écris ta réponse…'))}"></textarea><button class="btn" style="margin-top:10px" onclick="ansOpen()">${T('quiz.open.show','Voir la réponse')}</button>`}
 let fb='';if(a){const good=a.ok;fb=`<div class="fb ${a.pending?'neu':good?'good':'bad'}"><div class="h">${a.pending?T('quiz.selfq','Avais-tu la bonne réponse ?'):good?T('quiz.good','Bonne réponse ✅'):T('quiz.bad','Réponse incorrecte ❌')}</div>${(!good||q.t==='open')?`<div><b>${T('quiz.answer','Réponse :')}</b> ${esc(correctText(q))}</div>`:''}${q.x?`<div class="ex">💡 ${riX(q.x)}</div>`:''}</div>${a.pending?'':extrasHTML(q)}${a.pending?'':`<button class="btn light readbtn" onclick="readCourse('${jsq(q.m)}',${q.c},'${jsq(q.id)}')">${T('read.btn','📖 Lire le cours de ce chapitre')}</button>`}`;
  if(a.pending)fb+=`<div class="row2"><button class="btn" style="background:var(--green)" onclick="selfGrade(1)">${T('quiz.knew','✅ Je savais')}</button><button class="btn" style="background:var(--red)" onclick="selfGrade(0)">${T('quiz.didnt','❌ À revoir')}</button></div>`;
  else fb+=`<div class="qbtns"><button class="btn pin ${S.diff[q.id]?'on':''}" title="${esc(Tx('quiz.pin','À revoir'))}" onclick="togglePin('${jsq(q.id)}')">📌</button><button class="btn coral" onclick="nextQ()">${QZ.idx+1<QZ.ids.length?T('quiz.next','Suivant →'):T('quiz.finish','Terminer 🏁')}</button></div>`}
 return `<div class="qtop"><span>${T('quiz.progress','{i}/{n} · ✅ {ok}',{i:QZ.idx+1,n:QZ.ids.length,ok:QZ.ok})}</span><span>${esc(QZ.label)}</span></div><div class="pbar"><i style="width:${QZ.idx/QZ.ids.length*100}%"></i></div>${qCard(q,body)}${fb}`});
function ansQ(v){const q=curQ();if(QZ.ans[q.id])return;const ok=q.t==='vf'?v===q.v:v===q.a;QZ.ans[q.id]={sel:v,ok};if(ok)QZ.ok++;rec(q,ok);S.cur=QZ;save();render()}
function ansOpen(){const q=curQ(),t=($('#openA')||{}).value||'';const acc=(q.acc||[q.r]).map(nrm).filter(x=>x.length>1);const n=nrm(t);
 const auto=n&&acc.some(x=>n.includes(x)||(x.includes(n)&&n.length>=Math.max(4,x.length*.6)));if(auto){QZ.ans[q.id]={txt:t,ok:true};QZ.ok++;rec(q,true)}else QZ.ans[q.id]={txt:t,pending:1};S.cur=QZ;save();render()}
function selfGrade(ok){const q=curQ(),a=QZ.ans[q.id];a.pending=0;a.ok=!!ok;if(ok)QZ.ok++;rec(q,!!ok);S.cur=QZ;save();render()}
function togglePin(id){if(S.diff[id]){delete S.diff[id];toast(Tx('toast.unpin','Retiré des notions à revoir'))}else{S.diff[id]=1;toast(Tx('toast.pin','📌 Ajouté aux notions à revoir'))}save();render()}
function nextQ(){QZ.idx++;S.cur=QZ;save();if(QZ.idx>=QZ.ids.length){finishQuiz();return}render();window.scrollTo(0,0)}
function quitQuiz(){S.cur=QZ&&QZ.idx<QZ.ids.length?QZ:null;save();VSTACK=[];if(QZ&&!QZ.mid){go('programme',{},false);return}go(QZ?'matiere':'home',QZ?{id:QZ.mid}:{},false)}
let RES=null;
function finishQuiz(){const n=QZ.ids.length,ok=QZ.ok;RES={mid:QZ.mid,label:QZ.label,n,ok,sc:Math.round(ok/n*200)/10,ids:QZ.ids,ans:QZ.ans,kind:'quiz',mode:QZ.mode};S.cur=null;if(QZ.mode==='suj')logDone(QZ.mid,QZ.k,RES.sc);S.xp+=20;if(QZ.week){S.wq=S.wq||{};S.wq[QZ.week]=Math.max(S.wq[QZ.week]||0,RES.sc)}save();VSTACK=[QZ.mid?{v:'matiere',c:{id:QZ.mid},y:0}:{v:'programme',c:{},y:0}];VIEW='result';ctx={};render();window.scrollTo(0,0)}

/* ======================= SUJET TYPE EXAMEN ======================= */
let EX=null,EXT=null;
B('examcfg.main','Réglage de l’examen',()=>{const m=matOf(ctx.id),c=S.examCfg||{n:40,min:40};const pool=(QBM[m.id]||[]).filter(q=>q.t!=='open').length;
 return `<div class="card sf"><h3>${T('examcfg.h','📝 Sujet type examen')}</h3><div class="muted small">${T('examcfg.help','Questions tirées de tous les chapitres (QCM, vrai/faux, cas cliniques). Pas de correction avant la fin, note sur 20.')}</div>
 <div class="secT" style="font-size:16px;margin-top:14px">${T('examcfg.nq','Nombre de questions')}</div><div class="seg">${[20,40,60].map(n=>`<button class="${c.n===n?'on':''}" onclick="S.examCfg=Object.assign(S.examCfg||{n:40,min:40},{n:${n}});save();render()">${n}</button>`).join('')}</div>
 <div class="secT" style="font-size:16px">${T('examcfg.min','Durée')}</div><div class="seg">${[20,30,40,60].map(n=>`<button class="${c.min===n?'on':''}" onclick="S.examCfg=Object.assign(S.examCfg||{n:40,min:40},{min:${n}});save();render()">${n} min</button>`).join('')}</div>
 <button class="btn coral" style="margin-top:8px" onclick="startExam('${jsq(m.id)}')">${T('examcfg.go','Commencer l’examen ⏱️')}</button><div class="muted small center">${T('examcfg.pool','{n} questions disponibles pour ce sujet',{n:pool})}</div></div>
 ${S.exams.filter(e=>e.mid===m.id).length?`<div class="card sf"><h3>${T('examcfg.hist','Mes derniers examens')}</h3>${S.exams.filter(e=>e.mid===m.id).slice(-5).reverse().map(e=>`<div class="sbar"><span class="nmx">${esc(e.d)}</span><span class="tr"><i style="width:${e.sc*5}%;background:${e.sc>=10?'var(--green)':'var(--red)'}"></i></span><span class="pc">${e.sc}/20</span></div>`).join('')}</div>`:''}`});
function startExam(mid){const c=S.examCfg||{n:40,min:40};const pool=(QBM[mid]||[]).filter(q=>q.t!=='open');const by={};pool.forEach(q=>(by[q.c]=by[q.c]||[]).push(q.id));
 const keys=shuffle(Object.keys(by));Object.keys(by).forEach(k=>by[k]=shuffle(by[k]));const ids=[];let guard=0;while(ids.length<Math.min(c.n,pool.length)&&guard<9999){keys.forEach(k=>{if(ids.length<c.n&&by[k].length)ids.push(by[k].pop())});guard++}
 if(!ids.length){toast(Tx('toast.noq','Aucune question ici'));return}
 EX={mid,ids:shuffle(ids),idx:0,ans:{},perm:{},end:Date.now()+c.min*60000,min:c.min};QZ={perm:EX.perm};go('exam',{});tickExam()}
function startTimed(mid,ids,label,k){ids=ids.filter(id=>QI[id]&&QI[id].t!=='open');if(!ids.length){toast(Tx('toast.noq','Aucune question ici'));return}
 EX={mid,ids:shuffle(ids),idx:0,ans:{},perm:{},end:Date.now()+ids.length*60000,min:ids.length,label,k};QZ={perm:EX.perm};go('exam',{});tickExam()}
function logDone(mid,k,sc){if(k==null)return;(S.done=S.done||[]).push({d:today(),t:Date.now(),mid,k,sc});save()}
function tickExam(){clearInterval(EXT);EXT=setInterval(()=>{if(!EX||VIEW!=='exam'){clearInterval(EXT);return}const r=Math.max(0,EX.end-Date.now());const e=$('#tmr');if(e)e.textContent=Math.floor(r/60000)+':'+String(Math.floor(r/1000)%60).padStart(2,'0');if(r<=0){clearInterval(EXT);toast(Tx('toast.time','⏰ Temps écoulé'));finishExam()}},500)}
B('exam.main','Question d’examen',()=>{if(!EX)return'';const q=QI[EX.ids[EX.idx]];if(!q)return'';const a=EX.ans[q.id],L='ABCDEFGH';let body='';
 if(q.t==='qcm'){if(!EX.perm[q.id])EX.perm[q.id]=shuffle(q.o.map((x,i)=>i));body=EX.perm[q.id].map((oi,k)=>`<button class="opt ${a===oi?'sel':''}" onclick="exAns(${oi})"><span class="k">${L[k]}</span><span>${esc(q.o[oi])}</span></button>`).join('')}
 else body=`<div class="vfrow">${[[1,Tx('quiz.true','Vrai')],[0,Tx('quiz.false','Faux')]].map(([v,l])=>`<button class="opt ${a===v?'sel':''}" onclick="exAns(${v})">${esc(l)}</button>`).join('')}</div>`;
 return `<div class="pbar"><i style="width:${Object.keys(EX.ans).length/EX.ids.length*100}%"></i></div>${qCard(q,body)}
 <div class="row2"><button class="btn light" ${EX.idx===0?'disabled':''} onclick="EX.idx--;render()">${T('exam.prev','← Précédente')}</button>${EX.idx+1<EX.ids.length?`<button class="btn" onclick="EX.idx++;render();window.scrollTo(0,0)">${T('exam.next','Suivante →')}</button>`:`<button class="btn coral" onclick="askRI('${jsq(Tx('exam.confirm','Rendre la copie ?'))}',function(){finishExam()})">${T('exam.end','Rendre la copie ✔')}</button>`}</div>
 <button class="btn ghost" onclick="askRI('${jsq(Tx('exam.confirm','Rendre la copie ?'))}',function(){finishExam()})">${T('exam.end2','🏁 Rendre la copie maintenant ({a}/{n} répondues)',{a:Object.keys(EX.ans).length,n:EX.ids.length})}</button>
 <div class="qnums">${EX.ids.map((id,i)=>`<button class="${EX.ans[id]!=null?'a':''} ${i===EX.idx?'c':''}" onclick="EX.idx=${i};render()">${i+1}</button>`).join('')}</div>`});
function exAns(v){const q=QI[EX.ids[EX.idx]];EX.ans[q.id]=v;render()}
function finishExam(abort){clearInterval(EXT);if(!EX)return;if(abort){const m=EX.mid;EX=null;VSTACK=[{v:'matiere',c:{id:m},y:0}];go('sujets',{id:m},false);return}
 let ok=0;const ans={};EX.ids.forEach(id=>{const q=QI[id],v=EX.ans[id];const good=v!=null&&(q.t==='vf'?v===q.v:v===q.a);if(good)ok++;ans[id]={sel:v,ok:good};if(v!=null){QZ={mode:'exam'};rec(q,good)}});
 const n=EX.ids.length,sc=Math.round(ok/n*200)/10;S.exams.push({mid:EX.mid,sc,n,ok,d:today()});S.xp+=30;save();
 RES={mid:EX.mid,label:EX.label||Tx('result.exam','Sujet chronométré'),n,ok,sc,ids:EX.ids,ans,kind:'exam',k:EX.k};logDone(EX.mid,EX.k,sc);const m=EX.mid;EX=null;VSTACK=[{v:'matiere',c:{id:m},y:0}];VIEW='result';ctx={};render();window.scrollTo(0,0)}
B('result.score','Note',()=>{if(!RES)return'';const r=RES,men=r.sc>=16?Tx('result.m1','Excellent ! 🏆'):r.sc>=14?Tx('result.m2','Très bien 🎉'):r.sc>=10?Tx('result.m3','Admis — continue ! 💪'):Tx('result.m4','À retravailler 📚');
 return `<div class="card sf center"><div class="muted">${r.mid?esc(matOf(r.mid).emo+' '+matOf(r.mid).title):esc(r.label)}</div><div class="score">${r.sc}<span style="font-size:.45em">/20</span></div><div style="font-weight:800;font-size:20px;margin-top:6px">${esc(men)}</div><div class="muted">${T('result.line','{ok} bonnes réponses sur {n}',{ok:r.ok,n:r.n})}</div></div>`});
B('result.review','Correction',()=>{if(!RES)return'';const bad=RES.ids.filter(id=>!(RES.ans[id]||{}).ok);if(!bad.length)return `<div class="card sf center">${T('result.perfect','Aucune erreur 👏')}</div>`;
 return `<div class="secT">${T('result.rev','Correction des erreurs ({n})',{n:bad.length})}<span class="ln"></span></div>`+bad.map(id=>{const q=QI[id];return q?`<div class="rv">${q.s?`<div class="muted small">${riCasHTML(q.s,q.m)}</div>`:''}<b>${riCasHTML(q.q,q.m)}</b><div class="ans">✔ ${esc(correctText(q))}</div>${q.x?`<div class="muted small">💡 ${riX(q.x)}</div>`:''}${extrasHTML(q,1)}<button class="btn light readbtn" style="margin:8px 0 0" onclick="readCourse('${jsq(q.m)}',${q.c},'${jsq(q.id)}')">${T('read.btn','📖 Lire le cours de ce chapitre')}</button></div>`:''}).join('')});
B('result.actions','Boutons de fin',()=>RES?`<button class="btn coral" onclick="${RES.kind==='exam'?`startTimed(RES.mid,RES.ids,RES.label,RES.k)`:`startQuiz('${jsq(RES.mid)}',RES.ids,RES.label,RES.mode)`}">${T('result.again','🔁 Recommencer')}</button><button class="btn light" onclick="startDiff('${jsq(RES.mid)}')">${T('result.diff','📌 Revoir mes notions difficiles')}</button><button class="btn ghost" onclick="tab('home')">${T('result.home','🏠 Accueil')}</button>`:'');

/* ======================= RÉSUMÉS DE COURS ======================= */
function tableHTML(t,m){return `<div class="rtab"><div class="rtt">${esc(t.t)}${t.c!=null&&m?` <span class="pill">${esc(Tx('resumes.ch','Ch. {n}',{n:t.c+1}))}</span>`:''}</div><div class="tw"><table>${t.h&&t.h.length?`<tr>${t.h.map(x=>`<th>${esc(x)}</th>`).join('')}</tr>`:''}${(t.r||[]).map(r=>`<tr>${r.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</table></div></div>`}
function resOf(mid){const R=DATA.res[mid]||{ch:[],comp:[]};const m=matOf(mid);const n=Math.max((m.ch||[]).length,R.ch.length,1);return{R,n}}
function resChapHTML(mid,i){const lk=linksOf(mid,i);const lh=lk.length?`<div class="ytbox">${lk.map(l=>linkHTML(l,0,mid)).join('')}</div>`:'';return lh+resChapHTML0(mid,i)}
function resChapHTML0(mid,i){const ov=((E.content.res||{})[mid]||{})[i];if(ov!=null)return ov;const c=(resOf(mid).R.ch[i])||{pts:[],tabs:[],imgs:[]};let h='';
 if(c.pts.length)h+=`<h4>${esc(Tx('resumes.pts','📌 Points clés'))}</h4><ul class="rpts">${c.pts.map(p=>`<li>${p[0]?`<b>${esc(p[0])}</b><br>`:''}${esc(p[1])}</li>`).join('')}</ul>`;
 if(c.tabs.length)h+=`<h4>${esc(Tx('resumes.tabs','📊 Tableaux'))}</h4>`+c.tabs.map(t=>tableHTML(t)).join('');
 if(c.imgs.length)h+=`<h4>${esc(Tx('resumes.imgs','🖼️ Images & schémas'))}</h4><div class="rgal">${c.imgs.map(x=>`<figure onclick="zoomImg('${x[0]}','${jsq(x[1])}')"><img loading="lazy" decoding="async" src="${imgSrc(x[0])}" alt="" loading="lazy"><figcaption>${esc(x[1])}</figcaption></figure>`).join('')}</div>`;
 return h||`<div class="empty">${esc(Tx('resumes.none','Pas encore de résumé pour ce chapitre.'))}</div>`}
B('resumes.main','Résumés, tableaux, images',()=>{const mid=ctx.id,m=matOf(mid),{R,n}=resOf(mid),tb=S.resTab||'ch';const nimg=R.ch.reduce((a,c)=>a+c.imgs.length,0);
 let h=`<div class="seg"><button class="${tb==='ch'?'on':''}" onclick="S.resTab='ch';save();render()">${T('resumes.t1','📖 Par chapitre')}</button><button class="${tb==='cmp'?'on':''}" onclick="S.resTab='cmp';save();render()">${T('resumes.t2','⚖️ Comparatifs ({n})',{n:R.comp.length})}</button><button class="${tb==='img'?'on':''}" onclick="S.resTab='img';save();render()">${T('resumes.t3','🖼️ Images ({n})',{n:nimg})}</button></div>`;
 if(tb==='cmp')h+=R.comp.length?R.comp.map(t=>`<div class="card sf">${tableHTML(t,1)}</div>`).join(''):`<div class="card sf empty">${T('resumes.nocmp','Aucun tableau comparatif pour ce cours.')}</div>`;
 else if(tb==='img')h+=nimg?`<div class="card sf"><div class="rgal">${R.ch.map((c,i)=>c.imgs.map(x=>`<figure onclick="zoomImg('${x[0]}','${jsq(x[1])}')"><img loading="lazy" decoding="async" src="${imgSrc(x[0])}" alt="" loading="lazy"><figcaption>${esc(x[1])}</figcaption></figure>`).join('')).join('')}</div></div>`:`<div class="card sf empty">${T('resumes.noimg','Aucune image pour ce cours.')}</div>`;
 else{h+=`<input class="tin" id="rq" placeholder="${esc(Tx('resumes.search','Chercher un chapitre…'))}" style="margin-bottom:10px">`+Array.from({length:n},(x,i)=>{if(!chVisible(mid,i))return'';const t=(m.ch||[])[i]||Tx('resumes.whole','Résumé du cours');const c=R.ch[i]||{pts:[],tabs:[],imgs:[]};
  return `<details class="rch sf" data-rc="${i}" data-q="${esc(nrm(t))}"><summary><span class="rno" style="background:${esc(m.col)}">${i+1}</span><span class="rt">${esc(t)}<small>${T('resumes.cnt','{p} points · {t} tableau(x) · {i} image(s)',{p:c.pts.length,t:c.tabs.length,i:c.imgs.length})}</small></span></summary><div class="rbody" data-k="${esc(mid)}|${i}"></div></details>`}).join('')}
 return h},{after:r=>{$$('details.rch',r).forEach(d=>d.addEventListener('toggle',()=>{const b=$('.rbody',d);if(d.open&&!b.dataset.f){b.dataset.f=1;const[mid,i]=b.dataset.k.split('|');b.innerHTML=resChapHTML(mid,+i);iconize(b);if(EDITMODE&&window.PORTAIL_EDITOR)window.PORTAIL_EDITOR.resBtn(d,b,mid,+i)}}));
 if(ctx.open!=null){const d=$(`details.rch[data-rc="${ctx.open}"]`,r);if(d){d.open=true;setTimeout(()=>d.scrollIntoView({block:'start'}),60)}}
 const q=$('#rq',r);if(q)q.oninput=()=>{const v=nrm(q.value);$$('details.rch',r).forEach(d=>d.style.display=!v||d.dataset.q.includes(v)?'':'none')}}});

/* ======================= NOTIONS DIFFICILES ======================= */
B('diff.list','Liste des notions',()=>{const mid=ctx.id||'';const ids=diffIds(mid);if(!ids.length)return `<div class="card sf empty">${T('diff.empty','Rien à revoir pour l’instant 👏')}</div>`;
 return `<button class="btn coral" onclick="startDiff('${jsq(mid)}')">${T('diff.go','🔁 M’entraîner sur ces {n} notions',{n:ids.length})}</button><div class="card sf">${ids.map(id=>{const q=QI[id];return `<details class="dl"><summary>${mid?'':esc(matOf(q.m).emo)+' '}${riCasHTML(q.q,q.m)}</summary>${q.s?`<div class="ex">${riCasHTML(q.s,q.m)}</div>`:''}<div class="ra">✔ ${esc(correctText(q))}</div>${q.x?`<div class="ex">💡 ${riX(q.x)}</div>`:''}${extrasHTML(q)}<button class="btn light readbtn" onclick="readCourse('${jsq(q.m)}',${q.c},'${jsq(q.id)}')">${T('read.btn','📖 Lire le cours de ce chapitre')}</button><button class="btn ghost" style="margin-top:8px;padding:9px" onclick="togglePin('${jsq(id)}')">${T('diff.remove','Retirer de la liste')}</button></details>`}).join('')}</div>`});

/* ======================= HEURES DE COURS ======================= */
const CARDC={};function cardsOf(mid){if(!CARDC[mid]){const v=visCh(MATI[mid]);CARDC[mid]=((DATA.cards||{})[mid]||[]).map((c,i)=>Object.assign({id:mid+'.f'+i,m:mid},c)).filter(c=>!v||v.has(c.c))}return CARDC[mid]}
function recalc(){Object.keys(CARDC).forEach(k=>delete CARDC[k]);PLANC=null;applyContent()}
const LT=[0,1,3,7,16,35,90];
function cardDue(c){const s=S.lt[c.id];return!s||s.due<=Date.now()}
function dueDeck(mid){const L=cardsOf(mid);const rev=L.filter(c=>S.lt[c.id]&&S.lt[c.id].due<=Date.now()).map(c=>c.id);const nw=L.filter(c=>!S.lt[c.id]).slice(0,20).map(c=>c.id);return rev.concat(nw)}
B('flashcfg.main','Flashcards',()=>{const mid=ctx.id,m=matOf(mid),L=cardsOf(mid);if(!L.length)return `<div class="card sf empty">${T('flash.none','Pas encore de flashcards pour ce cours.')}</div>`;
 const box=[0,0,0,0,0,0,0];L.forEach(c=>{const s=S.lt[c.id];box[s?s.b:0]++});const due=dueDeck(mid).length;
 return `<div class="card sf"><h3>${T('flash.h','🃏 Flashcards · répétition espacée')}</h3><div class="muted small">${T('flash.help','Chaque carte revient juste avant d’être oubliée : 1, 3, 7, 16, 35 puis 90 jours après une bonne réponse.')}</div>
 <div class="boxes">${box.map((n,i)=>`<div><b>${n}</b>${i?esc(Tx('flash.box','Boîte {i}',{i})):esc(Tx('flash.new','Nouvelles'))}</div>`).join('')}</div>
 <button class="btn coral" onclick="startFlash('${jsq(mid)}',dueDeck('${jsq(mid)}'),'${jsq(Tx('flash.today','Cartes du jour'))}')">${T('flash.go','▶ Cartes du jour ({n})',{n:due})}</button>
 <button class="btn light" onclick="startFlash('${jsq(mid)}',cardsOf('${jsq(mid)}').map(c=>c.id),'${jsq(Tx('flash.all','Toutes les cartes'))}')">${T('flash.goall','Toutes les cartes ({n})',{n:L.length})}</button></div>
 <div class="secT">${T('flash.bych','Par chapitre')}<span class="ln"></span></div>${(m.ch||[]).map((t,i)=>{const ids=L.filter(c=>c.c===i).map(c=>c.id);if(!ids.length)return'';const ok=ids.filter(id=>(S.lt[id]||{}).b>=3).length;return `<div class="suj sf" onclick="startFlash('${jsq(mid)}',cardsOf('${jsq(mid)}').filter(c=>c.c===${i}).map(c=>c.id),'${jsq(Tx('quiz.lbl.ch','Chapitre {k}',{k:i+1}))}')"><div class="no" style="background:${esc(m.col)}">${i+1}</div><div class="tx"><b>${esc(t)}</b><small>${T('flash.ch.s','{n} cartes · {ok} bien sues',{n:ids.length,ok})}</small></div><span class="go" style="font-weight:900;color:var(--coral);font-size:20px">▶</span></div>`}).join('')}`});
let FL=null;
function startFlash(mid,ids,label){if(!ids.length){toast(Tx('toast.noflash','Aucune carte à revoir aujourd’hui 👏'));return}FL={mid,deck:shuffle(ids),i:0,flip:false,ok:0,ko:0,label};go('flash',{id:mid})}
function endFlash(){const m=FL?FL.mid:ctx.id;FL=null;if(!m){VSTACK=[];go('programme',{},false);return}VSTACK=[{v:'matiere',c:{id:m},y:0}];go('flashcfg',{id:m},false)}
function cardById(id){const mid=id.split('.f')[0];return cardsOf(mid)[+id.split('.f')[1]]}
B('flash.main','Carte',()=>{if(!FL)return'';if(FL.i>=FL.deck.length)return `<div class="card sf center"><div class="score">${FL.ok}<span style="font-size:.4em">/${FL.deck.length}</span></div><div style="font-weight:800;margin:8px 0">${T('flash.end','Cartes sues du premier coup')}</div><button class="btn coral" onclick="endFlash()">${T('flash.back','Retour aux flashcards')}</button></div>`;
 const c=cardById(FL.deck[FL.i]);if(!c)return'';const fl=FL.flip;
 return `<div class="pbar"><i style="width:${FL.i/FL.deck.length*100}%"></i></div><div class="fcard sf ${fl?'flip':''}" onclick="FL.flip=!FL.flip;render()"><div class="qch">${esc(chName(c.m,c.c))}</div><div class="ff">${esc(c.f)}</div>${fl?`<div class="fb2">${esc(c.b)}</div>`:`<div class="muted small center" style="margin-top:14px">${T('flash.tap','👆 Touche la carte pour voir la réponse')}</div>`}</div>
 ${fl?`${(c.mn||c.kid)?`<div class="xbox">${c.mn?`<div class="xrow x-mn"><div class="xh">🧠 ${esc(Tx('x.mn','Technique de mémorisation'))}</div><div>${esc(c.mn)}</div></div>`:''}${c.kid?`<div class="xrow x-kid"><div class="xh">🧒 ${esc(Tx('x.kid','Astuce : expliqué simplement'))}</div><div>${esc(c.kid)}</div></div>`:''}</div>`:''}<button class="btn light readbtn" onclick="readCourse('${jsq(c.m)}',${c.c})">${T('read.btn','📖 Lire le cours de ce chapitre')}</button><div class="row2"><button class="btn" style="background:var(--red)" onclick="rateCard(0)">${T('flash.ko','❌ À revoir')}</button><button class="btn" style="background:var(--green)" onclick="rateCard(1)">${T('flash.ok','✅ Je savais')}</button></div>`:''}`});
function rateCard(ok){const id=FL.deck[FL.i];const s=S.lt[id]||{b:0};s.b=ok?Math.min(6,(s.b||0)+1):1;s.due=Date.now()+LT[s.b]*864e5-36e5;S.lt[id]=s;if(ok)FL.ok++;else{FL.ko++;if(FL.deck.indexOf(id,FL.i+1)<0)FL.deck.push(id)}S.xp+=ok?3:1;touchStreak();save();FL.i++;FL.flip=false;render();window.scrollTo(0,0)}

/* ---------- heures de cours : planning espacé selon la courbe de l'oubli ---------- */
const REVS={'3m':[1,3,7,14,30],'6m':[1,3,7,21,45,90],'12m':[1,4,10,30,60,120,200]};
let PLANC=null;
function dayDate(d){const t=new Date((S.start||today())+'T00:00:00');t.setDate(t.getDate()+d);return t}
function hm(m){return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
function plan(){const pid=progId(),mats=myMats();const key=[pid,S.start,mats.map(m=>m.id+':'+(m.ch||[]).length).join(',')].join('|');if(PLANC&&PLANC.key===key)return PLANC.L;
 const P=PROGS()[pid],learnEnd=P.ph[1].t*7,end=P.w*7;const isSun=d=>dayDate(d).getDay()===0;const study=[];for(let d=0;d<learnEnd;d++)if(!isSun(d))study.push(d);
 const per=mats.map(m=>(m.ch||[]).map((t,i)=>({m,i,n:(QBM[m.id]||[]).filter(q=>q.c===i).length})).filter(u=>u.n||!(QBM[m.id]||[]).length));const units=[];let more=true,k=0;while(more){more=false;per.forEach(l=>{if(l[k]){units.push(l[k]);more=true}});k++}
 const L=[];units.forEach((u,j)=>{const d=study[Math.min(study.length-1,Math.floor(j*study.length/Math.max(1,units.length)))]||0;const min=Math.min(75,Math.max(25,Math.round((20+u.n*1.1)/5)*5));
  L.push({d,mid:u.m.id,c:u.i,ty:'learn',n:0,min});(REVS[pid]||REVS['6m']).forEach((o,r)=>{let rd=d+o;if(isSun(rd))rd++;if(rd<end)L.push({d:rd,mid:u.m.id,c:u.i,ty:'rev',n:r+1,min:10})})});
 L.sort((a,b)=>a.d-b.d||(a.ty==='learn'?-1:1));let cd=-1,t=0;L.forEach(x=>{if(x.d!==cd){cd=x.d;t=18*60}x.t0=t;x.t1=t+x.min;t=x.t1+5;x.key=x.mid+'|'+x.c+'|'+x.ty+x.n});
 PLANC={key,L};return L}
function sessRow(x,showMat){const m=matOf(x.mid),dt=dayDate(x.d),done=(S.sess||{})[x.key],td=x.d===todayIdx();
 return `<div class="sess ${done?'done':''} ${td?'today':''}"><button class="sck" onclick="event.stopPropagation();toggleSess('${jsq(x.key)}')">${done?'✔':''}</button><div class="stx" onclick="openSess('${jsq(x.mid)}',${x.c},'${x.ty}')"><small>${esc(dt.toLocaleDateString('fr-FR',{weekday:'short',day:'2-digit',month:'2-digit'}))} · ${hm(x.t0)}–${hm(x.t1)}</small><b>${x.ty==='learn'?'📖 ':'🔁 '}${showMat?esc(m.emo+' '+m.short)+' · ':''}${esc(Tx('heures.ch','Ch. {n}',{n:x.c+1}))} — ${esc(chName(x.mid,x.c))}</b><small>${x.ty==='learn'?esc(Tx('heures.learn','Apprentissage : résumé puis quiz du chapitre')):esc(Tx('heures.rev','Révision {n} (flashcards du chapitre)',{n:x.n}))}</small></div></div>`}
function todayIdx(){return Math.floor((new Date(today()+'T00:00:00')-new Date((S.start||today())+'T00:00:00'))/864e5)}
function toggleSess(k){S.sess=S.sess||{};if(S.sess[k])delete S.sess[k];else S.sess[k]=1;save();render()}
function openSess(mid,c,ty){if(ty==='learn'){S.resTab='ch';save();go('resumes',{id:mid,open:c})}else{const ids=cardsOf(mid).filter(x=>x.c===c).map(x=>x.id);if(ids.length)startFlash(mid,ids,Tx('quiz.lbl.ch','Chapitre {k}',{k:c+1}));else startChap(mid,c)}}
B('heures.intro','Programme & date de début',()=>{const L=plan().filter(x=>x.mid===ctx.id);const h=L.reduce((a,x)=>a+x.min,0);const P=PROGS()[progId()];const done=L.filter(x=>(S.sess||{})[x.key]).length;
 return `<div class="card sf"><h3>${T('heures.h','🕒 Mes heures de cours')}</h3><div class="muted small">${T('heures.help','Planning organisé automatiquement selon ton programme et la courbe de l’oubli : chaque chapitre est appris, puis révisé juste avant d’être oublié.')}</div>
 <div class="pills" style="margin:10px 0"><span class="pill o">${esc(P.e+' '+P.n)}</span><span class="pill">${T('heures.tot','{h} h au total · {n} séances',{h:Math.round(h/6)/10,n:L.length})}</span><span class="pill">${T('heures.done','{d} faites',{d:done})}</span></div>
 <div class="small muted">${T('programme.start','Début de ma révision :')}</div><input type="date" class="tin" id="hStart" value="${esc(S.start||today())}"><button class="btn light" style="margin-top:10px" onclick="tab('programme')">${T('heures.prog','Changer de programme')}</button></div>`},{after:r=>{const e=$('#hStart',r);if(e)e.onchange=()=>{S.start=e.value;save();render()}}});
B('heures.list','Planning des séances',()=>{const L=plan().filter(x=>x.mid===ctx.id);if(!L.length)return `<div class="card sf empty">${T('heures.empty','Aucune séance : ce cours n’a pas encore de chapitres.')}</div>`;
 const wk={};L.forEach(x=>{const w=Math.floor(x.d/7)+1;(wk[w]=wk[w]||[]).push(x)});const cw=Math.floor(Math.max(0,todayIdx())/7)+1;
 return Object.keys(wk).map(w=>{const a=dayDate((w-1)*7),b=dayDate((w-1)*7+6);const f=d=>d.toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit'});return `<details class="wk sf" ${+w===cw||+w===cw+1?'open':''}><summary><b>${esc(Tx('heures.week','Semaine {w}',{w}))}</b> <small>${f(a)} → ${f(b)} · ${wk[w].length} ${esc(Tx('heures.sess','séance(s)'))}</small>${+w===cw?' <span class="pill o">'+esc(Tx('heures.now','cette semaine'))+'</span>':''}</summary>${wk[w].map(x=>sessRow(x)).join('')}<div class="row2" style="margin:10px 0"><button class="btn coral" onclick="startWeek(${w},'q','${jsq(ctx.id)}')">📝 ${esc(Tx('week.qm','Quiz de la semaine'))}</button><button class="btn light" onclick="startWeek(${w},'f','${jsq(ctx.id)}')">🃏 ${esc(Tx('week.fm','Flashcards de la semaine'))}</button></div></details>`}).join('')});
B('programme.today','Mes séances du jour',()=>{const t=todayIdx();const L=plan().filter(x=>x.d===t);return `<div class="card sf"><h3>${T('programme.today','📅 Aujourd’hui')}</h3>${L.length?L.map(x=>sessRow(x,1)).join(''):`<div class="empty">${T('programme.today.none','Pas de séance prévue aujourd’hui : repos ou flashcards du jour.')}</div>`}</div>`});

/* ======================= APPLICATION COMPLÈTE ======================= */
function leaveApp(){if(confirm(Tx('app.leave','Voulez-vous revenir au menu principal ?'))){closeApp();VSTACK=[];PANE=false;go('home',{},false)}}
function appViewHTML(){const m=matOf(ctx.id);return `<div class="appwrap"><div class="appbar"><button class="back" onclick="leaveApp()">${esc(Tx('ui.back','← Retour'))}</button><div class="tt"><b>${esc(m.emo+' '+m.title)}</b><div class="sig">${SIG()}</div></div>${!RO?`<button class="appedit" id="appEditBtn" onclick="PORTAIL_EDITOR.appEdit()">${esc(Tx('app.edit','✏️ Modifier'))}</button>`:''}</div><div class="loading" id="appLoad">${T('app.loading','Ouverture de l’application…')}</div><iframe class="appframe hide" id="appFrame" title="${esc(m.title)}"></iframe></div>`}
const FORM_CSS=':where(input,select,textarea,button){font-family:inherit}input,select,textarea{font-size:max(16px,1em)}:where(input[type=text],input[type=search],input:not([type]),input[type=number],select,textarea){border-radius:12px;padding:10px 12px;border:1.5px solid rgba(0,0,0,.18);background:#fff;outline:none;transition:box-shadow .15s,border-color .15s}:where(input,select,textarea):focus{border-color:#2BB39A;box-shadow:0 0 0 3px rgba(43,179,154,.25)}';
function unesc(t){return t.replace(/<%\/(script)/gi,'</$1').replace(/<%!--/g,'<!'+'--').replace(/@@IMG(\d+)@@/g,(x,n)=>imgSrc(n)).replace(/@@XIMG:(\w+)@@/g,(x,n)=>imgSrc(n))}
function idb(){return new Promise((ok,ko)=>{try{const r=indexedDB.open(APPID+'_apps',1);r.onupgradeneeded=()=>r.result.createObjectStore('src');r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)}catch(e){ko(e)}})}
async function idbGet(k){const db=await idb();return new Promise((ok,ko)=>{const q=db.transaction('src').objectStore('src').get(k);q.onsuccess=()=>ok(q.result||null);q.onerror=()=>ko(q.error)})}
async function idbPut(k,v){const db=await idb();return new Promise((ok,ko)=>{const t=db.transaction('src','readwrite');t.objectStore('src').put(v,k);t.oncomplete=()=>ok();t.onerror=()=>ko(t.error)})}
function loadAppFile(k){return new Promise(ok=>{const A=window.__APPSRC=window.__APPSRC||{};if(A[k]!=null)return ok(A[k]);const u=(window.__APPF||{})[k];if(!u)return ok(null);const sc=document.createElement('script');sc.src=u;sc.onload=()=>ok(A[k]!=null?A[k]:null);sc.onerror=()=>ok(null);document.head.appendChild(sc)})}
async function appSource(m){{const _t=await loadAppFile(m.src);if(_t!=null)return unesc(_t)}const el=document.getElementById('app-src-'+m.src);if(el)return unesc(el.textContent);try{const t=await idbGet(m.src);if(t&&t.includes('@@XIMG:')){const im=await idbGet(m.src+':img');if(im)Object.assign(IMGR,im)}return t?unesc(t):null}catch(e){return null}}
function appViewAfter(){const m=matOf(ctx.id);setTimeout(async()=>{let h=await appSource(m);if(!h){$('#appLoad').textContent=Tx('app.missing','Application introuvable dans ce fichier.');return}
 const nm=JSON.stringify(S.name||'').replace(/</g,'\\u003c');
 const av=JSON.stringify(S.avatar||'');
 const seed=m.key?'<script>try{var k='+JSON.stringify(m.key)+',s=JSON.parse(localStorage.getItem(k)||"{}")||{};if('+nm+'){s.name='+nm+';s.avatar=s.av=s.ava='+av+';s.welcomed=true;s.welcome=true;localStorage.setItem(k,JSON.stringify(s))}}catch(e){}<'+'/script>':'';
 const R=((E.content.appTxt||{})[m.id])||{};const rep=(Object.keys(R).length||!RO)?'<script>('+appRep.toString()+')('+JSON.stringify(R).replace(/</g,'\\u003c')+')<'+'/script>':'';
 let css=FORM_CSS+'h1,h2,h3,h4,h5,h6,th,summary,b,strong{font-weight:800!important}';if(E.fontApps&&(E.font&&E.font.family)){css=fontFaces()+'body,button,input,select,textarea{font-family:"'+String(E.font.family).replace(/["\\]/g,'')+'",system-ui,sans-serif!important}'+css}
 if(E.appColors!==false&&m.cv&&appUiOf(m.id)==='ri'){const t=palette(),V={d1:t.h1,d2:t.h2,a:t.acc,ad:mixc(t.acc,'#000000',.2),al:mixc(t.acc,'#ffffff',.72),bg:t.bg};css=':root{'+Object.keys(m.cv).map(g=>m.cv[g].map(v=>v+':'+V[g]+'!important').join(';')).join(';')+'}'+css}
 if(!RO)css+='html.pt-edit body *:hover{outline:2px dashed #F5A524;outline-offset:1px;cursor:text}';
 const ist=icoStyle();const icoJs=ist!=='emoji'?'<script>('+appIco.toString()+')('+JSON.stringify(ICONS).replace(/</g,'\\u003c')+','+JSON.stringify(EMOMAP)+','+JSON.stringify(ist)+')<'+'/script>':'';if(icoJs)css+='.ptico{width:1em;height:1em;display:inline-block;vertical-align:-.15em;stroke-width:1.6}.ptico-epais{stroke-width:2.3}.ptico-rond{background:color-mix(in srgb,currentColor 14%,transparent);border-radius:50%;padding:.15em;width:1.3em;height:1.3em}';
 const _x=appExtra(m,h);const inj=seed+rep+icoJs+'<style id="portail-forms">'+css+_x.css+'</style>'+_x.js;
 h=/<head[^>]*>/i.test(h)?h.replace(/<head[^>]*>/i,x=>x+inj):inj+h;
 const f=$('#appFrame');if(!f)return;f.onload=()=>{f.classList.remove('hide');const l=$('#appLoad');if(l)l.remove()};f.srcdoc=h},30)}
function appRep(R){var W=new WeakMap();window.__appRep=R;
 function tx(n){var rec=W.get(n),cur=n.nodeValue,o=(rec&&cur===rec.v)?rec.o:cur,k=o.trim();if(!k)return;var v=R[k]!=null?o.replace(k,R[k]):o;if(v!==o||rec)W.set(n,{o:o,v:v});if(cur!==v)n.nodeValue=v}
 function walk(r){if(!r)return;if(r.nodeType===3){tx(r);return}if(r.nodeType!==1)return;var w=document.createTreeWalker(r,4),n;while(n=w.nextNode())tx(n)}
 window.__appOrigOf=function(n){var r=W.get(n);return(r&&n.nodeValue===r.v?r.o:n.nodeValue)};window.__appRefresh=function(){walk(document.body)};
 new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='characterData')tx(m.target);else m.addedNodes.forEach(walk)})}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
 document.addEventListener('DOMContentLoaded',function(){walk(document.body)})}
function appIco(I,M,st){var rx=/(\p{Extended_Pictographic})(️)?(?:\p{Emoji_Modifier})?(?:‍\p{Extended_Pictographic}️?(?:\p{Emoji_Modifier})?)*/gu;
 function sprite(){if(document.getElementById('ptIco'))return;var d=document.createElement('div');d.id='ptIco';d.style.display='none';d.innerHTML='<svg xmlns="http://www.w3.org/2000/svg">'+Object.keys(I).map(function(k){return '<symbol id="pti-'+k+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">'+I[k]+'</symbol>'}).join('')+'</svg>';document.body.appendChild(d)}
 function run(root){if(!root||!document.body)return;sprite();var w=document.createTreeWalker(root,4,{acceptNode:function(n){var p=n.parentElement;if(!p||p.closest('script,style,textarea,input,select,svg,option'))return 2;rx.lastIndex=0;return rx.test(n.nodeValue)?1:2}}),L=[],n;while(n=w.nextNode())L.push(n);
  L.forEach(function(t){rx.lastIndex=0;var v=t.nodeValue,h='',last=0,ch=false,m;while(m=rx.exec(v)){var k=M[m[1]];if(!k)continue;h+=v.slice(last,m.index).replace(/[&<>]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})+'<svg class="ptico ptico-'+st+'" viewBox="0 0 24 24"><use href="#pti-'+k+'"/></svg>';last=m.index+m[0].length;ch=true}
   if(!ch)return;h+=v.slice(last).replace(/[&<>]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;'}[c]});var sp=document.createElement('span');sp.innerHTML=h;t.replaceWith(sp)})}
 var q=false;new MutationObserver(function(){if(q)return;q=true;requestAnimationFrame(function(){q=false;run(document.body)})}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
 document.addEventListener('DOMContentLoaded',function(){run(document.body)})}
function closeApp(){const f=$('#appFrame');if(f)f.removeAttribute('srcdoc')}

/* ======================= PROGRAMME D'ÉTUDE ======================= */
B('programme.choose','Choix du programme',()=>{const PR=PROGS(),cur=progId();return `<div class="secT">${T('programme.choose','Choisis ton programme')}<span class="ln"></span></div><div class="choices">${Object.keys(PR).map(k=>`<button class="choice sf ${k===cur?'on':''}" onclick="setProg('${k}')"><span class="ce">${PR[k].e}</span><span style="flex:1"><b style="font-size:calc(20px*var(--gts,1)*var(--ts,1))">${esc(PR[k].n)}</b><small>${esc(PR[k].d)}</small></span>${k===cur?'<span class="pill o">'+esc(Tx('programme.mine','mon choix'))+'</span>':(k==='6m'?'<span class="pill">'+esc(Tx('programme.std','standard'))+'</span>':'')}</button>`).join('')}</div><div style="height:14px"></div>`});
function setProg(k){if(S.prog===k)return;if(S.prog&&!setProg.__ok){askRI(Tx('programme.confirm','Changer de programme ? Ta progression reste enregistrée.'),function(){setProg.__ok=1;try{setProg(k)}finally{setProg.__ok=0}});return}S.prog=k;save();toast(Tx('toast.prog','Programme « {n} » choisi ✅',{n:PROGS()[k].n}));render()}
function weekUnits(w,mid){const L=plan().filter(x=>Math.floor(x.d/7)+1===w&&(!mid||x.mid===mid));const learn=L.filter(x=>x.ty==='learn');const src=learn.length?learn:L;const u=[],k=new Set();src.forEach(x=>{const kk=x.mid+'|'+x.c;if(!k.has(kk)){k.add(kk);u.push({mid:x.mid,c:x.c})}});return{u,learn:learn.length>0}}
function weekQuizIds(w,mid,n){const {u}=weekUnits(w,mid);if(!u.length)return[];const per=Math.max(3,Math.ceil((n||30)/u.length));let ids=[];u.forEach(x=>{ids=ids.concat(shuffle((QBM[x.mid]||[]).filter(q=>q.c===x.c&&q.t!=='open').map(q=>q.id)).slice(0,per))});return shuffle(ids).slice(0,Math.max(n||30,u.length*2))}
function weekCardIds(w,mid){const {u}=weekUnits(w,mid);let ids=[];u.forEach(x=>{ids=ids.concat(cardsOf(x.mid).filter(c=>c.c===x.c).map(c=>c.id))});return ids}
function startWeek(w,kind,mid){const lab=Tx('week.lbl','Semaine {w}',{w});if(kind==='q'){const ids=weekQuizIds(w,mid,30);if(!ids.length){toast(Tx('toast.noq','Aucune question ici'));return}startQuiz(mid||'',ids,Tx('week.quiz','Quiz de la semaine {w}',{w}),'week',null,w)}else{const ids=weekCardIds(w,mid);startFlash(mid||'',ids,Tx('week.flash','Flashcards de la semaine {w}',{w}))}}
B('programme.week','Quiz & flashcards de la semaine',()=>{const P=PROGS()[progId()],cw=Math.min(P.w,Math.max(1,Math.floor(Math.max(0,todayIdx())/7)+1));const row=w=>{const {u,learn}=weekUnits(w);if(!u.length)return'';const nq=weekQuizIds(w,'',30).length,nc=weekCardIds(w).length,sc=(S.wq||{})[w];
  return `<div class="wkq ${w===cw?'cur':''}"><div class="wh"><b>${esc(Tx('week.lbl','Semaine {w}',{w}))}</b>${w===cw?' <span class="pill o">'+esc(Tx('heures.now','cette semaine'))+'</span>':''}${sc!=null?' <span class="pill">'+esc(Tx('week.best','meilleure note {s}/20',{s:sc}))+'</span>':''}<small>${esc(learn?Tx('week.learn','{n} chapitre(s) appris',{n:u.length}):Tx('week.rev','{n} chapitre(s) révisé(s)',{n:u.length}))} : ${esc(u.slice(0,4).map(x=>matOf(x.mid).short+' ch.'+(x.c+1)).join(', '))}${u.length>4?'…':''}</small></div><div class="row2"><button class="btn coral" onclick="startWeek(${w},'q')">📝 ${esc(Tx('week.q','Quiz ({n})',{n:nq}))}</button><button class="btn light" onclick="startWeek(${w},'f')">🃏 ${esc(Tx('week.f','Flashcards ({n})',{n:nc}))}</button></div></div>`};
 const past=[];for(let w=cw-1;w>=1;w--)past.push(w);
 return `<div class="card sf"><h3>${T('week.h','🗓️ Quiz & flashcards de la semaine')}</h3><div class="muted small">${T('week.help','Chaque semaine du programme a son quiz et ses flashcards, sur les chapitres prévus cette semaine-là.')}</div>${row(cw)||`<div class="empty">${T('week.none','Rien de prévu cette semaine.')}</div>`}${row(cw+1)?`<div class="muted small" style="margin-top:8px">${T('week.next','Semaine suivante')}</div>`+row(cw+1):''}${past.length?`<details class="dl"><summary>${T('week.past','Semaines précédentes ({n})',{n:past.length})}</summary>${past.map(row).join('')}</details>`:''}</div>`});
B('programme.me','Ma semaine',()=>{const {P,i,ph,w,over}=phaseNow(),st=planStats();
 const acts=[[[Tx('prog.a1a','📋 Lire les résumés de cours'),"tab('matieres')"],[Tx('prog.a1b','✍️ Faire un sujet de 50 questions'),"tab('matieres')"],[Tx('prog.a1c','📌 Voir mes notions oubliées'),"go('diff',{id:''})"]],[[Tx('prog.a2a','🎯 Travailler mes points faibles'),"startDiff('')"],[Tx('prog.a2b','✍️ Continuer les sujets'),"tab('matieres')"]],[[Tx('prog.a3a','⏱️ Sujets en mode chronométré'),"S.timed=true;save();tab('matieres')"],[Tx('prog.a3b','📈 Suivre mes résultats'),"tab('stats')"]],[[Tx('prog.a4a','📌 Vider ma liste de notions difficiles'),"startDiff('')"],[Tx('prog.a4b','🏆 Refaire les sujets en chronométré'),"S.timed=true;save();tab('matieres')"]]][i];
 return `<div class="card sf"><div class="step"><div class="n" style="background:${ph.c}">${i+1}</div><div class="tx"><small class="muted">${T('programme.me.lbl','{prog} · semaine {w} sur {tw}',{prog:esc(P.n),w:Math.min(w,P.w),tw:P.w})}</small><b>${esc(ph.n)} — ${esc(ph.o)}</b></div></div>
 ${over?`<div class="fb good" style="margin-top:12px">${T('programme.over','🎉 Programme terminé ! Continue en mode Projet ou choisis un autre programme.')}</div>`:''}
 <div class="kpis" style="margin-top:12px"><div class="kpi sf"><b>${st.thisWeek}/${st.target}</b><span>${T('programme.k1','sujets cette semaine')}</span></div><div class="kpi sf"><b>${st.uniq}/${st.tot}</b><span>${T('programme.k2','sujets faits au moins une fois')}</span></div></div>
 <div class="bar" style="margin:10px 0 4px"><i style="width:${Math.min(100,st.thisWeek/st.target*100)}%"></i></div>
 <div style="margin-top:12px">${acts.map(a=>`<button class="btn light" style="justify-content:flex-start" onclick="${a[1]}">${esc(a[0])}</button>`).join('')}</div>
 <div class="small muted">${T('programme.start','Début de ma révision :')}</div><input type="date" class="tin" id="pStart" value="${esc(S.start||today())}"></div>`},{after:r=>{const e=$('#pStart',r);if(e)e.onchange=()=>{S.start=e.value;save();render()}}});
B('programme.gen','Généralité & méthode',()=>`<div class="gen"><div class="box sf" style="--bx:#FDECEE"><h4>${T('prog.g.h','Généralité')}</h4><ul><li>${T('prog.g.1','Se fixer un objectif général')}</li><li>${T('prog.g.2','Objectif : être au top en stage')}</li><li>${T('prog.g.3','Avoir le meilleur score au National')}</li></ul></div>
 <div class="box sf" style="--bx:#EAF7EC"><h4>${T('prog.n.h','Notions du cours')}</h4><ul><li>${T('prog.n.1','Identifier les notions oubliées')}</li><li>${T('prog.n.2','Suivre le programme choisi')}</li><li>${T('prog.n.3','Faire chaque sujet au moins une fois')}</li></ul></div>
 <div class="box sf" style="--bx:#E7F1FC"><h4>${T('prog.p.h','La méthode')}</h4><ul><li>${T('prog.p.1','Se concentrer sur les points faibles et l’essentiel')}</li><li>${T('prog.p.2','Résumés complets + Q&A')}</li></ul></div></div><div style="height:14px"></div>`);
B('programme.table','Les 4 étapes du programme',()=>{const {P,i:cur}=phaseNow();return `<div class="secT">${T('programme.table','Étapes · Objectifs · Période')}<span class="ln"></span></div><div class="muted small" style="margin:-6px 0 10px">${esc(P.e+' '+P.n)}</div><div class="ptab">${P.ph.map((p,n)=>`<div class="pst sf ${n===cur?'cur':''}" style="--pc:${p.c}"><div class="h"><b style="color:${p.c}">${n+1}. ${esc(p.n)}</b><span class="per">${esc(Tx('programme.weeks','Semaines {a} à {b}',{a:p.f,b:p.t}))}</span></div><div class="ob">🎯 ${esc(p.o)}</div><ul>${p.det.map(d=>`<li>${esc(d)}</li>`).join('')}</ul></div>`).join('')}</div>`});

/* ======================= STATISTIQUES ======================= */
B('stats.kpis','Chiffres clés',()=>{const ans=Object.values(S.qs);const n=ans.length,ok=ans.filter(a=>a.l).length;const ex=S.exams;const best=ex.length?Math.max(...ex.map(e=>e.sc)):0;
 return `<div class="kpis"><div class="kpi sf"><b>${n}</b><span>${T('stats.k1','questions travaillées')}</span></div><div class="kpi sf"><b>${n?Math.round(ok/n*100):0}%</b><span>${T('stats.k2','de réussite')}</span></div><div class="kpi sf"><b>${ex.length}</b><span>${T('stats.k3','examens passés')}</span></div><div class="kpi sf"><b>${best}/20</b><span>${T('stats.k4','meilleure note')}</span></div><div class="kpi sf"><b>${S.xp}</b><span>${T('stats.k5','XP gagnés')}</span></div><div class="kpi sf"><b>${diffIds('').length}</b><span>${T('stats.k6','notions à revoir')}</span></div></div><div style="height:14px"></div>`});
B('stats.mat','Maîtrise par matière',()=>`<div class="card sf"><h3>${T('stats.mat','Maîtrise par matière')}</h3>${myMats().map(m=>{const st=mStat(m.id);return `<div class="sbar" onclick="openMat('${jsq(m.id)}')" style="cursor:pointer"><span class="nmx">${esc(m.emo+' '+m.short)}</span><span class="tr"><i style="width:${st.pct}%;background:${esc(m.col)}"></i></span><span class="pc">${st.pct}%</span></div>`}).join('')}</div>`);
B('stats.exams','Historique des examens',()=>S.exams.length?`<div class="card sf"><h3>${T('stats.exams','📝 Mes examens')}</h3>${S.exams.slice(-10).reverse().map(e=>`<div class="sbar"><span class="nmx">${esc(matOf(e.mid).short)} · ${esc(e.d)}</span><span class="tr"><i style="width:${e.sc*5}%;background:${e.sc>=10?'var(--green)':'var(--red)'}"></i></span><span class="pc">${e.sc}</span></div>`).join('')}</div>`:'');

/* ======================= PROFIL ======================= */
B('profile.identity','Identité & avatar',()=>`<div class="card sf"><h3>${T('profile.me','Mon profil')}</h3><input class="tin" id="pName" value="${esc(S.name)}" placeholder="${esc(Tx('welcome.ph','Ton prénom et ton nom'))}"><div class="avgrid">${AVATARS.map(a=>`<button class="${S.avatar===a?'on':''}" data-av="${a}">${a}</button>`).join('')}</div><button class="btn coral" id="pSave">${T('profile.save','Enregistrer')}</button></div>`,{after:r=>{$$('[data-av]',r).forEach(b=>b.onclick=()=>{S.avatar=b.dataset.av;save();render()});const s=$('#pSave',r);if(s)s.onclick=()=>{S.name=$('#pName',r).value.trim()||S.name;save();toast(Tx('toast.profile','Profil enregistré ✅'));render()}}});
B('profile.cursus','Filière, année & cahier des cours',()=>`<div class="card sf"><h3>${T('profile.cursus','🎓 Mon cursus')}</h3><div class="pills" style="margin-bottom:12px"><span class="pill">${esc(S.fil||'—')}</span><span class="pill o">${esc(S.niv||'—')}</span><span class="pill">${T('profile.extra','+{n} cours ajouté(s)',{n:S.extra.length})}</span></div>
 <label class="timed"><input type="checkbox" ${S.prevCh!==false?'checked':''} onchange="S.prevCh=this.checked;save();recalc();render()"> ${T('profile.prevch','Voir aussi les chapitres des années précédentes')}</label><button class="btn light" onclick="go('filiere')">${T('profile.change','✏️ Changer de filière / d’année')}</button><button class="btn light" onclick="{CAHIER=S.extra.slice();go('autres')}">${T('profile.cahier','📒 Mon cahier des cours')}</button></div>`);
B('profile.colors','Couleurs (étudiant)',()=>{const P=PALETTES();return `<div class="card sf"><h3>${T('profile.colors','🎨 Couleurs de l’application')}</h3><div class="thg">${P.map((c,i)=>`<button class="thb ${S.theme&&S.theme.pal===i?'on':''}" data-th="${i}"><span class="sw" style="background:linear-gradient(135deg,${c.w?'#ffffff':c.h1} 0 50%,${c.acc} 50% 75%,${c.acc2} 75%);border:1px solid #ddd"></span>${esc(c.n)}</button>`).join('')}</div><button class="btn light" id="pDef">${T('profile.c.default','Palette par défaut de l’appli')}</button>
 <div class="lbl3">${T('profile.icons','Style des icônes')}</div><div class="icsel">${[['emoji',Tx('ic.emoji','Emoji couleur')],['fin',Tx('ic.fin','Traits fins')],['epais',Tx('ic.epais','Traits épais')],['rond',Tx('ic.rond','Pastilles')]].map(o=>`<button class="${icoStyle()===o[0]?'on':''}" onclick="S.icons='${o[0]}';save();buildNav();render()"><span class="icp">${o[0]==='emoji'?'🏠 📁 🕒':`<svg class="ico ico-${o[0]}" viewBox="0 0 24 24"><use href="#i-home"/></svg><svg class="ico ico-${o[0]}" viewBox="0 0 24 24"><use href="#i-folder"/></svg><svg class="ico ico-${o[0]}" viewBox="0 0 24 24"><use href="#i-clock"/></svg>`}</span>${esc(o[1])}</button>`).join('')}</div></div>`},{after:r=>{$$('[data-th]',r).forEach(b=>b.onclick=()=>{S.theme={pal:+b.dataset.th};save();applyLook();render()});const d=$('#pDef',r);if(d)d.onclick=()=>{S.theme=null;save();applyLook();render()}}});
B('profile.data','Mes données',()=>`<div class="card sf"><h3>${T('profile.data','💾 Mes données')}</h3><div class="small muted" style="margin-bottom:10px">${T('profile.data.help','Ta progression est enregistrée sur cet appareil. Exporte-la pour la transférer sur un autre téléphone.')}</div>
 <button class="btn" onclick="if(!EDITMODE)exportData()">${T('profile.export','⬇️ Exporter ma progression')}</button><button class="btn light" onclick="if(!EDITMODE)$('#imp').click()">${T('profile.import','⬆️ Importer une progression')}</button>
 <button class="btn ghost" onclick="if(!EDITMODE)askRI('${jsq(Tx('profile.reset.confirm','Effacer toute ta progression ?'))}',function(){localStorage.removeItem(progressKey());S=load();applyLook();tab('home')})">${T('profile.reset','🗑️ Réinitialiser')}</button></div>`);
function download(name,text,type){const b=new Blob([text],{type:type||'application/octet-stream'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}
function exportData(){download(APPID+'-progression-'+today()+'.json',JSON.stringify(S),'application/json')}

/* ======================= APPARENCE « SAMSUNG » (One UI) PAR RUBRIQUE =======================
   Chaque rubrique peut s'afficher en « Classique » (d'origine) ou « Samsung » :
   b.ui ('c' | 's') sur le bloc, sinon E.ui (réglage global), sinon classique.
   Les rubriques qui ont une version dédiée (BLK[id].oneui) l'utilisent ; les autres reçoivent l'habillage Samsung. */
function uiOf(b){return(b&&b.ui)||E.ui||'c'}
function ouIc(inner,cls,st){return `<span class="ou-ic${cls?' '+cls:''}"${st?` style="${st}"`:''}>${inner}</span>`}
function ouPill(ic,title,sub,act,on){return `<button class="ou-pill" onclick="${act}">${ouIc(ic,on?'on':'')}<span class="ou-tx"><b>${title}</b><small>${sub}</small></span></button>`}
function ouSlider(pct,ic,label,btn,cap){const p=Math.max(0,Math.min(100,pct||0)),lab=`<span class="ou-li">${ic}</span><span>${label}</span>`;return `<div class="ou-card ou-sl">${cap?`<div class="ou-cap">${cap}</div>`:''}<div class="ou-row"><div class="ou-track"><span class="ou-lab">${lab}</span><i class="ou-fill" style="width:${p}%"><span class="ou-lab dk" style="width:${p>0?Math.round(1e6/p)/100:1e4}%">${lab}</span></i></div>${btn||''}</div></div>`}
function ouMatTile(m){const st=mStat(m.id);return `<button class="ou-tile" onclick="openMat('${jsq(m.id)}')" title="${esc(m.title)}">${ouIc(esc(m.emo),'m','--mc:'+esc(m.col))}<span class="l">${esc(m.short)}</span><small>${st.pct} %</small></button>`}
function ouHead(t,r){return `<div class="ou-head"><b>${t}</b>${r?`<small>${r}</small>`:''}</div>`}
function dueAll(){let n=0;const now=Date.now();myMats().forEach(m=>{try{cardsOf(m.id).forEach(c=>{if(S.lt[c.id]&&S.lt[c.id].due<=now)n++})}catch(e){}});return n}
function ouFlashAct(){const lm=S.lastMat&&MATI[S.lastMat]?S.lastMat:'';return lm?`startFlash('${jsq(lm)}',dueDeck('${jsq(lm)}'),'${jsq(Tx('oui.flash.t','Flashcards'))}')`:`tab('matieres')`}

/* --- versions Samsung dédiées --- */
BLK['home.hello'].oneui=()=>{const L=level();let d='';try{d=new Date().toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short'})}catch(e){}
 return `<div class="ou-hello"><button class="ou-ava" onclick="profileModal()" aria-label="${esc(Tx('home.editme','Modifier mon nom et mon avatar'))}">${S.avatar}</button><div class="ou-hi"><b>${T('oui.hello','Bonjour {name}',{name:esc(S.name||Tx('home.anon','futur(e) soignant(e)'))})}</b><span>${esc(d)}${S.fil?' · '+esc(S.fil):''}${S.niv?' · '+esc(S.niv):''}</span></div></div>`
 +ouSlider(L.pct,'⭐',T('oui.level','Niv. {n} · {lname} · {xp} XP',{n:L.n,lname:esc(L.name),xp:S.xp}),`<button class="ou-ic on ou-fire" onclick="tab('stats')" aria-label="${esc(Tx('oui.streak.a','Série de jours'))}"><span>🔥</span><small>${T('oui.streak','{n} j',{n:S.streak.count})}</small></button>`)};
BLK['home.resume'].oneui=()=>{const c=S.cur,ok=c&&c.ids&&c.idx<c.ids.length,n=dueAll();
 return `<div class="ou-pills">${ok?ouPill('▶',T('oui.resume','Reprendre'),esc(matOf(c.mid).short)+' · '+c.idx+'/'+c.ids.length,'resumeQuiz()',1):ouPill('▶',T('oui.start','Faire un quiz'),T('oui.start.s','Choisir une matière'),"tab('matieres')",0)}${ouPill('🗂️',T('oui.flash','Flashcards'),T('oui.flash.s','{n} à revoir',{n}),ouFlashAct(),n>0)}</div>`};
BLK['home.step'].oneui=()=>{const {P,i,ph,w}=phaseNow(),st=planStats();
 return ouSlider(st.thisWeek/st.target*100,'📅',T('oui.week','Semaine {w} : {d} / {t} sujet(s)',{w:Math.min(w,P.w),d:st.thisWeek,t:st.target}),`<button class="ou-ic ou-num" style="background:${esc(ph.c)}" onclick="tab('programme')" aria-label="${esc(Tx('oui.prog.a','Mon programme'))}">${i+1}</button>`,esc(P.n)+' · '+esc(ph.n)+' — '+esc(ph.o))};
BLK['home.mat'].oneui=()=>{const mine=new Set(myMats().map(m=>m.id));const G=groups().map(g=>({g,ids:[].concat(...g.subs.map(s=>s.mats)).filter(id=>mine.has(id))})).filter(x=>x.ids.length);
 return `<div class="secT">${T('home.mat','Matières')}<span class="ln"></span></div>`+G.map(({g,ids})=>`<div class="ou-card grpc" style="--gcol:${esc(g.col||'#17594C')}">${ouHead(esc((g.e||'📁')+' '+g.n),ids.length+' '+esc(Tx('grp.n','cours')))}<div class="ou-grid">${ids.map(id=>ouMatTile(MATI[id])).join('')}</div></div>`).join('')
 +(otherMats().length?`<button class="ou-pill ou-wide" onclick="CAHIER=S.extra.slice();go('autres')">${ouIc('➕')}<span class="ou-tx"><b>${T('oui.more','Autres cours')}</b><small>${T('oui.more.s','Cahier des cours')}</small></span></button>`:'')};
BLK['home.fav'].oneui=()=>{const L=myMats().filter(m=>S.fav[m.id]);return `<div class="ou-card">${ouHead(T('oui.fav','⭐ Mes favoris'),L.length?String(L.length):'')}${L.length?`<div class="ou-grid">${L.map(ouMatTile).join('')}</div>`:`<div class="ou-empty">${T('home.fav.empty','Touche ☆ dans une matière pour l’ajouter ici.')}</div>`}</div>`};
BLK['home.diff'].oneui=()=>{const L=myMats().map(m=>({m,n:diffIds(m.id).length})).filter(x=>x.n).sort((a,b)=>b.n-a.n);const tot=L.reduce((a,x)=>a+x.n,0);
 if(!L.length)return `<div class="ou-card">${ouHead(T('oui.diff','📌 Notions à revoir'))}<div class="ou-empty">${T('home.diff.empty','Les questions ratées et celles marquées 📌 apparaîtront ici.')}</div></div>`;
 return `<div class="ou-card">${ouHead(T('oui.diff','📌 Notions à revoir'),T('oui.diff.n','{n} au total',{n:tot}))}<div class="ou-seg">${L.slice(0,3).map(x=>`<button onclick="go('diff',{id:'${jsq(x.m.id)}'})"><span class="t">${esc(x.m.emo+' '+x.m.short)}</span><span class="v">${x.n}</span><small>${esc(Tx('oui.diff.u','notion(s)'))}</small></button>`).join('')}</div><button class="ou-btn" onclick="startDiff('')">${T('home.diff.all','🔁 Tout revoir ({n})',{n:tot})}</button></div>`};

/* --- nouvelle rubrique : raccourcis façon panneau rapide (masquée par défaut, à afficher dans l'éditeur) --- */
B('home.tiles','Raccourcis rapides (style Samsung)',()=>{const c=S.cur,ok=c&&c.ids&&c.idx<c.ids.length,n=dueAll(),nd=myMats().reduce((s,m)=>s+diffIds(m.id).length,0),lm=S.lastMat&&MATI[S.lastMat]?MATI[S.lastMat]:null;
 const T8=[
  [ok?'resumeQuiz()':"tab('matieres')",'▶',ok?Tx('oui.t.resume','Reprendre'):Tx('oui.t.quiz','Quiz'),ok],
  [ouFlashAct(),'🗂️',Tx('oui.t.flash','Flashcards'),n>0,n],
  [nd?"startDiff('')":"toast('"+jsq(Tx('oui.t.nodiff','Aucune notion à revoir 👏'))+"')",'📌',Tx('oui.t.diff','À revoir'),nd>0,nd],
  ["tab('programme')",'📅',Tx('oui.t.prog','Programme'),0],
  ["tab('matieres')",'📚',Tx('oui.t.mat','Matières'),0],
  [lm?`openMat('${jsq(lm.id)}')`:"tab('matieres')",lm?esc(lm.emo):'📖',lm?esc(lm.short):Tx('oui.t.last','Dernier cours'),0],
  ["tab('stats')",'📈',Tx('oui.t.stats','Stats'),0],
  ["tab('profile')",'👤',Tx('oui.t.prof','Profil'),0]];
 return `<div class="ou-card">${ouHead(T('oui.tiles','Raccourcis'))}<div class="ou-grid">${T8.map(([a,ic,l,on,badge])=>`<button class="ou-tile" onclick="${a}">${ouIc(ic+(badge?`<em class="ou-badge">${badge>99?'99+':badge}</em>`:''),on?'on':'')}<span class="l">${esc(l)}</span></button>`).join('')}</div><div class="ou-handle"></div></div>`},{opt:1});
SCREENS.home.blocks.splice(1,0,'home.tiles');

/* --- réglages Samsung : formes, tailles, colonnes, couleurs (E.oui global, b.ou par rubrique) --- */
const OU_SHAPES={cercle:{x:1,y:1,r:'50%'},squircle:{x:1,y:1,r:'32%'},pilule:{x:1.45,y:.8,r:'999px'},rect:{x:1.45,y:.8,r:'14px'},carre:{x:1,y:1,r:'14px'},goutte:{x:1,y:1,r:'50% 50% 50% 14%'}};
const OU_SIZES={petit:.8,moyen:1,grand:1.2};
const OU_CARDS={pilule:'40px',tres:'32px',doux:'22px',carre:'10px'};
function ouConf(b){return Object.assign({},E.oui||{},(b&&b.ou)||{})}
function ouVarsOf(o){let s='';const sh=OU_SHAPES[o.shape];if(sh)s+='--oicX:'+sh.x+';--oicY:'+sh.y+';--oicR:'+sh.r+';';
 if(OU_SIZES[o.size])s+='--oicK:'+OU_SIZES[o.size]+';';if(o.cols)s+='--ocols:'+(+o.cols)+';';if(OU_CARDS[o.card])s+='--ocR:'+OU_CARDS[o.card]+';';
 const ink=c=>lum(c)>.55?'#10241F':'#FFFFFF',ok=c=>/^#[0-9a-f]{3,8}$/i.test(c||'');
 if(ok(o.bg)){const k=ink(o.bg);s+='--oc:'+o.bg+';--oink:'+k+';--otr:'+mixc(o.bg,k==='#FFFFFF'?'#ffffff':'#000000',.16)+';'}
 if(ok(o.btn))s+='--ocirc:'+o.btn+';--ocircink:'+ink(o.btn)+';';
 if(ok(o.on))s+='--oon:'+o.on+';--ooni:'+ink(o.on)+';';
 if(ok(o.fill))s+='--ofill:'+o.fill+';--ofilli:'+ink(o.fill)+';';
 return s}
function ouVars(b){return ouVarsOf(ouConf(b))}

/* ======================= PLUS : grades & ceintures, sujets D.E, musique, communauté, recherche, rappels, confort de lecture =======================
   Créé par Fofana Mohamed · INFAS */

/* ---------- 1. GRADES : ceintures de karaté + grades militaires, de la L1 au D.E ---------- */
const RANKS=[
 {b:'blanche',g:'Soldat de 2e classe',c:'#F4F4F4',y:'L1'},{b:'jaune',g:'Soldat de 1re classe',c:'#F2C94C',y:'L1'},{b:'orange',g:'Caporal',c:'#F2994A',y:'L1'},{b:'verte',g:'Caporal-chef',c:'#27AE60',y:'L1'},
 {b:'bleue',g:'Sergent',c:'#2F80ED',y:'L2'},{b:'violette',g:'Sergent-chef',c:'#9B51E0',y:'L2'},{b:'marron',g:'Adjudant',c:'#8B5A2B',y:'L2'},
 {b:'marron · 1 barrette',g:'Adjudant-chef',c:'#7A4A22',y:'L3'},{b:'marron · 2 barrettes',g:'Major',c:'#6B3F1D',y:'L3'},{b:'marron · 3 barrettes',g:'Aspirant',c:'#5C3517',y:'L3'},
 {b:'noire · 1er dan',g:'Sous-lieutenant',c:'#111111',y:'DE'},{b:'noire · 2e dan',g:'Lieutenant',c:'#111111',y:'DE'},{b:'noire · 3e dan',g:'Capitaine',c:'#111111',y:'DE'},{b:'noire · 4e dan',g:'Commandant',c:'#111111',y:'DE'},
 {b:'noire · 5e dan',g:'Lieutenant-colonel',c:'#111111',y:'DE'},{b:'noire · 6e dan',g:'Colonel',c:'#111111',y:'DE'},{b:'noire · 7e dan',g:'Général',c:'#111111',y:'DE'}];
const RK_SEG=[['L1',0,3],['L2',4,6],['L3',7,9],['DE',10,16]];
const DAN_XP=2000;
function yearIdx(){const i=nivIdx(S.niv);return i<0?0:Math.min(i,2)}
function preCap(){return[3,6,9][yearIdx()]}
/* maîtrise = questions réussies + flashcards bien retenues, sur TOUS les cours de l'étudiant (s'adapte aux cours ajoutés) */
function masteryOf(ids){let P=0,T=0;ids.forEach(mid=>{const qs=QBM[mid]||[];T+=qs.length;qs.forEach(q=>{const s=S.qs[q.id];if(s&&s.l)P++});let L=[];try{L=cardsOf(mid)}catch(e){}T+=L.length*.5;L.forEach(c=>{const s=S.lt[c.id];if(s&&(s.b||0)>=3)P+=.5})});return{P,T,r:T?P/T:0}}
function rankNow(){const M=masteryOf(myMats().map(m=>m.id));let cap=preCap(),i,pct;
 const x=M.r*(cap+1);i=Math.min(cap,Math.floor(x+1e-9));pct=i>=cap?100:(x-i)*100;
 /* 3e année : une fois Aspirant, les ceintures noires se gagnent à l'entraînement (un dan tous les DAN_XP XP) */
 if(yearIdx()===2&&i>=9){if(S.bbXp==null){S.bbXp=S.xp;save()}const ex=Math.max(0,S.xp-S.bbXp),d=Math.floor(ex/DAN_XP);i=Math.min(RANKS.length-1,9+d);pct=i>=RANKS.length-1?100:(ex%DAN_XP)/DAN_XP*100;cap=RANKS.length-1}
 return{i,pct,cap,R:RANKS[i],M}}
function rankName(R){return Tx('rank.belt','Ceinture {b}',{b:R.b})+' · '+R.g}
level=function(){const k=rankNow();return{n:k.i+1,name:rankName(k.R),pct:k.pct}};
mLevel=function(pct){const L=[[0,'⚪','blanche'],[15,'🟡','jaune'],[30,'🟠','orange'],[45,'🟢','verte'],[60,'🔵','bleue'],[72,'🟣','violette'],[84,'🟤','marron'],[95,'⚫','noire']];let r=L[0],i=0;L.forEach((l,k)=>{if(pct>=l[0]){r=l;i=k}});return{e:r[1],n:Tx('belt.course','Ceinture {b}',{b:r[2]}),i:i+1}};
function beltSvg(c,w){w=w||46;const dark=lum(c)<.35;return `<svg class="beltsvg" width="${w}" height="${Math.round(w*.52)}" viewBox="0 0 46 24" aria-hidden="true"><rect x="1" y="8" width="44" height="8" rx="2" fill="${c}" stroke="${dark?'#444':'rgba(0,0,0,.25)'}"/><path d="M19 6h8l3 12-4 4-3-7-3 7-4-4z" fill="${c}" stroke="${dark?'#444':'rgba(0,0,0,.3)'}"/><rect x="20" y="7" width="6" height="10" rx="1.5" fill="${c}" stroke="${dark?'#555':'rgba(0,0,0,.3)'}"/></svg>`}
/* avatars : 8 tirés au hasard au départ, les autres se débloquent grade après grade */
const AV_POOL=['🧑🏾‍⚕️','👩🏾‍⚕️','👨🏾‍⚕️','👩🏿‍⚕️','👨🏿‍⚕️','🧑🏽‍⚕️','👩🏽‍⚕️','👨🏽‍⚕️','👩🏾‍💼','👨🏾‍💼','🙋🏾‍♀️','🙋🏿‍♂️','🤰🏾','🧑🏾','👩🏾','👨🏿','🧕🏾','👩🏿‍🦱'];
const AV_UNLOCK=[[1,'👩🏾‍🎓'],[1,'👨🏿‍🎓'],[2,'👩🏿‍🔬'],[2,'🧑🏾‍🔬'],[3,'👳🏾‍♂️'],[3,'🧕🏿'],[4,'👮🏾‍♀️'],[4,'👮🏿‍♂️'],[5,'💂🏾‍♀️'],[5,'💂🏿‍♂️'],[6,'🦸🏾‍♀️'],[6,'🦸🏿‍♂️'],[7,'👩🏾‍✈️'],[7,'🧑🏿‍✈️'],[8,'👩🏿‍🚀'],[8,'👨🏾‍🚀'],[9,'🧙🏾‍♀️'],[9,'🧙🏿‍♂️'],[10,'🥷🏾'],[10,'🥷🏿'],[11,'👸🏾'],[11,'🤴🏿'],[12,'🧝🏾‍♀️'],[12,'🧝🏿‍♂️'],[13,'🦁'],[14,'🦅'],[15,'🐉'],[16,'👑']];
function availAvatars(){if(!Array.isArray(S.avBase)||!S.avBase.length){S.avBase=shuffle(AV_POOL).slice(0,8);save()}const k=rankNow().i;const L=S.avBase.concat(AV_UNLOCK.filter(a=>a[0]<=k).map(a=>a[1]));if(S.avatar&&!L.includes(S.avatar))L.unshift(S.avatar);return[...new Set(L)]}
function syncAvatars(){try{AVATARS.splice(0,AVATARS.length,...availAvatars())}catch(e){}}
function celebrate(k,old){let o=$('#rkup');if(o)o.remove();o=document.createElement('div');o.id='rkup';o.className='rkup';const nu=AV_UNLOCK.filter(a=>a[0]>old&&a[0]<=k.i).map(a=>a[1]);
 o.innerHTML=`<div class="rkbox"><div class="rkt">${esc(Tx('rank.up','🥋 Nouveau grade !'))}</div>${beltSvg(k.R.c,120)}<div class="rkn">${esc(rankName(k.R))}</div><div class="muted">${esc(k.i>=10?Tx('rank.up.de','Ceinture noire : continue à t’entraîner pour gagner les dans suivants.'):Tx('rank.up.s','Bravo ! Continue comme ça.'))}</div>${nu.length?`<div class="rkav">${esc(Tx('rank.up.av','Nouveaux avatars débloqués :'))}<div>${nu.join(' ')}</div></div>`:''}<button class="btn coral" id="rkOk">${esc(Tx('rank.up.ok','Super !'))}</button></div>`;
 document.body.appendChild(o);o.onclick=e=>{if(e.target===o||e.target.id==='rkOk')o.remove()}}
function rankCheck(){if(!S.onb||EDITMODE)return;const k=rankNow();if(S.rk==null){S.rk=k.i;save();return}if(k.i>S.rk){const old=S.rk;S.rk=k.i;save();celebrate(k,old)}else if(k.i<S.rk){S.rk=k.i;save()}}
function gradeHTML(){const k=rankNow(),yi=yearIdx(),nx=RANKS[k.i+1];
 const st=i=>{if(i<=k.i)return i===k.i?'cur':'ok';const R=RANKS[i];if(R.y==='DE')return'de';if(['L1','L2','L3'].indexOf(R.y)>yi)return'yr';return'nx'};
 const segN={L1:Tx('rank.y1','1re année'),L2:Tx('rank.y2','2e année'),L3:Tx('rank.y3','3e année'),DE:Tx('rank.yde','Ceintures noires — 3e année, à force d’entraînement')};
 const lock={yr:R=>Tx('rank.lock.y','🔒 en {y}',{y:R.y}),de:()=>yi===2?Tx('rank.lock.bb','🔒 entraîne-toi'):Tx('rank.lock.de3','🔒 en L3'),nx:()=>''};
 const mats=myMats();
 return `<div class="card sf grade"><h3>${T('rank.h','🥋 Mon grade')}</h3><div class="grtop">${beltSvg(k.R.c,84)}<div><div class="grn">${esc(rankName(k.R))}</div><div class="muted small">${T('rank.sub','Grade {n} sur {t} · maîtrise de tes cours : {p} %',{n:k.i+1,t:RANKS.length,p:Math.round(k.M.r*100)})}</div></div></div>
 <div class="bar"><i style="width:${Math.round(k.pct)}%"></i></div><div class="muted small">${nx&&k.i<k.cap?T('rank.next','Prochain : {n}',{n:esc(rankName(nx))}):(k.i>=RANKS.length-1?T('rank.max','Grade maximal atteint 👑'):T('rank.capmsg','Grade maximal de ton année : passe à l’année suivante pour débloquer la suite.'))}</div>
 ${k.i>=9&&yi===2?`<div class="maint">${T('de.maint','💪 Ce qu’on ne pratique pas s’oublie : continue tes révisions pour garder ton niveau et gagner un dan tous les {x} XP.',{x:DAN_XP})}</div>`:''}
 <details class="grlad"><summary>${T('rank.all','Voir toutes les ceintures')}</summary>${RK_SEG.map(([y,a,b])=>`<div class="lbl3">${esc(segN[y])}</div>${RANKS.slice(a,b+1).map((R,j)=>{const i=a+j,s=st(i);return `<div class="grli ${s}">${beltSvg(R.c,34)}<span class="tx">${esc(rankName(R))}</span><span class="stt">${s==='ok'?'✓':s==='cur'?'◀':esc((lock[s]||lock.nx)(R))}</span></div>`}).join('')}`).join('')}</details>
 <details class="grlad"><summary>${T('rank.av','Avatars à débloquer')}</summary><div class="avlock">${AV_UNLOCK.map(([i,a])=>`<span class="${i<=k.i?'on':''}" title="${esc(rankName(RANKS[i]))}">${a}<small>${i<=k.i?'✓':'🔒 '+(i+1)}</small></span>`).join('')}</div></details>
 <details class="grlad"><summary>${T('rank.courses','Ma ceinture dans chaque cours')}</summary>${mats.map(m=>{const s=mStat(m.id),lv=mLevel(s.pct);return `<div class="li" onclick="openMat('${jsq(m.id)}')"><span class="em">${lv.e}</span><span class="tx"><b>${esc(m.short)}</b><small>${esc(lv.n)} · ${s.pct} %</small></span><span class="go">›</span></div>`}).join('')}</details></div>`}
B('profile.grade','Mon grade (ceintures & grades)',gradeHTML);
B('stats.grade','Mon grade (statistiques)',gradeHTML);

/* ---------- 2. SUJETS DE PRÉPARATION AU D.E ---------- */
function deKind(m){if(m.de==='blanc'||m.de==='examen')return m.de;if(m.de==='non')return'';const g=groups().find(g=>g.subs.some(s=>s.mats.includes(m.id)));if(g&&/sujet|examen|d\.\s?e\b|blanc/i.test(g.n||''))return/blanc/i.test(g.n)?'blanc':'examen';return''}
function examBlanc(n){n=n||40;const mats=myMats().filter(m=>(QBM[m.id]||[]).some(q=>q.t!=='open'));if(!mats.length){toast(Tx('toast.noq','Aucune question ici'));return}
 const per=Math.max(1,Math.ceil(n/mats.length));let ids=[];shuffle(mats).forEach(m=>{ids=ids.concat(shuffle((QBM[m.id]||[]).filter(q=>q.t!=='open').map(q=>q.id)).slice(0,per))});
 startTimed(mats[0].id,shuffle(ids).slice(0,n),Tx('de.blanc.lbl','Examen blanc D.E (toutes matières)'))}
function deLists(){const L=myMats().map(m=>({m,k:deKind(m)})).filter(x=>x.k);return{bl:L.filter(x=>x.k==='blanc').map(x=>x.m),ex:L.filter(x=>x.k==='examen').map(x=>x.m)}}
function openDE(id){S.lastMat=id;save();VSTACK=[];go('appview',{id})}
B('home.de','Sujets préparation D.E',()=>{const{bl,ex}=deLists();const li=m=>{const s=mStat(m.id);return `<div class="li" onclick="openDE('${jsq(m.id)}')"><span class="em">${esc(m.emo)}</span><span class="tx"><b>${esc(m.title)}</b><small>${s.pct} % · ${(QBM[m.id]||[]).length} ${esc(Tx('de.q','questions'))}</small></span><span class="go">›</span></div>`};
 return `<div class="card sf dec"><h3>${T('de.h','🎓 Sujets préparation D.E')}</h3><div class="muted small">${T('de.sub','Sujets d’examen blanc et d’examen, pour t’entraîner dans les conditions du D.E.')}</div>
 <button class="btn coral" onclick="examBlanc(40)">${T('de.blanc.btn','⏱️ Examen blanc chronométré · 40 questions de tous tes cours')}</button>
 <div class="lbl3">${T('de.bl','📝 Sujets d’examen blanc')}</div>${bl.length?bl.map(li).join(''):`<div class="empty">${T('de.none','Bientôt disponibles.')}</div>`}
 <div class="lbl3">${T('de.ex','🏛️ Sujets d’examen (D.E)')}</div>${ex.length?ex.map(li).join(''):`<div class="empty">${T('de.none2','Bientôt disponibles.')}</div>`}</div>`});
BLK['home.de'].oneui=()=>{const{bl,ex}=deLists();const grid=(L,t)=>`<div class="ou-card">${ouHead(t,L.length?String(L.length):'')}${L.length?`<div class="ou-grid">${L.map(m=>ouMatTile(m).replace("onclick=\"openMat(","onclick=\"openDE(")).join('')}</div>`:`<div class="ou-empty">${T('de.none','Bientôt disponibles.')}</div>`}</div>`;
 return `<div class="secT">${T('de.h','🎓 Sujets préparation D.E')}<span class="ln"></span></div><button class="ou-pill ou-wide" onclick="examBlanc(40)">${ouIc('⏱️','on')}<span class="ou-tx"><b>${T('de.blanc.t','Examen blanc chronométré')}</b><small>${T('de.blanc.s','40 questions de tous tes cours · 40 min')}</small></span></button>`+grid(bl,T('de.bl','📝 Sujets d’examen blanc'))+grid(ex,T('de.ex','🏛️ Sujets d’examen (D.E)'))};

/* ---------- 3. COURS EN MUSIQUE (liens YouTube « musique » de chaque cours) ---------- */
function musicList(){const L=[];myMats().forEach(m=>linksOf(m.id).filter(l=>l.t==='musique').forEach(l=>L.push({m,l})));return L}
function musItem(m,l){const id=ytId(l.url),ch=l.ch!=null&&l.ch!==''?+l.ch:null;return `<a class="ytl" href="${esc(l.url)}" target="_blank" rel="noopener" onclick="return playYt(this.href,'${jsq(l.title||'')}')">${id?`<span class="yth" style="background-image:url(https://img.youtube.com/vi/${id}/mqdefault.jpg)"><i>▶</i></span>`:'<span class="yth"><i>▶</i></span>'}<span class="ytx"><small>🎵 ${ch!=null?esc(Tx('resumes.ch','Ch. {n}',{n:ch+1}))+' · '+esc(chName(m.id,ch)):esc(m.short)}</small><b>${esc(l.title||l.url)}</b></span></a>`}
function musicHTML(ou){const L=musicList();if(!L.length)return EDITMODE?`<div class="card sf"><h3>${T('mus.h','🎵 Cours en musique')}</h3><div class="empty">${esc('Ajoute des liens YouTube de type « Version musicale » : Éditeur → Contenu → Liens YouTube. Ils apparaîtront ici, classés par cours et par chapitre.')}</div></div>`:'';
 const by={};L.forEach(x=>(by[x.m.id]=by[x.m.id]||{m:x.m,a:[]}).a.push(x.l));
 const body=Object.values(by).map(g=>`<div class="lbl3" style="color:${esc(g.m.col)}">${esc(g.m.emo+' '+g.m.short)}</div>`+g.a.sort((a,b)=>(+a.ch||0)-(+b.ch||0)).map(l=>musItem(g.m,l)).join('')).join('');
 return ou?`<div class="ou-card">${ouHead(T('mus.h','🎵 Cours en musique'),String(L.length))}${body}</div>`:`<div class="card sf"><h3>${T('mus.h','🎵 Cours en musique')}</h3>${body}</div>`}
B('home.music','Cours en musique',()=>musicHTML(0));BLK['home.music'].oneui=()=>musicHTML(1);

/* ---------- 4. SERVICE CLIENT & COMMUNAUTÉ (liens saisis dans l'éditeur) ---------- */
// Les anciens groupes et chaînes ne sont plus proposés. Le contact reste séparé.
const ADMIN_CONTACT={name:'Fofana Mohamed',number:'2250574252584',display:'05 74 25 25 84'};
const linkOk=u=>/^(https:\/\/|mailto:|tel:)/i.test(u||'');
function commuHTML(){return ''}
B('profile.commu','Service client & communauté',()=>commuHTML(0));BLK['profile.commu'].oneui=()=>commuHTML(1);
B('home.commu','Rejoins la communauté (bas de l’accueil)',()=>commuHTML(0,1));BLK['home.commu'].oneui=()=>commuHTML(1,1);

/* ---------- 4 bis. PROPOSITION D'INSTALLER L'APPLICATION (ouverture depuis le lien dans le navigateur) ---------- */
let BIP=null;
const isStandalone=()=>{try{return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}catch(e){return false}};
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();BIP=e;setTimeout(()=>instAsk(),2500)});
window.addEventListener('appinstalled',()=>{try{S.installed=1;save()}catch(e){}const d=$('#instAsk');if(d)d.remove();toast(Tx('in.ok','📲 Application installée : retrouve-la sur ton écran d’accueil'),4000)});
function instDo(){if(BIP){const p=BIP;BIP=null;p.prompt();p.userChoice.then(c=>{if(c&&c.outcome!=='accepted'){S.instAsk=Date.now();save()}}).catch(()=>{})}else if(isIOS())instAsk(true)}
/* iPhone : l'installation ne marche que dans Safari. Ailleurs (Chrome, Google, Facebook, Instagram, TikTok… ou page ouverte dans une
   autre appli) : « Ouvre ce lien dans Safari » + bouton Copier le lien. Dans Safari : les 3 gestes, et un avertissement — dans la liste
   Partager, seul « Sur l'écran d'accueil » installe l'appli (des raccourcis comme « R↓Download » mènent à des publicités). */
function iosNavigateur(){const u=navigator.userAgent||'';if(/CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|YaBrowser|DuckDuckGo|GSA\/|FBAN|FBAV|FB_IAB|Instagram|Line\/|Snapchat|TikTok|musical_ly|BytedanceWebview|Twitter|Pinterest|LinkedInApp|MicroMessenger/i.test(u))return 'autre';
 if(/Mobile\//.test(u)&&!/Safari\//.test(u))return 'autre';return 'safari'}
function iosCopier(){const l=location.origin+location.pathname.replace(/index\.html$/,'');const ok=()=>toast(Tx('in.copie','Lien copié : ouvre Safari et colle-le dans la barre d’adresse'));
 try{navigator.clipboard.writeText(l).then(ok).catch(()=>prompt(Tx('in.copie2','Copie ce lien puis colle-le dans Safari :'),l))}catch(e){prompt(Tx('in.copie2','Copie ce lien puis colle-le dans Safari :'),l)}}
function iosGuideHTML(){const et=(n,t)=>`<div style="display:flex;gap:8px;align-items:flex-start;margin:6px 0"><b style="flex:0 0 22px;height:22px;border-radius:50%;background:var(--h1,#1d4ed8);color:#fff;display:flex;align-items:center;justify-content:center;font-size:12px">${n}</b><span>${t}</span></div>`;
 if(iosNavigateur()!=='safari')return `<div><b>${esc(Tx('in.sf0','⚠️ Ouvre d’abord ce lien dans Safari'))}</b></div>`+et(1,esc(Tx('in.sf1','Ici, l’installation n’est pas possible : il faut l’appli Safari (la boussole bleue).')))
  +et(2,esc(Tx('in.sf2','Touche ⋯ ou le menu de cette appli, puis « Ouvrir dans Safari ». Sinon, copie le lien et colle-le dans Safari.')))
  +`<button class="btn coral" style="width:100%;margin-top:6px" onclick="iosCopier()">${esc(Tx('in.cp','📋 Copier le lien'))}</button>`;
 return et(1,esc(Tx('in.i1','Touche le bouton Partager ⬆️ (carré avec une flèche vers le haut), en bas de Safari ou à côté de l’adresse.')))
  +et(2,esc(Tx('in.i2','Fais défiler la liste vers le bas et touche « Sur l’écran d’accueil » ⊞.')))+et(3,esc(Tx('in.i3','Touche « Ajouter » en haut à droite : l’icône Révision INFAS apparaît sur ton écran.')))
  +`<div class="small" style="margin-top:8px;padding:8px 10px;border-radius:10px;background:#fff7ed;color:#9a3412">${esc(Tx('in.warn','⚠️ Ne touche aucun autre choix de cette liste (par exemple « R↓Download » ou d’autres raccourcis) : ils ne viennent pas de Révision INFAS et ouvrent des publicités. Seul « Sur l’écran d’accueil » installe l’appli.'))}</div>`}
function instAsk(force){try{if(isStandalone()||!/^https?:$/.test(location.protocol)||EDITMODE)return;const RI2=window.riInstallee?riInstallee():{};const man=!BIP&&!isIOS()&&RI2.related===false&&/android/i.test(navigator.userAgent);   /* Android : pas d'installation proposée par Chrome mais appli non installée → mode d'emploi */
 if(!BIP&&!isIOS()&&!man)return;if(!force&&(RI2.related===true||(S.installed&&!BIP)))return;   /* déjà installée sur ce téléphone */
 if(!force&&window.riCompo&&riCompo()&&riCompo().lance)return;   /* jamais pendant une compo */
 if(!force&&S.instAsk&&Date.now()-S.instAsk<6e5)return;   /* « Plus tard » : nouveau rappel 10 minutes après */
 if($('#instAsk'))return;if(!force&&($('#relNote')||$('#rkup')||$('#updBar')||$('#nfAsk'))){setTimeout(()=>instAsk(),4000);return}
 const d=document.createElement('div');d.id='instAsk';d.className='nfask instask';const ios=!BIP&&(isIOS()||man);
 d.innerHTML=`<div class="nfab"><img loading="lazy" decoding="async" src="icons/infirmiere-192-v2.png" alt="" class="instic" onerror="this.style.display='none'"><div><b>${esc(Tx('in.t','📲 Installe l’application Révision INFAS'))}</b><div class="muted small">${esc(Tx('in.s','Installe-la pour y avoir accès en permanence : un seul appui depuis ton écran d’accueil, même sans internet, avec tes rappels de révision. C’est gratuit et léger.'))}</div></div></div>${ios?`<div class="insios">${man?esc(Tx('in.and','Dans Chrome : touche les trois points ⋮ en haut à droite, puis « Installer l’application » ou « Ajouter à l’écran d’accueil ».')):iosGuideHTML()}</div><div class="nfab2"><button class="btn light" id="inN" style="width:100%">${esc(Tx('in.okios','J’ai compris'))}</button></div>`:`<div class="nfab2"><button class="btn coral" id="inY">${esc(Tx('in.y','Installer'))}</button><button class="btn light" id="inN">${esc(Tx('in.n','Plus tard'))}</button></div>`}`;
 document.body.appendChild(d);const y=$('#inY',d);if(y)y.onclick=()=>{d.remove();instDo()};$('#inN',d).onclick=()=>{S.instAsk=Date.now();save();d.remove()}}catch(e){}}

/* ---------- 5. TAILLE DU TEXTE (choix de l'étudiant) + type de recherche ---------- */
const FZ=[.85,.92,1,1.1,1.2,1.3,1.45];
function setFz(d){let i=FZ.indexOf(S.fz||1);if(i<0)i=2;i=Math.max(0,Math.min(FZ.length-1,i+d));S.fz=FZ[i];save();applyLook();render()}
function setSrch(v){S.srch=v;save();render()}
B('profile.text','Taille du texte & recherche',()=>`<div class="card sf"><h3>${T('pt.h','🔠 Taille du texte')}</h3><div class="fzrow"><button class="btn light" onclick="setFz(-1)" aria-label="Texte plus petit">A−</button><b>${Math.round((S.fz||1)*100)} %</b><button class="btn light" onclick="setFz(1)" aria-label="Texte plus grand">A+</button></div><div class="muted small">${T('pt.help','Agrandis ou réduis les textes de toute l’application.')}</div>
 <div class="lbl3">${T('pt.srch','🔍 Barre de recherche')}</div><div class="seg"><button class="${S.srch==='big'?'':'on'}" onclick="setSrch('icon')">${T('pt.srch.i','Icône en haut')}</button><button class="${S.srch==='big'?'on':''}" onclick="setSrch('big')">${T('pt.srch.b','Grande barre')}</button></div></div>`);
const _applyLook0=applyLook;applyLook=function(){_applyLook0.apply(this,arguments);try{document.documentElement.style.setProperty('--gts',String((E.gts||1)*((S&&S.fz)||1)))}catch(e){}};

/* ---------- 6. RECHERCHE GLOBALE (partout : icône en haut ou grande barre) ---------- */
let GSI=null,GSK='all';
function gsBuild(){const key=MAT.length+'|'+Object.keys(QI).length;if(GSI&&GSI.key===key)return GSI;const it=[];
 myMats().forEach(m=>{it.push({k:'mat',mid:m.id,t:m.title,s:nrm(m.title+' '+m.short)});(m.ch||[]).forEach((c,i)=>it.push({k:'ch',mid:m.id,c:i,t:c,s:nrm(c)}));
  (QBM[m.id]||[]).forEach(q=>it.push({k:'q',mid:m.id,id:q.id,t:q.q,s:nrm(q.q+' '+correctText(q)+' '+(q.x||''))}));
  let L=[];try{L=cardsOf(m.id)}catch(e){}L.forEach(c=>it.push({k:'card',mid:m.id,id:c.id,c:c.c,t:c.f,b:c.b,s:nrm(c.f+' '+c.b)}))});
 return GSI={key,it}}
function gsCourse(words){const out=[];myMats().forEach(m=>{const L=(DATA.course||{})[m.id];if(!L)return;L.forEach((h,i)=>{if(!h)return;const tx=String(h).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');const n=nrm(tx);if(words.every(w=>n.includes(w))){const p=n.indexOf(words[0]);out.push({k:'course',mid:m.id,c:i,t:chName(m.id,i),x:tx.slice(Math.max(0,p-50),p+110)})}})});return out}
function gsOpen(){if($('#gs'))return;const o=document.createElement('div');o.id='gs';o.className='gs';
 o.innerHTML=`<div class="gsbox"><div class="gstop"><span>🔍</span><input id="gsQ" type="search" placeholder="${esc(Tx('gs.ph','Rechercher dans tous les cours…'))}" autocomplete="off"><button class="gsx" id="gsX" aria-label="Fermer">✕</button></div><div class="gschips">${[['all',Tx('gs.all','Tout')],['q',Tx('gs.q','Questions')],['card',Tx('gs.card','Flashcards')],['ch',Tx('gs.ch','Chapitres & cours')],['mat',Tx('gs.mat','Matières')]].map(([k,l])=>`<button data-gk="${k}" class="${GSK===k?'on':''}">${esc(l)}</button>`).join('')}</div><div id="gsR" class="gsr"><div class="empty">${esc(Tx('gs.hint','Tape au moins 2 lettres : question, réponse, notion, chapitre…'))}</div></div></div>`;
 document.body.appendChild(o);try{history.pushState({gs:1},'')}catch(e){}const q=$('#gsQ',o);setTimeout(()=>q.focus(),60);
 let t;q.oninput=()=>{clearTimeout(t);t=setTimeout(gsRun,140)};$('#gsX',o).onclick=gsClose;o.onclick=e=>{if(e.target===o)gsClose()};
 $$('[data-gk]',o).forEach(b=>b.onclick=()=>{GSK=b.dataset.gk;$$('[data-gk]',o).forEach(x=>x.classList.toggle('on',x===b));gsRun()});
 $('#gsR',o).onclick=e=>{const r=e.target.closest('[data-gi]');if(r)gsPick(+r.dataset.gi,r)}}
function gsClose(){const o=$('#gs');if(o)o.remove()}
let GSR=[];
function gsRun(){const v=nrm(($('#gsQ')||{}).value||''),box=$('#gsR');if(!box)return;if(v.length<2){box.innerHTML=`<div class="empty">${esc(Tx('gs.hint','Tape au moins 2 lettres : question, réponse, notion, chapitre…'))}</div>`;return}
 const W=v.split(' ').filter(Boolean),I=gsBuild().it;let R=I.filter(x=>(GSK==='all'||x.k===GSK||(GSK==='ch'&&x.k==='course'))&&W.every(w=>x.s.includes(w)));
 if(GSK==='all'||GSK==='ch')R=R.concat(gsCourse(W));const ord={mat:0,ch:1,course:2,q:3,card:4};R.sort((a,b)=>ord[a.k]-ord[b.k]);GSR=R.slice(0,80);
 const lab={mat:'📚',ch:'📖',course:'📄',q:'❓',card:'🗂️'};
 box.innerHTML=GSR.length?`<div class="muted small" style="padding:0 4px 6px">${esc(Tx('gs.n','{n} résultat(s)',{n:R.length}))}</div>`+GSR.map((x,i)=>{const m=matOf(x.mid);return `<button class="gsi" data-gi="${i}"><span class="gse">${lab[x.k]}</span><span class="gst"><small style="color:${esc(m.col)}">${esc(m.emo+' '+m.short)}${x.c!=null&&x.k!=='mat'?' · '+esc(Tx('resumes.ch','Ch. {n}',{n:x.c+1})):''}</small><b>${esc(x.t)}</b>${x.x?`<span class="muted small">… ${esc(x.x)} …</span>`:''}</span></button>`}).join(''):`<div class="empty">${esc(Tx('gs.none','Aucun résultat.'))}</div>`}
function gsPick(i,el){const x=GSR[i];if(!x)return;
 if(x.k==='mat'){gsClose();openMat(x.mid);return}
 if(x.k==='ch'||x.k==='course'){gsClose();readCourse(x.mid,x.c);return}
 const nx=el.nextElementSibling;if(nx&&nx.classList.contains('gsd')){nx.remove();return}const d=document.createElement('div');d.className='gsd';
 if(x.k==='q'){const q=QI[x.id];d.innerHTML=`<div class="ra">✔ ${esc(correctText(q))}</div>${q.x?`<div class="ex">💡 ${riX(q.x)}</div>`:''}<div class="row2"><button class="btn light" data-a="rc">${esc(Tx('read.btn2','📖 Lire le cours'))}</button><button class="btn light" data-a="pin">${esc(S.diff[q.id]?Tx('gs.unpin','📌 Retirer des notions'):Tx('gs.pin','📌 À revoir'))}</button></div>`;
  d.onclick=e=>{const a=e.target.closest('[data-a]');if(!a)return;if(a.dataset.a==='rc'){gsClose();readCourse(q.m,q.c,q.id)}else{togglePin(q.id);a.textContent=S.diff[q.id]?Tx('gs.unpin','📌 Retirer des notions'):Tx('gs.pin','📌 À revoir')}}}
 else d.innerHTML=`<div class="ra">${esc(x.b||'')}</div><div class="row2"><button class="btn light" onclick="gsClose();readCourse('${jsq(x.mid)}',${+x.c||0})">${esc(Tx('read.btn2','📖 Lire le cours'))}</button></div>`;
 el.after(d)}
function gsSync(){const sp=SCREENS[VIEW]||{};const off=!S.onb||sp.onb;let b=$('#gsBtn');if(!b){b=document.createElement('button');b.id='gsBtn';b.className='gsbtn';b.setAttribute('aria-label',Tx('gs.btn','Rechercher'));b.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>';b.onclick=gsOpen;document.body.appendChild(b)}
 const big=S.srch==='big'&&!sp.raw;b.style.display=off||big?'none':'flex';const pb=$('#paneBtns');const vis=pb&&getComputedStyle(pb).display!=='none';let occ=vis?pb.offsetWidth+14:0;if(!off&&!big){b.style.right=(vis?pb.offsetWidth+22:14)+'px';occ=(vis?pb.offsetWidth+22:14)+44}document.documentElement.style.setProperty('--fixR',(occ?occ+6:0)+'px');
 const app=$('#app');if(!app)return;let bar=$('#app .gsbar');if(big&&!off){if(!bar){bar=document.createElement('button');bar.className='gsbar';bar.innerHTML=`<span>🔍</span><span>${esc(Tx('gs.ph','Rechercher dans tous les cours…'))}</span>`;bar.onclick=gsOpen;const h=$('#app > header');if(h)h.after(bar);else app.prepend(bar)}}else if(bar)bar.remove()}

/* ---------- 6b. ONGLET RECHERCHE & ANALYSE : sites de référence, dictionnaires, photo ---------- */
/* Liens profonds vers les grands sites de recherche médicale et les dictionnaires.
   Aucune clé secrète : ce sont des recherches publiques. Les requêtes sont encodées (encodeURIComponent). */
const RECH_SITES=[
 {k:'ggl',i:'🌐',n:'Google',d:'Recherche générale sur le web',u:q=>'https://www.google.com/search?q='+encodeURIComponent(q)},
 {k:'pubmed',i:'🧬',n:'PubMed',d:'Articles scientifiques (NIH)',u:q=>'https://pubmed.ncbi.nlm.nih.gov/?term='+encodeURIComponent(q)},
 {k:'scholar',i:'🎓',n:'Google Scholar',d:'Publications académiques',u:q=>'https://scholar.google.com/scholar?q='+encodeURIComponent(q)},
 {k:'oms',i:'🌍',n:'OMS · WHO',d:'Recommandations mondiales',u:q=>'https://www.google.com/search?q='+encodeURIComponent('site:who.int '+q)},
 {k:'msd',i:'📕',n:'Manuels MSD (pro)',d:'Référence clinique en français',u:q=>'https://www.google.com/search?q='+encodeURIComponent('site:msdmanuals.fr '+q)},
 {k:'mayo',i:'🏥',n:'Mayo Clinic',d:'Fiches pratiques (anglais)',u:q=>'https://www.google.com/search?q='+encodeURIComponent('site:mayoclinic.org '+q)},
 {k:'medline',i:'🇺🇸',n:'MedlinePlus',d:'Information santé fiable (NIH)',u:q=>'https://www.google.com/search?q='+encodeURIComponent('site:medlineplus.gov '+q)},
 {k:'cochrane',i:'📊',n:'Cochrane Library',d:'Revues systématiques',u:q=>'https://www.google.com/search?q='+encodeURIComponent('site:cochranelibrary.com '+q)},
 {k:'omim',i:'🧪',n:'OMIM',d:'Génétique médicale',u:q=>'https://www.omim.org/search?index=entry&search='+encodeURIComponent(q)},
 {k:'bing',i:'🅱️',n:'Bing',d:'Recherche générale sur le web',u:q=>'https://www.bing.com/search?q='+encodeURIComponent(q)},
 {k:'wiki',i:'📖',n:'Wikipédia FR',d:'Encyclopédie générale',u:q=>'https://fr.wikipedia.org/w/index.php?search='+encodeURIComponent(q)}];
const RECH_DICTS=[
 {k:'acad',i:'🏛️',n:'Dictionnaire de l’Académie de médecine',d:'Définitions officielles (FR)',u:q=>'https://www.google.com/search?q='+encodeURIComponent('site:dictionnaire.academie-medecine.fr '+q)},
 {k:'vulgaris',i:'🔤',n:'Vulgaris Médical',d:'Encyclopédie médicale (FR)',u:q=>'https://www.google.com/search?q='+encodeURIComponent('site:vulgaris-medical.com '+q)},
 {k:'larousse',i:'📗',n:'Larousse santé',d:'Dictionnaire santé grand public (FR)',u:q=>'https://www.google.com/search?q='+encodeURIComponent('site:larousse.fr '+q)},
 {k:'orphanet',i:'🧩',n:'Orphanet',d:'Maladies rares (FR)',u:q=>'https://www.google.com/search?q='+encodeURIComponent('site:orpha.net '+q)}];
/* IA de médecine & science : assistants grand public et IA cliniques de référence.
   Comme pour les sites : liens publics https, requête encodée, aucun secret.
   c:1 = compte gratuit/pro requis sur le site. */
const RECH_IA=[
 {k:'perplexity',i:'🧭',n:'Perplexity',d:'Réponses avec sources — sans compte',u:q=>'https://www.perplexity.ai/search?q='+encodeURIComponent(q)},
 {k:'medisearch',i:'🩺',n:'MediSearch',d:'IA médicale avec sources scientifiques — sans compte',u:q=>'https://medisearch.io/?q='+encodeURIComponent(q)},
 {k:'consensus',i:'📚',n:'Consensus',d:'Synthèse IA d’articles scientifiques',u:q=>'https://consensus.app/'},
 {k:'elicit',i:'🔬',n:'Elicit',d:'Recherche dans 138 M d’articles scientifiques',u:q=>'https://elicit.com/search?q='+encodeURIComponent(q)},
 {k:'semsch',i:'🎓',n:'Semantic Scholar',d:'Résumés automatiques par IA des articles',u:q=>'https://www.semanticscholar.org/search?q='+encodeURIComponent(q)},
 {k:'chatgpt',i:'💬',n:'ChatGPT',d:'Explique, résume, vulgarise — compte gratuit',u:q=>'https://chatgpt.com/?q='+encodeURIComponent(q),c:1},
 {k:'copilot',i:'🤖',n:'Copilot',d:'IA de Microsoft — gratuite',u:q=>'https://copilot.microsoft.com/?q='+encodeURIComponent(q)},
 {k:'claude',i:'🧠',n:'Claude',d:'Raisonnement clinique détaillé — compte gratuit',u:q=>'https://claude.ai/new?q='+encodeURIComponent(q),c:1},
 {k:'gemini',i:'✨',n:'Gemini',d:'IA de Google — compte Google',u:q=>'https://gemini.google.com/app',c:1},
 {k:'openev',i:'🏥',n:'OpenEvidence',d:'IA clinique fondée sur les preuves — compte pro',u:q=>'https://www.openevidence.com',c:1}];
function rechQ(){const a=$('#rechQ'),b=$('#rechCtx');const v=(a&&a.value.trim())||(b&&b.value.trim())||'';return v}
function rechOpen(url){try{window.open(url,'_blank','noopener')}catch(e){location.href=url}}
function rechGo(k){const q=rechQ();if(!q){toast(Tx('rech.q1','✍️ Écris d’abord ta recherche : maladie, médicament, geste technique…'));return}
 const t=RECH_SITES.concat(RECH_DICTS).find(x=>x.k===k);if(!t)return;try{if(window.RIC&&RIC.track)RIC.track('recherche_web',{site:k})}catch(e){}
 rechOpen(t.u(q))}
function rechCours(){const q=rechQ();if(!q){toast(Tx('rech.q1','✍️ Écris d’abord ta recherche : maladie, médicament, geste technique…'));return}
 try{if(window.RIC&&RIC.track)RIC.track('recherche_cours',{q:q.slice(0,80)})}catch(e){}
 gsOpen();const i=$('#gsQ');if(i){i.value=q;i.dispatchEvent(new Event('input'))}}
function rechQset(x){const a=$('#rechQ');if(a){a.value=x}rechCours()}
function rechCopy(){const q=rechQ();if(!q)return;const ok=()=>toast(Tx('rech.copied','📋 Requête copiée'));
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(q).then(ok,()=>{})}
 else{try{const t=document.createElement('textarea');t.value=q;document.body.appendChild(t);t.select();document.execCommand('copy');t.remove();ok()}catch(e){}}}
function rechWebAll(){const a=$('#rechQ'),c=$('#rechCtx');if(a&&!a.value.trim()&&c&&c.value.trim())a.value=c.value.trim();
 const q=rechQ();if(!q){toast(Tx('rech.q1','✍️ Écris d’abord ta recherche : maladie, médicament, geste technique…'));return}
 RECH_SITES.concat(RECH_DICTS).filter(x=>['pubmed','msd','scholar','acad'].includes(x.k)).forEach((x,i)=>setTimeout(()=>rechOpen(x.u(q)),i*350));
 toast(Tx('rech.web.n','🌐 Ouverture de 4 sites de référence avec ta recherche…'))}
function rechIaGo(k){const q=rechQ();if(!q){toast(Tx('rech.q1','✍️ Écris d’abord ta recherche : maladie, médicament, geste technique…'));return}
 const t=RECH_IA.find(x=>x.k===k);if(!t)return;try{if(window.RIC&&RIC.track)RIC.track('ia_web',{ia:k})}catch(e){}
 rechOpen(t.u(q))}
function rechIaAll(){const a=$('#rechQ'),c=$('#rechCtx');if(a&&!a.value.trim()&&c&&c.value.trim())a.value=c.value.trim();
 const q=rechQ();if(!q){toast(Tx('rech.q1','✍️ Écris d’abord ta recherche : maladie, médicament, geste technique…'));return}
 RECH_IA.filter(x=>['perplexity','medisearch','copilot'].includes(x.k)).forEach((x,i)=>setTimeout(()=>rechOpen(x.u(q)),i*350));
 toast(Tx('rech.ia.n','🤖 Ta question part vers 3 IA gratuites — compare leurs réponses…'))}
/* Recherche automatique complète : cours + 4 sites + 3 IA gratuites d'un seul geste.
   La requête est aussi copiée pour les IA qui demandent un collage (Consensus, Gemini). */
function rechTout(){const a=$('#rechQ'),c=$('#rechCtx');if(a&&!a.value.trim()&&c&&c.value.trim())a.value=c.value.trim();
 const q=rechQ();if(!q){toast(Tx('rech.q1','✍️ Écris d’abord ta recherche : maladie, médicament, geste technique…'));return}
 try{if(window.RIC&&RIC.track)RIC.track('recherche_tout',{q:q.slice(0,80)})}catch(e){}
 rechCopy();
 gsOpen();const i=$('#gsQ');if(i){i.value=q;i.dispatchEvent(new Event('input'))}
 RECH_SITES.concat(RECH_DICTS,RECH_IA).filter(x=>['pubmed','msd','scholar','acad','perplexity','medisearch','copilot'].includes(x.k)).forEach((x,i)=>setTimeout(()=>rechOpen(x.u(q)),i*350));
 toast(Tx('rech.tout.n','🚀 Recherche lancée : cours + 4 sites + 3 IA. Pour Consensus et Gemini, colle ta requête (déjà copiée 📋).'))}
/* Photo : capture, aperçu, partage vers Google Lens / applications d’analyse, description pour la recherche croisée. */
let RECH_IMG=null;
function rechSetImage(dataUrl){RECH_IMG=dataUrl;const p=$('#rechPrev');if(p){p.src=dataUrl;p.style.display='block'}const d=$('#rechAct');if(d)d.hidden=false;const m=$('#rechMsg');if(m)m.textContent=''}
function rechFile(inp){const f=inp&&inp.files&&inp.files[0];if(!f)return;
 const fin=u=>{inp.value='';if(/^data:image|^blob:/.test(String(u)))rechSetImage(u);else toast(Tx('rech.img.ko','Cette image ne peut pas être lue : essaie une autre photo.'))};
 try{if(window.URL&&typeof URL.createObjectURL==='function'){fin(URL.createObjectURL(f));return}}catch(e){}
 try{const r=new FileReader();r.onload=()=>fin(String(r.result));r.onerror=()=>fin(null);r.readAsDataURL(f)}catch(e){toast(Tx('rech.img.ko','Cette image ne peut pas être lue : essaie une autre photo.'))}}
function rechShare(){if(!RECH_IMG)return;
 const ok=()=>toast(Tx('rech.shared','✅ Photo partagée : choisis Google Lens ou ton navigateur pour l’identifier.'));
 const ko=()=>toast(Tx('rech.share.ko','⚠️ Partage indisponible ici : enregistre la photo puis importe-la dans Google Lens ou ton navigateur.'));
 let blob=null;
 try{blob=fetch(RECH_IMG).then(r=>r.blob())}catch(e){}
 if(!blob){ko();return}
 blob.then(b=>{const f=new File([b],'recherche-infas.jpg',{type:b&&b.type||'image/jpeg'});
  if(navigator.canShare&&navigator.canShare({files:[f]}))return navigator.share({files:[f],title:Tx('rech.share.t','Recherche médicale Révision INFAS')}).then(ok,ko);
  throw new Error('share-files-indisponible')}).catch(ko)}
function rechSave(){if(!RECH_IMG)return;try{const a=document.createElement('a');a.href=RECH_IMG;a.download='recherche-infas.jpg';document.body.appendChild(a);a.click();a.remove()}catch(e){}}
function rechClear(){RECH_IMG=null;const p=$('#rechPrev');if(p){p.removeAttribute('src');p.style.display='none'}const d=$('#rechAct');if(d)d.hidden=true}
function rechCtxAdd(k){const t=$('#rechCtx');if(!t)return;t.value=(t.value?t.value.trim()+' ':'')+k;t.focus()}
B('recherche.locale','Recherche approfondie dans toute l’application',()=>{
 const ex=['Débit de perfusion','Paludisme','Gavage','DIU','Tuberculose','Score d’Apgar'];
 return `<div class="card sf"><h3>${T('rech.loc.h','🔎 Recherche approfondie dans mes cours')}</h3>
 <button class="gsbar" style="position:static" onclick="rechCours()"><span>🔍</span><span>${esc(Tx('rech.loc.ph','Questions, chapitres, cours, flashcards, matières…'))}</span></button>
 <div class="muted small" style="margin-top:8px">${T('rech.loc.help','Cherche partout dans l’application : questions, réponses, chapitres, cours complets et applications complètes. Fonctionne aussi hors ligne pour les contenus déjà téléchargés sur ton téléphone.')}</div>
 <div class="gschips" style="margin-top:8px">${ex.map(x=>`<button onclick="rechQset(${jsq(x)})">${esc(x)}</button>`).join('')}</div></div>`});
B('recherche.sites','Recherche sur les sites médicaux de référence',()=>{
 const li=t=>`<div class="li" style="cursor:pointer" onclick="rechGo('${t.k}')"><span class="em">${t.i}</span><span class="tx"><b>${esc(t.n)}</b><small>${esc(t.d)}</small></span><span class="go">↗</span></div>`;
 return `<div class="card sf"><h3>${T('rech.sites.h','🌐 Sites médicaux de référence')}</h3>
 <div class="lbl3">${T('rech.sites.q','Ta recherche')}</div>
 <input id="rechQ" type="search" placeholder="${esc(Tx('rech.sites.ph','Ex. : prise en charge du paludisme simple'))}" autocomplete="off" style="width:100%" onkeydown="if(event.key==='Enter')rechTout()">
 <div class="row2" style="margin-top:8px"><button class="btn coral" onclick="rechTout()">🚀 ${T('rech.tout','Tout ouvrir')}</button><button class="btn light" onclick="rechCours()">🔍 ${T('rech.loc.btn','Dans mes cours')}</button><button class="btn light" onclick="rechWebAll()">🌐 ${T('rech.multi','4 sites')}</button><button class="btn light" onclick="rechCopy()">📋</button></div>
 <div class="muted small" style="margin-top:8px">${T('rech.sites.open','Entrée ou 🚀 : cours, 4 sites de référence et 3 IA gratuites s’ouvrent en même temps avec ta recherche déjà écrite. Il faut Internet pour les sites et les IA.')}</div>
 <div class="secT">${T('rech.grp.ref','SITES DE RÉFÉRENCE')}<span class="ln"></span></div>
 ${RECH_SITES.map(li).join('')}
 <div class="secT">${T('rech.grp.dict','DICTIONNAIRES & ENCYCLOPÉDIES')}<span class="ln"></span></div>
 ${RECH_DICTS.map(li).join('')}</div>`});
B('recherche.ia','Interroger les IA médicales',()=>{
 const li=t=>`<div class="li" style="cursor:pointer" onclick="rechIaGo('${t.k}')"><span class="em">${t.i}</span><span class="tx"><b>${esc(t.n)}${t.c?' <small>🔒 compte</small>':''}</b><small>${esc(t.d)}</small></span><span class="go">↗</span></div>`;
 return `<div class="card sf"><h3>${T('rech.ia.h','🤖 IA de médecine & science')}</h3>
 <div class="muted small">${T('rech.ia.help','Pose ta question à plusieurs IA et compare leurs réponses. Les IA qui acceptent la question dans le lien l’ouvrent déjà écrite ; sinon copie-la avec 📋 puis colle-la sur le site. Il faut Internet.')}</div>
 <div class="row2" style="margin-top:8px"><button class="btn coral" onclick="rechIaAll()">🤖 ${T('rech.ia.multi','3 IA gratuites avec ta question')}</button><button class="btn light" onclick="rechCopy()">📋 ${T('rech.copy2','Copier la requête')}</button></div>
 <div class="secT">${T('rech.grp.ia','ASSISTANTS IA')}<span class="ln"></span></div>
 ${RECH_IA.map(li).join('')}
 <div class="muted small" style="margin-top:8px">⚠️ ${T('rech.ia.warn','Les IA peuvent se tromper : vérifie toujours avec tes cours, tes professeurs et un professionnel de santé.')}</div></div>`});
B('recherche.photo','Photo : identifier et approfondir',()=>{
 return `<div class="card sf"><h3>${T('rech.ph.h','📸 Photo : identifier et approfondir')}</h3>
 <div class="muted small">${T('rech.ph.help','Prends une photo (plaie, médicament, schéma, page de cours, résultat de laboratoire…), puis décris ce que tu vois : l’application lance la recherche dans tes cours, prépare l’identification de l’image par Google Lens et les sites de référence, et pose ta description aux IA médicales.')}</div>
 <div class="row2" style="margin-top:10px">
  <button class="btn coral" onclick="document.getElementById('rechCam').click()">📷 ${T('rech.ph.cam','Prendre une photo')}</button>
  <button class="btn light" onclick="document.getElementById('rechGal').click()">🖼️ ${T('rech.ph.gal','Choisir une image')}</button></div>
 <input type="file" id="rechCam" accept="image/*" capture="environment" class="hide" onchange="rechFile(this)">
 <input type="file" id="rechGal" accept="image/*" class="hide" onchange="rechFile(this)">
 <img id="rechPrev" alt="" style="display:none;width:100%;border-radius:14px;margin-top:10px">
 <div id="rechAct" hidden class="row2" style="margin-top:8px">
  <button class="btn coral" onclick="rechShare()">🌐 ${T('rech.ph.lens','Identifier (Lens / partage)')}</button>
  <button class="btn light" onclick="rechSave()">⬇️ ${T('rech.ph.save','Enregistrer')}</button>
  <button class="btn light" onclick="rechClear()">🗑️</button></div>
 <div class="lbl3" style="margin-top:10px">${T('rech.ph.ctx','Décris la photo : symptômes, contexte, question précise')}</div>
 <textarea id="rechCtx" rows="3" placeholder="${esc(Tx('rech.ph.ctxph','Ex. : plaie au tibia avec rougeur et chaleur, quelle conduite à tenir ?'))}" style="width:100%"></textarea>
 <div class="gschips" style="margin-top:8px">${[['conduite à tenir','🩺'],['définition','📖'],['traitement','💊'],['posologie','💉'],['diagnostic','🔬'],['prévention','🛡️']].map(([k,e])=>`<button onclick="rechCtxAdd(${jsq(k)})">${e} ${esc(k)}</button>`).join('')}</div>
 <div class="row2" style="margin-top:8px"><button class="btn coral" onclick="rechTout()">🚀 ${T('rech.ph.tout','Tout ouvrir')}</button><button class="btn light" onclick="rechCours()">🔍 ${T('rech.ph.loc','Mes cours')}</button><button class="btn light" onclick="rechWebAll()">🌐 ${T('rech.ph.web','Sites')}</button><button class="btn light" onclick="rechIaAll()">🤖 ${T('rech.ph.ia','IA')}</button></div>
 <div class="muted small" style="margin-top:6px" id="rechMsg"></div></div>`});
B('home.recherche','Onglet Recherche & analyse',()=>{
 return `<div class="card sf"><h3>${T('home.rech.h','🔎 Recherche & analyse médicale')}</h3>
 <div class="li" style="cursor:pointer" onclick="go('recherche')"><span class="em" style="background:#0E7A5F;color:#fff">🔎</span><span class="tx"><b>${T('home.rech.t','Recherche approfondie')}</b><small>${T('home.rech.s','Sites de référence, dictionnaires et photo — dans un seul onglet')}</small></span><span class="go">›</span></div></div>`});
const _layoutOfRech=layoutOf;layoutOf=function(sc){const L=_layoutOfRech(sc);if(sc!=='home'||!Array.isArray(L)||L.some(b=>b.id==='home.recherche'))return L;
 const C=L.slice(),i=C.findIndex(b=>b.id==='home.commu');C.splice(i<0?C.length:i,0,{id:'home.recherche',inst:'home.recherche'});return C};

/* ---------- 7. LECTURE : titres et sous-titres des cours en gras ---------- */
function boldify(root){if(!root)return;$$('p,li,div.pgm+p',root).forEach(p=>{if(p.dataset.bt)return;p.dataset.bt=1;const t=(p.textContent||'').trim();if(!t||t.length>110)return;
 const up=t.replace(/[^A-Za-zÀ-ÿ]/g,''),caps=up.length>=4&&up===up.toUpperCase();const num=/^((\d+(\.\d+)*)|([IVX]+)|([A-H]))\s*[.)\-–]\s+\S/.test(t)&&t.length<80;const colon=/:\s*$/.test(t)&&t.length<80;
 if(caps||num||colon)p.classList.add('bt-auto')})}
const _readCourse0=readCourse;readCourse=function(){const r=_readCourse0.apply(this,arguments);const go=()=>boldify($('#crd'));setTimeout(go,0);if(r&&r.then)r.then(()=>setTimeout(go,0));return r};

/* ---------- 8. COULEURS DIFFÉRENTES pour chaque cours (si deux cours ont la même couleur) ---------- */
function hsl2hex(h,s,l){s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));return'#'+[f(0),f(8),f(4)].map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join('')}
function hex2hsl(h){let[r,g,b]=hx(h).map(v=>v/255);const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let H=0,S0=0;const L=(mx+mn)/2;if(mx!==mn){const d=mx-mn;S0=L>.5?d/(2-mx-mn):d/(mx+mn);H=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;H*=60}return[H,S0*100,L*100]}
function distinctCols(){const seen=new Set(),own=(E.content&&E.content.mat)||{};MAT.forEach(m=>{let c=String(m.col||'#888888').toLowerCase();if(seen.has(c)&&!(own[m.id]&&own[m.id].col)){let[h,s,l]=hex2hsl(c);let n=0;do{h=(h+47)%360;c=hsl2hex(h,Math.max(45,s),Math.min(42,Math.max(30,l)));n++}while(seen.has(c)&&n<8);m.col=c}seen.add(c)})}
const _applyContent0=applyContent;applyContent=function(){_applyContent0.apply(this,arguments);try{distinctCols()}catch(e){}};

/* ---------- 9. RAPPELS ÉCHELONNÉS SUR LA SEMAINE + notification des mises à jour ---------- */
const NDB='ri-notif';
function nIdb(){return new Promise((ok,ko)=>{try{const r=indexedDB.open(NDB,1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)}catch(e){ko(e)}})}
async function nSet(k,v){const db=await nIdb();return new Promise(ok=>{const t=db.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=()=>ok();t.onerror=()=>ok()})}
const NTH={1:'srs',2:'old',3:'suj',4:'diff',5:'srs',6:'exam',0:'bilan'};
function nThemeName(t){return{srs:Tx('nt.srs','Révision espacée (flashcards du jour)'),old:Tx('nt.old','Un cours pas revu depuis longtemps'),suj:Tx('nt.suj','Un sujet conseillé à traiter'),diff:Tx('nt.diff','Tes notions difficiles'),exam:Tx('nt.exam','Examen blanc du week-end'),bilan:Tx('nt.bilan','Bilan de la semaine')}[t]}
function nMsg(t){const mats=myMats(),now=Date.now(),seen=S.seen||{};
 if(t==='srs'){let n=0,best=null;mats.forEach(m=>{let c=0;try{cardsOf(m.id).forEach(x=>{const s=S.lt[x.id];if(s&&s.due<=now+864e5)c++})}catch(e){}n+=c;if(c&&(!best||c>best.c))best={m,c}});if(n)return{title:Tx('nm.srs.t','🗂️ {n} flashcard(s) à revoir',{n}),body:Tx('nm.srs.b','C’est le bon moment pour les revoir, surtout en {m}. 5 minutes suffisent !',{m:best.m.short}),url:'?go=flash:'+best.m.id}}
 if(t==='old'||t==='srs'){const o=mats.slice().sort((a,b)=>(seen[a.id]||0)-(seen[b.id]||0))[0];if(o){const d=seen[o.id]?Math.round((now-seen[o.id])/864e5):0;return{title:Tx('nm.old.t','📚 {m} t’attend',{m:o.short}),body:d?Tx('nm.old.b','Tu n’as pas ouvert ce cours depuis {d} jour(s). Un petit tour pour ne pas oublier ?',{d}):Tx('nm.old.b2','Tu n’as pas encore ouvert ce cours : découvre-le aujourd’hui !'),url:'?go=mat:'+o.id}}}
 if(t==='suj'){const c=mats.map(m=>({m,s:mStat(m.id)})).filter(x=>x.s.total).sort((a,b)=>a.s.pct-b.s.pct)[0];if(c)return{title:Tx('nm.suj.t','🎯 Sujet conseillé : {m}',{m:c.m.short}),body:Tx('nm.suj.b','Tu maîtrises {p} % de ce cours. Un sujet aujourd’hui te fera progresser vers la ceinture suivante.',{p:c.s.pct}),url:'?go=suj:'+c.m.id}}
 if(t==='diff'){const n=mats.reduce((s,m)=>s+diffIds(m.id).length,0);if(n)return{title:Tx('nm.diff.t','📌 {n} notion(s) difficile(s)',{n}),body:Tx('nm.diff.b','Revois-les maintenant pour qu’elles deviennent des points forts.'),url:'?go=diff'}}
 if(t==='exam')return{title:Tx('nm.exam.t','⏱️ Examen blanc du week-end'),body:Tx('nm.exam.b','40 questions de tous tes cours en conditions réelles. Prêt(e) ?'),url:'?go=blanc'};
 if(t==='bilan'){const k=rankNow();return{title:Tx('nm.bilan.t','🥋 Ton bilan : {r}',{r:rankName(k.R)}),body:Tx('nm.bilan.b','Série : {s} jour(s) · maîtrise {p} %. Prépare ta semaine de révision !',{s:S.streak.count,p:Math.round(k.M.r*100)}),url:'?go=stats'}}
 return null}
function notifPlan(){const h=S.nh!=null?+S.nh:18,items=[],base=new Date();base.setMinutes(0,0,0);
 for(let d=0;d<8;d++){const t=new Date(base);t.setDate(base.getDate()+d);t.setHours(h,0,0,0);if(t.getTime()<Date.now())continue;let th=NTH[t.getDay()];let m=nMsg(th);if(!m)m=nMsg(th==='srs'?'old':'srs')||nMsg('bilan');if(m)items.push(Object.assign({t:t.getTime(),tag:'ri-'+t.toDateString()},m))}
 [3,7,14].forEach(n=>items.push({t:Date.now()+n*864e5,idle:n,tag:'ri-idle-'+n,title:Tx('nm.idle.t','👋 Tu nous manques !'),body:n>=7?Tx('nm.idle.b2','Cela fait {n} jours… Ce qu’on ne pratique pas s’oublie : reviens garder ta ceinture !',{n}):Tx('nm.idle.b','Ça fait {n} jours. 10 minutes de révision aujourd’hui ?',{n}),url:'./'}));
 return items}
let NSYNC=0;
function notifSync(force){if(!S||!S.notif||RO===false&&EDITMODE)return;if(!force&&Date.now()-NSYNC<6e5)return;NSYNC=Date.now();try{nSet('plan',{items:notifPlan(),last:Date.now(),on:true,icon:'icons/infirmiere-192-v2.png'})}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)notifSync(true)});
async function notifEnable(){if(!('Notification' in window)){toast(Tx('nf.unsup','Les notifications ne sont pas disponibles sur ce navigateur'));return}
 let p=Notification.permission;if(p!=='granted')p=await Notification.requestPermission();if(p!=='granted'){toast(Tx('nf.denied','Notifications refusées : active-les dans les réglages du téléphone'));render();return}
 S.notif=true;S.notifOff=false;save();notifSync(true);let per=false;
 try{const reg=await navigator.serviceWorker.ready;if(reg.periodicSync){try{const st=await navigator.permissions.query({name:'periodic-background-sync'});if(st.state!=='denied'){await reg.periodicSync.register('rappels',{minInterval:12*3600e3});per=true}}catch(e){}}
  await reg.showNotification(Tx('nf.ok.t','🔔 Rappels activés'),{body:Tx('nf.ok.b','Tu recevras au plus un rappel par jour, vers {h} h.',{h:S.nh!=null?S.nh:18}),icon:'icons/infirmiere-192-v2.png',badge:'icons/infirmiere-192-v2.png',tag:'ri-on'})}catch(e){}
 S.nper=per;save();render()}
function notifOff(){S.notif=false;S.notifOff=true;save();try{nSet('plan',{items:[],on:false});navigator.serviceWorker.ready.then(r=>r.periodicSync&&r.periodicSync.unregister('rappels'))}catch(e){}render()}
function setNh(v){S.nh=+v;save();notifSync(true);render()}
function icsReminders(){const h=S.nh!=null?+S.nh:18,pad=n=>String(n).padStart(2,'0'),L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Revision INFAS//FR','CALSCALE:GREGORIAN'];const now=new Date();
 const url=location.href.split('?')[0].split('#')[0];
 for(let d=1;d<=7;d++){const t=new Date(now);t.setDate(now.getDate()+d);t.setHours(h,0,0,0);const th=NTH[t.getDay()];const ds=t.getFullYear()+pad(t.getMonth()+1)+pad(t.getDate())+'T'+pad(h)+'0000';
  L.push('BEGIN:VEVENT','UID:ri-'+th+'-'+d+'@revision-infas','DTSTAMP:'+ds,'DTSTART:'+ds,'DURATION:PT15M','RRULE:FREQ=WEEKLY','SUMMARY:Révision INFAS · '+nThemeName(th),'DESCRIPTION:'+(Tx('nf.ics','Ouvre ton appli Révision INFAS')+' '+url).replace(/[,;]/g,' '),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Révision INFAS','TRIGGER:PT0M','END:VALARM','END:VEVENT')}
 L.push('END:VCALENDAR');download('rappels-revision-infas.ics',L.join('\r\n'),'text/calendar')}
B('profile.notif','Rappels & notifications',()=>{const sup='Notification' in window,perm=sup?Notification.permission:'x',on=S.notif&&perm==='granted';const days=[1,2,3,4,5,6,0],dn=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'];
 return `<div class="card sf"><h3>${T('nf.h','🔔 Rappels & notifications')}</h3>${location.protocol==='file:'?`<div class="nfwarn">${T('nf.file','ℹ️ Les rappels ne peuvent pas s’activer dans un fichier ouvert sur l’appareil : ils fonctionnent dans l’appli installée depuis le lien de l’application.')}</div>`:''}<div class="muted small">${T('nf.sub','Un rappel par jour au maximum, échelonné sur la semaine, selon tes cours et ta progression. Tu es aussi prévenu(e) des nouveautés de l’appli.')}</div>
 ${on?`<div class="nfon">✅ ${T('nf.on','Rappels activés')}${S.nper===false?` <small class="muted">${T('nf.nper','(ton navigateur ne permet pas les rappels en arrière-plan : utilise aussi l’agenda ci-dessous)')}</small>`:''}</div><button class="btn light" onclick="notifOff()">${T('nf.off','Désactiver les rappels')}</button>`:`<button class="btn coral" onclick="notifEnable()">${T('nf.btn','🔔 Activer les rappels sur ce téléphone')}</button>${perm==='denied'?`<div class="muted small">${T('nf.blocked','Les notifications sont bloquées : autorise-les dans les réglages du téléphone (Paramètres › Applications › Chrome › Notifications).')}</div>`:''}`}
 <div class="lbl3">${T('nf.hour','Heure des rappels')}</div><div class="seg">${[7,12,18,20].map(h=>`<button class="${(S.nh!=null?+S.nh:18)===h?'on':''}" onclick="setNh(${h})">${h} h</button>`).join('')}</div>
 <div class="lbl3">${T('nf.week','Ta semaine de rappels')}</div>${days.map(d=>`<div class="nfd"><b>${dn[d]}</b><span>${esc(nThemeName(NTH[d]))}</span></div>`).join('')}
 ${!isStandalone()&&(BIP||isIOS())&&/^https?:$/.test(location.protocol)?`<button class="btn coral" onclick="instDo()" style="margin-top:10px">${T('in.btn','📲 Installer l’application sur ce téléphone')}</button>`:''}<button class="btn light" onclick="icsReminders()" style="margin-top:10px">${T('nf.ics.btn','📅 Ajouter ces rappels à l’agenda du téléphone')}</button><div class="muted small">${T('nf.ics.help','Marche sur tous les téléphones (Android et iPhone), même sans notifications.')}</div></div>`});
/* ouverture depuis une notification : ?go=... */
function goParam(){let g='';try{g=new URLSearchParams(location.search).get('go')||''}catch(e){}if(!g||!S.onb)return;try{history.replaceState(null,'',location.pathname)}catch(e){}
 const[a,b]=g.split(':');if(a==='mat'&&MATI[b])openMat(b);else if(a==='suj'&&MATI[b]){S.lastMat=b;go('sujets',{id:b})}else if(a==='flash'&&MATI[b]){const ids=dueDeck(b);if(ids.length)startFlash(b,ids,Tx('oui.flash.t','Flashcards'));else openMat(b)}else if(a==='diff')startDiff('');else if(a==='blanc')examBlanc(40);else if(a==='stats')tab('stats')}

/* ---------- 10. ÉCRANS : nouvelles rubriques + mise à jour des dispositions déjà personnalisées ---------- */
(function(){const H=SCREENS.home.blocks;const ins=(arr,id,after)=>{if(arr.includes(id))return;const i=arr.indexOf(after);arr.splice(i<0?arr.length:i+1,0,id)};
 ins(H,'home.de','home.resume');ins(H,'home.music','home.mat');if(!H.includes('home.commu'))H.push('home.commu');
 const P=SCREENS.profile.blocks;ins(P,'profile.grade','profile.identity');ins(P,'profile.text','profile.grade');ins(P,'profile.notif','profile.text');ins(P,'profile.commu','profile.notif');
 const St=SCREENS.stats.blocks;if(!St.includes('stats.grade'))St.unshift('stats.grade')})();
const NEWBLK2=[['home','home.commu']];
const NEWBLK=[['home','home.de','home.resume'],['home','home.music','home.mat'],['profile','profile.grade','profile.identity'],['profile','profile.text','profile.grade'],['profile','profile.notif','profile.text'],['profile','profile.commu','profile.notif'],['stats','stats.grade',null]];
function blkMigrate(){if((E.blkv||0)===2&&E.layout){NEWBLK2.forEach(([sc,id])=>{const L=E.layout[sc];if(!Array.isArray(L))return;const i=L.findIndex(b=>b.id===id);if(i>=0){const b=L.splice(i,1)[0];delete b.hidden;L.push(b)}else L.push({id,inst:id})});E.blkv=3;return}if((E.blkv||0)>=2||!E.layout)return;NEWBLK.forEach(([sc,id,after])=>{const L=E.layout[sc];if(!Array.isArray(L)||L.some(b=>b.id===id))return;const i=after?L.findIndex(b=>b.id===after):-1;const nb={id,inst:id};if(BLK[id]&&BLK[id].opt)nb.hidden=true;L.splice(i<0?(after?L.length:0):i+1,0,nb)});E.blkv=3}

/* ---------- après chaque affichage ---------- */
let PLUS0=false;
const _render0=render;render=function(){if(!PLUS0){PLUS0=true;try{blkMigrate()}catch(e){}}syncAvatars();_render0.apply(this,arguments);try{plusAfter()}catch(e){console.error(e)}};
function colorize(){const app=$('#app');if(!app)return;document.body.classList.toggle('nocol',!!E.nocol);if(E.nocol)return;
 $$('#app .li,#side .li,#app .gsi').forEach(el=>{if(el.dataset.lc)return;const oc=el.getAttribute('onclick')||'';const m=oc.match(/(?:openMat|go\('(?:diff|sujets|resumes|matiere)',\{id:)\s*\(?'([^']+)'/);if(m&&MATI[m[1]]){el.dataset.lc=1;el.classList.add('lic');el.style.setProperty('--lc',MATI[m[1]].col)}});
 const mid=(ctx&&ctx.id&&MATI[ctx.id])?ctx.id:(VIEW==='quiz'&&typeof QZ!=='undefined'&&QZ&&MATI[QZ.mid])?QZ.mid:(VIEW==='exam'&&typeof EX!=='undefined'&&EX&&MATI[EX.mid])?EX.mid:(VIEW==='flash'&&typeof FL!=='undefined'&&FL&&MATI[FL.mid])?FL.mid:'';
 app.classList.toggle('matc',!!mid);if(mid)app.style.setProperty('--mcol',MATI[mid].col);else app.style.removeProperty('--mcol')}
function plusAfter(){try{brAfter()}catch(e){}try{multiAfter()}catch(e){console.error(e)}try{prefetchAfter()}catch(e){}try{qiAfter()}catch(e){}try{soonAfter()}catch(e){console.error(e)}try{coverAfter()}catch(e){}try{edAfter()}catch(e){console.error(e)}try{tstyCss()}catch(e){}try{filAfter()}catch(e){console.error(e)}try{addBarAfter()}catch(e){}try{grpEdAfter()}catch(e){}try{pickBtnAfter()}catch(e){}try{pickBarAfter()}catch(e){}try{riStyCss()}catch(e){}try{riTxtApply()}catch(e){}gsSync();boldify($('#app'));try{colorize()}catch(e){}if(ctx&&ctx.id&&MATI[ctx.id]){S.seen=S.seen||{};const o=S.seen[ctx.id]||0;if(Date.now()-o>36e5){S.seen[ctx.id]=Date.now();save()}}
 rankCheck();notifSync()}
(function w(){if(window.PORTAIL_READY){try{goParam()}catch(e){}setTimeout(nfAuto,4000);if(isIOS())setTimeout(()=>instAsk(),3000)}else setTimeout(w,60)})();
/* rappels : activation automatique si déjà autorisés, sinon proposition au bon moment (le téléphone exige l’accord de l’utilisateur) */
function nfAuto(){try{if(!S.onb||EDITMODE||!/^https?:$/.test(location.protocol)||!('Notification' in window)||!('serviceWorker' in navigator))return;const p=Notification.permission;
 if(p==='granted'){if(!S.notif&&!S.notifOff){S.notif=true;save();notifEnable()}return}
 if(p!=='default'||S.notif||S.notifOff)return;if(S.nfAsk&&Date.now()-S.nfAsk<3*864e5)return;if($('#nfAsk')||$('#instAsk')||$('#relNote')||$('#rkup')||$('#updBar')){setTimeout(nfAuto,5000);return}
 S.nfAsk=Date.now();save();const d=document.createElement('div');d.id='nfAsk';d.className='nfask';
 d.innerHTML=`<div class="nfab"><div class="nfai">🔔</div><div><b>${esc(Tx('nfa.t','Recevoir tes rappels de révision ?'))}</b><div class="muted small">${esc(Tx('nfa.s','Un petit rappel par jour au maximum : flashcards à revoir, sujet conseillé, nouveautés de l’appli.'))}</div></div></div><div class="nfab2"><button class="btn coral" id="nfaY">${esc(Tx('nfa.y','Oui, activer'))}</button><button class="btn light" id="nfaN">${esc(Tx('nfa.n','Plus tard'))}</button></div>`;
 document.body.appendChild(d);$('#nfaY',d).onclick=()=>{d.remove();notifEnable()};$('#nfaN',d).onclick=()=>d.remove()}catch(e){}}

/* ---------- 11. CALCULATRICE scientifique (quiz et examens) ---------- */
window.CALC_CONFIG={quizSelector:'[data-bid="quiz.main"],[data-bid="exam.main"],[data-bid="fil.main"],.calc-mark'};
try{if(!localStorage.getItem('infas_calc_fab_v1'))localStorage.setItem('infas_calc_fab_v1',JSON.stringify({x:Math.max(6,innerWidth-190),y:Math.max(120,innerHeight-160)}))}catch(e){}

/* === Calculatrice scientifique flottante — Créé par Fofana Mohamed · INFAS ===
   Réglages facultatifs AVANT ce script :
   window.CALC_CONFIG = { quizSelector: '#screen-quiz', always: false }
   (bouton visible seulement quand l'écran du quiz est affiché ; always:true = partout) */
(function () {
  const css = `
.calc-fab{position:fixed;z-index:240;display:none;align-items:center;gap:6px;height:44px;padding:0 10px 0 12px;border-radius:999px;background:var(--card-flat,#13203d);border:1px solid var(--green,#5b9bff);box-shadow:0 8px 24px rgba(0,0,0,.45),0 0 0 3px rgba(var(--g-rgb,91,155,255),.12);color:var(--ink,#eaf1ff);cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;}
.calc-fab.on{display:inline-flex;}
.calc-fab .ci{font-size:17px;line-height:1;}
.calc-fab .cl{font-family:var(--sans,'Inter',system-ui,sans-serif);font-size:12.5px;font-weight:700;white-space:nowrap;}
.calc-fab .grip{font-size:13px;color:var(--ink-faint,rgba(234,241,255,.6));margin-left:2px;}
.calc-fab.dragging{cursor:grabbing;box-shadow:0 14px 34px rgba(0,0,0,.55),0 0 0 4px rgba(var(--g-rgb,91,155,255),.25);transform:scale(1.04);}
.calc-fab:focus-visible{outline:2px solid var(--green,#5b9bff);outline-offset:3px;}

.calc-ov{position:fixed;inset:0;z-index:250;pointer-events:none;}
.calc-ov .calc-sheet{pointer-events:auto;}
.calc-ov.hidden{display:none;}
.calc-sheet{--cs:1;position:fixed;left:0;top:0;width:calc(330px * var(--cs));max-width:calc(100vw - 16px);background:var(--card-flat,#13203d);border:1px solid var(--card-border,rgba(255,255,255,.14));border-radius:calc(20px * var(--cs));padding:calc(10px * var(--cs));box-shadow:0 14px 40px rgba(0,0,0,.5);touch-action:manipulation;}
.calc-drag{cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;}
.calc-drag:active{cursor:grabbing;}
.calc-grip{display:block;width:38px;height:4px;border-radius:4px;background:rgba(var(--fg-rgb,234,241,255),.3);margin:0 auto calc(6px * var(--cs));}
.calc-tools{display:flex;align-items:center;gap:calc(5px * var(--cs));}
.calc-tool svg{width:calc(17px * var(--cs));height:calc(17px * var(--cs));display:block;}
.calc-tool{display:inline-flex;align-items:center;justify-content:center;min-width:calc(32px * var(--cs));height:calc(30px * var(--cs));padding:0 calc(6px * var(--cs));border-radius:999px;border:1px solid var(--card-border,rgba(255,255,255,.14));background:transparent;color:var(--ink,#eaf1ff);font-family:var(--sans,'Inter',system-ui,sans-serif);font-weight:700;font-size:calc(12px * var(--cs));cursor:pointer;}
.calc-top{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:calc(8px * var(--cs));}
.calc-title{font-family:var(--display,'Inter',system-ui,sans-serif);font-weight:700;font-size:calc(14px * var(--cs));color:var(--ink,#eaf1ff);white-space:nowrap;}
.calc-x{width:calc(30px * var(--cs));height:calc(30px * var(--cs));border-radius:50%;font-size:calc(13px * var(--cs)) !important;border:1px solid var(--card-border,rgba(255,255,255,.14));background:transparent;color:var(--ink,#eaf1ff);font-size:15px;cursor:pointer;}
.calc-mode{font-family:var(--mono,'IBM Plex Mono',ui-monospace,monospace);font-size:calc(10.5px * var(--cs));padding:calc(5px * var(--cs)) calc(8px * var(--cs));border-radius:999px;border:1px solid var(--card-border,rgba(255,255,255,.14));background:transparent;color:var(--green,#5b9bff);cursor:pointer;margin-right:6px;}
.calc-screen{background:rgba(var(--fg-rgb,234,241,255),0.06);border:1px solid rgba(var(--fg-rgb,234,241,255),0.1);border-radius:calc(12px * var(--cs));padding:calc(8px * var(--cs)) calc(10px * var(--cs));margin-bottom:calc(8px * var(--cs));min-height:calc(64px * var(--cs));display:flex;flex-direction:column;justify-content:flex-end;}
.calc-expr{font-family:var(--mono,'IBM Plex Mono',ui-monospace,monospace);font-size:calc(14px * var(--cs));color:var(--ink-soft,rgba(234,241,255,.7));word-break:break-all;text-align:right;min-height:20px;}
.calc-res{font-family:var(--mono,'IBM Plex Mono',ui-monospace,monospace);font-size:calc(25px * var(--cs));font-weight:600;color:var(--ink,#eaf1ff);text-align:right;word-break:break-all;line-height:1.2;}
.calc-res.err{color:var(--red,#ff6259);font-size:calc(15px * var(--cs));}
.calc-hist{font-family:var(--mono,'IBM Plex Mono',ui-monospace,monospace);font-size:11px;color:var(--ink-faint,rgba(234,241,255,.6));text-align:right;margin-bottom:4px;max-height:34px;overflow:hidden;}
.calc-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:calc(5px * var(--cs));}
.calc-grid button{height:calc(40px * var(--cs));border-radius:calc(10px * var(--cs));padding:0;border:1px solid rgba(var(--fg-rgb,234,241,255),0.1);background:rgba(var(--fg-rgb,234,241,255),0.05);color:var(--ink,#eaf1ff);font-family:var(--sans,'Inter',system-ui,sans-serif);font-size:calc(15px * var(--cs));font-weight:600;cursor:pointer;-webkit-tap-highlight-color:transparent;}
.calc-grid button:active{transform:scale(.95);}
.calc-grid .fn{font-size:calc(12px * var(--cs));color:var(--ink-soft,rgba(234,241,255,.7));}
.calc-grid .op{color:var(--green,#5b9bff);font-size:calc(18px * var(--cs));}
.calc-grid .ac{color:var(--red,#ff6259);}
.calc-grid .eq{background:var(--green,#5b9bff);color:var(--on-green,#000);border-color:transparent;}
/* curseur ◀ ▶ ⌫ et résultats passés ‹ › */
#calc-ov .calc-grid .cmv{color:#1C4F9C;font-size:calc(19px * var(--cs));}
#calc-ov .calc-grid .cdel{grid-column:span 2;color:#C92A2A;font-size:calc(18px * var(--cs));}
.calc-cur{display:inline-block;width:2px;height:1em;background:#E8590C;vertical-align:-.12em;margin:0 1px;animation:calcblink 1s steps(1) infinite;}
@keyframes calcblink{50%{opacity:0}}
@media (prefers-reduced-motion:reduce){.calc-cur{animation:none}}
.calc-hnav{display:flex;align-items:center;justify-content:space-between;gap:calc(8px * var(--cs));margin:0 2px calc(6px * var(--cs));}
.calc-hnav button{width:calc(40px * var(--cs));height:calc(32px * var(--cs));flex:none;border-radius:calc(11px * var(--cs));border:1px solid #CFD6E0;background:#fff;color:#1C4F9C;font-size:calc(20px * var(--cs));font-weight:700;line-height:1;cursor:pointer;padding:0;}
.calc-hnav button[disabled]{opacity:.35;cursor:default;}
.calc-hl{flex:1;text-align:center;font-family:var(--sans,system-ui,sans-serif);font-size:calc(12.5px * var(--cs));font-weight:600;color:#4B5563;line-height:1.2;}
#calc-ov .calc-screen.vue{background:#FFF7E6;border-color:#F0B35A;}
.calc-vx{font-family:var(--mono,ui-monospace,monospace);font-size:calc(14px * var(--cs));color:#4B5563;text-align:right;word-break:break-all;}
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  let expr = '', ans = 0, deg = true, last = null, hist = [];
  let pos = 0, hv = -1;   /* pos : place du curseur dans la saisie ; hv : résultat passé affiché (-1 = calcul en cours) */
  const HK = 'infas_calc_hist_v1';
  let H = []; try { H = JSON.parse(localStorage.getItem(HK) || '[]'); if (!Array.isArray(H)) H = []; H = H.filter(h => h && typeof h.e === 'string' && typeof h.v === 'number').slice(0, 20); } catch (e) { H = []; }
  const saveH = () => { try { localStorage.setItem(HK, JSON.stringify(H)); } catch (e) {} };
  const KEYS = [   /* modèle « calculatrice de poche » : 4 colonnes, = sur deux rangées */
    ['◀', 'LEFT', 'cmv'], ['▶', 'RIGHT', 'cmv'], ['⌫ Effacer', 'DEL', 'cdel'],
    ['AC', 'AC', 'ac'], ['%', '%', 'op'], ['×', '×', 'op'], ['÷', '÷', 'op'],
    ['7', '7'], ['8', '8'], ['9', '9'], ['−', '−', 'op'],
    ['4', '4'], ['5', '5'], ['6', '6'], ['+', '+', 'op'],
    ['1', '1'], ['2', '2'], ['3', '3'], ['=', '=', 'eq'],
    ['0', '0'], [',', ','], ['+/-', 'NEG', 'op']
  ];

  // évaluateur sûr (descente récursive, sans eval)
  function evaluate(src) {
    const s = src.replace(/Ans/g, 'A').replace(/,/g, '.').replace(/\s+/g, '');
    let i = 0;
    const peek = () => s[i];
    const fail = () => { throw new Error('Syntaxe'); };
    function num() {
      let j = i; while (i < s.length && /[0-9.]/.test(s[i])) i++;
      if (s[i] === 'E') { i++; if (s[i] === '+' || s[i] === '−' || s[i] === '-') i++; while (i < s.length && /[0-9]/.test(s[i])) i++; }
      const t = s.slice(j, i).replace('E−', 'E-');
      const v = parseFloat(t); if (isNaN(v) || (t.match(/\./g) || []).length > 1) fail(); return v;
    }
    const FN = { 'sin': x => Math.sin(deg ? x * Math.PI / 180 : x), 'cos': x => Math.cos(deg ? x * Math.PI / 180 : x),
      'tan': x => { const r = deg ? x * Math.PI / 180 : x; if (deg && Math.abs((x % 180) - 90) < 1e-12) throw new Error('Math'); return Math.tan(r); },
      'ln': Math.log, 'log': Math.log10, '√': Math.sqrt };
    function fact(n) { if (n < 0 || n !== Math.floor(n) || n > 170) throw new Error('Math'); let r = 1; for (let k = 2; k <= n; k++) r *= k; return r; }
    function primary() {
      const c = peek();
      if (c === undefined) fail();
      if (/[0-9.]/.test(c)) return num();
      if (c === '(') { i++; const v = add(); if (peek() === ')') i++; return v; }
      if (c === 'π') { i++; return Math.PI; }
      if (c === 'e') { i++; return Math.E; }
      if (c === 'A') { i++; return ans; }
      for (const f of Object.keys(FN)) if (s.startsWith(f, i)) { i += f.length; if (peek() === '(') i++; const v = add(); if (peek() === ')') i++; return FN[f](v); }
      fail();
    }
    function postfix() {
      let v = primary();
      for (;;) {
        if (peek() === '!') { i++; v = fact(v); }
        else if (peek() === '%') { i++; v = v / 100; }
        else if (peek() && /[0-9.(πeA]/.test(peek()) || (peek() && /[sclot√]/.test(peek()))) { v = v * power0(); } // multiplication implicite : 2π, 3(4)
        else break;
      }
      return v;
    }
    function power0() { return primary(); }
    function power() {
      const b = postfix();
      if (peek() === '^') { i++; const e = unary(); return Math.pow(b, e); }
      return b;
    }
    function unary() {
      if (peek() === '−' || peek() === '-') { i++; return -unary(); }
      if (peek() === '+') { i++; return unary(); }
      return power();
    }
    function mul() {
      let v = unary();
      for (;;) {
        if (peek() === '×' || peek() === '*') { i++; v *= unary(); }
        else if (peek() === '÷' || peek() === '/') { i++; const d = unary(); if (d === 0) throw new Error('Division par 0'); v /= d; }
        else return v;
      }
    }
    function add() {
      let v = mul();
      for (;;) {
        if (peek() === '+') { i++; v += mul(); }
        else if (peek() === '−' || peek() === '-') { i++; v -= mul(); }
        else return v;
      }
    }
    // fermer automatiquement les parenthèses ouvertes
    const v = add();
    if (i < s.length) fail();
    if (!isFinite(v)) throw new Error('Math');
    return v;
  }
  function fmt(v) {
    if (Math.abs(v) < 1e-12) v = 0;
    let t = Math.abs(v) >= 1e12 || (Math.abs(v) < 1e-6 && v !== 0) ? v.toExponential(8).replace(/\.?0+e/, 'e') : String(parseFloat(v.toPrecision(12)));
    return t.replace('.', ',');
  }
  function balance(e) { const o = (e.match(/\(/g) || []).length - (e.match(/\)/g) || []).length; return e + ')'.repeat(Math.max(0, o)); }

  let ov, exEl, resEl, hiEl, modeEl;
  function build() {
    ov = document.createElement('div'); ov.className = 'calc-ov hidden'; ov.id = 'calc-ov';
    ov.innerHTML = `<div class="calc-sheet" role="dialog" aria-label="Calculatrice scientifique">
      <div class="calc-drag" id="calc-drag"><span class="calc-grip"></span>
      <div class="calc-top"><span class="calc-title">🧮 Calculatrice</span><span class="calc-tools"><button class="calc-tool" id="calc-copy" aria-label="Copier le nombre affiché" title="Copier"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg></button><button class="calc-tool" id="calc-paste" aria-label="Coller une valeur" title="Coller"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4h6v3H9z"/></svg></button><button class="calc-tool" id="calc-smaller" aria-label="Réduire la calculatrice" title="Réduire"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/><path d="M7.5 10.5h6"/></svg></button><button class="calc-tool" id="calc-bigger" aria-label="Agrandir la calculatrice" title="Agrandir"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/><path d="M7.5 10.5h6M10.5 7.5v6"/></svg></button><button class="calc-x" id="calc-x" aria-label="Fermer">✕</button></span></div></div>
      <div class="calc-hnav"><button id="calc-hp" aria-label="Résultat précédent" title="Résultat précédent">‹</button><span class="calc-hl" id="calc-hl"></span><button id="calc-hn" aria-label="Résultat suivant" title="Résultat suivant">›</button></div>
      <div class="calc-screen"><div class="calc-hist" id="calc-hist"></div><div class="calc-vx" id="calc-vx" hidden></div><div class="calc-expr" id="calc-expr"></div><div class="calc-res" id="calc-res">0</div></div>
      <div class="calc-grid">${KEYS.map(k => `<button data-k="${k[1]}" class="${k[2] || ''}">${k[0]}</button>`).join('')}</div></div>`;
    document.body.appendChild(ov);
    exEl = ov.querySelector('#calc-expr'); resEl = ov.querySelector('#calc-res'); hiEl = ov.querySelector('#calc-hist'); modeEl = ov.querySelector('#calc-mode');
    ov.querySelector('#calc-x').onclick = close;
    ov.querySelector('#calc-hp').onclick = () => voir(1); ov.querySelector('#calc-hn').onclick = () => voir(-1);
    /* copier le nombre affiché · coller une valeur (presse-papiers, sinon une petite fenêtre où la coller) */
    ov.querySelector('#calc-copy').onclick = async () => { const t = resEl.classList.contains('err') ? '' : String(resEl.textContent || '').trim(); if (!t) return;
      let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (e) {}
      if (!ok) { try { const a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;left:-9999px'; document.body.appendChild(a); a.select(); ok = document.execCommand('copy'); a.remove(); } catch (e) {} }
      if (typeof toast === 'function') toast(ok ? '📋 Copié : ' + t : 'Copie impossible : appuie longuement sur le nombre pour le sélectionner'); };
    ov.querySelector('#calc-paste').onclick = async () => { let t = null; try { t = await navigator.clipboard.readText(); } catch (e) {}
      if (t == null) t = window.prompt('Colle ici la valeur à mettre dans la calculatrice :', '');
      if (t != null) coller(t); };
    resEl.addEventListener('scroll', () => { resEl.dataset.vu = resEl.scrollLeft + resEl.clientWidth >= resEl.scrollWidth - 2 ? '' : '1'; }, {passive: true});
    // déplacer (glisser la barre du haut) et taille (loupes) — mémorisés sur l'appareil
    const sh = ov.querySelector('.calc-sheet'), PK = 'infas_calc_pos_v1';
    let P = {}; try { P = JSON.parse(localStorage.getItem(PK) || '{}'); } catch (e) {}
    const save = () => { try { localStorage.setItem(PK, JSON.stringify(P)); } catch (e) {} };
    const SIZES = [0.7, 0.8, 0.9, 1];
    const applyP = () => {
      const cs = SIZES.includes(P.cs) ? P.cs : 1; sh.style.setProperty('--cs', cs);
      const r = sh.getBoundingClientRect(), W = innerWidth, H = innerHeight;
      let x = P.x, y = P.y;
      if (x == null || y == null) { x = (W - r.width) / 2; y = (H - r.height) / 2; }
      x = Math.max(4, Math.min(W - r.width - 4, x)); y = Math.max(4, Math.min(H - Math.min(r.height, 60) - 4, y));
      sh.style.left = x + 'px'; sh.style.top = y + 'px';
    };
    ov._applyP = () => { applyP(); ajuster(); };
    ov._centre = () => { delete P.x; delete P.y; };
    ov.querySelector('#calc-smaller').onclick = () => { const i = SIZES.indexOf(SIZES.includes(P.cs) ? P.cs : 1); P.cs = SIZES[Math.max(0, i - 1)]; save(); applyP(); ajuster(); };
    ov.querySelector('#calc-bigger').onclick = () => { const i = SIZES.indexOf(SIZES.includes(P.cs) ? P.cs : 1); P.cs = SIZES[Math.min(SIZES.length - 1, i + 1)]; save(); applyP(); ajuster(); };
    const drag = ov.querySelector('#calc-drag');
    let st = null;
    drag.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      const r = sh.getBoundingClientRect(); st = { dx: e.clientX - r.left, dy: e.clientY - r.top, id: e.pointerId };
      try { drag.setPointerCapture(e.pointerId); } catch (_) {}
      e.preventDefault();
    });
    drag.addEventListener('pointermove', e => {
      if (!st || e.pointerId !== st.id) return;
      P.x = e.clientX - st.dx; P.y = e.clientY - st.dy; applyP();
    });
    const end = e => { if (st && e.pointerId === st.id) { st = null; save(); } };
    drag.addEventListener('pointerup', end); drag.addEventListener('pointercancel', end);
    window.addEventListener('resize', () => { if (!ov.classList.contains('hidden')) applyP(); });
    if (modeEl) modeEl.onclick = () => { deg = !deg; modeEl.textContent = deg ? 'DEG' : 'RAD'; preview(); };
    ov.querySelector('.calc-grid').addEventListener('click', e => { const b = e.target.closest('button'); if (b) press(b.dataset.k); });
  }
  /* nombre long : le texte rapetisse (jusqu'à la moitié), puis l'écran défile au doigt ; on montre toujours la fin */
  function ajuster() { if (!resEl) return; resEl.style.fontSize = ''; const b = parseFloat(getComputedStyle(resEl).fontSize) || 30; let f = b;
    while (resEl.scrollWidth > resEl.clientWidth + 1 && f > b * 0.5) { f -= 1; resEl.style.fontSize = f + 'px'; }
    resEl.scrollLeft = resEl.scrollWidth; resEl.dataset.vu = ''; resEl.classList.toggle('long', resEl.scrollWidth > resEl.clientWidth + 1); }
  /* valeur collée : « 1 234,5 », « 1234.5 », « 12*3 »… → saisie de la calculatrice */
  function coller(t) { let x = String(t || '').trim().replace(/[\s\u00a0\u202f]/g, '');
    if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(x)) x = x.replace(/\./g, ''); else x = x.replace(/\./g, ',');
    x = x.replace(/\*/g, '×').replace(/[xX]/g, '×').replace(/\//g, '÷').replace(/[-–]/g, '−').replace(/[eE](?=[+−]?\d)/g, 'E').replace(/[^0-9,+×÷−()^!%E]/g, '');
    if (!x) { if (typeof toast === 'function') toast('Rien à coller : copie d’abord un nombre'); return; }
    sortirVue();
    if (!expr && last != null && /^[0-9(]/.test(x)) last = null;
    expr = expr.slice(0, pos) + x + expr.slice(pos); pos += x.length; last = null; preview(); }
  /* ‹ › : revoir un résultat passé (d = 1 plus ancien, -1 plus récent) */
  function voir(d) { if (!H.length) return; hv = Math.max(-1, Math.min(H.length - 1, hv + d)); preview(); }
  /* quitter l'affichage d'un résultat passé : il devient le résultat courant (une opération continue avec lui) */
  function sortirVue() { if (hv < 0) return; const h = H[hv]; hv = -1; if (h) { ans = h.v; last = h.v; expr = ''; pos = 0; } }
  /* curseur qui entre dans « Ans » (résultat précédent repris) : Ans devient ses chiffres, modifiables un par un */
  function deplier() { if (expr.startsWith('Ans') && pos <= 3) { const A = ANSV(); expr = A + expr.slice(3); pos = pos - 3 + A.length; } }
  const ANSV = () => last != null ? fmt(last) : (ans != null ? fmt(ans) : '0');
  const escH = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function nav() { const hp = ov.querySelector('#calc-hp'), hn = ov.querySelector('#calc-hn'), hl = ov.querySelector('#calc-hl'), n = H.length;
    hp.disabled = !n || hv >= n - 1; hn.disabled = hv < 0;
    hl.textContent = hv < 0 ? (n ? 'Calcul en cours' : '') : 'Résultat ' + (n - hv) + '/' + n + (n > 1 && hv === 0 ? ' · le plus récent' : n > 1 && hv === n - 1 ? ' · le plus ancien' : ''); }
  function preview() {   /* un seul affichage, comme une calculatrice de poche : la saisie (avec le curseur), puis le résultat */
    exEl.textContent = '';
    resEl.classList.remove('err');
    const vx = ov.querySelector('#calc-vx'), scr = ov.querySelector('.calc-screen');
    if (hv >= 0 && H[hv]) { scr.classList.add('vue'); vx.hidden = false; vx.textContent = H[hv].e + ' ='; resEl.textContent = fmt(H[hv].v); nav(); ajuster(); return; }
    scr.classList.remove('vue'); vx.hidden = true;
    if (pos > expr.length) pos = expr.length;
    if (!expr) resEl.textContent = last != null ? fmt(last) : '0';
    else { const a = expr.slice(0, pos), b = expr.slice(pos), A = ANSV();
      const g = pos === 0 ? '' : a.replace(/^Ans/, A), dr = pos === 0 ? b.replace(/^Ans/, A) : b;
      resEl.innerHTML = escH(g) + '<span class="calc-cur" aria-hidden="true"></span>' + escH(dr); }
    nav(); ajuster();
  }
  function ajusterCur() { const c = resEl && resEl.querySelector('.calc-cur'); if (!c) return; const r = resEl.getBoundingClientRect(), q = c.getBoundingClientRect();
    if (q.left < r.left + 8) resEl.scrollLeft -= (r.left + 8 - q.left); else if (q.right > r.right - 4) resEl.scrollLeft += q.right - r.right + 4; }
  function press(k) {
    if (hv >= 0) { if (k === 'LEFT' || k === 'RIGHT' || k === 'DEL') { hv = -1; preview(); return; } sortirVue(); }
    if (k === 'AC') { expr = ''; pos = 0; last = null; }
    else if (k === 'LEFT') { if (!expr) return; deplier(); pos = Math.max(0, pos - 1); }
    else if (k === 'RIGHT') { if (!expr) return; pos = Math.min(expr.length, pos + 1); }
    else if (k === 'NEG') {   /* +/- : change le signe du nombre juste avant le curseur */
      if (!expr && last != null) { expr = fmt(last); pos = expr.length; }
      const a = expr.slice(0, pos), m = a.match(/(^|[×÷+−(])(−?)([0-9,]+%?)$/);
      if (!m) return;
      const na = a.slice(0, a.length - m[2].length - m[3].length) + (m[2] ? '' : '−') + m[3];
      expr = na + expr.slice(pos); pos = na.length;
      last = null;
    }
    else if (k === 'DEL') { if (!pos) return; deplier(); expr = expr.slice(0, pos - 1) + expr.slice(pos); pos -= 1; }
    else if (k === '=') {
      if (!expr) return;
      try {
        const v = evaluate(balance(expr)); hist.unshift(expr + ' = ' + fmt(v)); hist = hist.slice(0, 2);
        H.unshift({ e: expr.replace(/^Ans/, ANSV()), v }); H = H.slice(0, 20); saveH();
        hiEl.innerHTML = hist.map(h => String(h).replace(/</g, '&lt;')).join('<br>');
        ans = v; last = v; expr = ''; pos = 0; hv = -1;
        exEl.textContent = ''; resEl.textContent = fmt(v); resEl.classList.remove('err'); nav(); ajuster(); return;
      } catch (e) { resEl.textContent = e.message === 'Syntaxe' ? 'Erreur de saisie' : (e.message === 'Math' ? 'Erreur mathématique' : e.message); resEl.classList.add('err'); ajuster(); return; }
    } else {
      if (!expr && last != null && /^[×÷+−^!%]/.test(k)) { expr = 'Ans'; pos = 3; }
      if (k === 'E' && !/[0-9]$/.test(expr.slice(0, pos))) return;
      expr = expr.slice(0, pos) + k + expr.slice(pos); pos += k.length;
      last = null;
    }
    preview();
    if (pos < expr.length) ajusterCur();
  }
  function open(force) { if (force !== true && typeof window.RI_CALC_GUARD === 'function' && !window.RI_CALC_GUARD()) return; if (!ov) build(); ov.classList.remove('hidden'); preview(); requestAnimationFrame(() => ov._applyP && ov._applyP()); }
  function close() { if (ov) ov.classList.add('hidden'); }
  window.openCalculator = open; window.closeCalculator = close; window.__calcOuvrir = () => open(true);
  // coller au clavier (Ctrl+V) quand la calculatrice est ouverte
  document.addEventListener('paste', e => { if (!ov || ov.classList.contains('hidden')) return; const a = document.activeElement; if (a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && !ov.contains(a)) return;
    const t = e.clipboardData && e.clipboardData.getData('text'); if (t) { e.preventDefault(); coller(t); } });
  // clavier physique
  document.addEventListener('keydown', e => {
    if (!ov || ov.classList.contains('hidden')) return;
    if ((e.ctrlKey || e.metaKey) && /^[cvx]$/i.test(e.key)) return;   /* copier / coller du navigateur */
    const m = { '*': '×', '/': '÷', '-': '−', '.': ',', 'Enter': '=', '=': '=', 'Backspace': 'DEL', 'Escape': 'X', 'ArrowLeft': 'LEFT', 'ArrowRight': 'RIGHT' };
    let k = m[e.key] || e.key;
    if (k === 'X') { close(); return; }
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); voir(e.key === 'ArrowUp' ? 1 : -1); return; }
    if (k === 'LEFT' || k === 'RIGHT') { e.preventDefault(); press(k); return; }
    if (/^[0-9+×÷−(),^!%]$/.test(k) || k === '=' || k === 'DEL') { e.preventDefault(); press(k); }
  });
  // bouton flottant « Calculatrice » : visible pendant le quiz, déplaçable en le glissant, un appui l'ouvre
  const FK = 'infas_calc_fab_v1';
  const fab = document.createElement('div'); fab.className = 'calc-fab'; fab.setAttribute('role', 'button'); fab.setAttribute('aria-label', 'Ouvrir la calculatrice'); fab.tabIndex = 0;
  fab.innerHTML = '<span class="ci">🧮</span><span class="cl">Calculatrice</span><span class="grip" aria-hidden="true">⠿</span>';
  document.body.appendChild(fab);
  let FP = {}; try { FP = JSON.parse(localStorage.getItem(FK) || '{}'); } catch (e) {}
  const placeFab = () => {
    const r = fab.getBoundingClientRect(), W = innerWidth, H = innerHeight;
    let x = FP.x, y = FP.y;
    if (x == null || y == null) { x = (W - r.width) / 2; y = (H - r.height) / 2; }   /* au centre ; l'élève le déplace où il veut */
    x = Math.max(6, Math.min(W - r.width - 6, x)); y = Math.max(6, Math.min(H - r.height - 76, y));
    fab.style.left = x + 'px'; fab.style.top = y + 'px';
  };
  let fd = null;
  fab.addEventListener('pointerdown', e => {
    const r = fab.getBoundingClientRect(); fd = { sx: e.clientX, sy: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, id: e.pointerId, moved: false };
    try { fab.setPointerCapture(e.pointerId); } catch (_) {}
  });
  fab.addEventListener('pointermove', e => {
    if (!fd || e.pointerId !== fd.id) return;
    if (!fd.moved && Math.hypot(e.clientX - fd.sx, e.clientY - fd.sy) < 8) return;
    fd.moved = true; fab.classList.add('dragging');
    FP.x = e.clientX - fd.dx; FP.y = e.clientY - fd.dy; placeFab(); e.preventDefault();
  });
  const fend = e => {
    if (!fd || e.pointerId !== fd.id) return;
    const moved = fd.moved; fd = null; fab.classList.remove('dragging');
    if (moved) { try { localStorage.setItem(FK, JSON.stringify(FP)); } catch (_) {} }
    else open();
  };
  fab.addEventListener('pointerup', fend);
  fab.addEventListener('pointercancel', e => { if (fd && e.pointerId === fd.id) { fd = null; fab.classList.remove('dragging'); } });
  fab.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  window.addEventListener('resize', placeFab);
  // bouton visible seulement quand l'écran du quiz est affiché
  const CFG = window.CALC_CONFIG || {};
  const quizOn = () => { if (typeof S!=='undefined'&&S&&S.fil==='AUX') return false;   /* auxiliaires : pas de calculatrice */
    if (CFG.always) return true;
    const q = document.querySelector(CFG.quizSelector || '#screen-quiz');
    return !!(q && !q.classList.contains('hidden') && q.getClientRects().length);
  };
  let wasOn = null;
  const sessionCourante = () => { try { return (VIEW === 'fil' && typeof FILS !== 'undefined' && FILS) || (VIEW === 'exam' && typeof EX !== 'undefined' && EX) || (VIEW === 'quiz' && typeof QZ !== 'undefined' && QZ) || null; } catch (e) { return null; } };
  let derSess = null;
  const sync = () => { const on = quizOn(), se = on ? sessionCourante() : null, neuf = on && se && se !== derSess; if (se) derSess = se;
    if (on !== wasOn || neuf) { wasOn = on; fab.classList.toggle('on', on); if (on) { FP = {}; if (ov && ov._centre) ov._centre(); if (neuf) close(); requestAnimationFrame(placeFab); } else close(); } };   /* chaque nouveau sujet : bouton et calculatrice repartent du centre */
  new MutationObserver(sync).observe(document.body, { attributes: true, subtree: true, attributeFilter: ['class', 'style', 'hidden'] });
  setInterval(sync, 800); sync();
  // bouton retour du téléphone : ferme d'abord la calculatrice
  window.addEventListener('popstate', () => { if (ov && !ov.classList.contains('hidden')) { close(); try { history.pushState({ calc: 1 }, ''); } catch (e) {} } });
})();

/* ---------- 11 bis. TABLE DE LUND ET BROWDER (brûlures) : bouton flottant déplaçable, seulement dans les sujets de Chirurgie ----------
   Comme la calculatrice : le bouton se glisse où l'on veut, un appui ouvre le tableau (fenêtre déplaçable par sa barre du haut).
   Affiché : questions du portail (affichage en entier, quiz, examen) dont au moins une vient de la Chirurgie (cours, sujet ou session
   d'une appli complète comme la Correction nationale), appli « Chirurgie », quiz interne d'une appli sur un sujet de Chirurgie. */
(function () {
  const ROWS = [['Tête', '19', '17', '13', '10', '7'], ['Cou', '2', '2', '2', '2', '2'], ['Tronc antérieur', '13', '13', '13', '13', '13'], ['Tronc postérieur', '13', '13', '13', '13', '13'],
    ['Une fesse', '2,5', '2,5', '2,5', '2,5', '2,5'], ['Organe gén. ext.', '1', '1', '1', '1', '1'], ['Un bras', '4', '4', '4', '4', '4'], ['Un avant-bras', '3', '3', '3', '3', '3'],
    ['Une main', '2,5', '2,5', '2,5', '2,5', '2,5'], ['Une cuisse', '5,5', '6,5', '8,5', '8,5', '9,5'], ['Une jambe', '5', '5', '5,5', '6', '7'], ['Un pied', '3,5', '3,5', '3,5', '3,5', '3,5']];
  const AGES = ['0-1 an', '1-4 ans', '5-9 ans', '10-15 ans', 'Adulte'];
  const css = `
.lb-fab{position:fixed;z-index:240;display:none;align-items:center;gap:6px;height:44px;padding:0 10px 0 12px;border-radius:999px;background:var(--card-flat,#fff);color:var(--ink,#16231F);border:1px solid var(--coral,#E8772E);box-shadow:0 8px 24px rgba(0,0,0,.25);cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;font:700 12.5px var(--sans,'Inter',system-ui,sans-serif)}
.lb-fab.on{display:inline-flex}.lb-fab .grip{font-size:13px;opacity:.55;margin-left:2px}.lb-fab.dragging{cursor:grabbing;transform:scale(1.04)}
.lb-ov{position:fixed;inset:0;z-index:250;pointer-events:none}.lb-ov.hidden{display:none}
.lb-sheet{pointer-events:auto;position:fixed;left:0;top:0;width:360px;max-width:calc(100vw - 16px);max-height:calc(100vh - 90px);overflow:auto;background:var(--card-flat,#fff);color:var(--ink,#16231F);border:1px solid var(--card-border,rgba(0,0,0,.14));border-radius:18px;padding:8px 10px 10px;box-shadow:0 18px 50px rgba(0,0,0,.35);font-family:var(--sans,'Inter',system-ui,sans-serif)}
.lb-drag{cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}.lb-grip{display:block;width:38px;height:4px;border-radius:4px;background:rgba(0,0,0,.2);margin:0 auto 6px}
.lb-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}.lb-title{font-weight:800;font-size:14px}
.lb-x{width:30px;height:30px;border-radius:50%;border:1px solid var(--card-border,rgba(0,0,0,.14));background:transparent;color:inherit;font-size:13px;cursor:pointer}
.lb-t{width:100%;border-collapse:collapse;font-size:12px}.lb-t th,.lb-t td{border:1px solid var(--card-border,rgba(0,0,0,.18));padding:4px 5px}
.lb-t th{font-weight:800;text-align:center;background:rgba(232,119,46,.14);color:var(--ink,#16231F)!important;opacity:1}.lb-t td{color:var(--ink,#16231F)}.lb-t td{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}.lb-t td:first-child{text-align:left;white-space:normal;font-weight:600}
.lb-n{margin-top:6px;font-size:11px;opacity:.7}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const tab = '<table class="lb-t"><thead><tr><th>Localisation</th>' + AGES.map(a => '<th>' + a + '</th>').join('') + '</tr></thead><tbody>' +
    ROWS.map(r => '<tr><td>' + r[0] + '</td>' + r.slice(1).map(v => '<td>' + v + ' %</td>').join('') + '</tr>').join('') + '</tbody></table>';
  const ov = document.createElement('div'); ov.className = 'lb-ov hidden'; ov.id = 'lb-ov';
  ov.innerHTML = '<div class="lb-sheet" role="dialog" aria-label="Table de Lund et Browder"><div class="lb-drag"><span class="lb-grip"></span><div class="lb-top"><span class="lb-title">🔥 Table de Lund et Browder</span><button class="lb-x" aria-label="Fermer">✕</button></div></div>' + tab +
    '<div class="lb-n">Pourcentage de la surface corporelle selon l\'âge.</div></div>';
  document.body.appendChild(ov);
  const sh = ov.querySelector('.lb-sheet'), PK = 'ri_lb_pos_v1', FK = 'ri_lb_fab_v1';
  const lire = k => { try { return JSON.parse(localStorage.getItem(k) || '{}') } catch (e) { return {} } }, ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} };
  let P = lire(PK), FP = lire(FK);
  const placer = () => { const r = sh.getBoundingClientRect(), W = innerWidth, H = innerHeight; let x = P.x, y = P.y;
    if (x == null || y == null) { x = (W - r.width) / 2; y = Math.max(10, (H - r.height) / 2) }   /* au centre ; l'élève la déplace où il veut */
    x = Math.max(4, Math.min(W - r.width - 4, x)); y = Math.max(4, Math.min(H - 60, y)); sh.style.left = x + 'px'; sh.style.top = y + 'px' };
  const ouvrir = () => { ov.classList.remove('hidden'); requestAnimationFrame(placer) }, fermer = () => ov.classList.add('hidden');
  ov.querySelector('.lb-x').onclick = fermer;
  let sd = null; const dg = ov.querySelector('.lb-drag');
  dg.addEventListener('pointerdown', e => { if (e.target.closest('.lb-x')) return; const r = sh.getBoundingClientRect(); sd = { dx: e.clientX - r.left, dy: e.clientY - r.top, id: e.pointerId }; try { dg.setPointerCapture(e.pointerId) } catch (_) {} });
  dg.addEventListener('pointermove', e => { if (!sd || e.pointerId !== sd.id) return; P.x = e.clientX - sd.dx; P.y = e.clientY - sd.dy; placer(); e.preventDefault() });
  const sfin = e => { if (sd && e.pointerId === sd.id) { sd = null; ecrire(PK, P) } }; dg.addEventListener('pointerup', sfin); dg.addEventListener('pointercancel', sfin);
  const fab = document.createElement('div'); fab.className = 'lb-fab'; fab.setAttribute('role', 'button'); fab.tabIndex = 0; fab.setAttribute('aria-label', 'Ouvrir la table de Lund et Browder');
  fab.innerHTML = '<span>🔥</span><span>Lund et Browder</span><span class="grip" aria-hidden="true">⠿</span>'; document.body.appendChild(fab);
  const placeFab = () => { const r = fab.getBoundingClientRect(), W = innerWidth, H = innerHeight; let x = FP.x, y = FP.y;
    if (x == null || y == null) { x = (W - r.width) / 2; y = H / 2 - r.height - 32 }   /* au centre, juste au-dessus de la calculatrice */
    x = Math.max(6, Math.min(W - r.width - 6, x)); y = Math.max(6, Math.min(H - r.height - 76, y)); fab.style.left = x + 'px'; fab.style.top = y + 'px' };
  let fd = null;
  fab.addEventListener('pointerdown', e => { const r = fab.getBoundingClientRect(); fd = { sx: e.clientX, sy: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, id: e.pointerId, moved: false }; try { fab.setPointerCapture(e.pointerId) } catch (_) {} });
  fab.addEventListener('pointermove', e => { if (!fd || e.pointerId !== fd.id) return; if (!fd.moved && Math.hypot(e.clientX - fd.sx, e.clientY - fd.sy) < 8) return;
    fd.moved = true; fab.classList.add('dragging'); FP.x = e.clientX - fd.dx; FP.y = e.clientY - fd.dy; placeFab(); e.preventDefault() });
  fab.addEventListener('pointerup', e => { if (!fd || e.pointerId !== fd.id) return; const m = fd.moved; fd = null; fab.classList.remove('dragging'); if (m) ecrire(FK, FP); else (ov.classList.contains('hidden') ? ouvrir() : fermer()) });
  fab.addEventListener('pointercancel', e => { if (fd && e.pointerId === fd.id) { fd = null; fab.classList.remove('dragging') } });
  fab.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ouvrir() } });
  window.addEventListener('resize', () => { placeFab(); if (!ov.classList.contains('hidden')) placer() });
  const CH = /\bchirurgie\b/i, vu = el => !!(el && !el.classList.contains('hidden') && el.getClientRects().length);
  const chirQ = id => { try { const q = QI[id]; if (!q) return false; const m = (MAT || []).find(x => x.id === q.m) || {}; return CH.test((m.title || '') + ' ' + (m.short || '') + ' ' + ((m.ch && q.c >= 0 && m.ch[q.c]) || '')) } catch (e) { return false } };
  const chirNow = () => { if (typeof S!=='undefined'&&S&&S.fil==='AUX') return false; try {   /* auxiliaires : pas de table de Lund-Browder */
    if (VIEW === 'appview') { const m = (MAT || []).find(x => x.id === ctx.id) || {}; if (CH.test((m.title || '') + ' ' + (m.short || '')) && !/correction|examens?\s+blancs?/i.test(m.title || '')) return true;
      const f = document.querySelector('#appKeep.on') || document.querySelector('#appFrame:not(.hide)'); const d = f && f.contentDocument; if (!d) return false;
      if (!vu(d.getElementById('screen-quiz'))) return false; const e = d.getElementById('q-eyebrow'); return !!(e && CH.test(e.textContent)) }
    const sc = document.querySelector('[data-bid="quiz.main"],[data-bid="exam.main"],[data-bid="fil.main"]'); if (!sc || !sc.getClientRects().length) return false;
    if (VIEW === 'fil' && typeof FILS !== 'undefined' && FILS && FILS.ids) return FILS.ids.some(chirQ) || CH.test(FILS.label || '');   /* session affichée en entier : au moins une question de Chirurgie */
    const S0 = VIEW === 'exam' && typeof EX !== 'undefined' && EX ? EX : (typeof QZ !== 'undefined' ? QZ : null);
    if (S0 && S0.ids && S0.ids.length && S0.idx != null && QI[S0.ids[S0.idx]]) return chirQ(S0.ids[S0.idx]);
    return CH.test(String(sc.innerText || '').slice(0, 400)) } catch (e) { return false } };
  let was = null;
  let derS = null;
  const sessionLB = () => { try { return (VIEW === 'fil' && typeof FILS !== 'undefined' && FILS) || (VIEW === 'exam' && typeof EX !== 'undefined' && EX) || (VIEW === 'quiz' && typeof QZ !== 'undefined' && QZ) || null } catch (e) { return null } };
  const sync = () => { const on = chirNow(), se = on ? sessionLB() : null, neuf = on && se && se !== derS; if (se) derS = se;
    if (on !== was || neuf) { was = on; fab.classList.toggle('on', on); if (on) { FP = {}; P = {}; if (neuf) fermer(); requestAnimationFrame(placeFab) } else fermer() } };   /* chaque nouveau sujet : bouton et tableau repartent du centre */
  setInterval(sync, 800); sync();
  window.lundBrowder = { ouvrir, fermer, chirNow };
})();

/* ---------- 12. APPLICATIONS COMPLÈTES : choix de l'interface + grade Révision INFAS à la place des badges ---------- */
function appUiOf(mid){return'ri'}   /* interface « Originale » retirée le 27/11/2026 : toujours Révision INFAS */
function setAppUi(mid,v){S.appUi=S.appUi||{};S.appUi[mid]=v;save();render()}
const _appViewHTML0=appViewHTML;appViewHTML=function(){const h=_appViewHTML0.apply(this,arguments),id=ctx.id,u=appUiOf(id);
 const tg=`<div class="apptg"><span>${esc(Tx('apt.l','🎨 Interface'))}</span><button class="${u==='ri'?'on':''}" onclick="setAppUi('${jsq(id)}','ri')">${esc(Tx('apt.ri','Révision INFAS'))}</button><button class="${u==='orig'?'on':''}" onclick="setAppUi('${jsq(id)}','orig')">${esc(Tx('apt.o','Originale'))}</button></div>`;
 return h};   /* bouton « 🎨 Interface : Révision INFAS / Originale » retiré (27/11/2026) */
function rgbOf(c){try{return hx(c).join(',')}catch(e){return'0,0,0'}}
function riGradeMini(){const k=rankNow();return `<div style="display:flex;align-items:center;gap:12px;padding:14px 16px;border-radius:20px;background:var(--card-flat,#fff);border:1px solid var(--card-border,rgba(0,0,0,.1));color:var(--ink,#16231F);font-family:Outfit,system-ui,sans-serif">${beltSvg(k.R.c,64)}<div style="flex:1;min-width:0"><div style="font-size:12px;font-weight:700;opacity:.75">🥋 ${esc(Tx('apt.g','Mon grade Révision INFAS'))}</div><div style="font-weight:900;font-size:17px;line-height:1.2">${esc(rankName(k.R))}</div><div style="height:8px;border-radius:4px;background:rgba(0,0,0,.12);margin-top:8px;overflow:hidden"><div style="height:100%;width:${Math.round(k.pct)}%;background:${esc(palette().acc)}"></div></div><div style="font-size:12px;opacity:.8;margin-top:4px">${esc(Tx('apt.gs','Commun à tous tes cours · maîtrise {p} %',{p:Math.round(k.M.r*100)}))}</div></div></div>`}
function appExtra(m,src){const ri=appUiOf(m.id)==='ri';let css='',js='';const t=palette(),cs=getComputedStyle(document.documentElement);const v=n=>cs.getPropertyValue(n).trim();
 const ink=v('--ink')||'#16231F',soft=v('--soft')||'#5E6E68',card=v('--card')||'#ffffff',line=v('--line')||'#E1DDD2';
 if(ri){css+='html,body,button,input,select,textarea{font-family:"Outfit",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif!important}';
  if(/--bg0\s*:/.test(src)&&/--green\s*:/.test(src))css+=':root,:root[data-theme],html[data-theme],body[data-theme]{--bg0:'+t.bg+'!important;--bg1:'+t.bg+'!important;--bgA:'+t.bg+'!important;--bgB:'+t.bg+'!important;--bgC:'+t.bg+'!important;--card:'+card+'!important;--card-flat:'+card+'!important;--card-border:'+line+'!important;--line:'+line+'!important;--green:'+t.h2+'!important;--green-2:'+t.h1+'!important;--g-rgb:'+rgbOf(t.h2)+'!important;--green-glow:rgba('+rgbOf(t.h2)+',.25)!important;--green-soft:rgba('+rgbOf(t.h2)+',.12)!important;--orange:'+t.acc+'!important;--o-rgb:'+rgbOf(t.acc)+'!important;--ink:'+ink+'!important;--ink-soft:'+soft+'!important;--ink-faint:'+soft+'!important;--fg-rgb:'+rgbOf(ink)+'!important;--sh-rgb:'+rgbOf(t.h1)+'!important;--display:"Outfit",sans-serif!important;--sans:"Outfit",sans-serif!important;--mono:"Outfit",sans-serif!important;--noise-op:0!important;--on-green:#fff!important;--star-glow:transparent!important}body{background:'+t.bg+'!important;color:'+ink+'!important}';}
 /* badges de l'appli remplacés par le grade Révision INFAS */
 if(/id="pf-badges"|id="gm-badges-strip"|gCheckBadges/.test(src)){
  css+='#pf-badges,#gm-badges-strip{display:none!important}';
  js='<script>(function(){var P=window.parent;function fix(){try{['+"'pf-badges','gm-badges-strip'"+'].forEach(function(i){var e=document.getElementById(i);if(e){var b=e.closest(".blk")||e.parentElement;if(b&&b.dataset.riHid!=="1"){b.dataset.riHid="1";b.style.display="none"}}});var g=document.getElementById("gm-card");if(g&&P&&P.riGradeMini){var h=P.riGradeMini();if(g.dataset.ri!==h){g.dataset.ri=h;g.innerHTML=h}}if(typeof window.gCheckBadges==="function"&&!window.gCheckBadges.__ri){window.gCheckBadges=function(){};window.gCheckBadges.__ri=1}if(typeof window.showToast==="function"&&!window.showToast.__ri){var o=window.showToast;window.showToast=function(m){if(/^(🏅|🎉 Niveau)/.test(String(m)))return;return o.apply(this,arguments)};window.showToast.__ri=1}}catch(e){}}document.addEventListener("DOMContentLoaded",fix);setInterval(fix,700);fix()})();<'+'/script>'}
 const P=appBridge(m,src,ri);css+=P.css;js+=P.js;
 return{css,js}}

/* ---------- 12b. PONT PORTAIL → APPLIS INTÉGRÉES : taille du texte, couleurs, barre du bas ----------
   Toute nouvelle réglage du portail qui doit atteindre les applis intégrées passe par appBridge() :
   il reçoit l'appli (m), sa source (src) et le mode d'interface (ri) et renvoie {css,js} injectés dans l'iframe. */
const BR_ROLE={bg:/^--(bg|bg0|bg1|bg2|bga|bgb|bgc|page|paper)$/i,card:/^--(card|card-flat|card2|white|surface|panel)$/i,ink:/^--(ink|tx|txt|text|fg)$/i,
 soft:/^--(ink2|ink-soft|ink-faint|ink3|tx2|txt-dim|mu|mut|muted|sub)$/i,line:/^--(line|ln|border|bd|card-border|panel-brd)$/i,
 h1:/^--(violet-deep|v950|v900|navy|nuit|b1|sec|s|sd|pri-d)$/i,h2:/^--(violet|violet2|v800|v700|v600|navy2|navy3|nuit2|b2|b3|menthe|fr|prune|chart|txt-h)$/i,
 acc:/^--(a|acc|accent|or|or2|gold|gold2|saf|saf2|orange|amber|amb|am|yellow|btn|pri|p|pd|b)$/i,tint:/^--(lav|lav2|v100|goldt|goldl|soft|mint)$/i};
const BR_TPL=['--h1','--h2','--coral','--coral-d','--turq','--turq-l','--gold','--plum1','--plum2','--mint','--peach','--amber'];
function lumOf(c){try{const[r,g,b]=hx(c).map(x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)});return .2126*r+.7152*g+.0722*b}catch(e){return -1}}
function rootVars(src){const o={};const re=/:root\s*\{([^}]*)\}/g;let m;while((m=re.exec(src))){m[1].replace(/(--[\w-]+)\s*:\s*([^;]+)/g,(_,k,v)=>{if(!(k in o))o[k]=v.trim()})}return o}
function appBridge(m,src,ri){let css='',js='';const sc=(E.gts||1)*((S&&S.fz)||1);
 /* 1. taille du texte du portail (A−/A+ et réglage auteur) : toujours appliquée, quel que soit le mode */
 if(Math.abs(sc-1)>.001)css+='html{zoom:'+sc.toFixed(3)+'!important}';
 if(ri){
  /* 2. couleurs de l'interface : chaque variable de couleur de l'appli reçoit son équivalent dans la palette du portail */
  const t=palette(),cs=getComputedStyle(document.documentElement),v=n=>cs.getPropertyValue(n).trim();
  const R={bg:t.bg,card:v('--card')||'#fff',ink:v('--ink')||'#16231F',soft:v('--soft')||'#5E6E68',line:v('--line')||'#E1DDD2',h1:t.h1,h2:t.h2,acc:t.acc};
  R.tint=mixc(t.h1,/^#/.test(R.card)?R.card:'#ffffff',.9);
  const V=rootVars(src),tpl='--plum1' in V&&'--turq' in V,out=[];
  const PX=(m&&m.pont)||{};
  Object.keys(V).forEach(k=>{const val=V[k];if(!/^#[0-9a-f]{3,8}$/i.test(val))return;
   if(PX[k]&&R[PX[k]]){out.push(k+':'+R[PX[k]]);return}
   if(tpl&&BR_TPL.includes(k)){const r=v(k);if(r){out.push(k+':'+r);return}}
   if(k==='--soft'){out.push(k+':'+(lumOf(val)<.35?R.soft:R.tint));return}
   for(const role in BR_ROLE)if(BR_ROLE[role].test(k)){if(role==='card'&&lumOf(val)<.5&&!t.d)return;out.push(k+':'+R[role]);return}});
  if(out.length)css+=':root,:root[data-theme],html[data-theme],body[data-theme],html.dark,body.dark{'+out.map(x=>x+'!important').join(';')+'}';
  /* couleurs écrites « en dur » dans les styles de l'appli (dégradés, bandeaux…) : remplacées par la même correspondance */
  const CM={};out.forEach(x=>{const i=x.indexOf(':'),k=x.slice(0,i),nv=x.slice(i+1),ov=V[k];if(/^#[0-9a-f]{6}$|^#[0-9a-f]{3}$/i.test(ov)&&/^#[0-9a-f]{3,6}$/i.test(nv)&&!/^--(bg|bg0|bg1|bg2|card|card2|white|ink|tx|txt|line|ln)$/i.test(k)){const a=hx(ov).join(', '),b=hx(nv).join(', ');if(a!==b)CM['rgb('+a+')']='rgb('+b+')'}});
  if(Object.keys(CM).length)js+='<script>('+brColors.toString()+')('+JSON.stringify(CM)+')<'+'/script>';
  /* 3. barre du bas : celle du portail ; les rubriques de l'appli passent en onglets sous la barre de titre */
  css+='[data-ri-nav]{position:fixed!important;left:0!important;top:-9999px!important;bottom:auto!important;opacity:0!important;pointer-events:none!important}';
  js+='<script>('+brNav.toString()+')()<'+'/script>';
 }
 return{css,js}}
function brColors(CM){var re=new RegExp(Object.keys(CM).map(function(k){return k.replace(/[()]/g,'\\$&')}).join('|'),'g'),done=new WeakSet();
 function fixSt(st){for(var i=0;i<st.length;i++){var p=st[i];if(p.indexOf('--')===0)continue;var v=st.getPropertyValue(p);if(v&&v.indexOf('rgb(')>-1){re.lastIndex=0;if(re.test(v)){re.lastIndex=0;st.setProperty(p,v.replace(re,function(m){return CM[m]}),st.getPropertyPriority(p))}}}}
 function rules(rs){for(var i=0;i<rs.length;i++){var r=rs[i];if(r.style)fixSt(r.style);if(r.cssRules)rules(r.cssRules)}}
 function run(){try{for(var i=0;i<document.styleSheets.length;i++){var sh=document.styleSheets[i];if(done.has(sh)||(sh.ownerNode&&sh.ownerNode.id==='portail-forms'))continue;try{rules(sh.cssRules);done.add(sh)}catch(e){}}var el=document.querySelectorAll('[style*="rgb"],[style*="#"]');for(var j=0;j<el.length&&j<600;j++)fixSt(el[j].style)}catch(e){}}
 document.addEventListener('DOMContentLoaded',run);setInterval(run,900)}
function brNav(){var P=window.parent,N=null,last='';
 function btns(n){return Array.prototype.filter.call(n.querySelectorAll('button,a,[role=tab],[data-go],[data-v],[data-tab]'),function(b){return!b.parentElement.closest('button,a,[role=tab]')&&(b.textContent||'').trim()})}
 function find(){var c=document.querySelectorAll('nav.nav,nav.bnav,nav.bottomnav,nav#nav,nav.bar,#bnav,.bottom-nav,.tabbar,nav');for(var i=0;i<c.length;i++){var n=c[i],st=getComputedStyle(n);var r=n.getBoundingClientRect();var fixedBottom=(st.position==='fixed'||st.position==='sticky')&&(n.dataset.riNav==='1'||(r.bottom>=innerHeight-40&&r.width>=innerWidth*.55));if(fixedBottom&&btns(n).length>=3)return n}return null}
 function on(b){var c=(b.className||'')+'';return /(^|\s)(on|active|is-active|sel|selected|current|act)(\s|$)/.test(c)||b.getAttribute('aria-current')||b.getAttribute('aria-selected')==='true'}
 function tick(){try{if(!N||!document.contains(N)){N=find();if(N)N.setAttribute('data-ri-nav','1')}var list=[],a=-1;
  if(N&&getComputedStyle(N).display!=='none'){btns(N).forEach(function(b,i){list.push((b.textContent||'').replace(/\s+/g,' ').trim());if(a<0&&on(b))a=i})}
  var k=JSON.stringify([list,a]);if(k!==last&&P&&P.riAppTabs){last=k;P.riAppTabs(list,a)}}catch(e){}}
 window.__riNavReset=function(){last='';tick()};window.__riNav=function(i){var b=N&&btns(N)[i];if(b){b.click();setTimeout(tick,60)}};
 document.addEventListener('DOMContentLoaded',tick);document.addEventListener('click',function(){setTimeout(tick,80)},true);setInterval(tick,600);tick()}
function riAppTabs(list,a){const w=$('.appwrap');if(!w)return;let d=$('#appTabs');if(!list.length){if(d)d.remove();return}
 if(!d){d=document.createElement('div');d.id='appTabs';d.className='apptabs';const f=$('#appFrame');w.insertBefore(d,f&&f.previousElementSibling&&f.previousElementSibling.id==='appLoad'?f.previousElementSibling:f)}
 d.innerHTML=list.map((l,i)=>`<button class="${i===a?'on':''}" onclick="riAppNav(${i})">${esc(l)}</button>`).join('');const o=d.querySelector('.on');if(o)try{o.scrollIntoView({block:'nearest',inline:'center'})}catch(e){}}
function riAppNav(i){const f=$('#appFrame');try{f.contentWindow.__riNav(i)}catch(e){}}
/* la barre du bas du portail reste visible dans l'appli complète */
function brAfter(){const nv=$('#nav'),inApp=VIEW==='appview';document.body.classList.toggle('appnav',inApp);if(inApp&&nv){nv.classList.remove('hide');requestAnimationFrame(()=>{const r=nv.getBoundingClientRect();if(r.height)document.body.style.setProperty('--navH',Math.ceil(innerHeight-r.top+6)+'px')});const m=matOf(ctx.id);const k=m&&m.de?'home':'matieres';$$('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===k))}}

/* ---------- 13. FENÊTRE DE CONFIRMATION DE L'APPLI (remplace confirm(), bloqué par certains lecteurs de fichiers et navigateurs intégrés) ---------- */
function askRI(msg,ok,okLbl,noLbl){let o=$('#askRI');if(o)o.remove();o=document.createElement('div');o.id='askRI';o.className='rkup';
 o.innerHTML=`<div class="rkbox" role="dialog" aria-modal="true"><div class="rkn" style="font-size:18px">${esc(msg)}</div><div class="row2" style="width:100%;margin-top:6px"><button class="btn coral" id="askY">${esc(okLbl||Tx('ask.y','Oui'))}</button><button class="btn light" id="askN">${esc(noLbl||Tx('ask.n','Annuler'))}</button></div></div>`;
 document.body.appendChild(o);const close=()=>o.remove();$('#askN',o).onclick=close;o.onclick=e=>{if(e.target===o)close()};$('#askY',o).onclick=()=>{close();try{ok()}catch(e){console.error(e)}};setTimeout(()=>{const y=$('#askY',o);y&&y.focus()},30)}
leaveApp=function(){{const a=$('#askRI');if(a){a.remove();return}}askRI(Tx('app.leave','Voulez-vous revenir au menu principal ?'),()=>{closeApp();VSTACK=[];PANE=false;go('home',{},false)},Tx('app.leave.y','Oui, revenir'),Tx('app.leave.n','Rester ici'))};
/* ---------- 14. QCM À PLUSIEURS RÉPONSES (q.am = indices des bonnes réponses) ---------- */
function isM(q){return!!(q&&q.t==='qcm'&&Array.isArray(q.am)&&q.am.length>1)}
function sameSet(a,b){a=(a||[]).slice().sort();b=(b||[]).slice().sort();return a.length===b.length&&a.every((x,i)=>x===b[i])}
const _correctText0=correctText;correctText=function(q){if(isM(q))return q.am.map(i=>(q.o||[])[i]).join(' · ');return _correctText0(q)};
const _ansQ0=ansQ;ansQ=function(v){const q=curQ();if(!isM(q))return _ansQ0(v);if(QZ.ans[q.id])return;QZ.msel=QZ.msel||{};const s=QZ.msel[q.id]=QZ.msel[q.id]||[];const i=s.indexOf(v);if(i>=0)s.splice(i,1);else s.push(v);render()};
function ansM(){const q=curQ();if(!q||QZ.ans[q.id])return;const s=(QZ.msel&&QZ.msel[q.id])||[];if(!s.length){toast(Tx('qm.none','Coche au moins une réponse'));return}const ok=sameSet(s,q.am);QZ.ans[q.id]={sel:-1,ms:s.slice(),ok};if(ok)QZ.ok++;rec(q,ok);S.cur=QZ;save();render()}
const _exAns0=exAns;exAns=function(v){const q=QI[EX.ids[EX.idx]];if(!isM(q))return _exAns0(v);const s=Array.isArray(EX.ans[q.id])?EX.ans[q.id]:[];const i=s.indexOf(v);if(i>=0)s.splice(i,1);else s.push(v);if(s.length)EX.ans[q.id]=s;else delete EX.ans[q.id];render()};
const _finishExam0=finishExam;finishExam=function(abort){if(!abort&&EX)EX.ids.forEach(id=>{const q=QI[id],v=EX.ans[id];if(isM(q)&&Array.isArray(v))EX.ans[id]=sameSet(v,q.am)?q.a:-1});return _finishExam0.apply(this,arguments)};
function multiAfter(){let q=null,s=[],a=null,fn='';
 if(VIEW==='quiz'&&typeof QZ!=='undefined'&&QZ&&QZ.idx<QZ.ids.length){q=curQ();if(!isM(q))return;a=QZ.ans[q.id];s=(a?a.ms:(QZ.msel||{})[q.id])||[];fn='ansQ'}
 else if(VIEW==='exam'&&typeof EX!=='undefined'&&EX){q=QI[EX.ids[EX.idx]];if(!isM(q))return;s=Array.isArray(EX.ans[q.id])?EX.ans[q.id]:[];fn='exAns'}else return;
 const qq=$('#app .qq');if(qq&&!qq.nextElementSibling.classList.contains('qmhint'))qq.insertAdjacentHTML('afterend',`<div class="qmhint">${T('qm.hint','☑️ Plusieurs bonnes réponses : coche-les toutes.')}</div>`);
 const ops=$$('#app .opt');ops.forEach(b=>{const m=(b.getAttribute('onclick')||'').match(new RegExp(fn+'\\((\\d+)\\)'));if(!m)return;const oi=+m[1];b.classList.add('mopt');b.classList.toggle('sel',s.includes(oi));if(a){b.classList.remove('ok','ko');if(q.am.includes(oi))b.classList.add('ok');else if(s.includes(oi))b.classList.add('ko')}});
 if(fn==='ansQ'&&!a&&ops.length&&!$('#qmGo'))ops[ops.length-1].insertAdjacentHTML('afterend',`<button class="btn" id="qmGo" onclick="ansM()">${T('qm.go','✔ Valider ma réponse ({n} cochée(s))',{n:s.length})}</button>`)}


/* raccourci D.E : un chapitre d'un cours (ex. Exercices corrigés INFAS de Pédiatrie) */
SCREENS.dech={n:'Sujet D.E (chapitre)',ctx:1,hdr:()=>{const m=matOf(ctx.id);return miniHeader(T('dech.small','🎓 Sujets préparation D.E')+' · '+esc(m.short),esc(chName(ctx.id,ctx.c)))},blocks:['dech.main']};
B('dech.main','Lancer le sujet',()=>{const mid=ctx.id,c=ctx.c,ids=(QBM[mid]||[]).filter(q=>q.c===c).map(q=>q.id),lb=chName(mid,c),rv=ids.filter(id=>!S.qs[id]||!S.qs[id].l),st=mStat(mid);
 if(!ids.length)return `<div class="empty">${T('toast.noq','Aucune question ici')}</div>`;
 return `<div class="card sf"><h3>${esc(lb)}</h3><div class="muted small">${T('dech.sub','{n} questions corrigées · {d} déjà réussies',{n:ids.length,d:ids.length-rv.length})}</div></div>
 <button class="btn" onclick="startQuiz('${jsq(mid)}',QBM['${jsq(mid)}'].filter(q=>q.c===${c}).map(q=>q.id),'${jsq(lb)}','chap')">${T('dech.all','▶ Toutes les questions ({n})',{n:ids.length})}</button>
 <button class="btn light" onclick="startQuiz('${jsq(mid)}',shuffle(QBM['${jsq(mid)}'].filter(q=>q.c===${c}).map(q=>q.id)).slice(0,20),'${jsq(lb)}','chap')">${T('dech.rand','🎲 20 questions au hasard')}</button>
 <button class="btn coral" onclick="startTimed('${jsq(mid)}',shuffle(QBM['${jsq(mid)}'].filter(q=>q.c===${c}).map(q=>q.id)).slice(0,40),'${jsq(lb)}')">${T('dech.timed','⏱️ Sujet chronométré · 40 questions')}</button>
 ${rv.length?`<button class="btn light" onclick="startQuiz('${jsq(mid)}',QBM['${jsq(mid)}'].filter(q=>q.c===${c}&&(!S.qs[q.id]||!S.qs[q.id].l)).map(q=>q.id),'${jsq(lb)}','chap')">${T('dech.weak','🔁 Jamais vues ou à revoir ({n})',{n:rv.length})}</button>`:''}
 <button class="btn ghost" onclick="openMat('${jsq(mid)}')">${T('dech.mat','Voir tout le cours de {m}',{m:esc(matOf(mid).short)})}</button>`});


/* ---------- 15. RUBRIQUES DÉDIÉES : certaines « matières » techniques ne s'affichent pas dans la liste des cours ---------- */
const _groups0=groups;groups=function(){const G=_groups0.apply(this,arguments);G.forEach(g=>(g.subs||[]).forEach(s=>s.mats=(s.mats||[]).filter(id=>!(MATI[id]&&MATI[id].rub))));return G.filter(g=>(g.subs||[]).some(s=>s.mats.length))};

/* ---------- 16. OUVERTURE RAPIDE ---------- */
/* une seule copie d'une appli complète en téléchargement, même si on touche plusieurs fois */
if(typeof loadAppFile==='function'){const _laf=loadAppFile,LAFP={};loadAppFile=function(k){return LAFP[k]||(LAFP[k]=_laf(k).then(v=>{if(v==null)delete LAFP[k];return v}))}}
function fastNet(){try{const c=navigator.connection;return!c||(!c.saveData&&!/2g/.test(c.effectiveType||''))}catch(e){return true}}
function prefetchApp(mid){try{const m=MATI[mid];if(m&&m.src&&typeof loadAppFile==='function'&&(window.__APPF||{})[m.src])loadAppFile(m.src)}catch(e){}}
/* on prépare l'appli complète et les données dès que le doigt touche le bouton (avant même le « clic ») */
document.addEventListener('pointerdown',e=>{try{const el=e.target.closest&&e.target.closest('[onclick]');if(!el)return;const oc=el.getAttribute('onclick')||'';const m=oc.match(/(?:openMat|openDE)\('([^']+)'|\{id:'([^']+)'/);const id=m&&(m[1]||m[2]);if(!id)return;if(typeof ensureX==='function')ensureX(id);if(/appview|openDE/.test(oc))prefetchApp(id);if(/'gloss'/.test(oc)&&typeof ensureX==='function')ensureX('__gloss')}catch(x){}},{capture:true,passive:true});
/* sur la fiche d'une matière, l'appli complète se télécharge en arrière-plan (bonne connexion seulement) */
let PFT=null;function prefetchAfter(){if(VIEW==='appview'&&ctx&&ctx.id&&S.lastApp!==ctx.id){S.lastApp=ctx.id;save()}clearTimeout(PFT);if(VIEW==='matiere'&&ctx&&ctx.id&&fastNet()){const id=ctx.id;PFT=setTimeout(()=>{if(VIEW==='matiere'&&ctx.id===id)prefetchApp(id)},1200)}}
(function(){const f=()=>{try{if(S&&S.lastApp&&fastNet())prefetchApp(S.lastApp);if(typeof ensureX!=='function')return;setTimeout(()=>ensureX('__gloss'),3000)}catch(e){}};if('requestIdleCallback'in window)requestIdleCallback(()=>setTimeout(f,1500));else setTimeout(f,4000)})();
/* l'appli s'affiche dès que sa page est prête, sans attendre toutes les images */
window.__riAppReady=function(){const f=$('#appFrame');if(f&&f.classList.contains('hide')){f.classList.remove('hide');const l=$('#appLoad');if(l)l.remove()}};
const _appExtra0=appExtra;appExtra=function(m,src){const r=_appExtra0(m,src);r.js+='<script>document.addEventListener("DOMContentLoaded",function(){setTimeout(function(){try{parent.__riAppReady&&parent.__riAppReady()}catch(e){}},0)})<'+'/script>';return r};

/* ---------- 17. SUJETS TYPE EXAMEN, ORGANISÉS PAR MATIÈRE ---------- */
const SX_SRC=[{mid:'xmvkq4zed',k:'nat',t:'🏛️ Sujets d’examen nationaux (Correction 2025)'},{mid:'xprepade',k:'prep',t:'🎓 Prépa D.E corrigée avec les cours'},{mid:'xmvkq5gqn',k:'exo',rx:/exercices corrig/i,t:'📝 Exercices corrigés des évaluations INFAS'}];
function sxKey(g){const n=nrm(g.n||'');return n.replace(/\b(et|des|de|la|le|les)\b/g,' ').split(' ').filter(w=>w.length>3)}
const SX_ALIAS={pediatrie:['sante infantile','pediatrie'],gyneco:['gyneco','obstetri']};
function sxMatch(kw,c){const n=nrm(c);if(!kw.length)return false;for(const w of kw)if(SX_ALIAS[w])return SX_ALIAS[w].some(a=>n.includes(a));return kw.every(w=>n.includes(w))}
function sxDomains(){const mine=new Set(myMats().map(m=>m.id));return groups().filter(g=>g.id!=='de'&&g.id!=='_autres').map(g=>{const mats=[].concat(...g.subs.map(s=>s.mats)).filter(id=>mine.has(id));const kw=sxKey(g);
  const ex=[];SX_SRC.forEach(s=>{if(!MATI[s.mid])return;const chs=(MATI[s.mid].ch||[]).map((c,i)=>[c,i]).filter(([c])=>s.rx?(s.rx.test(c)&&mats.includes(s.mid)):sxMatch(kw,c));
   chs.forEach(([c,i])=>{const n=(QBM[s.mid]||[]).filter(q=>q.c===i).length;if(n)ex.push({mid:s.mid,c:i,k:s.k,t:s.t,n,name:c})})});
  return{g,mats,ex}}).filter(d=>d.mats.length||d.ex.length)}
function sxRow(x){const st=(QBM[x.mid]||[]).filter(q=>q.c===x.c);const done=st.filter(q=>S.qs[q.id]).length;const nm=String(x.name).replace(/^J DE PRÉPARATION AU D\.E · /,'J · ').replace(/^(Santé infantile|Santé publique) · /,'');
 return `<div class="li" onclick="go('dech',{id:'${jsq(x.mid)}',c:${x.c}})"><span class="em">${x.k==='nat'?'🏛️':x.k==='prep'?'🎓':'📝'}</span><span class="tx"><b>${esc(nm)}</b><small>${T('sx.n','{n} questions · {d} déjà faites',{n:x.n,d:done})}</small></span><span class="go">›</span></div>`}
B('home.sujexam','Sujets type examen (par matière)',()=>{const D=sxDomains();if(!D.length)return'';const n=D.reduce((a,d)=>a+d.ex.length+d.mats.length,0);
 return `<div class="card sf"><h3>${T('sx.h','📝 Sujets type examen')}</h3><div class="muted small">${T('sx.sub','Classés par matière : sujets nationaux, prépa D.E et sujets de chaque cours, avec ou sans chrono.')}</div>
 <div class="glchips">${D.map(d=>`<button style="--lc:${esc(d.g.col||'')}" onclick="go('sujexam',{g:'${jsq(d.g.id)}'})">${esc(d.g.e||'📘')} ${esc(d.g.n)} <small>${d.ex.length+d.mats.length}</small></button>`).join('')}</div></div>`});
SCREENS.sujexam={n:'Sujets type examen',hdr:()=>miniHeader(T('sx.small','📝 Sujets type examen'),T('sx.title','Par matière')),blocks:['sujexam.main']};
B('sujexam.main','Sujets par matière',()=>{const D=sxDomains();if(!D.length)return `<div class="empty">${T('sx.none','Aucun sujet pour ta filière pour le moment.')}</div>`;const sel=ctx.g||D[0].g.id;
 return `<div class="glchips sxtabs">${D.map(d=>`<button class="${d.g.id===sel?'on':''}" style="--lc:${esc(d.g.col||'')}" onclick="ctx.g='${jsq(d.g.id)}';render()">${esc(d.g.e||'📘')} ${esc(d.g.n)}</button>`).join('')}</div>`+D.filter(d=>d.g.id===sel).map(d=>{
  const by={};d.ex.forEach(x=>(by[x.t]=by[x.t]||[]).push(x));
  return Object.keys(by).map(t=>`<div class="secT">${esc(t)}<span class="ln"></span></div><div class="card sf">${by[t].map(sxRow).join('')}</div>`).join('')+
  (d.mats.length?`<div class="secT">${T('sx.cours','📚 Sujets de chaque cours')}<span class="ln"></span></div><div class="card sf">${d.mats.map(id=>{const m=MATI[id],n=sujets(id).length;return `<div class="li" onclick="S.lastMat='${jsq(id)}';save();go('sujets',{id:'${jsq(id)}'})"><span class="em">${esc(m.emo)}</span><span class="tx"><b>${esc(m.title)}</b><small>${T('sx.suj','{s} sujets type examen · {n} questions',{s:n,n:(QBM[id]||[]).length})}</small></span><span class="go">›</span></div>`}).join('')}</div>`:'')}).join('')});

/* ---------- 18. RÉVISER LES FORMULES, PAR MATIÈRE ET PAR CHAPITRE ---------- */
function fmChs(){const m=MATI.xformules;if(!m)return[];return(m.ch||[]).map((c,i)=>{const p=String(c).split(' · ');return{i,mat:p[0],ch:p.slice(1).join(' · ')||p[0],n:(QBM.xformules||[]).filter(q=>q.c===i).length}})}
function fmMats(){const o={};fmChs().forEach(c=>(o[c.mat]=o[c.mat]||[]).push(c));return o}
B('home.formules','Réviser les formules (par matière)',()=>{const F=fmMats(),ks=Object.keys(F);if(!ks.length)return'';const nf=(cardsOf('xformules')||[]).length;
 return `<div class="card sf"><h3>${T('fm.h','🧮 Réviser les formules')}</h3><div class="muted small">${T('fm.sub','{n} formules et scores, classés par matière puis par chapitre, avec exercices corrigés.',{n:nf})}</div>
 <div class="glchips">${ks.map(k=>`<button onclick="go('formules',{m:'${jsq(k)}'})">${esc(k)} <small>${F[k].length} ch.</small></button>`).join('')}</div></div>`});
SCREENS.formules={n:'Réviser les formules',hdr:()=>miniHeader(T('fm.small','🧮 Réviser les formules'),T('fm.title','Par matière et par chapitre')),blocks:['formules.main']};
B('formules.main','Formules par matière',()=>{const F=fmMats(),ks=Object.keys(F);if(!ks.length)return `<div class="empty">${T('fm.none','Bientôt disponible.')}</div>`;const sel=F[ctx.m]?ctx.m:ks[0];
 return `<div class="glchips sxtabs">${ks.map(k=>`<button class="${k===sel?'on':''}" onclick="ctx.m='${jsq(k)}';render()">${esc(k)}</button>`).join('')}</div><div class="card sf">${F[sel].map(c=>`<div class="li" onclick="go('formch',{id:'xformules',c:${c.i},m:'${jsq(sel)}'})"><span class="em">🧮</span><span class="tx"><b>${esc(c.ch)}</b><small>${T('fm.n','{f} formule(s) · {n} exercice(s)',{f:(cardsOf('xformules')||[]).filter(k=>k.c===c.i).length,n:c.n})}</small></span><span class="go">›</span></div>`).join('')}</div>
 <button class="btn coral" onclick="startQuiz('xformules',QBM.xformules.filter(q=>(MATI.xformules.ch[q.c]||'').startsWith('${jsq(sel)} · ')).map(q=>q.id),'${jsq(Tx('fm.all','Formules · {m}',{m:sel}))}','chap')">${T('fm.train','✍️ M’entraîner sur toutes les formules de {m}',{m:esc(sel)})}</button>`});
SCREENS.formch={n:'Formules d’un chapitre',ctx:1,hdr:()=>{const p=String((MATI.xformules.ch||[])[ctx.c]||'').split(' · ');return miniHeader(T('fm.small','🧮 Réviser les formules')+' · '+esc(p[0]),esc(p.slice(1).join(' · ')))},blocks:['formch.main']};
B('formch.main','Formules du chapitre',()=>{const c=ctx.c,h=((DATA.course||{}).xformules||[])[c]||'',ids=(QBM.xformules||[]).filter(q=>q.c===c).map(q=>q.id),lb=chName('xformules',c);
 return `${ids.length?`<button class="btn" onclick="startQuiz('xformules',QBM.xformules.filter(q=>q.c===${c}).map(q=>q.id),'${jsq(lb)}','chap')">${T('fm.go','✍️ M’entraîner : {n} exercice(s) corrigé(s)',{n:ids.length})}</button>`:''}<div class="card sf crtx fmtx">${h||`<div class="empty">${T('fm.load','Chargement…')}</div>`}</div>`});

/* ---------- 19. GLOSSAIRE PAR MATIÈRE, SELON LA FILIÈRE ---------- */
let GLQ='',GLALL=false;
function glossAll(){const x=XD.__gloss;return(x&&x.course&&x.course.gl)||null}
function glossLoad(){if(glossAll())return Promise.resolve(glossAll());const p=(typeof ensureX==='function')?ensureX('__gloss'):Promise.resolve();return p.then(()=>glossAll())}
function glossN(){return(XD.__gloss&&XD.__gloss.n)||{}}
function glossMats(all){const n=glossN();return MAT.filter(m=>n[m.id]&&!m.off&&(all||!S.fil||(m.fil||[]).includes(S.fil)))}
function filName(){const f=FIL&&FIL[S.fil];return f?(f.n||f.name||f.short||S.fil):(S.fil||'')}
B('home.gloss','Glossaire (par matière, selon ta filière)',()=>{const n=glossN(),L=glossMats(false);if(!L.length)return'';const tot=L.reduce((a,m)=>a+n[m.id],0);
 return `<div class="card sf glh"><h3>${T('gl.h','🔤 Glossaire')}</h3><div class="muted small">${T('gl.sub2','{n} termes expliqués · {m} matières de ta filière {f}',{n:tot,m:L.length,f:esc(filName())})}</div>
 <div class="search" onclick="GLQ='';go('gloss',{})" style="margin-top:10px">🔍<input class="srch" readonly placeholder="${esc(Tx('gl.ph','Chercher un mot (ex. : anémie, Glasgow…)'))}"></div>
 <div class="glchips">${L.map(m=>`<button style="--lc:${esc(m.col)}" onclick="GLQ='';go('gloss',{id:'${jsq(m.id)}'})">${esc(m.emo)} ${esc(m.short)} <small>${n[m.id]}</small></button>`).join('')}</div></div>`});
SCREENS.gloss={n:'Glossaire',hdr:()=>{const m=ctx.id&&MATI[ctx.id];return miniHeader(T('gl.small','🔤 Glossaire'),m?esc(m.emo+' '+m.short):(GLALL?T('gl.all','Toutes les filières'):T('gl.fil','Filière {f}',{f:esc(filName())})))},blocks:['gloss.main']};
B('gloss.main','Termes et définitions',()=>`<div class="search glsearch">🔍<input class="srch" id="glIn" placeholder="${esc(Tx('gl.ph','Chercher un mot (ex. : anémie, Glasgow…)'))}" value="${esc(GLQ)}" autocomplete="off"></div>${ctx.id?'':`<div class="seg" style="margin-bottom:10px"><button class="${GLALL?'':'on'}" onclick="GLALL=false;render()">${T('gl.mine2','Ma filière ({f})',{f:esc(S.fil||'')})}</button><button class="${GLALL?'on':''}" onclick="GLALL=true;render()">${T('gl.every','Toutes les filières')}</button></div>`}<div id="glOut"><div class="empty">${T('gl.load','Chargement du glossaire…')}</div></div>`,{after:()=>{const i=$('#glIn');if(i)i.oninput=()=>{GLQ=i.value;glossDraw()};glossLoad().then(glossDraw)}});
function glossDraw(){const o=$('#glOut');if(!o)return;const G=glossAll();if(!G){o.innerHTML=`<div class="empty">${T('gl.err','Glossaire indisponible pour le moment (connexion ?).')}</div>`;return}
 const mid=ctx.id&&G[ctx.id]?ctx.id:'',q=nrm(GLQ||''),n=glossN(),scope=mid?[mid]:glossMats(GLALL).map(m=>m.id);
 if(!mid&&!q){const ids=new Set(scope);o.innerHTML=groups().map(g=>{const L=[].concat(...g.subs.map(s=>s.mats)).filter(id=>ids.has(id));return L.length?`<div class="glgh">${esc((g.e||'')+' '+g.n)}</div><div class="glchips glm">${L.map(id=>{const m=MATI[id];return `<button style="--lc:${esc(m.col)}" onclick="go('gloss',{id:'${jsq(id)}'})">${esc(m.emo)} ${esc(m.short)} <small>${n[id]}</small></button>`}).join('')}</div>`:''}).join('');return}
 let L=[];scope.forEach(k=>(G[k]||[]).forEach(e=>{if(!q||nrm(e[0]).includes(q)||(q.length>3&&nrm(e[1]).includes(q)))L.push([e[0],e[1],k])}));
 const rk=e=>{const t=nrm(e[0]);return t.startsWith(q)?0:t.includes(q)?1:2};if(q)L.sort((a,b)=>rk(a)-rk(b)||a[0].localeCompare(b[0],'fr'));else L.sort((a,b)=>a[0].localeCompare(b[0],'fr'));
 if(!L.length){o.innerHTML=`<div class="empty">${T('gl.none','Aucun terme trouvé.')}</div>`;return}
 const lt=e=>(nrm(e[0])[0]||'#').toUpperCase(),letters=[...new Set(L.map(lt))];let cur='',h='';const max=600;
 L.slice(0,max).forEach(e=>{const l=lt(e);if(!q&&l!==cur){cur=l;h+=`<div class="gll" id="gl-${l}">${l}</div>`}h+=`<div class="gli"><b>${esc(e[0])}</b>${!mid?`<small>${esc((MATI[e[2]]||{}).short||'')}</small>`:''}<span>${esc(e[1])}</span></div>`});
 o.innerHTML=(!q&&letters.length>3?`<div class="glk">${letters.map(l=>`<button onclick="var t=document.getElementById('gl-${l}');t&&t.scrollIntoView({block:'start',behavior:'smooth'})">${l}</button>`).join('')}</div>`:'')+`<div class="muted small" style="margin:4px 2px 8px">${T('gl.count','{n} terme(s)',{n:L.length})}${L.length>max?' · '+T('gl.more','affine ta recherche pour voir la suite'):''}</div><div class="card sf glbox">${h}</div>`}

/* ---------- 20. PLACE DES NOUVELLES RUBRIQUES SUR L'ACCUEIL ---------- */
(function(){const H=SCREENS.home.blocks;const ins=(id,after)=>{if(H.includes(id))return;const i=H.indexOf(after);H.splice(i<0?H.length:i+1,0,id)};ins('home.sujexam','home.de');ins('home.formules','home.sujexam');if(!H.includes('home.gloss')){const i=H.indexOf('home.commu');H.splice(i<0?H.length:i,0,'home.gloss')}})();
const _blkMigrate1=blkMigrate;blkMigrate=function(){_blkMigrate1();if((E.blkv||0)===3&&E.layout){const L=E.layout.home;if(Array.isArray(L)){const ins=(id,after)=>{if(L.some(b=>b.id===id))return;const i=L.findIndex(b=>b.id===after);L.splice(i<0?L.length:i+1,0,{id,inst:id})};ins('home.sujexam','home.de');ins('home.formules','home.sujexam');if(!L.some(b=>b.id==='home.gloss')){const i=L.findIndex(b=>b.id==='home.commu');L.splice(i<0?L.length:i,0,{id:'home.gloss',inst:'home.gloss'})}}E.blkv=4}};

/* ---------- 21. AUCUN ÉDITEUR CHEZ LES ÉTUDIANTS : l'éditeur propre à certaines applis intégrées est retiré ---------- */
function stripAppEditor(t){if(!t)return t;const cut=(s,open,closeRx)=>{const i=s.indexOf(open);if(i<0)return s;closeRx.lastIndex=i+open.length;const m=closeRx.exec(s);return m?s.slice(0,i)+s.slice(m.index+m[0].length):s};
 let o=t;for(let k=0;k<3;k++){const b=o;o=cut(o,'<script id="ed-js">',/<%?\/script>/g);o=cut(o,'<style id="ed-css">',/<%?\/style>/g);if(o===b)break}
 /* ceinture et bretelles : si un éditeur subsiste, il ne peut pas démarrer */
 return o.replace(/<head([^>]*)>/i,'<head$1><script>try{Object.defineProperty(window,"PORTAIL_EDITOR",{get:function(){return undefined},set:function(){},configurable:false})}catch(e){}<'+'/script>')}
const _appSource0=appSource;appSource=async function(m){const h=await _appSource0.apply(this,arguments);return(h&&RO)?stripAppEditor(h):h};

/* ---------- 22. QUESTIONS SUR SCHÉMA : l'image s'affiche avec la question ---------- */
function qiAfter(){let q=null;if(VIEW==='quiz'&&typeof QZ!=='undefined'&&QZ&&QZ.idx<QZ.ids.length)q=curQ();else if(VIEW==='exam'&&typeof EX!=='undefined'&&EX)q=QI[EX.ids[EX.idx]];
 if(!q||!q.qi||q.img==null)return;const qq=$('#app .qq');if(!qq||$('#app .qifig'))return;const src=imgSrc(q.img);if(!src)return;
 qq.insertAdjacentHTML('afterend',`<figure class="xfig qifig"><img loading="lazy" decoding="async" src="${src}" alt="" loading="eager" onclick="zoomImg('${jsq(String(q.img))}','')"></figure>`);$$('#app .xbox .xfig').forEach(f=>f.remove())}

/* ---------- 23. FICHE MATIÈRE : ce que l'appli complète propose en plus apparaît sous « Faire les quiz » ---------- */
const FICHE_LINKS=[{mid:'xmvkq5cba',k:'prep',pre:'Santé infantile · '},{mid:'xmvkq66ok',k:'prep',pre:'Santé publique · '},{mid:'xmvkq66ok',k:'form',m:'Santé publique'},{mid:'chir',k:'form',m:'Chirurgie'},{mid:'xmvkq5gqn',k:'chap',rx:/exercices corrig/i}];
function prepChs(pre){const m=MATI.xprepade;return m?(m.ch||[]).map((c,i)=>({c:String(c),i})).filter(x=>x.c.startsWith(pre)):[]}
function ficheLinks(mid){const out=[];FICHE_LINKS.filter(l=>l.mid===mid).forEach(l=>{
 if(l.k==='prep'){const L=prepChs(l.pre);if(!L.length)return;const n=(QBM.xprepade||[]).filter(q=>L.some(x=>x.i===q.c)).length;out.push(actBtn(`go('prepmat',{id:'${jsq(mid)}'})`,'star','🎓',T('fx.prep','Prépa examen D.E'),T('fx.prep.s','{n} questions d’examen corrigées avec le cours · {s} séries',{n,s:L.length})))}
 if(l.k==='form'){const F=fmMats()[l.m];if(!F)return;out.push(actBtn(`go('formules',{m:'${jsq(l.m)}'})`,'calc','🧮',T('fx.form','Réviser les formules'),T('fx.form.s','{n} chapitre(s) · formules, scores et exercices corrigés',{n:F.length})))}
 if(l.k==='chap'){const c=chIdx(mid,l.rx);if(c<0)return;out.push(actBtn(`go('dech',{id:'${jsq(mid)}',c:${c}})`,'edit','📝',esc(chName(mid,c)),T('fx.chap.s','{n} questions corrigées',{n:(QBM[mid]||[]).filter(q=>q.c===c).length})))}});return out}
function actBtn(on,ic,em,t,s){return `<button class="act sf" onclick="${on}"><span class="dot"><span>${ico(ic,em)}</span></span><span><b>${t}</b><small>${s}</small></span><span class="arr">›</span></button>`}
const _matAct1=BLK['matiere.actions'].html;BLK['matiere.actions'].html=function(){const h=_matAct1.apply(this,arguments),mid=ctx.id,add=ficheLinks(mid);if(!add.length)return h;
 const parts=h.split(/(?=<button class="act)/);const i=parts.findIndex(p=>/go\('sujets'/.test(p));parts.splice(i<0?0:i+1,0,...add);return parts.join('')};
SCREENS.prepmat={n:'Prépa examen D.E (matière)',ctx:1,hdr:()=>{const m=matOf(ctx.id);return miniHeader(T('pm.small','🎓 Prépa examen D.E'),esc(m.emo+' '+m.short))},blocks:['prepmat.main']};
B('prepmat.main','Séries de la prépa D.E',()=>{const l=FICHE_LINKS.find(x=>x.mid===ctx.id&&x.k==='prep');const L=l?prepChs(l.pre):[];if(!L.length)return `<div class="empty">${T('fm.none','Bientôt disponible.')}</div>`;
 const ids=(QBM.xprepade||[]).filter(q=>L.some(x=>x.i===q.c)).map(q=>q.id),lb=Tx('pm.lbl','Prépa D.E · {m}',{m:matOf(ctx.id).short});
 return `<div class="card sf"><div class="muted small">${T('pm.sub','{n} questions d’examen, corrigées et justifiées avec le cours.',{n:ids.length})}</div></div>
 <button class="btn coral" onclick="startTimed('xprepade',shuffle(${JSON.stringify(ids).replace(/"/g,'&quot;')}).slice(0,40),'${jsq(lb)}')">${T('pm.blanc','⏱️ Examen blanc · 40 questions')}</button>
 <div class="card sf">${L.map(x=>{const n=(QBM.xprepade||[]).filter(q=>q.c===x.i),d=n.filter(q=>S.qs[q.id]).length;return `<div class="li" onclick="go('dech',{id:'xprepade',c:${x.i}})"><span class="em">🎓</span><span class="tx"><b>${esc(x.c.slice(l.pre.length))}</b><small>${T('sx.n','{n} questions · {d} déjà faites',{n:n.length,d})}</small></span><span class="go">›</span></div>`}).join('')}</div>`});
function chIdx(mid,rx){return((MATI[mid]||{}).ch||[]).findIndex(c=>rx.test(c))}

/* ---------- 24. SUJETS TYPE EXAMEN : totaux par matière et sujets classés par antenne ---------- */
function sxTot(d){const ex=d.ex.length,exq=d.ex.reduce((a,x)=>a+x.n,0),cs=d.mats.reduce((a,id)=>a+sujets(id).length,0),cq=d.mats.reduce((a,id)=>a+(QBM[id]||[]).length,0);return{s:ex+cs,q:exq+cq}}
function sxAnt(x){const nm=String(x.name);if(x.k==='prep')return{a:Tx('sx.a.prep','Prépa D.E corrigée'),l:nm.split(' · ').pop()};if(x.k==='exo')return{a:Tx('sx.a.exo','Évaluations INFAS'),l:nm};
 if(/^J DE PRÉPARATION/i.test(nm)){const p=nm.split(' · ');return{a:Tx('sx.a.j','Préparation D.E (J)'),l:p.slice(1).join(' · ')}}
 const p=nm.split(' · '),h=p[0],ss=h.match(/\(([^)]*)\)/);const a=h.replace(/\s*\([^)]*\)\s*/,'').trim();return{a:a.toLowerCase().replace(/(^|[\s'’-])(\p{L})/gu,(m,s,c)=>s+c.toUpperCase()),l:ss?ss[1]:Tx('sx.s1','Session 1')}}
B('home.sujexam','Sujets type examen (par matière)',()=>{const D=sxDomains();if(!D.length)return'';
 return `<div class="card sf"><h3>${T('sx.h','📝 Sujets type examen')}</h3><div class="muted small">${T('sx.sub2','Classés par matière, puis par antenne.')}</div>
 <div class="sxgrid">${D.map(d=>{const t=sxTot(d);return `<button class="sxm" style="--lc:${esc(d.g.col||'')}" onclick="go('sujexam',{g:'${jsq(d.g.id)}'})"><span class="sxe">${esc(d.g.e||'📘')}</span><b>${esc(d.g.n)}</b><small>${T('sx.tot','{s} sujets · {q} questions',{s:t.s,q:t.q})}</small></button>`}).join('')}</div></div>`});
B('sujexam.main','Sujets par matière',()=>{const D=sxDomains();if(!D.length)return `<div class="empty">${T('sx.none','Aucun sujet pour ta filière pour le moment.')}</div>`;const sel=ctx.g&&D.find(d=>d.g.id===ctx.g)?ctx.g:D[0].g.id,d=D.find(x=>x.g.id===sel),tt=sxTot(d);
 const by={};d.ex.forEach(x=>{const a=sxAnt(x);(by[a.a]=by[a.a]||[]).push(Object.assign({lab:a.l},x))});
 const row=x=>{const st=(QBM[x.mid]||[]).filter(q=>q.c===x.c),dn=st.filter(q=>S.qs[q.id]).length;return `<div class="li" onclick="go('dech',{id:'${jsq(x.mid)}',c:${x.c}})"><span class="em">${x.k==='nat'?'🏛️':x.k==='prep'?'🎓':'📝'}</span><span class="tx"><b>${esc(x.lab)}</b><small>${T('sx.n','{n} questions · {d} déjà faites',{n:x.n,d:dn})}</small></span><span class="go">›</span></div>`};
 return `<div class="glchips sxtabs">${D.map(x=>`<button class="${x.g.id===sel?'on':''}" style="--lc:${esc(x.g.col||'')}" onclick="ctx.g='${jsq(x.g.id)}';render()">${esc(x.g.e||'📘')} ${esc(x.g.n)}</button>`).join('')}</div>
 <div class="card sf sxsum"><b>${esc((d.g.e||'')+' '+d.g.n)}</b><span>${T('sx.tot','{s} sujets · {q} questions',{s:tt.s,q:tt.q})}</span></div>`+
 Object.keys(by).map(a=>{const L=by[a],nq=L.reduce((s,x)=>s+x.n,0);return `<div class="secT">📍 ${esc(a)}<span class="ln"></span><small class="sxc">${T('sx.ant','{s} sujet(s) · {q} questions',{s:L.length,q:nq})}</small></div><div class="card sf${L.every(x=>x.k==='nat')?' sxrow2':''}">${L.map(row).join('')}</div>`}).join('')+
 (d.mats.length?`<div class="secT">${T('sx.cours','📚 Sujets de chaque cours')}<span class="ln"></span></div><div class="card sf">${d.mats.map(id=>{const m=MATI[id],n=sujets(id).length;return `<div class="li" onclick="S.lastMat='${jsq(id)}';save();go('sujets',{id:'${jsq(id)}'})"><span class="em">${esc(m.emo)}</span><span class="tx"><b>${esc(m.title)}</b><small>${T('sx.suj','{s} sujets type examen · {n} questions',{s:n,n:(QBM[id]||[]).length})}</small></span><span class="go">›</span></div>`}).join('')}</div>`:'')});

/* ---------- 25. ACCUEIL : plus de bouton « Examen blanc chronométré » ---------- */
['html','oneui'].forEach(k=>{const f=BLK['home.de']&&BLK['home.de'][k];if(!f)return;BLK['home.de'][k]=function(){return String(f.apply(this,arguments)).replace(/<button[^>]*onclick="examBlanc\(40\)"[\s\S]*?<\/button>/,'')}});

/* ---------- 26. RECHERCHE AUSSI DANS LES APPLICATIONS COMPLÈTES ---------- */
let AXL=null,AXR=[],AXQ='';
function axShow(el,i){const x=AXR[i];if(!x)return;const nx=el.nextElementSibling;if(nx&&nx.classList.contains('gsd')){nx.remove();return}const d=document.createElement('div');d.className='gsd';d.innerHTML=`<div class="ra" style="white-space:pre-line">${esc(x.full)}</div><button class="btn light" onclick="gsClose();axOpen('${jsq(x.mid)}','${jsq(AXQ)}')">${esc(Tx('gs.axgo','📱 Ouvrir l’application complète'))}</button>`;el.after(d)}
function axAll(){const x=XD.__appsx;return(x&&x.course&&x.course.ix)||null}
function axLoad(){if(axAll())return Promise.resolve(axAll());if(typeof ensureX!=='function')return Promise.resolve(null);return AXL||(AXL=ensureX('__appsx').then(()=>axAll()))}
function axSearch(W){const A=axAll();if(!A)return[];const out=[],mine=new Set(myMats().map(m=>m.id));Object.keys(A).forEach(src=>{const m=MAT.find(z=>z.src===src&&!z.rub)||MATI[src];if(!m||!mine.has(m.id))return;let n=0;
 A[src].forEach((t,ti)=>{if(n>=15)return;const k=nrm(t);if(W.every(w=>k.includes(w))){const i=k.indexOf(W[0]),raw=String(t);n++;out.push({mid:m.id,src,ti,full:raw,t:raw.length>220?raw.slice(Math.max(0,Math.round(i*raw.length/Math.max(1,k.length))-80)).slice(0,220)+'…':raw})}})});return out}
const _gsRun0=gsRun;gsRun=function(){_gsRun0.apply(this,arguments);const v=nrm(($('#gsQ')||{}).value||''),box=$('#gsR');if(!box||v.length<3||!(GSK==='all'||GSK==='ch'))return;const W=v.split(' ').filter(Boolean);
 const draw=()=>{if(nrm(($('#gsQ')||{}).value||'')!==v)return;let z=$('#gsAx');if(z)z.remove();const R=axSearch(W);AXR=R;AXQ=v;z=document.createElement('div');z.id='gsAx';
  z.innerHTML=R.length?`<div class="secT" style="margin-top:12px">${T('gs.ax','📱 Dans les applications complètes ({n})',{n:R.length})}<span class="ln"></span></div>`+R.slice(0,40).map((x,i)=>{const m=matOf(x.mid);return `<button class="gsi" onclick="axShow(this,${i})"><span class="gse">📱</span><span class="gst"><small style="color:${esc(m.col)}">${esc(m.emo+' '+m.short)} · ${esc(Tx('gs.axo','appli complète'))}</small><span>${esc(x.t)}</span></span></button>`}).join(''):'';
  if(R.length){const em=box.querySelector('.empty');if(em)em.remove();box.appendChild(z)}};
 if(axAll())draw();else{const w=document.createElement('div');w.id='gsAx';w.className='muted small';w.style.padding='10px 4px';w.textContent=Tx('gs.axl','Recherche dans les applications complètes…');box.appendChild(w);axLoad().then(draw)}};
let axOpen=function(mid,q){window.__axQ=q;VSTACK=[];go('appview',{id:mid})};
/* dans l'appli complète : le mot cherché est surligné et affiché */
const _appExtra1=appExtra;appExtra=function(m,src){const r=_appExtra1(m,src);if(window.__axQ){const q=String(window.__axQ);window.__axQ=null;
 r.js+='<script>(function(Q){var tries=0;function nm(s){return String(s).toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"")}function go(){tries++;var w=document.createTreeWalker(document.body,4),n,q=nm(Q).split(" ")[0];while(n=w.nextNode()){if(n.parentElement&&n.parentElement.offsetParent!==null&&nm(n.nodeValue).indexOf(q)>-1){var p=n.parentElement;p.style.background="#FFE08A";p.style.borderRadius="6px";p.scrollIntoView({block:"center"});return}}if(tries<8)setTimeout(go,500)}document.addEventListener("DOMContentLoaded",function(){setTimeout(go,600)})})('+JSON.stringify(q).replace(/</g,'\\u003c')+')<'+'/script>'}return r};
/* préchargement de l'index quand on ouvre la recherche (bonne connexion) */
const _gsOpen0=gsOpen;gsOpen=function(){_gsOpen0.apply(this,arguments);try{if(fastNet())axLoad()}catch(e){}};

/* ---------- 27. « BIENTÔT DISPONIBLE » (réglé dans l'éditeur) ---------- */
function soonMat(id){const m=MATI[id];return!!(m&&m.soon)}
function soonKey(k){return!!(E.soonk&&E.soonk[k])}
function soonPop(){askRI(Tx('soon.msg','⏳ Bientôt disponible — ce contenu arrive très vite !'),()=>{},Tx('soon.ok','D’accord'),Tx('soon.no','Fermer'))}
function soonBlocked(){return RO||!EDITMODE}
const _openMat0=openMat;openMat=function(id){if(soonMat(id)&&soonBlocked()){soonPop();return}return _openMat0.apply(this,arguments)};
const _go0=go;go=function(v,c){c=c||{};if(soonBlocked()&&c.id&&soonMat(c.id)&&v!=='matiere'){soonPop();return}if(soonBlocked()&&v==='dech'&&c.id!=null&&soonKey('ch:'+c.id+':'+c.c)){soonPop();return}return _go0.apply(this,arguments)};
function soonAfter(){const ed=!RO&&EDITMODE;
 $$('#app [onclick]').forEach(el=>{if(el.closest('.ed-tb,.ed-panel'))return;const oc=el.getAttribute('onclick')||'';let m=oc.match(/(?:openMat|openDE)\('([^']+)'|go\('(?:matiere|sujets|appview|prepmat)',\{id:'([^']+)'/);let on=false;
  if(m&&soonMat(m[1]||m[2]))on=true;const d=oc.match(/go\('dech',\{id:'([^']+)',c:(\d+)/);if(d&&soonKey('ch:'+d[1]+':'+d[2]))on=true;
  el.classList.toggle('soon',on);if(on&&!el.querySelector('.soonb')){const tg=el.querySelector('.tx,.ou-tx,.gst')||el;tg.insertAdjacentHTML('beforeend',`<span class="soonb">${esc(Tx('soon.b','⏳ Bientôt disponible'))}</span>`)}
  if(ed&&d&&!el.querySelector(':scope > .soont'))el.insertAdjacentHTML('beforeend',`<span class="soont" title="Bientôt disponible" onclick="event.stopPropagation();soonToggle('ch:${d[1]}:${d[2]}')">⏳</span>`)});
 /* blocs entiers marqués « bientôt » */
 const sc=SCREENS[VIEW]?VIEW:'home',L=layoutOf(sc);$$('#app section.blk').forEach(sec=>{const b=L.find(x=>x.inst===sec.dataset.inst);const on=!!(b&&b.soon);sec.classList.toggle('soonblk',on);
  if(on&&!sec.querySelector(':scope > .soonov'))sec.insertAdjacentHTML('beforeend',`<div class="soonov"><span>${esc(Tx('soon.b','⏳ Bientôt disponible'))}</span></div>`);
  const tb=sec.querySelector(':scope > .ed-tb');if(ed&&tb&&!tb.querySelector('.ed-soon')){const bt=document.createElement('button');bt.className='ed-soon';bt.title='Bientôt disponible';bt.textContent=on?'⏳✓':'⏳';bt.onclick=e=>{e.stopPropagation();soonBlock(sc,sec.dataset.inst)};tb.appendChild(bt)}})}
document.addEventListener('click',e=>{if(!soonBlocked())return;const s=e.target.closest&&e.target.closest('.soonblk,.soon');if(s&&!e.target.closest('.ed-tb')){e.preventDefault();e.stopPropagation();soonPop()}},true);
function soonToggle(k){E.soonk=E.soonk||{};if(E.soonk[k])delete E.soonk[k];else E.soonk[k]=1;try{window.PORTAIL_EDITOR.commit('Bientôt disponible : '+k)}catch(e){}render()}
function soonBlock(sc,inst){if(!E.layout)E.layout={};if(!Array.isArray(E.layout[sc]))E.layout[sc]=layoutOf(sc).map(b=>Object.assign({},b));const b=E.layout[sc].find(x=>x.inst===inst);if(!b)return;b.soon=!b.soon;if(!b.soon)delete b.soon;try{window.PORTAIL_EDITOR.commit('Bloc bientôt disponible')}catch(e){}render()}
function soonMatToggle(id){E.content=E.content||{};E.content.mat=E.content.mat||{};const o=E.content.mat[id]=E.content.mat[id]||{};o.soon=!o.soon;if(!o.soon)delete o.soon;try{window.PORTAIL_EDITOR.commit('Matière bientôt disponible')}catch(e){}applyContent();render()}

/* ---------- 28. IMAGES DE COUVERTURE (cours, sujets) : compressées dans l'éditeur, publiées en fichiers séparés ---------- */
function coverOf(k){const v=E.covers&&E.covers[k];return v||''}
function coverPick(k){const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>{const f=i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const W=Math.min(900,im.width),c=document.createElement('canvas');c.width=W;c.height=Math.round(im.height*W/im.width);c.getContext('2d').drawImage(im,0,0,c.width,c.height);let u=c.toDataURL('image/webp',.72);if(!/^data:image\/webp/.test(u))u=c.toDataURL('image/jpeg',.72);
  E.covers=E.covers||{};E.covers[k]=u;try{window.PORTAIL_EDITOR.commit('Image de couverture')}catch(e){}toast(Tx('cv.ok','🖼️ Couverture ajoutée ({n} Ko)',{n:Math.round(u.length*.75/1024)}));render()};im.src=r.result};r.readAsDataURL(f)};i.click()}
function coverDel(k){if(E.covers){delete E.covers[k];if(E.coverOpt)delete E.coverOpt[k];try{window.PORTAIL_EDITOR.commit('Couverture retirée')}catch(e){}render()}}
function coverEd(k){if(RO||!EDITMODE)return'';const o=cvOpt(k),jk=jsq(k);return `<div class="cved"><button onclick="event.stopPropagation();coverPick('${jk}')">🖼️ ${coverOf(k)?esc(Tx('cv.chg','Changer la couverture')):esc(Tx('cv.add','Ajouter une couverture'))}</button>${coverOf(k)?`<button title="${esc(Tx('cv.del','Retirer la couverture'))}" onclick="event.stopPropagation();coverDel('${jk}')">✕</button>`+
 `<label class="cvsz" onclick="event.stopPropagation()">📏 ${esc(Tx('cv.size','Taille'))} <input type="range" min="60" max="520" step="10" value="${o.h}" oninput="cvApercu('${jk}',this.value)" onchange="cvRegle('${jk}',{h:+this.value})"> <b class="cvszv">${o.h} px</b></label>`+
 `<button onclick="event.stopPropagation();cvRegle('${jk}',{fit:'${o.fit==='contain'?'cover':'contain'}'})">${o.fit==='contain'?'⬛ '+esc(Tx('cv.fill','Remplir le cadre')):'🖼️ '+esc(Tx('cv.whole','Image entière'))}</button>`:''}</div>`}
/* taille (hauteur en px) et ajustement de chaque couverture : E.coverOpt[clé] = {h, fit:'cover'|'contain'} */
function cvOpt(k){const o=(E.coverOpt&&E.coverOpt[k])||{};return{h:o.h||220,fit:o.fit==='contain'?'contain':'cover',set:!!o.h}}
function cvBan(k){const cv=coverOf(k);if(!cv)return'';const o=cvOpt(k);return `<div class="cvban" data-cvk="${esc(k)}"${o.fit==='contain'?' style="background:var(--card)"':''}><img loading="lazy" decoding="async" src="${cv}" alt="" loading="lazy" style="height:${o.h}px;max-height:none;object-fit:${o.fit}"></div>`}
function cvApercu(k,h){$$('.cvban').forEach(b=>{if(b.dataset.cvk===k){const i=b.querySelector('img');if(i)i.style.height=h+'px'}});$$('.cvszv').forEach(x=>{if(x.closest('.cved')&&x.previousElementSibling&&x.previousElementSibling.getAttribute('oninput').includes("'"+k+"'"))x.textContent=h+' px'})}
function cvRegle(k,o){E.coverOpt=E.coverOpt||{};E.coverOpt[k]=Object.assign({},E.coverOpt[k]||{},o);try{window.PORTAIL_EDITOR.commit('Couverture : taille / ajustement')}catch(e){}render()}
/* fiche matière : bannière + réglages de l'éditeur */
const _mBadge0=BLK['matiere.badge'].html;BLK['matiere.badge'].html=function(){const h=_mBadge0.apply(this,arguments),mid=ctx.id,cv=coverOf('mat:'+mid);
 const ed=(!RO&&EDITMODE)?`<div class="cved">${coverEd('mat:'+mid).replace(/^<div class="cved">|<\/div>$/g,'')}<button onclick="soonMatToggle('${jsq(mid)}')">${soonMat(mid)?'⏳✓ '+esc(Tx('soon.on','Bientôt disponible (activé)')):'⏳ '+esc(Tx('soon.set','Marquer « Bientôt disponible »'))}</button></div>`:'';
 return cvBan('mat:'+mid)+ed+h};
/* écran d'un sujet D.E / d'une série : bannière */
const _dech0=BLK['dech.main'].html;BLK['dech.main'].html=function(){const k='ch:'+ctx.id+':'+ctx.c;return cvBan(k)+coverEd(k)+_dech0.apply(this,arguments)};
/* vignettes dans les listes et les tuiles */
function coverAfter(){$$('#app [onclick]').forEach(el=>{if(el.dataset.cv||el.closest('.ed-tb'))return;const oc=el.getAttribute('onclick')||'';let k='';let m=oc.match(/(?:openMat|openDE)\('([^']+)'/);if(m)k='mat:'+m[1];const d=oc.match(/go\('dech',\{id:'([^']+)',c:(\d+)/);if(d)k='ch:'+d[1]+':'+d[2];const sj=oc.match(/startSujet\('([^']+)',(\d+)\)/);if(sj)k=sujCvKey(sj[1],+sj[2]);const pp=oc.match(/startFil\('([^']+)',plusOf\('[^']+'\)\.prep\.sujets\[(\d+)\]/);if(pp)k='prep:'+pp[1]+':'+pp[2];const cv=k&&coverOf(k);if(!cv)return;el.dataset.cv=1;
 if(el.classList.contains('suj')){el.insertAdjacentHTML('afterbegin',`<img class="cvsuj" src="${cv}" alt="" loading="lazy">`);return}const em=el.querySelector('.em,.e,.ou-ic,.sxe');if(em){em.classList.add('cvth');em.innerHTML=`<img loading="lazy" decoding="async" src="${cv}" alt="" loading="lazy">`}else el.insertAdjacentHTML('afterbegin',`<img class="cvth2" src="${cv}" alt="" loading="lazy">`)})}

/* ---------- 29. CORRECTION NATIONALE : même apparence que Révision INFAS, antennes regroupées, J par matière, sans profil ---------- */
function corrPatch(){var J='j-preparation-de';function city(n){return String(n).replace(/\s*\([^)]*\)\s*/,'').trim()}function sess(n){var m=String(n).match(/session\s*(\d+)/i)||String(n).match(/\bS(\d+)\s*:/);return m?+m[1]:1}function yr(n){var m=String(n).match(/\bS\d+\s*:\s*(20\d\d)\b/);return m?+m[1]:2023+sess(n)}
 function sortA(){var A=QUIZ_DATA.antennes,first={};A.forEach(function(a,i){var c=city(a.name);if(!(c in first))first[c]=i});A.sort(function(x,y){if(x.slug===J)return -1;if(y.slug===J)return 1;var cx=city(x.name),cy=city(y.name);return cx===cy?sess(x.name)-sess(y.name):first[cx]-first[cy]})}
 try{var _rb=rebuildData;rebuildData=function(){_rb.apply(this,arguments);sortA();buildIndex()};sortA();buildIndex()}catch(e){}
 /* liste des antennes : sessions 1 et 2 d'une même antenne dans la même carte ; J classé par matière */
 function fixList(){var L=document.getElementById('antennes-list');if(!L||L.dataset.ri===String(L.childElementCount))return;var cards=[].slice.call(L.querySelectorAll('.antenne-card'));var byIdx=QUIZ_DATA.antennes;var prev=null,prevA=null;
  cards.forEach(function(card,i){var a=byIdx[i];if(!a)return;var body=card.querySelector('.antenne-body');
   if(a.slug===J){var rows=[].slice.call(body.querySelectorAll('.sujet-row'));var mats=[];a.sujets.forEach(function(s,k){var m=s.matiere||'Autres';if(mats.indexOf(m)<0)mats.push(m)});body.innerHTML='';mats.forEach(function(m){var h=document.createElement('div');h.className='ri-subh';h.textContent='J · '+m;body.appendChild(h);a.sujets.forEach(function(s,k){if((s.matiere||'Autres')===m&&rows[k])body.appendChild(rows[k])})});prev=null;return}
   if(prev&&city(prevA.name)===city(a.name)){var pb=prev.querySelector('.antenne-body');if(!pb.querySelector('.ri-subh')){var h1=document.createElement('div');h1.className='ri-subh';h1.textContent='Sujets '+yr(prevA.name);pb.insertBefore(h1,pb.firstChild)}
    var h2=document.createElement('div');h2.className='ri-subh';h2.textContent='Sujets '+yr(a.name);pb.appendChild(h2);[].slice.call(body.children).forEach(function(r){pb.appendChild(r)});
    var nS=prev.__ns=(prev.__ns||prevA.sujets.length)+a.sujets.length,nQ=prev.__nq=(prev.__nq||prevA.count)+a.count;var ys=prev.__ys=(prev.__ys||[yr(prevA.name)]).concat(yr(a.name));var mt=prev.querySelector('.ant-meta');if(mt)mt.textContent='Sujets '+ys.join(', ')+' · '+nS+' sujets · '+nQ+' questions';var nm=prev.querySelector('.ant-name');if(nm)nm.textContent=city(prevA.name);card.remove();return}
   prev=card;prevA=a});L.dataset.ri=String(L.childElementCount)}
 /* configuration : une session choisie → toutes ses questions (pas de choix du nombre) ; filtre « non traitées » */
 /* Préparation D.E (J) présentée comme les Examens blancs : matières puis années (année d'un sujet J : s.annee, sinon l'année écrite dans son nom, sinon 2026) */
 /* anciens J (sujets natifs et prépa d'octobre-novembre) : 2025 ; J1 / J2 ajoutés en novembre 2026 : annee 2026 dans leur paquet */
 function jYear(s){if(s.annee)return +s.annee;return 2025}
 function jMat(s){return s.matiere||'Autres'}
 try{var _gfj=getFilteredPool;getFilteredPool=function(){var p=_gfj.apply(this,arguments);if(cfgState&&cfgState.mode==='j'&&cfgState.jyear){var JA=QUIZ_DATA.antennes.find(function(a){return a.slug===J});var Y={};(JA?JA.sujets:[]).forEach(function(s){Y[s.slug]=jYear(s)});p=p.filter(function(q){return Y[q._sujetSlug]===cfgState.jyear})}return p}}catch(e){}
 function jRender(){var $=function(i){return document.getElementById(i)};var JA=QUIZ_DATA.antennes.find(function(a){return a.slug===J});var lab=$('cfg-ant-card')&&$('cfg-ant-card').querySelector('.config-label');
  if(cfgState.mode!=='j'||!JA){if(lab&&lab.firstChild&&lab.firstChild.nodeType===3)lab.firstChild.nodeValue='Antenne ';return}
  var E=function(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var ICON={'Médecine':'🩺','Chirurgie':'🔪','Pédiatrie':'👶','Santé publique':'🌍'},ORD=['Médecine','Chirurgie','Pédiatrie','Santé publique','Gynéco-obstétrique','SSR / PF'];
  var oi=function(m){var i=ORD.indexOf(m);return i<0?99:i};
  var SS=JA.sujets.filter(function(s){return s.count});
  var MO={janvier:'janv.',février:'févr.',mars:'mars',avril:'avr.',mai:'mai',juin:'juin',juillet:'juil.',août:'août',septembre:'sept.',octobre:'oct.',novembre:'nov.',décembre:'déc.'},MN=Object.keys(MO);
  var info=function(s){var nm=String(s.name||''),p=nm.split(' · ').slice(1).join(' · ');var d=p.match(/du\s+(\d{1,2})\s+([a-zéû]+)\s+(20\d\d)/i);
   if(d){var mi=MN.indexOf(d[2].toLowerCase());return{l:d[1]+' '+(MO[d[2].toLowerCase()]||d[2]),k:(mi<0?0:mi+1)*100+(+d[1]),sub:''}}
   p=p.replace(/^Prépa D\.E\s*·\s*/i,'');var t=p.split(' — '),n=t[0].match(/(\d+)/);var pre=/^J(\d+)/.exec(nm);return{l:(pre?'J'+pre[1]+' · ':'')+t[0],k:-1000+(n?+n[1]:0)+(pre?+pre[1]*10:0),sub:t.slice(1).join(' — ')}};
  /* cartes et titres comme les Examens blancs */
  $('cfg-j-card').style.display='none';$('cfg-mat-card').style.display='';$('cfg-ant-card').style.display='';
  /* matières */
  var M={},keys=[];SS.forEach(function(s){var m=jMat(s);if(!M[m]){M[m]={n:0,q:0};keys.push(m)}M[m].n++;M[m].q+=s.count});keys.sort(function(x,y){return oi(x)-oi(y)||x.localeCompare(y)});
  if(cfgState.jmat&&!M[cfgState.jmat])cfgState.jmat='';
  var mg=$('cfg-mat');mg.innerHTML='';var tot=0;
  var tile=function(name,ic,meta,on,fn,cls){var d=document.createElement('div');d.className='mat-tile'+(on?' on':'')+(cls?' '+cls:'');d.innerHTML='<span class="mi">'+ic+'</span><span class="mt"><div class="mn">'+E(name)+'</div><div class="mc">'+meta+'</div></span>';d.onclick=fn;mg.appendChild(d)};
  keys.forEach(function(m){tot+=M[m].q;tile(m,ICON[m]||'📘',M[m].n+' sujet'+(M[m].n>1?'s':'')+' · '+M[m].q+' q.',cfgState.jmat===m,function(){cfgState.jmat=m;cfgState.sujetSlug='all';cfgState.jyear=0;renderConfig()})});
  tile('Toutes les matières','📚',tot+' questions',!cfgState.jmat,function(){cfgState.jmat='';cfgState.sujetSlug='all';cfgState.jyear=0;renderConfig()},'all');
  /* années de la matière choisie → ses sujets */
  if(lab&&lab.firstChild&&lab.firstChild.nodeType===3)lab.firstChild.nodeValue='Année ';
  $('cfg-ant-hint').textContent=cfgState.jmat?'· '+cfgState.jmat:'· toutes les matières';
  var L=SS.filter(function(s){return !cfgState.jmat||jMat(s)===cfgState.jmat});
  var YS=[];L.forEach(function(s){var y=jYear(s);if(YS.indexOf(y)<0)YS.push(y)});YS.sort(function(a,b){return b-a});
  /* J identiques : chaque J de J1 à J10 a sa case ; un J sans sujet propre ouvre le sujet identique (« identique au J1 ») */
  var VJ={},VY=0,IDN={};if(cfgState.jmat){var own=function(s){var m=/Prépa D\.E J(\d+)\b/.exec(s.name||'');return m?+m[1]:0},OWN={},PAR={},pc=function(s){var m=/Prépa D\.E J\d+\s*(\([^)]*\))/.exec(s.name||'');return m?m[1]:''};
   L.forEach(function(s){var n=own(s);if(n){OWN[n]=1;if(!VY)VY=jYear(s);var p=pc(s);if(p)PAR[p]=(PAR[p]||0)+1}});
   var P0=Object.keys(PAR).sort(function(a,b){return PAR[b]-PAR[a]})[0]||'';
   L.slice().sort(function(a,b){return (own(a)||99)-(own(b)||99)}).forEach(function(s){var nm=String(s.name||''),g=[],m=/((?:J\d+(?:\s*,\s*|\s+et\s+))+J\d+)\s+identiques?\b/i.exec(nm),m2=/identique au J(\d+)\b/i.exec(nm);
    if(m)g=m[1].match(/\d+/g).map(Number);else if(m2)g=[+m2[1]];var o=own(s);var gm=Math.min.apply(0,g.filter(function(n){return OWN[n]}));if(o&&g.length&&gm<o)IDN[s.slug]='J'+gm;
    g.forEach(function(n){if(n<1||n>10||OWN[n]||VJ[n]||n===o)return;VJ[n]={virt:1,n:n,src:s,lab:'Prépa D.E J'+n+(pc(s)||P0?' '+(pc(s)||P0):''),ident:o?'J'+o:info(s).l}})})}
  var jlab=function(s){return s.virt?s.lab:String(info(s).l).replace(/\s*·\s*(?:(?:J\d+(?:\s*,\s*|\s+et\s+))+J\d+\s+identiques?|identique au J\d+)\s*$/i,'')};
  if(cfgState.jyear&&YS.indexOf(cfgState.jyear)<0)cfgState.jyear=0;
  if(cfgState.sujetSlug!=='all'&&!L.some(function(s){return s.slug===cfgState.sujetSlug}))cfgState.sujetSlug='all';
  var aw=$('cfg-antennes');aw.innerHTML='';
  var all=document.createElement('div');all.className='chip'+(cfgState.sujetSlug==='all'&&!cfgState.jyear?' active':'');all.textContent='Toutes';all.onclick=function(){cfgState.sujetSlug='all';cfgState.jyear=0;renderConfig()};aw.appendChild(all);
  YS.forEach(function(y){var ys=L.filter(function(s){return jYear(s)===y});var nr=ys.length,nq=ys.reduce(function(t,s){return t+s.count},0);
   if(y===VY)Object.keys(VJ).forEach(function(n){ys.push(VJ[n])});
   var kk=function(s){return s.virt?-1000+s.n:info(s).k},mm=function(s){return jMat(s.virt?s.src:s)};ys.sort(function(a,b){return oi(mm(a))-oi(mm(b))||kk(a)-kk(b)});
   var jn=ys.map(function(s){return s.virt?s.n:(/Prépa D\.E J(\d+)\b/.exec(s.name||'')||[])[1]}),tousJ=Object.keys(VJ).length&&jn.every(function(x){return x}),js=jn.map(Number);
   var box=document.createElement('div');box.className='ri-jyear';
   var h=document.createElement('div');h.className='ri-jyh'+(cfgState.jyear===y&&cfgState.sujetSlug==='all'?' on':'');h.innerHTML='<span class="ri-antc">'+y+'</span><span class="chip-count">'+(tousJ&&y===VY?'J'+Math.min.apply(0,js)+' à J'+Math.max.apply(0,js)+' · '+ys.length+' J':nr+' sujet'+(nr>1?'s':'')+' · '+nq+' Q')+'</span>';
   h.onclick=function(){cfgState.jyear=y;cfgState.sujetSlug='all';renderConfig()};box.appendChild(h);
   var g=document.createElement('div');g.className='ri-jgrid';
   ys.forEach(function(s0){var v=s0.virt,s=v?s0.src:s0,f=info(s),sy=jYear(s);var c=document.createElement('div');c.className='chip'+(cfgState.sujetSlug===s.slug&&(cfgState.jvirt||0)===(v?s0.n:0)?' active':'');c.title=v?s0.lab+' · identique au '+s0.ident:s.name;
    var sub=v?'':(cfgState.jmat?f.sub:((ICON[jMat(s)]||'📘')+' '+jMat(s)));
    var idt=v?s0.ident:IDN[s.slug];c.innerHTML='<span class="ri-jl">'+E(jlab(s0))+(idt?'<br><span class="ri-ident" style="color:#d62828;font-weight:800">identique au '+E(idt)+'</span>':'')+'</span>'+(sub?'<span class="ri-js">'+E(sub)+'</span>':'')+'<span class="chip-count">'+s.count+' Q</span>';
    c.dataset.suj=s.slug;c.dataset.y=sy;if(v)c.dataset.jv=s0.n;c.onclick=function(){cfgState.sujetSlug=s.slug;cfgState.jyear=sy;cfgState.jvirt=v?s0.n:0;renderConfig()};g.appendChild(c)});
   box.appendChild(g);aw.appendChild(box)})}
 try{var _gf=getFilteredPool;getFilteredPool=function(){var p=_gf.apply(this,arguments);if(cfgState&&cfgState.unseen)p=p.filter(function(q){return statusOf(q.id)==='unseen'});return p}}catch(e){}
 try{var _rc=renderConfig;renderConfig=function(){if(cfgState)cfgState.allAnt=true;_rc.apply(this,arguments);var $=function(i){return document.getElementById(i)};
  var aw=$('cfg-antennes');if(aw){[].slice.call(aw.querySelectorAll('.chip.more')).forEach(function(c){c.remove()});[].slice.call(aw.children).forEach(function(c){var tn=null;for(var k=0;k<c.childNodes.length;k++)if(c.childNodes[k].nodeType===3&&c.childNodes[k].nodeValue.trim()){tn=c.childNodes[k];break}if(!tn)return;var t=tn.nodeValue.trim();if(t==='Toutes')return;var cty=city(t),ss=sess(t);var nmc=cty.charAt(0)+cty.slice(1).toLowerCase();tn.nodeValue=String(yr(t));c.dataset.city=nmc;c.dataset.s=ss});var SS=[].slice.call(aw.children).map(function(c){return +c.dataset.s||0}).filter(function(x,i,a){return x&&a.indexOf(x)===i}).sort(function(x,y){return x-y});if(!SS.length)SS=[1];
   var rows={},order=[];[].slice.call(aw.children).forEach(function(c){if(!c.dataset.city)return;var k=c.dataset.city;if(!rows[k]){rows[k]=document.createElement('div');rows[k].className='ri-antrow';rows[k].style.gridTemplateColumns='minmax(0,1.1fr)'+' minmax(0,1fr)'.repeat(SS.length);if(SS.length>2)rows[k].classList.add('ri-3');rows[k].innerHTML='<span class="ri-antc">'+k+'</span>'+SS.map(function(){return '<span class="ri-ants"></span>'}).join('');order.push(k)}var slot=rows[k].querySelectorAll('.ri-ants')[Math.max(0,SS.indexOf(+c.dataset.s))];slot.appendChild(c)});order.forEach(function(k){aw.appendChild(rows[k])})}
  jRender();
  var one=(cfgState.antenneSlug&&cfgState.antenneSlug!=='all'&&cfgState.antenneSlug!==J)||(cfgState.mode==='j'&&cfgState.sujetSlug&&cfgState.sujetSlug!=='all');
  var cc=$('cfg-count-presets');var card=cc&&cc.closest('.config-card');var pool=getFilteredPool();
  if(card)card.style.display=one?'none':'';if(one){cfgState.count=pool.length;cfgState.countAll=true;var s=$('sum-session');if(s)s.textContent=pool.length;var av=$('sum-available');if(av)av.textContent=pool.length}
  var u=$('ri-unseen');if(!u){u=document.createElement('div');u.id='ri-unseen';u.className='config-card';var m=$('cfg-mode');m.parentNode.insertBefore(u,m.nextSibling)}
  var nu=_gf().filter(function(q){return statusOf(q.id)==='unseen'}).length;u.innerHTML='<label class="ri-unseen"><input type="checkbox" '+(cfgState.unseen?'checked':'')+'> 🆕 Seulement les questions pas encore traitées <b>'+nu+'</b></label>';u.querySelector('input').onchange=function(e){cfgState.unseen=e.target.checked;renderConfig()}}}catch(e){}
 var ub=document.getElementById('btn-start-unseen');if(ub){var nb=ub.cloneNode(true);ub.parentNode.replaceChild(nb,ub);nb.addEventListener('click',function(){if(nb.classList.contains('disabled'))return;openConfigWith({});cfgState.unseen=true;renderConfig()})}
 document.querySelectorAll('[id="btn-start-unseen"]').forEach(function(x){if(x!==document.getElementById('btn-start-unseen')){var c=x.cloneNode(true);x.parentNode.replaceChild(c,x);c.addEventListener('click',function(){openConfigWith({});cfgState.unseen=true;renderConfig()})}});
 /* un seul clic : matière → l'écran descend aux années (J) / antennes (examens blancs) ; sujet d'une année (J) ou
    antenne · année (examens blancs) → la session s'ouvre tout de suite, avec toutes ses questions (« Toutes » : sélection seulement) */
 document.addEventListener('click',function(e){var t=e.target;if(!t||!t.closest)return;
  if(t.closest('#cfg-mat .mat-tile')){setTimeout(function(){var c=document.getElementById('cfg-ant-card');if(c&&c.offsetParent!==null)c.scrollIntoView({behavior:'smooth',block:'start'})},80);return}
  var ch=t.closest('#cfg-antennes .chip');if(ch&&!ch.classList.contains('more')&&String(ch.textContent).trim()!=='Toutes'){setTimeout(function(){var b=document.getElementById('btn-start-session');if(b&&!b.disabled)b.click()},80)}},true);
 /* « Aller à ce sujet » (fin de compo) : Configurer la session, bon mode, bonne matière, la pastille du sujet repérée (elle s'ouvre d'un toucher) */
(function(){var busy=0;function nz(s){return String(s||'').replace(/[\s­-]+/g,'').toLowerCase()}
 function va(){var P=window.parent,V=P&&P.__riVaSujet;if(!V||busy||typeof openConfigWith!=='function'||typeof cfgState==='undefined'||!document.getElementById('cfg-mat'))return;
  busy=1;P.__riVaSujet=null;var p=String(V.t||'').split(' · '),j=p[0]==='J'&&p.length>2,mat=nz(j?p[1]:p[0]);
  try{openConfigWith({})}catch(e){}cfgState.mode=j?'j':'mat';cfgState.sujetSlug='all';cfgState.antenneSlug='all';cfgState.unseen=false;if(j){cfgState.jmat='';cfgState.jyear=0}renderConfig();
  var tl=[].slice.call(document.querySelectorAll('#cfg-mat .mat-tile')).find(function(x){var b=x.querySelector('.mn,b,strong');return nz(b?b.textContent:x.textContent.split('\n')[0])===mat})||[].slice.call(document.querySelectorAll('#cfg-mat .mat-tile')).find(function(x){return nz(x.textContent).indexOf(mat)===0});
  if(tl)tl.click();
  var W={};(V.ids||[]).forEach(function(i){W[i]=1});var nW=Object.keys(W).length;
  function raz(){cfgState.antenneSlug='all';if(j){cfgState.sujetSlug='all';cfgState.jyear=0}renderConfig()}
  function chips(){return [].slice.call(document.querySelectorAll('#cfg-antennes .chip')).filter(function(c){return !c.classList.contains('more')&&String(c.textContent).trim()!=='Toutes'})}
  raz();var L=chips(),best=-1,bs=0,i=0,got=null;P.__riSonde=function(ids){got=ids};
  function fin(){raz();var c=chips()[best];function tire(){var sc=c||document.getElementById('cfg-ant-card');if(sc)sc.scrollIntoView({behavior:'smooth',block:c?'center':'start'})}
   if(c){c.click();setTimeout(function(){P.__riSonde=null;busy=0;c=(c.isConnected?c:document.querySelector('#cfg-antennes .chip.active'))||c;var K=nz(c.textContent),row=c.closest('.ri-antrow'),KR=row?nz(row.textContent.split('\n')[0]):'',stop=0;var mk=function(){if(stop)return;[].slice.call(document.querySelectorAll('#cfg-antennes .chip')).forEach(function(x){var r=x.closest('.ri-antrow');var on=nz(x.textContent)===K&&(!KR||(r&&nz(r.textContent.split('\n')[0])===KR));if(on!==x.classList.contains('ri-va'))x.classList.toggle('ri-va',on)})};mk();var iv=setInterval(mk,300);var off=function(){stop=1;clearInterval(iv);document.removeEventListener('pointerdown',off,true);[].slice.call(document.querySelectorAll('.chip.ri-va')).forEach(function(x){x.classList.remove('ri-va')})};setTimeout(function(){document.addEventListener('pointerdown',off,true)},300);setTimeout(off,120000);tire()},400)}else{P.__riSonde=null;busy=0;tire()}}
  (function suite(){if(i>=L.length||bs===1){fin();return}raz();var c=chips()[i];if(!c){fin();return}got=null;c.click();setTimeout(function(){if(got&&nW){var n=0,u={};got.forEach(function(x){u[x]=1});Object.keys(u).forEach(function(x){if(W[x])n++});var s=n/(Object.keys(u).length+nW-n);if(s>bs&&s>=.5){bs=s;best=i}}i++;suite()},220)})()}
 setInterval(va,400);
 var st=document.createElement('style');st.textContent='@keyframes riVa{0%,100%{box-shadow:0 0 0 0 rgba(232,119,46,.0)}50%{box-shadow:0 0 0 5px rgba(232,119,46,.55)}}.chip.ri-va{animation:riVa 1s ease 6;outline:2px solid #E8772E;outline-offset:1px}';(document.head||document.documentElement).appendChild(st)})();
/* énoncé de cas de l'écran d'origine (« Étude de cas ») : vrais tableaux et images, comme dans le portail */
(function(){function fx(){var P=window.parent,cn=document.getElementById('case-note');if(!cn||!P||!P.riCasHTML)return;var d=cn.querySelector('.cn-data');if(!d||d.getAttribute('data-ri')===d.textContent.length+'')return;
  var li=d.querySelectorAll('li'),L=li.length?[].map.call(li,function(x){return x.textContent}):[d.textContent];var s=L.join('\n');
  if(s.indexOf('|')<0&&s.indexOf('[[')<0)return;d.innerHTML=P.riCasHTML(s,'xmvkq4zed');d.setAttribute('data-ri',d.textContent.length+'')}
 new MutationObserver(fx).observe(document.documentElement,{childList:true,subtree:true});setTimeout(fx,500)})();
/* plus de profil dans cette appli (le grade et les couleurs sont ceux de Révision INFAS) */
 function noProfile(){var b=document.querySelector('#bnav button[data-go="profile"]');if(b)b.remove()}
 var st=document.createElement('style');st.textContent='html,body{-webkit-tap-highlight-color:transparent;touch-action:manipulation}.mat-tile,.chip,.ri-antc,.ri-js,#cfg-mode button,.config-card button{-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;transition:transform .12s ease,background-color .15s ease,border-color .15s ease}.mat-tile:active,.chip:active,.ri-antc:active,.ri-js:active,#cfg-mode button:active{transform:scale(.97)}.lq-h .t{font-size:18px!important;letter-spacing:.03em!important}.lq-h .n{font-size:12.5px!important}#cfg-antennes{display:flex!important;flex-direction:column!important;gap:5px!important}#cfg-antennes>.chip{align-self:flex-start}.ri-antrow{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr) minmax(0,1fr);gap:6px;align-items:center}.ri-ants{min-width:0}.ri-antc{font-weight:800;font-size:13.5px}.ri-ants .chip{width:100%!important;box-sizing:border-box!important;overflow:hidden;display:flex!important;justify-content:space-between!important;gap:4px;padding:6px 8px!important;font-size:12.5px!important;min-height:0!important;margin:0!important;white-space:nowrap}#cfg-antennes .chip-count{font-size:10.5px!important;padding:1px 5px!important}.ri-3 .ri-ants .chip{flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:2px!important;padding:5px 3px!important;white-space:normal!important;text-align:center}.ri-3 .ri-antc{font-size:12.5px}.ri-subh{font-weight:900;font-size:13px;text-transform:uppercase;letter-spacing:.4px;margin:12px 4px 4px;opacity:.85}.ri-jyear{display:flex;flex-direction:column;gap:6px;margin-top:4px}.ri-jyh{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 4px 2px;cursor:pointer;border-radius:10px}.ri-jyh.on .ri-antc::after{content:" ✓"}.ri-jgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.ri-jgrid .chip{width:100%!important;box-sizing:border-box!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:2px!important;padding:6px 4px!important;margin:0!important;min-height:0!important;text-align:center;white-space:normal!important;font-size:12.5px!important}.ri-jl{font-weight:800;line-height:1.2}.ri-js{font-size:10.5px;opacity:.75;line-height:1.2;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.ri-jgrid .chip-count{margin:0!important}@media(max-width:380px){.ri-jgrid{grid-template-columns:repeat(2,minmax(0,1fr))}}';document.head.appendChild(st);
 noProfile();fixList();setInterval(function(){noProfile();fixList()},500);try{renderHome()}catch(e){}}
function corrCss(){const t=palette(),cs=getComputedStyle(document.documentElement),v=n=>cs.getPropertyValue(n).trim();const card=v('--card')||'#fff',ink=v('--ink')||'#16231F',soft=v('--soft')||'#5E6E68',line=v('--line')||'#E1DDD2';
 return `.sig.top,.wrap>.sig,body>.sig,.sig-divider{display:none!important}
 body{background:${t.bg}!important}
 .masthead{background:linear-gradient(135deg,${t.h1},${t.h2})!important;border:0!important;border-radius:24px!important;box-shadow:0 10px 26px rgba(0,0,0,.16)!important;padding:20px 18px!important;text-align:left!important;color:#fff!important}
 .masthead svg{display:none!important}.masthead h1,.masthead h1 *{color:#fff!important;font-weight:900!important;letter-spacing:-.4px!important;text-align:left!important;-webkit-text-fill-color:#fff!important}
 .masthead .eyebrow{background:rgba(255,255,255,.16)!important;color:#fff!important;border:0!important}.masthead .sub{color:rgba(255,255,255,.9)!important;text-align:left!important}
 .tile,.global-progress,.config-card,.antenne-card,.q-card,.results-hero,.search-entry,.stat-card,.st-card,.gm-card,.day-card{background:${card}!important;border:1px solid ${line}!important;border-radius:22px!important;box-shadow:0 6px 22px rgba(0,0,0,.06)!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
 .tile::before,.tile::after,.antenne-card::before,.config-card::before{display:none!important}
 .scr-title{font-weight:900!important;letter-spacing:-.3px!important;color:${ink}!important}
 .ttl,.ant-name,.sj-name,.mn,.config-label{color:${ink}!important;font-weight:800!important;letter-spacing:normal!important;text-transform:none!important}
 .desc,.ant-meta,.sj-meta,.mc{color:${soft}!important}
 .tile .icon,.ant-icon{background:${t.acc}!important;color:#fff!important;border-radius:16px!important;border:0!important;box-shadow:none!important}
 .btn-primary{background:${t.h1}!important;color:#fff!important;border:0!important;border-radius:18px!important;box-shadow:none!important;font-weight:800!important}
 .mat-tile{border-radius:16px!important;background:${card}!important;border:1px solid ${line}!important}.mat-tile.on,.chip.active,.chip.on,.cfg-mode button.on,.count-presets .on{background:${t.h1}!important;color:#fff!important;border-color:${t.h1}!important}
 .mat-tile.on .mn,.mat-tile.on .mc{color:#fff!important}
 #cfg-antennes{display:flex!important;flex-direction:column!important;gap:5px!important}#cfg-antennes>.chip{align-self:flex-start}.ri-antrow{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr) minmax(0,1fr);gap:6px;align-items:center}.ri-ants{min-width:0}.ri-antc{font-weight:800;font-size:13.5px;color:${ink}}.ri-ants .chip{width:100%!important;box-sizing:border-box!important;overflow:hidden;display:flex!important;justify-content:space-between!important;gap:4px;padding:6px 8px!important;font-size:12.5px!important;min-height:0!important;margin:0!important;white-space:nowrap}#cfg-antennes .chip-count{font-size:10.5px!important;padding:1px 5px!important}
 .ri-subh{font-weight:900;font-size:13px;color:${t.h2};text-transform:uppercase;letter-spacing:.4px;margin:12px 4px 4px}
 .ri-jyear{display:flex;flex-direction:column;gap:6px;margin-top:4px}.ri-jyh{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 4px 2px;cursor:pointer;border-radius:10px}.ri-jyh.on .ri-antc::after{content:" ✓"}.ri-jgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.ri-jgrid .chip{width:100%!important;box-sizing:border-box!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:2px!important;padding:6px 4px!important;margin:0!important;min-height:0!important;text-align:center;white-space:normal!important;font-size:12.5px!important}.ri-jl{font-weight:800;line-height:1.2}.ri-js{font-size:10.5px;opacity:.75;line-height:1.2;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.ri-jgrid .chip-count{margin:0!important}@media(max-width:380px){.ri-jgrid{grid-template-columns:repeat(2,minmax(0,1fr))}}
 .ri-unseen{display:flex;gap:10px;align-items:center;font-weight:800;color:${ink}}.ri-unseen input{width:22px;height:22px;accent-color:${t.h1}}.ri-unseen b{margin-left:auto;color:${t.acc}}`}
const _appExtra2=appExtra;appExtra=function(m,src){const r=_appExtra2(m,src);if(/id="antennes-list"/.test(src)&&/function renderConfig/.test(src)){r.js+='<script>document.addEventListener("DOMContentLoaded",function(){setTimeout(function(){('+corrPatch.toString()+')()},0)})<'+'/script>';if(appUiOf(m.id)==='ri')r.css+=corrCss()}return r};

/* ---------- 30. PALETTES « Vert nuit » et « Bleu nuit » (reprises de la Correction nationale) ---------- */
(function(){const add=[{n:'Vert nuit (sombre)',h1:'#0d2216',h2:'#1c8f45',acc:'#ff8a3d',acc2:'#37e066',bg:'#050f09',card:'#0d2216',d:1},{n:'Bleu nuit (sombre)',h1:'#0d1a38',h2:'#2f6fe0',acc:'#ff8a3d',acc2:'#5b9bff',bg:'#060b18',card:'#0d1a38',d:1}];
 [PALETTES_DEF].concat(Array.isArray(META.palettes)&&META.palettes!==PALETTES_DEF?[META.palettes]:[]).forEach(L=>add.forEach(p=>{if(!L.some(x=>x.n===p.n))L.push(p)}))})();

/* ---------- 31. RECHERCHE → l'appli complète s'ouvre sur le passage ----------
   1) recherche de l'appli (route « search », champ de recherche…) ; 2) sinon on retrouve le chapitre qui contient le passage
   dans les données de l'appli et on ouvre sa page de cours ; le passage est surligné. */
function axFind(Q,CTX){var done=false;function nm(s){return String(s==null?'':s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/\s+/g,' ')}
 var W=nm(Q).split(' ').filter(function(w){return w.length>1}),q0=W.slice().sort(function(a,b){return b.length-a.length})[0]||'';
 function G(n){try{return(0,eval)(n)}catch(e){return undefined}}
 function vis(el){return el&&el.offsetParent!==null&&el.getClientRects().length}
 function hl(){var w=document.createTreeWalker(document.body,4),n,best=null;while(n=w.nextNode()){var p=n.parentElement;if(!p||!vis(p)||p.closest('script,style,input,textarea,#ri-axbar'))continue;if(nm(n.nodeValue).indexOf(q0)<0||/[«»]/.test(n.nodeValue)||/^(r(e|é)sultats?|aucun)/.test(nm(n.nodeValue).trim()))continue;var blk=p.closest('p,li,td,div,section,article')||p;if(W.every(function(x){return nm(blk.textContent).indexOf(x)>-1})&&!/aucun r(e|é)sultat|r(e|é)sultats? pour|«/.test(nm(blk.textContent).slice(0,80))&&!p.closest('input,header,.search,.srch,[class*=search]')){best=p;break}}
  if(best){best.style.background='#FFE08A';best.style.borderRadius='6px';best.style.boxShadow='0 0 0 3px #FFE08A';best.scrollIntoView({block:'center'});return best}return null}
 /* chapitre contenant le passage, retrouvé dans les données de l'appli */
 function findCh(){var roots=['DATA','D','__D','QUIZ_DATA','COURSE','PAGES','CH','CHAPTERS','SUMMARIES','PG'].map(function(k){return[k,G(k)]}).filter(function(x){return x[1]&&typeof x[1]==='object'});var seen=0,hit=null;
  function walk(o,stack,d){if(hit||d>7||++seen>400000)return;if(typeof o==='string'){if(o.length>15&&W.every(function(x){return nm(o).indexOf(x)>-1}))hit=stack.slice();return}if(!o||typeof o!=='object')return;
   if(Array.isArray(o)){for(var i=0;i<o.length&&!hit;i++)walk(o[i],stack.concat([[o,i]]),d+1)}else{for(var k in o){if(hit)break;walk(o[k],stack.concat([[o,k]]),d+1)}}}
  roots.forEach(function(r){if(!hit)walk(r[1],[[null,r[0]]],0)});if(!hit)return null;
  for(var i=hit.length-1;i>=0;i--){var o=hit[i][0];if(!o||Array.isArray(o))continue;var v=o.ch!=null?o.ch:o.c!=null?o.c:o.chapter!=null?o.chapter:o.chap!=null?o.chap:null;if(v!=null&&typeof v!=='object')return{ch:v,obj:o}}
  for(var j=hit.length-1;j>=0;j--){var k=hit[j][1];if(typeof k==='string'&&/^[A-Za-z]{0,3}\d+$/.test(k))return{ch:k}}return null}
 function tryRoutes(c){var go=G('go');if(typeof go!=='function')return false;var ch=c.ch,L=[['reader',{ch:ch}],['course',{ch:ch}],['chapter',{id:ch}],['read',{c:ch}],['chapter',{ch:ch}],['cours',{ch:ch}]];var i=0;
  (function next(){if(done)return;if(i>=L.length){return}var r=L[i++];try{go(r[0],r[1])}catch(e){}setTimeout(function(){if(hl()){done=true;return}next()},450)})();return true}
 function search(){var go=G('go'),os=G('openSearch'),rs=G('runSearch');if(typeof os==='function'&&typeof rs==='function'){os();var si=document.getElementById('search-input');if(si)si.value=Q;rs(Q);return}
  if(typeof go==='function'&&/search/.test(String(G('SCREENS')?Object.keys(G('SCREENS')):'')+' '+String(G('V')?Object.keys(G('V')):'')+' '+(document.documentElement.innerHTML.indexOf("go('search'")>-1||document.documentElement.innerHTML.indexOf('go("search"')>-1?'search':''))){try{go('search',{q:Q});return}catch(e){}}
  var ins=[].slice.call(document.querySelectorAll('input')).filter(function(i){return /search/.test(i.type)||/echerch|search|srch|^gs$|^q$|^sq$/i.test((i.placeholder||'')+' '+(i.id||'')+' '+(i.className||''))});var i=ins.filter(vis)[0]||ins[0];if(!i)return;
  i.focus();i.value=Q;['input','keyup','change'].forEach(function(t){i.dispatchEvent(new Event(t,{bubbles:true}))});i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',code:'Enter',keyCode:13,which:13,bubbles:true}));
  var ds=G('doSearch');if(typeof ds==='function'){try{ds(i)}catch(e){try{ds(Q)}catch(e2){}}}}
 function bar(){if(document.getElementById('ri-axbar'))return;var d=document.createElement('div');d.id='ri-axbar';d.style.cssText='position:fixed;left:8px;right:8px;top:8px;z-index:99999;background:#FFE08A;color:#3a2a00;border-radius:14px;padding:9px 12px;font:700 14px system-ui;box-shadow:0 6px 18px rgba(0,0,0,.2);display:flex;gap:8px;align-items:center';d.innerHTML='<span style="flex:1">🔎 « '+String(Q).replace(/[<&]/g,'')+' »</span><button style="border:0;background:#fff;border-radius:10px;padding:6px 10px;font-weight:800">✕</button>';d.querySelector('button').onclick=function(){d.remove()};document.body.appendChild(d);setTimeout(function(){d.remove()},9000)}
 function sheet(){if(done||!CTX||!CTX.t)return;done=true;var e=function(t){return String(t||'').replace(/[&<>]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})};var d=document.createElement('div');d.id='ri-axsheet';
  d.style.cssText='position:fixed;left:0;right:0;bottom:0;max-height:72vh;overflow:auto;z-index:99998;background:#fff;color:#16231F;border-radius:22px 22px 0 0;box-shadow:0 -10px 30px rgba(0,0,0,.25);padding:16px 16px 22px;font:16px/1.5 system-ui';
  d.innerHTML='<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px"><b style="flex:1">📍 Passage trouvé dans cette application</b><button style="border:0;background:#eef2f0;border-radius:10px;padding:7px 11px;font-weight:800">✕</button></div>'+(CTX.b||[]).map(function(t){return'<p style="opacity:.6;margin:6px 0">'+e(t)+'</p>'}).join('')+'<p style="background:#FFE08A;border-radius:10px;padding:8px 10px;margin:8px 0;font-weight:600">'+e(CTX.t)+'</p>'+(CTX.a||[]).map(function(t){return'<p style="opacity:.6;margin:6px 0">'+e(t)+'</p>'}).join('');
  d.querySelector('button').onclick=function(){d.remove()};document.body.appendChild(d)}
 setTimeout(function(){bar();if(hl()){done=true;return}var c=findCh();if(c&&tryRoutes(c)){setTimeout(function(){if(!done){if(hl())done=true;else sheet()}},3000);return}search();setTimeout(function(){if(hl())done=true;else sheet()},1300)},400)}
const _appExtra3=appExtra;appExtra=function(m,src){const r=_appExtra3(m,src);if(window.__axQ2){const o=window.__axQ2;window.__axQ2=null;r.js+='<script>document.addEventListener("DOMContentLoaded",function(){setTimeout(function(){('+axFind.toString()+')('+JSON.stringify(String(o.q)).replace(/</g,'\\u003c')+','+JSON.stringify(o.ctx||null).replace(/</g,'\\u003c')+')},300)})<'+'/script>'}return r};
axOpen=function(mid,q,ri){const x=AXR[ri],A=axAll();let ctx=null;if(x&&A&&A[x.src]){const L=A[x.src];ctx={b:L.slice(Math.max(0,x.ti-3),x.ti),t:L[x.ti],a:L.slice(x.ti+1,x.ti+4)}}window.__axQ2={q,ctx};window.__axQ=null;VSTACK=[];go('appview',{id:mid})};

/* ---------- 32. ÉDITION LOCALE : questions, flashcards, glossaire depuis l'écran où on les voit ; compte à rebours D.E ---------- */
function edOn(){return!RO&&EDITMODE}
function edCommit(l){try{window.PORTAIL_EDITOR.commit(l)}catch(e){}}
function edBox(title,fields,onOk,extra){let o=$('#riEd');if(o)o.remove();o=document.createElement('div');o.id='riEd';o.className='rkup';
 o.innerHTML=`<div class="rkbox riedbox" role="dialog"><div class="rkn" style="font-size:18px">${esc(title)}</div>${fields.map(f=>`<label class="riedl">${esc(f.l)}${f.t==='date'?`<input type="date" data-k="${f.k}" value="${esc(f.v||'')}">`:f.t==='line'?`<input data-k="${f.k}" value="${esc(f.v||'')}">`:`<textarea data-k="${f.k}" rows="${f.r||3}">${esc(f.v||'')}</textarea>`}</label>`).join('')}
 <div class="row2" style="width:100%;margin-top:6px"><button class="btn coral" id="riEdOk">${esc(Tx('ed.ok','Enregistrer'))}</button><button class="btn light" id="riEdNo">${esc(Tx('ask.n','Annuler'))}</button></div>${extra?`<button class="btn ghost" id="riEdX" style="margin-top:6px">${esc(extra.l)}</button>`:''}</div>`;
 document.body.appendChild(o);$('#riEdNo',o).onclick=()=>o.remove();$('#riEdOk',o).onclick=()=>{const v={};$$('[data-k]',o).forEach(i=>v[i.dataset.k]=i.value.trim());if(onOk(v)!==false)o.remove()};if(extra)$('#riEdX',o).onclick=()=>{o.remove();extra.f()}}
/* questions : bouton sur la question affichée (quiz, examen, notions à revoir) */
function qEdBtn(id){return `<button class="riedbtn" onclick="event.stopPropagation();riQEdit('${jsq(id)}')">✏️ ${esc(Tx('ed.q','Modifier cette question'))}</button>`}
function riQEdit(id){const q=QI[id];if(q&&window.PORTAIL_qForm)window.PORTAIL_qForm(q)}
/* flashcards : modifications, ajouts et suppressions gardés dans les réglages (E.content) */
const _cardsOf0=cardsOf;cardsOf=function(mid){const fresh=!CARDC[mid];const L=_cardsOf0.apply(this,arguments);if(fresh&&!L.__ed){const c=(E.content||{}),ed=c.cardEd||{},del=new Set(c.cardDel||[]),add=(c.cardAdd||{})[mid]||[];
 for(let i=L.length-1;i>=0;i--){const k=L[i];if(del.has(k.id)){L.splice(i,1);continue}if(ed[k.id])Object.assign(k,ed[k.id])}
 add.forEach((k,i)=>{const id=mid+'.a'+(k.k||i);if(!del.has(id))L.push(Object.assign({id,m:mid,c:0},k,ed[id]||{}))});L.__ed=1}return L};
function riCardEdit(id){const c=cardById(id);if(!c)return;edBox(Tx('ed.card','Modifier la flashcard'),[{k:'f',l:Tx('ed.f','Recto (question)'),v:c.f},{k:'b',l:Tx('ed.b','Verso (réponse)'),v:c.b,r:4}],v=>{if(!v.f||!v.b){toast(Tx('ed.empty','Recto et verso obligatoires'));return false}
 E.content.cardEd=E.content.cardEd||{};E.content.cardEd[id]={f:v.f,b:v.b};edCommit('Flashcard modifiée');recalc();render()},{l:'🗑 '+Tx('ed.del','Supprimer cette flashcard'),f:()=>askRI(Tx('ed.delq','Supprimer cette flashcard ?'),()=>{E.content.cardDel=(E.content.cardDel||[]).concat([id]);edCommit('Flashcard supprimée');recalc();render()},Tx('ed.del2','Supprimer'),Tx('ask.n','Annuler'))})}
function riCardAdd(mid,c){edBox(Tx('ed.cadd','Nouvelle flashcard'),[{k:'f',l:Tx('ed.f','Recto (question)')},{k:'b',l:Tx('ed.b','Verso (réponse)'),r:4}],v=>{if(!v.f||!v.b){toast(Tx('ed.empty','Recto et verso obligatoires'));return false}
 E.content.cardAdd=E.content.cardAdd||{};const L=E.content.cardAdd[mid]=E.content.cardAdd[mid]||[];L.push({k:Date.now().toString(36),c:c||0,f:v.f,b:v.b});edCommit('Flashcard ajoutée');recalc();render();toast(Tx('ed.cok','Flashcard ajoutée ✅'))})}
/* glossaire */
const _glossAll0=glossAll;glossAll=function(){const G=_glossAll0();if(!G)return G;const X=(E.content||{}).gl||{};if(G.__k===JSON.stringify(X).length)return G;
 if(!G.__orig){const O={};Object.keys(G).forEach(k=>{if(k.indexOf('__')&&Array.isArray(G[k]))O[k]=G[k].slice()});Object.defineProperty(G,'__orig',{value:O,configurable:true,enumerable:false})}
 Object.keys(G.__orig).concat(Object.keys(X)).forEach(mid=>{const o=G.__orig[mid]||[],x=X[mid]||{},del=new Set(x.del||[]),ed=x.ed||{};G[mid]=o.filter(e=>!del.has(e[0])).map(e=>ed[e[0]]||e).concat(x.add||[]).sort((a,b)=>a[0].localeCompare(b[0],'fr'))});
 Object.defineProperty(G,'__k',{value:JSON.stringify(X).length,configurable:true,enumerable:false});return G};
function glX(mid){E.content.gl=E.content.gl||{};return E.content.gl[mid]=E.content.gl[mid]||{}}
function riGlEdit(mid,t){const G=glossAll(),e=(G[mid]||[]).find(x=>x[0]===t);if(!e)return;edBox(Tx('ed.gl','Modifier le terme'),[{k:'t',l:Tx('ed.gt','Terme'),v:e[0],t:'line'},{k:'d',l:Tx('ed.gd','Définition'),v:e[1],r:4}],v=>{if(!v.t||!v.d)return false;const x=glX(mid);
 const add=(x.add||[]).findIndex(a=>a[0]===t);if(add>=0)x.add[add]=[v.t,v.d];else{x.ed=x.ed||{};x.ed[t]=[v.t,v.d]}edCommit('Glossaire modifié');glossDraw()},{l:'🗑 '+Tx('ed.gdel','Supprimer ce terme'),f:()=>{const x=glX(mid);const ai=(x.add||[]).findIndex(a=>a[0]===t);if(ai>=0)x.add.splice(ai,1);else x.del=(x.del||[]).concat([t]);edCommit('Terme supprimé');glossDraw()}})}
function riGlAdd(mid){edBox(Tx('ed.gadd','Nouveau terme du glossaire'),[{k:'t',l:Tx('ed.gt','Terme'),t:'line'},{k:'d',l:Tx('ed.gd','Définition'),r:4}],v=>{if(!v.t||!v.d)return false;const x=glX(mid);x.add=(x.add||[]).concat([[v.t,v.d]]);edCommit('Terme ajouté');glossDraw()})}
const _glossDraw0=glossDraw;glossDraw=function(){_glossDraw0.apply(this,arguments);if(!edOn())return;const o=$('#glOut');if(!o)return;const mid=ctx.id;
 if(mid&&!$('#glAdd'))o.insertAdjacentHTML('afterbegin',`<button class="btn coral" id="glAdd" onclick="riGlAdd('${jsq(mid)}')">＋ ${esc(Tx('ed.gadd2','Ajouter un terme'))}</button>`);
 if(mid)$$('.gli',o).forEach(el=>{if(el.querySelector('.riedbtn'))return;const t=el.querySelector('b').textContent;const b=document.createElement('button');b.className='riedbtn';b.textContent='✏️';b.onclick=()=>riGlEdit(mid,t);el.appendChild(b)})};
/* compte à rebours avant le D.E (date réglée dans l'éditeur) */
B('home.countdown','Compte à rebours D.E',()=>{const ed=edOn(),aux=(typeof S!=='undefined'&&S&&S.fil==='AUX')&&!ed;const c=aux?((RIC.cfg&&RIC.cfg.countdownAux)||{}):((E.content||{}).countdown||{});if(!c.d&&(!ed||aux))return'';   /* auxiliaires : date du tableau de bord › Auxiliaires */
 if(!c.d)return `<div class="card sf cdwn"><b>⏳ ${esc(Tx('cd.none','Compte à rebours D.E'))}</b><button class="btn light" onclick="riCdEdit()">${esc(Tx('cd.set','Choisir la date de l’examen'))}</button></div>`;
 const d=new Date(c.d+'T08:00:00'),n=Math.ceil((d-Date.now())/864e5);const ds=d.toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'});
 return `<div class="card sf cdwn"><div class="cdn">${n>0?'J-'+n:n===0?Tx('cd.today','C’est aujourd’hui !'):'✅'}</div><div><b>${esc(c.t||Tx('cd.t','Avant le D.E'))}</b><small>📅 ${esc(ds)}</small></div>${ed?`<button class="riedbtn" onclick="riCdEdit()">✏️</button>`:''}</div>`});
function riCdEdit(){const c=(E.content||{}).countdown||{};edBox(Tx('cd.h','Compte à rebours'),[{k:'t',l:Tx('cd.tl','Titre'),v:c.t||'Avant le D.E',t:'line'},{k:'d',l:Tx('cd.dl','Date'),v:c.d||'',t:'date'}],v=>{E.content.countdown=v.d?{t:v.t,d:v.d}:null;edCommit('Compte à rebours');render()})}
(function(){const H=SCREENS.home.blocks;if(!H.includes('home.countdown')){const i=H.indexOf('home.hello');H.splice(i<0?0:i+1,0,'home.countdown')}})();
const _blkMigrate2=blkMigrate;blkMigrate=function(){_blkMigrate2();if((E.blkv||0)===4&&E.layout){const L=E.layout.home;if(Array.isArray(L)&&!L.some(b=>b.id==='home.countdown')){const i=L.findIndex(b=>b.id==='home.hello');L.splice(i<0?0:i+1,0,{id:'home.countdown',inst:'home.countdown'})}E.blkv=5}};
/* boutons d'édition placés après l'affichage */
function edAfter(){if(!edOn())return;
 if(VIEW==='quiz'&&typeof QZ!=='undefined'&&QZ&&QZ.idx<QZ.ids.length){const q=curQ(),c=$('#app .qq');if(q&&c&&!$('#app .riedq'))c.insertAdjacentHTML('beforebegin',`<div class="riedq">${qEdBtn(q.id)}</div>`)}
 if(VIEW==='exam'&&typeof EX!=='undefined'&&EX){const q=QI[EX.ids[EX.idx]],c=$('#app .qq');if(q&&c&&!$('#app .riedq'))c.insertAdjacentHTML('beforebegin',`<div class="riedq">${qEdBtn(q.id)}</div>`)}
 if(VIEW==='flash'&&typeof FL!=='undefined'&&FL&&FL.i<FL.deck.length){const c=$('#app .fcard');if(c&&!$('#app .riedq'))c.insertAdjacentHTML('beforebegin',`<div class="riedq"><button class="riedbtn" onclick="riCardEdit('${jsq(FL.deck[FL.i])}')">✏️ ${esc(Tx('ed.card2','Modifier cette flashcard'))}</button><button class="riedbtn" onclick="riCardAdd('${jsq(FL.mid||'')}',(cardById('${jsq(FL.deck[FL.i])}')||{}).c)">＋ ${esc(Tx('ed.cadd2','Nouvelle flashcard'))}</button></div>`)}
 if(VIEW==='flashcfg'&&ctx&&ctx.id&&!$('#app .riedq'))$('#app').insertAdjacentHTML('afterbegin',`<div class="riedq"><button class="riedbtn" onclick="riCardAdd('${jsq(ctx.id)}',0)">＋ ${esc(Tx('ed.cadd2','Nouvelle flashcard'))}</button></div>`);
 if(VIEW==='diff')$$('#app details.dl').forEach(d=>{if(d.querySelector('.riedbtn'))return;const b=d.querySelector('[onclick*="togglePin"]');const m=b&&(b.getAttribute('onclick')||'').match(/togglePin\('([^']+)'/);if(m)d.insertAdjacentHTML('beforeend',qEdBtn(m[1]))})}

/* ---------- 33. PALETTES BLANC & NOIR / NOIR & BLANC + MODE JOUR / MODE NUIT ---------- */
(function(){const add=[{n:'Blanc & noir',h1:'#000000',h2:'#262626',acc:'#111111',acc2:'#6B6B6B',bg:'#FFFFFF',w:1},{n:'Noir & blanc (sombre)',h1:'#000000',h2:'#2A2A2A',acc:'#8A8A8A',acc2:'#E0E0E0',bg:'#000000',card:'#151515',d:1}];
 [PALETTES_DEF].concat(Array.isArray(META.palettes)&&META.palettes!==PALETTES_DEF?[META.palettes]:[]).forEach(L=>add.forEach(p=>{if(!L.some(x=>x.n===p.n))L.push(p)}))})();
const _palette0=palette;palette=function(){const t=_palette0.apply(this,arguments),m=S&&S.night;if(!t||!m)return t;
 if(m==='nuit'&&!t.d)return Object.assign({},t,{bg:mixc(t.h1,'#000000',.82),card:mixc(t.h2,'#121212',.84),d:1,w:0});
 if(m==='jour'&&t.d)return Object.assign({},t,{bg:'#F4F4F2',card:null,d:0,w:0});return t};
function setNight(v){S.night=v||null;save();applyLook();render()}
const _pText0=BLK['profile.text']&&BLK['profile.text'].html;if(_pText0)BLK['profile.text'].html=function(){const h=_pText0.apply(this,arguments),m=S.night||'';
 const seg=`<div class="lbl3">${T('nt.h','🌗 Mode d’affichage')}</div><div class="seg"><button class="${!m?'on':''}" onclick="setNight('')">${T('nt.a','🎨 Couleur choisie')}</button><button class="${m==='jour'?'on':''}" onclick="setNight('jour')">${T('nt.d','☀️ Jour')}</button><button class="${m==='nuit'?'on':''}" onclick="setNight('nuit')">${T('nt.n','🌙 Nuit')}</button></div>`;
 return h.replace(/<\/div>\s*$/,seg+'</div>')};

/* ---------- 34. RETOUR SANS QUESTION ---------- */
leaveApp=function(){{const a=$('#askRI');if(a){a.remove();return}}closeApp();if(VSTACK.length){back();return}VSTACK=[];PANE=false;go('home',{},false)};

/* ---------- 35. SUJETS D.E : « Tous les sujets prépa D.E » et « Réviser les formules » ouvrent leur contenu (plus d'écran vide) ---------- */
openDE=function(id){const m=MATI[id];if(m&&m.rub==='formules'){go('formules',{});return}if(m&&m.rub==='sujexam'){go('prepall',{});return}if(m&&m.src&&(window.__APPF?window.__APPF[m.src]:document.getElementById('app-src-'+m.src))){S.lastMat=id;save();VSTACK=[];go('appview',{id});return}openMat(id)};
SCREENS.prepall={n:'Tous les sujets prépa D.E',hdr:()=>miniHeader(T('pa.small','🎓 Sujets préparation D.E'),T('pa.title','Tous les sujets prépa D.E')),blocks:['prepall.main']};
B('prepall.main','Tous les sujets prépa D.E',()=>{const m=MATI.xprepade;if(!m)return `<div class="empty">${T('fm.none','Bientôt disponible.')}</div>`;const by={};(m.ch||[]).forEach((c,i)=>{const p=String(c).split(' · '),k=p[0];(by[k]=by[k]||[]).push({i,l:p.slice(1).join(' · ')||c})});
 return Object.keys(by).map(k=>{const L=by[k].filter(x=>chFilOk('xprepade',x.i)),ids=(QBM.xprepade||[]).filter(q=>L.some(x=>x.i===q.c)).map(q=>q.id);if(!L.length)return'';
  return `<div class="secT">🎓 ${esc(k)}<span class="ln"></span><small class="sxc">${T('pa.n','{s} séries · {q} questions',{s:L.length,q:ids.length})}</small></div><button class="btn coral" onclick="startTimed('xprepade',shuffle(QBM.xprepade.filter(q=>${JSON.stringify(L.map(x=>x.i))}.includes(q.c)).map(q=>q.id)).slice(0,40),'${jsq('Prépa D.E · '+k)}')">${T('pm.blanc','⏱️ Examen blanc · 40 questions')}</button><div class="card sf">${L.map(x=>{const n=(QBM.xprepade||[]).filter(q=>q.c===x.i);return `<div class="li" onclick="go('dech',{id:'xprepade',c:${x.i}})"><span class="em">🎓</span><span class="tx"><b>${esc(x.l)}</b><small>${T('sx.n','{n} questions · {d} déjà faites',{n:n.length,d:n.filter(q=>S.qs[q.id]).length})}</small></span><span class="go">›</span></div>`}).join('')}</div>`}).join('')});

/* ---------- 36. GLOSSAIRE COMPACT ---------- */
/* (styles dans plus.css : terme et définition sur la même ligne, marges réduites) */

/* ---------- 37. SUJETS ET COURS PAR FILIÈRE (réglable dans l'éditeur) ---------- */
function chFil(mid,c){return((E.content||{}).chFil||{})[mid+':'+c]||null}
function chFilOk(mid,c){const f=chFil(mid,c);return!f||!S.fil||(!RO&&EDITMODE)||f.includes(S.fil)}
function chFilCycle(mid,c){const F=DATA.filieres.filter(f=>!f.like).map(f=>f.id),cur=chFil(mid,c);let nx;if(!cur)nx=[F[0]];else{const i=F.indexOf(cur[0]);nx=cur.length===1&&i+1<F.length?[F[i+1]]:null}
 E.content.chFil=E.content.chFil||{};if(nx)E.content.chFil[mid+':'+c]=nx;else delete E.content.chFil[mid+':'+c];edCommit('Filière du sujet');render()}
function chFilLab(mid,c){const f=chFil(mid,c);return f?f.join('/'):Tx('cf.all','Toutes filières')}
const _sxDomains1=sxDomains;sxDomains=function(){return _sxDomains1().map(d=>Object.assign({},d,{ex:d.ex.filter(x=>chFilOk(x.mid,x.c))})).filter(d=>d.mats.length||d.ex.length)};
const _go1=go;go=function(v,c){c=c||{};if(v==='dech'&&c.id!=null&&!chFilOk(c.id,c.c)){toast(Tx('cf.no','Ce sujet n’est pas proposé pour ta filière.'));return}return _go1.apply(this,arguments)};
function filAfter(){if(!edOn())return;$$('#app [onclick*="go(\'dech\'"]').forEach(el=>{if(el.querySelector('.rifil'))return;const d=(el.getAttribute('onclick')||'').match(/go\('dech',\{id:'([^']+)',c:(\d+)/);if(!d)return;const s=document.createElement('span');s.className='rifil';s.textContent='🎓 '+chFilLab(d[1],+d[2]);s.onclick=e=>{e.stopPropagation();chFilCycle(d[1],+d[2])};(el.querySelector('.tx')||el).appendChild(s)});
 if(VIEW==='matiere'&&ctx.id&&!$('#app .rimatfil')){const m=MATI[ctx.id],F=DATA.filieres.filter(f=>!f.like);const h=`<div class="cved rimatfil">${F.map(f=>`<button onclick="matFilToggle('${jsq(ctx.id)}','${jsq(f.id)}')">${(m.fil||[]).includes(f.id)?'✅':'⬜'} ${esc(f.e||'')} ${esc(f.id)}</button>`).join('')}<span class="muted small">${esc(Tx('cf.mat','Filières qui voient ce cours'))}</span></div>`;const b=$('#app [data-bid="matiere.badge"]');if(b)b.insertAdjacentHTML('afterbegin',h)}}
function matFilToggle(id,f){const m=MATI[id];let L=(m.fil||[]).slice();if(L.includes(f))L=L.filter(x=>x!==f);else L.push(f);if(!L.length){toast(Tx('cf.one','Garde au moins une filière'));return}E.content.mat=E.content.mat||{};E.content.mat[id]=Object.assign(E.content.mat[id]||{},{fil:L});edCommit('Filières du cours');applyContent();render()}

/* ---------- 38. MODIFIER N'IMPORTE QUEL TEXTE EN UN CLIC : texte, taille, gras, italique, souligné, couleur, police ---------- */
function tstyCss(){const M=(E.content||{}).tsty||{};let c='';Object.keys(M).forEach(k=>{const s=M[k],r=[];if(s.s&&s.s!==1)r.push('font-size:'+(s.s*100).toFixed(0)+'%!important');if(s.b!=null)r.push('font-weight:'+(s.b?900:400)+'!important');if(s.i!=null)r.push('font-style:'+(s.i?'italic':'normal')+'!important');if(s.u)r.push('text-decoration:underline!important');if(s.c)r.push('color:'+s.c+'!important');if(s.f)r.push('font-family:"'+String(s.f).replace(/["\\]/g,'')+'",system-ui,sans-serif!important');
 if(r.length)c+='[data-t="'+String(k).replace(/["\\]/g,'')+'"]{'+r.join(';')+'}'});let st=$('#ri-tsty');if(!st){st=document.createElement('style');st.id='ri-tsty';document.head.appendChild(st)}if(st.textContent!==c)st.textContent=c}
const RI_FONTS=['','Outfit','Poppins','Nunito','Montserrat','Lora','Merriweather','Georgia','Arial','Comic Sans MS','Courier New'];
function riText(k){const d=(TREG[k]||{}).d||'',cur=tget(k,d),M=((E.content||{}).tsty||{})[k]||{};let o=$('#riEd');if(o)o.remove();o=document.createElement('div');o.id='riEd';o.className='rkup';
 o.innerHTML=`<div class="rkbox riedbox"><div class="rkn" style="font-size:17px">✏️ ${esc(Tx('tx.h','Modifier le texte'))}</div><textarea id="rtT" rows="3">${esc(cur)}</textarea>
 <div class="rtrow"><button data-a="s-">A−</button><b id="rtS">${Math.round((M.s||1)*100)} %</b><button data-a="s+">A+</button><button data-a="b" class="${M.b?'on':''}"><b>G</b></button><button data-a="i" class="${M.i?'on':''}"><i>I</i></button><button data-a="u" class="${M.u?'on':''}"><u>S</u></button><input type="color" id="rtC" value="${esc(M.c||'#16231F')}" title="Couleur"></div>
 <select id="rtF">${RI_FONTS.map(f=>`<option value="${esc(f)}" ${(M.f||'')===f?'selected':''}>${esc(f||Tx('tx.f0','Police : celle de l’application'))}</option>`).join('')}</select>
 <div class="muted small" style="text-align:left">${esc(Tx('tx.o','Texte d’origine :'))} <i>${esc(d)}</i></div>
 <div class="row2" style="width:100%"><button class="btn coral" id="rtOk">${esc(Tx('ed.ok','Enregistrer'))}</button><button class="btn light" id="rtNo">${esc(Tx('ask.n','Annuler'))}</button></div><button class="btn ghost" id="rtRst">${esc(Tx('tx.rst','Rétablir l’original'))}</button>${window.PORTAIL_EDITOR?`<button class="btn ghost" id="rtAdv">${esc(Tx('tx.adv','Valeurs automatiques… (éditeur complet)'))}</button>`:''}</div>`;
 document.body.appendChild(o);const st=Object.assign({},M);let cset=!!M.c;
 $$('.rtrow button',o).forEach(b=>b.onclick=()=>{const a=b.dataset.a;if(a==='s-')st.s=Math.max(.5,Math.round(((st.s||1)-.1)*10)/10);if(a==='s+')st.s=Math.min(3,Math.round(((st.s||1)+.1)*10)/10);if(a==='b'){st.b=!st.b;b.classList.toggle('on',st.b)}if(a==='i'){st.i=!st.i;b.classList.toggle('on',st.i)}if(a==='u'){st.u=!st.u;b.classList.toggle('on',st.u)}$('#rtS',o).textContent=Math.round((st.s||1)*100)+' %'});
 $('#rtC',o).oninput=()=>{cset=true};$('#rtNo',o).onclick=()=>o.remove();
 $('#rtOk',o).onclick=()=>{const v=$('#rtT',o).value;E.texts=E.texts||{};if(v===d)delete E.texts[k];else E.texts[k]=v;st.c=cset?$('#rtC',o).value:null;st.f=$('#rtF',o).value||null;Object.keys(st).forEach(x=>{if(st[x]==null||st[x]===false||(x==='s'&&st[x]===1))delete st[x]});E.content.tsty=E.content.tsty||{};if(Object.keys(st).length)E.content.tsty[k]=st;else delete E.content.tsty[k];edCommit('Texte « '+k+' » modifié');o.remove();render()};
 $('#rtRst',o).onclick=()=>{if(E.texts)delete E.texts[k];if(E.content.tsty)delete E.content.tsty[k];edCommit('Texte rétabli');o.remove();render()};
 const adv=$('#rtAdv',o);if(adv)adv.onclick=()=>{o.remove();try{window.PORTAIL_EDITOR.textModal&&window.PORTAIL_EDITOR.textModal(k)}catch(e){}}}
document.addEventListener('click',e=>{if(!edOn()||(typeof RIPICK!=='undefined'&&RIPICK))return;const t=e.target.closest&&e.target.closest('[data-t]');if(!t||t.closest('.ed-panel,.ed-ov,.ed-bar,.ed-tb,.ed-tt,#riEd,#askRI'))return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();riText(t.dataset.t)},true);

/* ---------- 39. VOLETS « LIENS » (YouTube, WhatsApp, Telegram, Facebook, site) et raccourcis vers une appli complète ---------- */
const LKIC={yt:'▶️',wa:'💬',tg:'✈️',fb:'📘',tt:'🎵',url:'🔗',app:'📱',mat:'📚'};
const _custHTML0=custHTML;custHTML=function(c,k){if(c.type!=='links')return _custHTML0.apply(this,arguments);const L=c.items||[];
 return `<div class="card sf">${c.title?`<h3>${esc((c.emo?c.emo+' ':'')+c.title)}</h3>`:''}${L.length?L.map((x,i)=>`<button class="li rilk" onclick="riLinkGo('${jsq(k)}',${i})"><span class="em">${LKIC[x.k]||'🔗'}</span><span class="tx"><b>${esc(x.l||x.u)}</b>${x.s?`<small>${esc(x.s)}</small>`:''}</span><span class="go">›</span></button>`).join(''):`<div class="empty">${T('lk.none','Aucun lien pour le moment.')}</div>`}${edOn()?`<button class="btn light" onclick="riLinksModal('${jsq(k)}')">✏️ ${esc(Tx('lk.ed','Modifier les liens'))}</button>`:''}</div>`};
function riLinkGo(k,i){const x=(((E.custom||{})[k]||{}).items||[])[i];if(!x)return;if(edOn()){riLinksModal(k);return}if(x.k==='app'){openDE(x.u);return}if(x.k==='mat'){openMat(x.u);return}if(x.k==='yt'&&typeof playYt==='function'){if(playYt(x.u,x.l||'')===false)return}window.open(x.u,'_blank','noopener')}
const _custGo0=custGo;custGo=function(k){const c=(E.custom||{})[k];if(c&&String(c.go||'').startsWith('app:')){openDE(c.go.slice(4));return}return _custGo0.apply(this,arguments)};
function riLinksModal(k){const isNew=!k||!(E.custom||{})[k];const c=isNew?{type:'links',title:Tx('lk.t0','Liens utiles'),emo:'🔗',items:[]}:clone(E.custom[k]);let o=$('#riEd');if(o)o.remove();o=document.createElement('div');o.id='riEd';o.className='rkup';
 const apps=MAT.filter(m=>m.src&&!m.rub),opt=(x)=>[['yt','▶️ YouTube'],['wa','💬 WhatsApp (chaîne ou groupe)'],['tg','✈️ Telegram'],['fb','📘 Facebook'],['tt','🎵 TikTok'],['url','🔗 Autre site'],['app','📱 Application complète'],['mat','📚 Cours du portail']].map(t=>`<option value="${t[0]}" ${x.k===t[0]?'selected':''}>${t[1]}</option>`).join('');
 const row=(x,i)=>`<div class="rilkr" data-i="${i}"><select data-f="k">${opt(x)}</select><input data-f="l" placeholder="${esc(Tx('lk.l','Titre affiché'))}" value="${esc(x.l||'')}"><input data-f="u" placeholder="${esc(Tx('lk.u','Adresse https://… (ou choisis un cours / une appli)'))}" value="${esc(x.u||'')}" list="rilkd"><input data-f="s" placeholder="${esc(Tx('lk.s','Petite description (facultatif)'))}" value="${esc(x.s||'')}"><div class="rtrow"><button data-m="-1">↑</button><button data-m="1">↓</button><button data-d="1">🗑</button></div></div>`;
 const draw=()=>{o.innerHTML=`<div class="rkbox riedbox"><div class="rkn" style="font-size:17px">🔗 ${esc(Tx('lk.h','Volet de liens'))}</div><label class="riedl">${esc(Tx('lk.ti','Titre du volet'))}<input id="lkT" value="${esc(c.title||'')}"></label>
  <datalist id="rilkd">${apps.map(m=>`<option value="${esc(m.id)}">📱 ${esc(m.short)}</option>`).join('')}${MAT.map(m=>`<option value="${esc(m.id)}">📚 ${esc(m.short)}</option>`).join('')}</datalist>
  <div id="lkL">${c.items.map(row).join('')}</div><button class="btn light" id="lkAdd">＋ ${esc(Tx('lk.add','Ajouter un lien'))}</button>
  <div class="row2" style="width:100%"><button class="btn coral" id="lkOk">${esc(Tx('ed.ok','Enregistrer'))}</button><button class="btn light" id="lkNo">${esc(Tx('ask.n','Annuler'))}</button></div>${isNew?'':`<button class="btn ghost" id="lkDel">🗑 ${esc(Tx('lk.del','Supprimer ce volet'))}</button>`}</div>`;
  const sync=()=>{c.title=$('#lkT',o).value;$$('.rilkr',o).forEach(r=>{const i=+r.dataset.i;$$('[data-f]',r).forEach(f=>c.items[i][f.dataset.f]=f.value.trim())})};
  $('#lkAdd',o).onclick=()=>{sync();c.items.push({k:'yt',l:'',u:''});draw()};$('#lkNo',o).onclick=()=>o.remove();
  $$('.rilkr',o).forEach(r=>{const i=+r.dataset.i;$$('[data-m]',r).forEach(b=>b.onclick=()=>{sync();const j=i+(+b.dataset.m);if(j<0||j>=c.items.length)return;[c.items[i],c.items[j]]=[c.items[j],c.items[i]];draw()});$('[data-d]',r).onclick=()=>{sync();c.items.splice(i,1);draw()}});
  $('#lkOk',o).onclick=()=>{sync();c.items=c.items.filter(x=>x.u);const bad=c.items.find(x=>!['app','mat'].includes(x.k)&&!/^(https?:|mailto:|tel:)/.test(x.u));if(bad){toast(Tx('lk.bad','Adresse invalide : elle doit commencer par https://'));return}
   const key=isNew?Date.now().toString(36):k;E.custom=E.custom||{};E.custom[key]=c;if(isNew){if(!E.layout)E.layout={};const sc=SCREENS[VIEW]&&!SCREENS[VIEW].ctx?VIEW:'home';if(!Array.isArray(E.layout[sc]))E.layout[sc]=layoutOf(sc).map(b=>Object.assign({},b));E.layout[sc].push({id:'cust.'+key,inst:'cust.'+key})}edCommit(isNew?'Volet de liens ajouté':'Liens modifiés');o.remove();render()};
  const dl=$('#lkDel',o);if(dl)dl.onclick=()=>askRI(Tx('lk.delq','Supprimer ce volet de liens ?'),()=>{delete E.custom[k];Object.keys(E.layout||{}).forEach(sc=>{if(Array.isArray(E.layout[sc]))E.layout[sc]=E.layout[sc].filter(b=>b.id!=='cust.'+k)});edCommit('Volet supprimé');o.remove();render()},Tx('ed.del2','Supprimer'),Tx('ask.n','Annuler'))};
 document.body.appendChild(o);draw()}
/* barre d'ajout rapide sur chaque écran en mode édition */
function addBarAfter(){if(!edOn()||$('#app .riaddbar'))return;const sp=SCREENS[VIEW];if(!sp||sp.raw||sp.onb)return;$('#app').insertAdjacentHTML('beforeend',`<div class="riaddbar"><button onclick="riLinksModal()">🔗 ${esc(Tx('ad.l','Ajouter des liens (YouTube, WhatsApp…)'))}</button>${window.PORTAIL_custModal?`<button onclick="PORTAIL_custModal()">🧩 ${esc(Tx('ad.v','Ajouter un volet (texte, image, bouton)'))}</button>`:''}<button onclick="riMoveMat()">🗂️ ${esc(Tx('ad.g','Déplacer / dupliquer un cours'))}</button></div>`)}

/* ---------- 40. DÉPLACER OU DUPLIQUER UN GROUPE, UN SOUS-GROUPE OU UN COURS ---------- */
function G0e(){if(!Array.isArray(E.content.groups)||!E.content.groups.length)E.content.groups=clone(DATA0.groups||[]);return E.content.groups}
function riMoveMat(mid){const G=G0e(),m=mid?MATI[mid]:null;let o=$('#riEd');if(o)o.remove();o=document.createElement('div');o.id='riEd';o.className='rkup';
 const dest=G.map((g,gi)=>g.subs.map((s,si)=>`<option value="${gi}|${si}">${esc(g.n+(s.n?' › '+s.n:''))}</option>`).join('')).join('');
 o.innerHTML=`<div class="rkbox riedbox"><div class="rkn" style="font-size:17px">🗂️ ${esc(Tx('mv.h','Ranger les cours'))}</div>
 <label class="riedl">${esc(Tx('mv.c','Cours'))}<select id="mvC">${MAT.filter(x=>!x.rub).map(x=>`<option value="${esc(x.id)}" ${m&&m.id===x.id?'selected':''}>${esc(x.emo+' '+x.short)}</option>`).join('')}</select></label>
 <label class="riedl">${esc(Tx('mv.d','Vers'))}<select id="mvD">${dest}<option value="new">＋ ${esc(Tx('mv.new','Nouveau groupe…'))}</option></select></label><input id="mvN" placeholder="${esc(Tx('mv.nn','Nom du nouveau groupe'))}" style="display:none">
 <div class="row2" style="width:100%"><button class="btn coral" id="mvMove">⇄ ${esc(Tx('mv.mv','Déplacer'))}</button><button class="btn light" id="mvDup">⧉ ${esc(Tx('mv.dup','Dupliquer ici aussi'))}</button></div>
 <div class="rkn" style="font-size:15px;margin-top:10px">${esc(Tx('mv.go','Ordre des groupes'))}</div><div id="mvG">${G.map((g,gi)=>`<div class="rilkr" style="display:flex;align-items:center;gap:6px"><b style="flex:1;text-align:left">${esc((g.e||'')+' '+g.n)}</b><button data-gi="${gi}" data-m="-1">↑</button><button data-gi="${gi}" data-m="1">↓</button><button data-gd="${gi}" title="Dupliquer le groupe">⧉</button></div>`).join('')}</div>
 <button class="btn light" id="mvX">${esc(Tx('ask.close','Fermer'))}</button></div>`;
 document.body.appendChild(o);const D=$('#mvD',o),N=$('#mvN',o);D.onchange=()=>{N.style.display=D.value==='new'?'':'none'};$('#mvX',o).onclick=()=>o.remove();
 const target=()=>{if(D.value==='new'){const n=N.value.trim();if(!n){toast(Tx('mv.nn','Nom du nouveau groupe'));return null}G.push({id:'g'+Date.now().toString(36),n:n.toUpperCase(),e:'📁',col:'#6B7B76',subs:[{id:'s'+Date.now().toString(36),n:'',mats:[]}]});return G[G.length-1].subs[0]}const[gi,si]=D.value.split('|').map(Number);return G[gi].subs[si]};
 $('#mvMove',o).onclick=()=>{const id=$('#mvC',o).value,t=target();if(!t)return;G.forEach(g=>g.subs.forEach(s=>s.mats=s.mats.filter(x=>x!==id)));t.mats.push(id);E.content.matDup=(E.content.matDup||[]).filter(d=>d.id!==id);edCommit('Cours déplacé');o.remove();render();toast('⇄ '+Tx('mv.ok','Cours déplacé'))};
 $('#mvDup',o).onclick=()=>{const id=$('#mvC',o).value,t=target();if(!t)return;E.content.matDup=(E.content.matDup||[]).concat([{id,s:t.id}]);edCommit('Cours dupliqué');o.remove();render();toast('⧉ '+Tx('mv.dok','Cours ajouté aussi dans ce groupe'))};
 $$('[data-gi]',o).forEach(b=>b.onclick=()=>{const i=+b.dataset.gi,j=i+(+b.dataset.m);if(j<0||j>=G.length)return;[G[i],G[j]]=[G[j],G[i]];edCommit('Ordre des groupes');o.remove();render();riMoveMat(mid)});
 $$('[data-gd]',o).forEach(b=>b.onclick=()=>{const g=clone(G[+b.dataset.gd]);g.id='g'+Date.now().toString(36);g.n=g.n+' (copie)';g.subs.forEach(s=>s.id='s'+Math.random().toString(36).slice(2,8));G.splice(+b.dataset.gd+1,0,g);
  g.subs.forEach(s=>{s.mats.forEach(id=>E.content.matDup=(E.content.matDup||[]).concat([{id,s:s.id}]));s.mats=[]});edCommit('Groupe dupliqué');o.remove();render();riMoveMat(mid)})}
/* un cours dupliqué apparaît aussi dans le sous-groupe choisi */
const _groups2=groups;groups=function(){const G=_groups2.apply(this,arguments);const D=(E.content||{}).matDup||[];const RAW=(E.content&&Array.isArray(E.content.groups))?E.content.groups:[];
 D.forEach(d=>{if(!MATI[d.id])return;let hit=false;G.forEach(g=>(g.subs||[]).forEach(s=>{if(s.id===d.s){hit=true;if(!s.mats.includes(d.id))s.mats.push(d.id)}}));
  if(!hit){const ri=RAW.findIndex(g=>(g.subs||[]).some(s=>s.id===d.s));if(ri<0)return;let g=G.find(x=>x.id===RAW[ri].id);if(!g){g=clone(RAW[ri]);g.subs.forEach(s=>s.mats=[]);let pos=0;for(let i=0;i<ri;i++){const j=G.findIndex(x=>x.id===RAW[i].id);if(j>=0)pos=j+1}G.splice(pos,0,g)}const s=g.subs.find(x=>x.id===d.s);if(s&&!s.mats.includes(d.id))s.mats.push(d.id)}});return G};
function grpEdAfter(){if(!edOn()||VIEW!=='matieres')return;$$('#app [onclick*="openMat("]').forEach(el=>{if(el.querySelector('.rimv'))return;const m=(el.getAttribute('onclick')||'').match(/openMat\('([^']+)'/);if(!m)return;const b=document.createElement('span');b.className='rimv';b.textContent='🗂️';b.title='Déplacer / dupliquer';b.onclick=e=>{e.stopPropagation();riMoveMat(m[1])};el.appendChild(b)})}

/* ---------- 41. APPLICATIONS COMPLÈTES : modifier, masquer, styliser n'importe quel élément ; copier un passage sur l'accueil ---------- */
function appStyCss(mid){const M=(((E.content||{}).appSty||{})[mid])||{};let c='';Object.keys(M).forEach(sel=>{const s=M[sel],r=[];if(s.h)r.push('display:none!important');if(s.s&&s.s!==1)r.push('font-size:'+(s.s*100).toFixed(0)+'%!important');if(s.b!=null)r.push('font-weight:'+(s.b?900:400)+'!important');if(s.i!=null)r.push('font-style:'+(s.i?'italic':'normal')+'!important');if(s.c)r.push('color:'+s.c+'!important');if(s.f)r.push('font-family:"'+String(s.f).replace(/["\\]/g,'')+'",system-ui!important');if(r.length)c+=sel+'{'+r.join(';')+'}'});return c}
const _appExtra4=appExtra;appExtra=function(m,src){const r=_appExtra4(m,src);r.css+=appStyCss(m.id);if(!RO)r.js+='<script>('+appElPick.toString()+')()<'+'/script>';return r};
function appElPick(){var on=false;window.__riPick=function(v){on=v;document.documentElement.classList.toggle('ri-pick',v)};
 function path(el){var p=[];while(el&&el.nodeType===1&&el!==document.body){var s=el.tagName.toLowerCase();if(el.id&&!/\d{3,}/.test(el.id)){p.unshift('#'+CSS.escape(el.id));break}var cl=[].slice.call(el.classList).filter(function(c){return!/^(on|active|open|hidden|show|sel|ri-)/.test(c)}).slice(0,2);if(cl.length)s+='.'+cl.map(CSS.escape).join('.');var i=1,x=el;while(x=x.previousElementSibling)if(x.tagName===el.tagName)i++;s+=':nth-of-type('+i+')';p.unshift(s);el=el.parentElement}return(p[0]&&p[0][0]==='#'?'':'body>')+p.join('>')}
 var st=document.createElement('style');st.textContent='.ri-pick body *:hover{outline:2px dashed #E8772E!important;outline-offset:1px;cursor:pointer}';document.head.appendChild(st);
 document.addEventListener('click',function(e){if(!on)return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();var el=e.target;try{parent.riAppPicked(path(el),el.innerText.slice(0,400),el.innerHTML.length<20000?el.innerHTML:'')}catch(x){}},true)}
let APPPICK=false;
function riAppPickToggle(){const f=$('#appFrame')||$('#appKeep');APPPICK=!APPPICK;try{f.contentWindow.__riPick(APPPICK)}catch(e){}const b=$('#riPickBtn');if(b){b.classList.toggle('on',APPPICK);b.textContent=APPPICK?'✔ '+Tx('pk.end','Terminer'):'🧩 '+Tx('pk.b','Éléments')}toast(APPPICK?Tx('pk.t','Touche un élément de l’application : le modifier, le masquer, l’agrandir…'):Tx('pk.done','Modifications enregistrées'),3000)}
function riAppPicked(sel,txt,html){const mid=ctx.id;const A=E.content.appSty=E.content.appSty||{},M=A[mid]=A[mid]||{},s=Object.assign({},M[sel]||{});let o=$('#riEd');if(o)o.remove();o=document.createElement('div');o.id='riEd';o.className='rkup';
 o.innerHTML=`<div class="rkbox riedbox"><div class="rkn" style="font-size:17px">🧩 ${esc(Tx('pk.h','Élément de l’application'))}</div><div class="muted small" style="text-align:left;max-height:90px;overflow:auto">${esc(txt||'(sans texte)')}</div>
 <div class="rtrow"><button data-a="s-">A−</button><b id="pkS">${Math.round((s.s||1)*100)} %</b><button data-a="s+">A+</button><button data-a="b" class="${s.b?'on':''}"><b>G</b></button><button data-a="i" class="${s.i?'on':''}"><i>I</i></button><input type="color" id="pkC" value="${esc(s.c||'#16231F')}"></div>
 <select id="pkF">${RI_FONTS.map(f=>`<option value="${esc(f)}" ${(s.f||'')===f?'selected':''}>${esc(f||Tx('tx.f0','Police : celle de l’application'))}</option>`).join('')}</select>
 <div class="row2" style="width:100%"><button class="btn coral" id="pkOk">${esc(Tx('ed.ok','Enregistrer'))}</button><button class="btn light" id="pkNo">${esc(Tx('ask.n','Annuler'))}</button></div>
 <button class="btn light" id="pkHide">${s.h?'👁 '+esc(Tx('pk.show','Réafficher cet élément')):'🙈 '+esc(Tx('pk.hide','Masquer / supprimer cet élément'))}</button>
 <button class="btn light" id="pkCopy">📋 ${esc(Tx('pk.copy','Copier sur l’accueil de Révision INFAS'))}</button><button class="btn ghost" id="pkTxt">✏️ ${esc(Tx('pk.txt','Modifier le texte (mode ✏️ Modifier)'))}</button><button class="btn ghost" id="pkRst">${esc(Tx('tx.rst','Rétablir l’original'))}</button></div>`;
 document.body.appendChild(o);let cset=!!s.c;
 $$('.rtrow button',o).forEach(b=>b.onclick=()=>{const a=b.dataset.a;if(a==='s-')s.s=Math.max(.4,Math.round(((s.s||1)-.1)*10)/10);if(a==='s+')s.s=Math.min(3,Math.round(((s.s||1)+.1)*10)/10);if(a==='b'){s.b=!s.b;b.classList.toggle('on',s.b)}if(a==='i'){s.i=!s.i;b.classList.toggle('on',s.i)}$('#pkS',o).textContent=Math.round((s.s||1)*100)+' %'});
 $('#pkC',o).oninput=()=>{cset=true};const put=x=>{Object.keys(x).forEach(k=>{if(x[k]==null||x[k]===false||(k==='s'&&x[k]===1))delete x[k]});if(Object.keys(x).length)M[sel]=x;else delete M[sel];edCommit('Appli complète : élément modifié');o.remove();riAppRestyle()};
 $('#pkOk',o).onclick=()=>{s.c=cset?$('#pkC',o).value:null;s.f=$('#pkF',o).value||null;put(s)};$('#pkNo',o).onclick=()=>o.remove();$('#pkHide',o).onclick=()=>{s.h=!s.h;put(s)};$('#pkRst',o).onclick=()=>put({});
 $('#pkTxt',o).onclick=()=>{o.remove();if(APPPICK)riAppPickToggle();try{window.PORTAIL_EDITOR.appEdit()}catch(e){}};
 $('#pkCopy',o).onclick=()=>{const key=Date.now().toString(36);E.custom=E.custom||{};const clean=String(html||esc(txt)).replace(/<script[\s\S]*?<\/script>/gi,'').replace(/\son\w+="[^"]*"/gi,'');E.custom[key]={type:'note',title:matOf(mid).short,emo:matOf(mid).emo,col:matOf(mid).col,html:clean};if(!E.layout)E.layout={};if(!Array.isArray(E.layout.home))E.layout.home=layoutOf('home').map(b=>Object.assign({},b));E.layout.home.splice(1,0,{id:'cust.'+key,inst:'cust.'+key});edCommit('Contenu copié sur l’accueil');o.remove();toast(Tx('pk.cok','📋 Copié sur l’accueil (déplaçable avec les outils du bloc)'))}}
function riAppRestyle(){const f=$('#appFrame')||$('#appKeep');try{const d=f.contentDocument;let st=d.getElementById('ri-appsty');if(!st){st=d.createElement('style');st.id='ri-appsty';d.head.appendChild(st)}st.textContent=appStyCss(ctx.id)}catch(e){}}
function pickBtnAfter(){if(!edOn()||VIEW!=='appview')return;const bar=$('.appbar');if(bar&&!$('#riPickBtn')){const b=document.createElement('button');b.id='riPickBtn';b.className='appedit';b.textContent='🧩 '+Tx('pk.b','Éléments');b.onclick=riAppPickToggle;const eb=$('#appEditBtn');(eb?eb.parentNode:bar).insertBefore(b,eb||null);APPPICK=false}}

/* ---------- 42. CORRECTION NATIONALE (et dernière appli ouverte) : ouverture instantanée ----------
   L'appli est préparée en arrière-plan dans un cadre gardé en mémoire ; à l'ouverture on l'affiche directement,
   et on la retrouve là où on l'avait laissée. */
const KEEP_IDS=['xmvkq4zed'];let KEEP=null;/* {mid,sig,el,ready} */
function keepSig(mid){try{return JSON.stringify([palette(),S.fz||1,E.gts||1,appUiOf(mid),S.night||'',(E.content||{}).appSty&&E.content.appSty[mid]||0,((E.content||{}).appTxt||{})[mid]||0,RO,EDITMODE])}catch(e){return''}}
function keepEl(){let f=$('#appKeep');if(!f){f=document.createElement('iframe');f.id='appKeep';f.className='appkeep';f.title='app';document.body.appendChild(f)}return f}
function keepPrepare(mid){if(!MATI[mid]||VIEW==='appview')return;const sig=keepSig(mid);if(KEEP&&KEEP.mid===mid&&KEEP.sig===sig)return;
 const f=keepEl();f.classList.remove('on');KEEP={mid,sig,el:f,ready:false};const oc=ctx;ctx={id:mid};f.id='appFrame';const ld=document.createElement('div');ld.id='appLoad';ld.style.display='none';document.body.appendChild(ld);
 try{appViewAfter()}catch(e){}ctx=oc;let n=0;const t=setInterval(()=>{n++;if(f.getAttribute('srcdoc')||n>400){clearInterval(t);f.id='appKeep';const l=$('#appLoad');if(l&&l.parentNode===document.body)l.remove();f.onload=()=>{if(KEEP&&KEEP.el===f)KEEP.ready=true};if(f.getAttribute('srcdoc'))setTimeout(()=>{if(KEEP&&KEEP.el===f)KEEP.ready=true},4000)}},25)}
function keepPlace(){const f=KEEP&&KEEP.el,w=$('.appwrap');if(!f||!w)return;const r=w.getBoundingClientRect();let top=r.top;$$('.appwrap > *').forEach(x=>{if(x.id==='appFrame'||x.id==='appLoad'||x.classList.contains('appframe'))return;const b=x.getBoundingClientRect();if(b.height&&b.bottom>top)top=b.bottom});
 f.style.top=top+'px';f.style.left=r.left+'px';f.style.width=r.width+'px';f.style.height=Math.max(100,r.bottom-top)+'px'}
/* à l'ouverture d'une appli gardée : on affiche le cadre déjà prêt au lieu de recharger */
const _render9=render;render=function(){const was=VIEW==='appview'&&KEEP&&KEEP.mid===(ctx&&ctx.id);_render9.apply(this,arguments);
 if(VIEW==='appview'&&ctx&&ctx.id&&KEEP&&KEEP.mid===ctx.id&&KEEP.sig===keepSig(ctx.id)&&!edOn()&&!window.__axQ2){const nf=$('#appFrame');if(nf&&nf!==KEEP.el)nf.remove();const l=$('#appLoad');if(l)l.remove();KEEP.el.classList.add('on');try{KEEP.el.contentWindow.__riNavReset&&KEEP.el.contentWindow.__riNavReset()}catch(e){}keepPlace();requestAnimationFrame(keepPlace);setTimeout(keepPlace,120)}
 else if(KEEP&&KEEP.el){KEEP.el.classList.remove('on')}};
window.addEventListener('resize',()=>{if(KEEP&&KEEP.el&&KEEP.el.classList.contains('on'))keepPlace()});
/* l'appli gardée reçoit les onglets et l'outil d'édition comme une appli normale */
const _riAppNav0=riAppNav;riAppNav=function(i){if(KEEP&&KEEP.el&&KEEP.el.classList.contains('on')&&VIEW==='appview'){try{KEEP.el.contentWindow.__riNav(i)}catch(e){}return}return _riAppNav0.apply(this,arguments)};
/* fermer l'appli ne la vide pas si elle est gardée */
const _closeApp0=closeApp;closeApp=function(){const f=$('#appFrame');if(f&&KEEP&&f===KEEP.el)return;if(KEEP&&KEEP.el)KEEP.el.classList.remove('on');return _closeApp0.apply(this,arguments)};
/* préparation en arrière-plan : Correction nationale dès le démarrage (bonne connexion), puis à chaque changement de réglage */
(function(){const run=()=>{try{if(VIEW!=='appview'&&S.onb&&fastNet())KEEP_IDS.forEach(keepPrepare)}catch(e){}};if('requestIdleCallback'in window)requestIdleCallback(()=>setTimeout(run,2500));else setTimeout(run,4000);setInterval(()=>{if(VIEW!=='appview'&&KEEP&&KEEP.sig!==keepSig(KEEP.mid))run();else if(!KEEP&&VIEW==='home'&&S.onb&&!document.hidden){try{KEEP_IDS.forEach(keepPrepare)}catch(e){}}},5000)})();   /* pas encore préparée (ouverte trop tôt, économiseur de données…) : on la prépare depuis l'accueil */

/* ---------- 43. ÉDITION PARTOUT : actions des fiches (quiz, résumés, flashcards, appli…) une par une ; n'importe quel élément ou texte ---------- */
function actKey(p){const m=p.match(/(?:go\('(\w+)'|openMat\('(\w+)'|openDE\('(\w+)')/);return m?(m[1]||('mat:'+(m[2]||m[3]))):''}
function actCfg(){return(E.content||{}).actCfg||{}}
function actHidden(mid,k){const C=actCfg(),g=(C._||{}).hide||[],l=((C[mid]||{}).hide)||[];return g.includes(k)||l.includes(k)}
const _matAct9=BLK['matiere.actions'].html;BLK['matiere.actions'].html=function(){const h=_matAct9.apply(this,arguments),mid=ctx.id,ed=edOn();const C=actCfg(),ord=((C._||{}).order)||[];
 let parts=h.split(/(?=<button class="act)/).filter(Boolean);parts=parts.map(p=>({p,k:actKey(p)}));
 if(ord.length)parts.sort((a,b)=>{const i=ord.indexOf(a.k),j=ord.indexOf(b.k);return(i<0?99:i)-(j<0?99:j)});
 return parts.map((x,i)=>{const hid=x.k&&actHidden(mid,x.k);if(hid&&!ed)return'';if(!ed||!x.k)return x.p;
  const tb=`<span class="riacttb"><span onclick="event.stopPropagation();actMove('${jsq(x.k)}',-1)">↑</span><span onclick="event.stopPropagation();actMove('${jsq(x.k)}',1)">↓</span><span onclick="event.stopPropagation();actHide('${jsq(mid)}','${jsq(x.k)}',0)">${actHidden(mid,x.k)&&((C[mid]||{}).hide||[]).includes(x.k)?'👁 ce cours':'🙈 ce cours'}</span><span onclick="event.stopPropagation();actHide('${jsq(mid)}','${jsq(x.k)}',1)">${((C._||{}).hide||[]).includes(x.k)?'👁 partout':'🙈 partout'}</span></span>`;
  return x.p.replace(/<button class="act/,'<button class="act'+(hid?' acthid':'')).replace(/<\/button>\s*$/,tb+'</button>')}).join('')};
function actHide(mid,k,all){E.content.actCfg=E.content.actCfg||{};const key=all?'_':mid,o=E.content.actCfg[key]=E.content.actCfg[key]||{};o.hide=o.hide||[];if(o.hide.includes(k))o.hide=o.hide.filter(x=>x!==k);else o.hide.push(k);edCommit('Action de la fiche '+(o.hide.includes(k)?'masquée':'réaffichée'));render()}
function actMove(k,d){E.content.actCfg=E.content.actCfg||{};const o=E.content.actCfg._=E.content.actCfg._||{};const cur=$$('#app [data-bid="matiere.actions"] .act').map(b=>actKey(b.getAttribute('onclick')||'')).filter(Boolean);const L=(o.order&&o.order.length?o.order.filter(x=>cur.includes(x)).concat(cur.filter(x=>!o.order.includes(x))):cur).slice();const i=L.indexOf(k),j=i+d;if(i<0||j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];o.order=L;edCommit('Ordre des actions');render()}

/* textes de n'importe où : remplacement d'un texte affiché par un autre (appliqué après chaque affichage) */
function riTxtApply(){const R=(E.content||{}).riTxt;if(!R||!Object.keys(R).length)return;['#app','#side','#nav'].forEach(sel=>{const root=$(sel);if(!root)return;const w=document.createTreeWalker(root,4);let n;while(n=w.nextNode()){const v=n.nodeValue,k=v.trim();if(k&&R[k]!=null&&!n.parentElement.closest('.ed-tb,#riEd,textarea,input')){n.__o=n.__o||k;n.nodeValue=v.replace(k,R[k])}}})}
/* styles par élément (masquer, taille, gras, italique, couleur, police) */
function riStyCss(){const M=(E.content||{}).riSty||{};let c='';Object.keys(M).forEach(sel=>{const s=M[sel],r=[];if(s.h)r.push('display:none!important');if(s.s&&s.s!==1)r.push('font-size:'+(s.s*100).toFixed(0)+'%!important');if(s.b!=null)r.push('font-weight:'+(s.b?900:400)+'!important');if(s.i!=null)r.push('font-style:'+(s.i?'italic':'normal')+'!important');if(s.c)r.push('color:'+s.c+'!important');if(s.bg)r.push('background:'+s.bg+'!important');if(s.f)r.push('font-family:"'+String(s.f).replace(/["\\]/g,'')+'",system-ui!important');
 if(r.length)c+=(s.h&&edOn()?sel+'{opacity:.35!important;outline:2px dashed #d33!important}':sel+'{'+r.join(';')+'}')});let st=$('#ri-sty');if(!st){st=document.createElement('style');st.id='ri-sty';document.head.appendChild(st)}const out=edOn()?c.replace(/display:none!important;?/g,''):c;if(st.textContent!==out)st.textContent=out}
function riPath(el,all){const sec=el.closest('section[data-inst]');let p=[];let x=el;while(x&&x!==sec&&x.nodeType===1&&x.id!=='app'){let s=x.tagName.toLowerCase();const cl=[].slice.call(x.classList).filter(c=>!/^(on|active|open|sel|ri|soon|lic|cv|acthid|hide)/.test(c)).slice(0,2);if(cl.length)s+='.'+cl.map(CSS.escape).join('.');let i=1,y=x;while(y=y.previousElementSibling)if(y.tagName===x.tagName&&!y.matches('.ed-tb,.ed-tt,.rimatfil,.cved,.riedq,.riaddbar,.riacttb,.soonov,.rifil,.rimv'))i++;s+=':nth-of-type('+i+')';p.unshift(s);x=x.parentElement}
 const q=v=>String(v).replace(/["\\]/g,'\\$&');const base='body[data-view="'+q(VIEW)+'"]'+(!all&&ctx&&ctx.id?'[data-ctx="'+q(ctx.id)+'"]':'')+' '+(sec?'section[data-inst="'+q(sec.dataset.inst)+'"]':'#app');return base+(p.length?'>'+p.join('>'):'')}
let RIPICK=false;
function riPickToggle(){RIPICK=!RIPICK;document.body.classList.toggle('ri-pick',RIPICK);const b=$('#edPick');if(b){b.classList.toggle('on',RIPICK);b.textContent=RIPICK?'✔ 🧩':'🧩'}toast(RIPICK?Tx('pk.t2','🧩 Touche n’importe quel élément : le masquer, changer son texte, sa taille, sa couleur…'):Tx('pk.done','Modifications enregistrées'),3500)}
document.addEventListener('click',e=>{if(!RIPICK||!edOn())return;const el=e.target;if(el.closest('.ed-bar,.ed-panel,.ed-ov,#riEd,#askRI,.ed-tb,#nav .ed-x'))return;if(!el.closest('#app,#side'))return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();riElEdit(el)},true);
function riElEdit(el){let tn=null;const w=document.createTreeWalker(el,4);let n;while(n=w.nextNode()){if(n.nodeValue.trim()){tn=n;break}}const orig=tn?(tn.__o||tn.nodeValue.trim()):'';const R=(E.content.riTxt=E.content.riTxt||{});
 let o=$('#riEd');if(o)o.remove();o=document.createElement('div');o.id='riEd';o.className='rkup';const selOne=riPath(el,false),selAll=riPath(el,true),M=(E.content.riSty=E.content.riSty||{});let s=Object.assign({},M[selOne]||M[selAll]||{});
 o.innerHTML=`<div class="rkbox riedbox"><div class="rkn" style="font-size:17px">🧩 ${esc(Tx('pk.h2','Élément'))}</div>${tn?`<label class="riedl">${esc(Tx('pk.tx','Texte'))}<textarea id="peT" rows="2">${esc(R[orig]!=null?R[orig]:orig)}</textarea></label>`:''}
 <div class="rtrow"><button data-a="s-">A−</button><b id="peS">${Math.round((s.s||1)*100)} %</b><button data-a="s+">A+</button><button data-a="b" class="${s.b?'on':''}"><b>G</b></button><button data-a="i" class="${s.i?'on':''}"><i>I</i></button><input type="color" id="peC" value="${esc(s.c||'#16231F')}"></div>
 <select id="peF">${RI_FONTS.map(f=>`<option value="${esc(f)}" ${(s.f||'')===f?'selected':''}>${esc(f||Tx('tx.f0','Police : celle de l’application'))}</option>`).join('')}</select>
 ${ctx&&ctx.id?`<label class="riedl" style="font-weight:600"><input type="checkbox" id="peAll" style="width:auto;display:inline"> ${esc(Tx('pk.all','Appliquer à toutes les matières (même écran)'))}</label>`:''}
 <div class="row2" style="width:100%"><button class="btn coral" id="peOk">${esc(Tx('ed.ok','Enregistrer'))}</button><button class="btn light" id="peNo">${esc(Tx('ask.n','Annuler'))}</button></div>
 ${(()=>{const big=el.parentElement&&el.parentElement.closest('.li,.act,.tile,.card,button,.chip,.sxm,.gsi,.ou-pill,.ou-tile,.glchips>button,.lic,section>*');return big&&big!==el&&!big.matches('section')?'<button class="btn light" id="peUp">⬆ '+esc(Tx('pk.up','Prendre l’élément entier (ligne, carte, bouton)'))+'</button>':''})()}
 <button class="btn light" id="peHide">${s.h?'👁 '+esc(Tx('pk.show','Réafficher cet élément')):'🙈 '+esc(Tx('pk.hide','Masquer / supprimer cet élément'))}</button><button class="btn ghost" id="peRst">${esc(Tx('tx.rst','Rétablir l’original'))}</button></div>`;
 document.body.appendChild(o);let cset=!!s.c;
 $$('.rtrow button',o).forEach(b=>b.onclick=()=>{const a=b.dataset.a;if(a==='s-')s.s=Math.max(.4,Math.round(((s.s||1)-.1)*10)/10);if(a==='s+')s.s=Math.min(3,Math.round(((s.s||1)+.1)*10)/10);if(a==='b'){s.b=!s.b;b.classList.toggle('on',s.b)}if(a==='i'){s.i=!s.i;b.classList.toggle('on',s.i)}$('#peS',o).textContent=Math.round((s.s||1)*100)+' %'});
 $('#peC',o).oninput=()=>{cset=true};$('#peNo',o).onclick=()=>o.remove();
 const sel=()=>{const a=$('#peAll',o);return a&&a.checked?selAll:selOne};
 const put=x=>{Object.keys(x).forEach(k=>{if(x[k]==null||x[k]===false||(k==='s'&&x[k]===1))delete x[k]});delete M[selOne];delete M[selAll];if(Object.keys(x).length)M[sel()]=x;edCommit('Élément modifié');o.remove();render()};
 $('#peOk',o).onclick=()=>{if(tn){const v=$('#peT',o).value.trim();if(v&&v!==orig)R[orig]=v;else delete R[orig]}s.c=cset?$('#peC',o).value:null;s.f=$('#peF',o).value||null;put(s)};
 $('#peHide',o).onclick=()=>{s.h=!s.h;put(s)};const up=$('#peUp',o);if(up)up.onclick=()=>{const big=el.parentElement.closest('.li,.act,.tile,.card,button,.chip,.sxm,.gsi,.ou-pill,.ou-tile,.glchips>button,.lic,section>*');o.remove();if(big)riElEdit(big)};$('#peRst',o).onclick=()=>{if(orig)delete R[orig];put({})}}
function pickBarAfter(){const bar=$('#edBar');document.body.dataset.view=VIEW;document.body.dataset.ctx=(ctx&&ctx.id)||'';if(!bar||$('#edPick'))return;const b=document.createElement('button');b.id='edPick';b.textContent='🧩';b.title='Éléments : modifier ou masquer n’importe quoi';b.onclick=e=>{e.stopPropagation();riPickToggle()};const sv=$('#edSave');bar.insertBefore(b,sv||null)}

/* ---------- 44. Apparence par défaut : en mode édition, on voit toujours la palette choisie pour les étudiants ---------- */
const _palE44=palette;palette=function(){if(typeof EDITMODE!=='undefined'&&EDITMODE&&!RO)return authorPalette();return _palE44.apply(this,arguments)};
let LOOKEM=null;const _render44=render;render=function(){if(LOOKEM!==EDITMODE){LOOKEM=EDITMODE;try{applyLook()}catch(e){}}_render44.apply(this,arguments)};

/* ---------- 45. Palette imposée par l'auteur : remplace une fois le choix personnel des étudiants ---------- */
function palForce(){const v=E&&E.palv;if(!v||(typeof EDITMODE!=='undefined'&&EDITMODE))return;if(S.palv===v)return;S.palv=v;S.theme=null;S.night=null;save();try{applyLook()}catch(e){}}
const _render45=render;render=function(){try{palForce()}catch(e){}_render45.apply(this,arguments)};


/* ======================= DÉMARRAGE ======================= */
const SHELL=()=>`<div class="layout" id="layout"><aside class="side" id="side"></aside><div class="app" id="app"></div></div><nav class="nav" id="nav"></nav><div class="toast" id="toast"></div><input type="file" id="imp" accept=".json,application/json" class="hide">`;
function bindStatic(){$('#imp').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!d||typeof d!=='object')throw 0;S=Object.assign(load(),d);save();applyLook();toast(Tx('toast.imported','Progression importée ✅'));render()}catch(x){toast(Tx('toast.badfile','Fichier invalide'))}};r.readAsText(f);e.target.value=''}}
function boot(){if(!window.RIAuth)return;if(!window.RIAuth.allowed()){window.RIAuth.whenVerified(boot);return}if(window.RI_AUTH_CONFIG?.requireAccess&&!window.RIAccess)return;if(window.RIAccess&&!window.RIAccess.allowed()){window.RIAccess.whenAllowed(boot);return}RO=!window.PORTAIL_EDITOR;S=load();E=normE(EMB);loadXDom();
 if(!RO){let loc=null;try{loc=JSON.parse(localStorage.getItem(EKEY)||'null')}catch(e){}if(loc&&(loc.base||0)>=(EMB.rev||0)){const ff=E.fontFiles;E=normE(loc);if((!E.fontFiles||!E.fontFiles.length)&&ff.length)E.fontFiles=ff}E.base=EMB.rev||0}
 try{const _f=E.studio&&+E.studio.format;if(_f>FORMAT_MAX)console.warn('Révision INFAS : configuration au format '+_f+', ce moteur (version '+MOTEUR_VERSION+') lit jusqu’au format '+FORMAT_MAX+' : réglages inconnus ignorés')}catch(e){}applyContent();document.body.insertAdjacentHTML('afterbegin',SHELL());iconSprite();buildNav();bindStatic();applyLook();touchStreak();VIEW=S.onb?'home':'welcome';render();
 if(!RO)window.PORTAIL_EDITOR.init();window.PORTAIL_READY=true;loadXIdb()}
async function loadXIdb(){const miss=((E.content||{}).newMat||[]).filter(m=>!XD[m.id]);if(!miss.length)return;let n=0;for(const m of miss){try{const x=await idbGet(m.src+':x');if(x){const im=await idbGet(m.src+':img');if(im)Object.assign(IMGR,im);regX(m.id,x);n++}}catch(e){}}if(n){Object.keys(CARDC).forEach(k=>delete CARDC[k]);PLANC=null;applyContent();render()}}
/* ---------- Sujets en entier, dans l'ordre d'origine ; matières « Sujets d'examen » ; sujets sur l'accueil ; cours sur plusieurs années ----------
   · un sujet s'affiche EN ENTIER (toutes ses questions, on défile) ; la correction apparaît sous la question dès la réponse ;
   · ordre d'origine : les sujets suivent les chapitres, les questions d'un même énoncé restent ensemble et dans l'ordre ;
   · matière m.vue==='sujets' : ses chapitres SONT ses sujets (ex. Correction nationale 2025) ; la fiche matière les liste ;
   · m.accueil : ses sujets apparaissent dans la rubrique « 📝 Sujets » de l'accueil ;
   · m.nivs : années du cours (ex. L1, L2, L3) ; m.niv reste la première, pour la compatibilité. */
/* affichage « Sujets d'examen » : réglage du Studio m.vue ; par défaut pour Correction nationale (ses sujets d'origine,
   regroupés par antenne, chacun affiché en entier avec la correction dès la réponse) */
const VUE_DEF={};
const vueSuj=m=>!!(m&&(m.vue==='sujets'||(m.vue==null&&VUE_DEF[m.id]==='sujets')));
function nivsOf(m){const L=(Array.isArray(m&&m.nivs)&&m.nivs.length?m.nivs:[m&&m.niv]).filter(n=>nivIdx(n)>=0);return L.length?L:[m&&m.niv]}
function nivLbl(m){return nivsOf(m).join(' · ')}
const _nivMinSuj=nivMin;nivMin=function(m){let b=_nivMinSuj(m);nivsOf(m).forEach(n=>{const k=nivIdx(n);if(k>=0&&k<b)b=k});return b};
SCREENS.matiere.hdr=()=>{const m=matOf(ctx.id);return miniHeader(esc((m.fil||[]).join(' · '))+' · '+esc(nivLbl(m)),esc(m.emo+' '+m.short))};
function blocsEnonce(qs){const L=[];qs.forEach(q=>{const d=L[L.length-1];if(d&&q.s&&d[0].s===q.s)d.push(q);else L.push([q])});return L}
sujets=function(mid){const m=MATI[mid],Q=QBM[mid]||[];
 if(vueSuj(m)){const by={};Q.forEach(q=>(by[q.c]=by[q.c]||[]).push(q.id));return Object.keys(by).map(Number).sort((a,b)=>a-b).map(c=>{const L=by[c];L.c=c;return L})}
 const qs=Q.slice().sort((a,b)=>a.c-b.c),n=Math.max(1,Math.ceil(qs.length/sujSize())),cible=Math.ceil(qs.length/n),out=[[]];
 blocsEnonce(qs).forEach(b=>{let cur=out[out.length-1];if(cur.length&&cur.length+b.length>cible&&out.length<n){cur=[];out.push(cur)}b.forEach(q=>cur.push(q.id))});return out};
function sujTitre(mid,k){const L=sujets(mid)[k]||[];return vueSuj(MATI[mid])?chName(mid,L.c):Tx('quiz.lbl.suj','Sujet {k}',{k:k+1})}
let FILS=null;
function startFil(mid,ids,label,mode,k,o){ids=ids.filter(id=>QI[id]);if(!ids.length){toast(Tx('toast.noq','Aucune question ici'));return}o=o||{};
 FILS={mid,ids,label,mode:mode||'suj',k,ans:{},ms:{},ok:0,fin:false,week:o.week,min:o.min||0,end:o.min?Date.now()+o.min*60000:0,expire:false};if(mid)S.lastMat=mid;go('fil',{id:mid});filChrono()}
/* toutes les façons de faire des questions passent par l'affichage en entier : quiz (chapitre, notions à revoir, semaine,
   formules…), examen chronométré et examen blanc ; l'ordre reçu est gardé (un tirage au hasard reste fait par l'appelant) */
startQuiz=function(mid,ids,label,mode,k,week){startFil(mid,ids,label,mode,k,{week})};
startTimed=function(mid,ids,label,k){ids=ids.filter(id=>QI[id]&&QI[id].t!=='open');if(!ids.length){toast(Tx('toast.noq','Aucune question ici'));return}startFil(mid,ids,label||Tx('result.exam','Sujet chronométré'),k!=null?'suj':'exam',k,{min:ids.length})};
startExam=function(mid){const c=S.examCfg||{n:40,min:40};const pool=(QBM[mid]||[]).filter(q=>q.t!=='open');const by={};pool.forEach(q=>(by[q.c]=by[q.c]||[]).push(q.id));
 const keys=shuffle(Object.keys(by));Object.keys(by).forEach(k=>by[k]=shuffle(by[k]));const ids=[];let guard=0;while(ids.length<Math.min(c.n,pool.length)&&guard<9999){keys.forEach(k=>{if(ids.length<c.n&&by[k].length)ids.push(by[k].pop())});guard++}
 if(!ids.length){toast(Tx('toast.noq','Aucune question ici'));return}startFil(mid,ids,Tx('result.exam','Sujet chronométré'),'exam',null,{min:c.min})};
let FILT=null;
function filChrono(){clearInterval(FILT);if(!FILS||!FILS.end)return;FILT=setInterval(()=>{if(!FILS||!FILS.end||VIEW!=='fil'||FILS.fin){clearInterval(FILT);return}const r=Math.max(0,FILS.end-Date.now()),e=document.getElementById('filTmr');
 if(e)e.textContent='⏱ '+Math.floor(r/60000)+':'+String(Math.floor(r/1000)%60).padStart(2,'0');if(r<=0){clearInterval(FILT);FILS.expire=true;toast(Tx('toast.time','⏰ Temps écoulé'));render()}},500)}
startSujet=function(mid,k){const L=sujets(mid)[k];if(!L)return;const lab=sujTitre(mid,k);if(S.timed&&!vueSuj(MATI[mid])){startTimed(mid,L,lab,k);return}startFil(mid,L,lab,'suj',k)};
startChap=function(mid,i){startFil(mid,(QBM[mid]||[]).filter(q=>q.c===i).map(q=>q.id),Tx('quiz.lbl.ch','Chapitre {k}',{k:i+1})+' · '+chName(mid,i),'ch')};
function quitFil(){clearInterval(FILT);if(VSTACK.length)back();else if(FILS&&FILS.mid)go('matiere',{id:FILS.mid},false);else tab('home')}
function filCorrect(q){const L='ABCDEFGH';if(q.t==='qcm'){if(isM(q))return q.am.map(i=>L[i]+'. '+(q.o||[])[i]).join(' ; ');return L[q.a]+'. '+((q.o||[])[q.a]||'')}return correctText(q)}
/* RAPPEL REPLIABLE DU CAS CLINIQUE : la 1re question du cas montre l'énoncé en entier ; chaque question suivante du même cas
   a une ligne repliée « 📋 Relire le cas clinique » que l'élève déplie (le cas ne s'ouvre jamais seul).
   Même cas = même énoncé enregistré (q.s) que la question précédente ; ou question sans énoncé qui s'y rapporte
   (« cette patiente », même nom… : riBlocsCas) et dont une question précédente du même groupe porte l'énoncé. Question isolée : rien. */
let RI_CASB=null;const RI_CASOUV=new Set();   /* rappels dépliés par l'élève : restent dépliés quand la page se redessine (réponse) */
function riCasOuv(id,o){if(o)RI_CASOUV.add(id);else RI_CASOUV.delete(id)}
function riCasDe(q,i,meme){if(!q)return'';if(q.s)return meme?q.s:'';if(!FILS||!FILS.ids||typeof riBlocsCas!=='function')return'';
 const k=FILS.ids.join(',');if(!RI_CASB||RI_CASB.k!==k){const m=new Map();riBlocsCas(FILS.ids).forEach(B=>{let sv='';B.forEach(id=>{const x=QI[id];if(x&&x.s)sv=x.s;else if(sv)m.set(id,sv)})});RI_CASB={k,m}}
 return RI_CASB.m.get(q.id)||''}
function riCasRappel(q,i,meme){const sv=riCasDe(q,i,meme);if(!sv)return'';
 return `<details class="ri-casrap" ${RI_CASOUV.has(q.id)?'open':''} ontoggle="riCasOuv('${jsq(q.id)}',this.open)"><summary>📋 ${T('fil.casrap','Relire le cas clinique')}</summary><div class="scen">${riCasHTML(sv,q.m)}</div></details>`}
function filCarte(q,i){const a=FILS.ans[q.id]||(FILS.expire?{ok:false,sel:-9,expire:1}:null),L='ABCDEFGH',jid=jsq(q.id),prev=QI[FILS.ids[i-1]],meme=!!(prev&&q.s&&prev.s===q.s);let body='';
 if(q.t==='qcm'){const multi=isM(q),s=FILS.ms[q.id]||[];
  body=(multi&&!a?`<div class="qmhint">${T('qm.hint','☑️ Plusieurs bonnes réponses : coche-les toutes.')}</div>`:'')+(q.o||[]).map((o,oi)=>{let c=multi?'mopt':'';
   if(a){const bon=multi?q.am.includes(oi):oi===q.a,pris=multi?(a.ms||[]).includes(oi):oi===a.sel;if(bon)c+=' ok';else if(pris)c+=' ko'}else if(multi&&s.includes(oi))c+=' sel';
   return `<button class="opt ${c}" ${a?'disabled':''} onclick="filQ('${jid}',${oi})"><span class="k">${L[oi]}</span><span>${esc(o)}</span></button>`}).join('')+
   (multi&&!a?`<button class="btn" onclick="filValider('${jid}')">${T('qm.go','✔ Valider ma réponse ({n} cochée(s))',{n:s.length})}</button>`:'')}
 else if(q.t==='vf')body=`<div class="vfrow">${[[1,Tx('quiz.true','Vrai')],[0,Tx('quiz.false','Faux')]].map(([v,l])=>{let c='';if(a){if(v===q.v)c='ok';else if(v===a.sel)c='ko'}return `<button class="opt ${c}" ${a?'disabled':''} onclick="filQ('${jid}',${v})">${esc(l)}</button>`}).join('')}</div>`;
 else body=a?`<div class="fb neu"><b>${T('quiz.yours','Ta réponse :')}</b> ${esc(a.txt||'—')}</div>`:`<textarea class="tin" id="fo-${esc(q.id)}" rows="3" placeholder="${esc(Tx('quiz.open.ph','Écris ta réponse…'))}"></textarea><button class="btn" style="margin-top:10px" onclick="filOpen('${jid}')">${T('quiz.open.show','Voir la réponse')}</button>`;
 let fb='';if(a){fb=`<div class="fb ${a.pending?'neu':a.ok?'good':'bad'}"><div class="h">${a.expire?T('fil.exp','⏰ Pas répondu à temps'):a.pending?T('quiz.selfq','Avais-tu la bonne réponse ?'):a.ok?T('quiz.good','Bonne réponse ✅'):T('quiz.bad','Réponse incorrecte ❌')}</div><div class="pfr"><b>${T('quiz.answer','Réponse :')}</b> ${esc(filCorrect(q))}</div>${q.x?`<div class="ex">💡 ${riX(q.x)}</div>`:''}</div>${extrasHTML(q)}`;
  if(a.pending)fb+=`<div class="row2"><button class="btn" style="background:var(--green)" onclick="filSelf('${jid}',1)">${T('quiz.knew','✅ Je savais')}</button><button class="btn" style="background:var(--red)" onclick="filSelf('${jid}',0)">${T('quiz.didnt','❌ À revoir')}</button></div>`}
 const rap=riCasRappel(q,i,meme),qc=meme||rap?Object.assign({},q,meme?{s:''}:{},{_casRap:rap}):q,qsrc=q.qi&&q.img!=null?imgSrc(q.img):'';
 if(qsrc)body=`<figure class="xfig qifig"><img loading="lazy" decoding="async" src="${qsrc}" alt="" loading="lazy" onclick="zoomImg('${jsq(String(q.img))}','')"></figure>`+body;
 if(a&&qsrc)fb=fb.replace(extrasHTML(q),extrasHTML(q,1));
 return `<div class="filq" id="fq-${esc(q.id)}" style="margin-bottom:18px">${edOn()?`<div class="riedq">${qEdBtn(q.id)}</div>`:''}${qCard(qc,`<div class="muted small" style="margin:2px 0 6px">${T('fil.num','Question {i}/{n}',{i:i+1,n:FILS.ids.length})}</div>`+body)}${fb}</div>`}
function filTopHTML(){const n=FILS.ids.length,r=Object.keys(FILS.ans).filter(id=>!FILS.ans[id].pending).length;return `<span>${T('fil.prog','{r}/{n} répondues · ✅ {ok}',{r,n,ok:FILS.ok})}</span>${FILS.end?`<span id="filTmr" class="timer">${FILS.expire?'⏰ 0:00':'⏱'}</span>`:''}<span>${esc(FILS.label||'')}</span>`}
function filTermine(){const n=FILS.ids.length,r=Object.keys(FILS.ans).filter(id=>!FILS.ans[id].pending).length;return FILS.expire||r>=n}
function filBilanHTML(){const n=FILS.ids.length,r=Object.keys(FILS.ans).filter(id=>!FILS.ans[id].pending).length;filFin();if(!filTermine())return `<div class="muted small center">${T('fil.reste','Encore {k} question(s) à faire dans ce sujet.',{k:n-r})}</div>`;
 const sc=Math.round(FILS.ok/n*200)/10;return `<div class="card sf center"><h3>${T('fil.fini','🏁 Sujet terminé')}</h3><div style="font-size:28px;font-weight:800">${sc}/20</div><div class="muted">${T('fil.score','{ok} bonne(s) réponse(s) sur {n}',{ok:FILS.ok,n})}</div><div class="row2" style="margin-top:10px"><button class="btn light" onclick="filRecommencer()">${T('fil.again','🔁 Recommencer')}</button><button class="btn coral" onclick="quitFil()">${T('fil.retour','← Retour')}</button></div></div>`}
function filFin(){const n=FILS.ids.length;if(FILS.fin||!filTermine())return;FILS.fin=true;clearInterval(FILT);const sc=Math.round(FILS.ok/n*200)/10;if(FILS.mode==='suj')logDone(FILS.mid,FILS.k,sc);
 if(FILS.end){S.exams=S.exams||[];S.exams.push({mid:FILS.mid,sc,n,ok:FILS.ok,d:today()});S.xp+=30}else S.xp+=20;if(FILS.week){S.wq=S.wq||{};S.wq[FILS.week]=Math.max(S.wq[FILS.week]||0,sc)}save()}
function filMaj(id){const q=QI[id],i=FILS.ids.indexOf(id),el=document.getElementById('fq-'+id);if(el&&q)el.outerHTML=filCarte(q,i);filFin();const t=document.getElementById('filTop');if(t)t.innerHTML=filTopHTML();const b=document.getElementById('filBilan');if(b)b.innerHTML=filBilanHTML()}
function filRep(q,ok,x){FILS.ans[q.id]=Object.assign({ok:!!ok},x||{});if(ok)FILS.ok++;rec(q,!!ok);if(ok&&FILS.mode==='diff'){delete S.diff[q.id];save()}filMaj(q.id)}
function filQ(id,v){const q=QI[id];if(!FILS||!q||FILS.ans[id]||FILS.expire)return;if(isM(q)){const s=FILS.ms[id]=FILS.ms[id]||[],i=s.indexOf(v);if(i>=0)s.splice(i,1);else s.push(v);filMaj(id);return}filRep(q,q.t==='vf'?v===q.v:v===q.a,{sel:v})}
function filValider(id){const q=QI[id],s=FILS.ms[id]||[];if(!s.length){toast(Tx('qm.none','Coche au moins une réponse'));return}filRep(q,sameSet(s,q.am),{sel:-1,ms:s.slice()})}
function filOpen(id){const q=QI[id];if(!FILS||!q||FILS.ans[id]||FILS.expire)return;const t=(document.getElementById('fo-'+id)||{}).value||'';const acc=(q.acc||[q.r]).map(nrm).filter(x=>x&&x.length>1),n=nrm(t);
 const auto=n&&acc.some(x=>n.includes(x)||(x.includes(n)&&n.length>=Math.max(4,x.length*.6)));if(auto)filRep(q,true,{txt:t});else{FILS.ans[id]={txt:t,pending:1};filMaj(id)}}
function filSelf(id,ok){const q=QI[id],a=FILS&&FILS.ans[id];if(!a||!a.pending)return;a.pending=0;a.ok=!!ok;if(ok)FILS.ok++;rec(q,!!ok);if(ok&&FILS.mode==='diff'){delete S.diff[q.id];save()}filMaj(id)}
function filRecommencer(){FILS.ans={};FILS.ms={};FILS.ok=0;FILS.fin=false;FILS.expire=false;if(FILS.min)FILS.end=Date.now()+FILS.min*60000;render();window.scrollTo(0,0);filChrono()}
SCREENS.fil={n:'Sujet (toutes les questions)',ctx:1,nonav:1,hdr:()=>{const m=matOf(FILS?FILS.mid:ctx.id);return miniHeader(esc(m.emo+' '+m.short),esc(FILS?FILS.label:''),`<button class="back" onclick="quitFil()">${Tx('quiz.quit','✕ Quitter')}</button>`)},blocks:['fil.main']};
B('fil.main','Sujet : toutes les questions',()=>{if(!FILS)return'';return `<div class="qtop" id="filTop">${filTopHTML()}</div>`+FILS.ids.map((id,i)=>QI[id]?filCarte(QI[id],i):'').join('')+`<div id="filBilan">${filBilanHTML()}</div>`});
/* liste des sujets d'une matière (fiche matière « Sujets d'examen » et rubrique de l'accueil) */
function sujListeHTML(m){const L=sujets(m.id);if(!L.length)return `<div class="empty">${T('toast.noq','Aucune question ici')}</div>`;
 return L.map((ids,k)=>{let seen=0,ok=0;ids.forEach(id=>{const s=S.qs[id];if(s){seen++;if(s.l)ok++}});const done=(S.done||[]).some(x=>x.mid===m.id&&x.k===k);
  return `<div class="suj sf ${done?'done':''}" onclick="startSujet('${jsq(m.id)}',${k})"><div class="no"><small>${esc(Tx('sujets.no','SUJET'))}</small>${k+1}</div><div class="tx"><b>${esc(sujTitre(m.id,k))}</b><small>${T('hsuj.s','{n} questions · {seen} faites · ✅ {ok}',{n:ids.length,seen,ok})}</small></div></div>`}).join('')}
const _matActSuj=BLK['matiere.actions'].html;BLK['matiere.actions'].html=function(){const m=matOf(ctx.id);if(!vueSuj(m)||garderOrig(m))return _matActSuj.apply(this,arguments);
 return `<div class="secT">${T('msuj.h','📝 Sujets')}<span class="ln"></span></div><div class="muted small" style="margin-bottom:8px">${T('msuj.help','Touche un sujet : toutes ses questions s’affichent, dans l’ordre, avec la correction dès que tu réponds.')}</div>`+sujListeHTML(m)};
B('home.sujets','Sujets (accueil)',()=>{const L=myMats().filter(m=>m.accueil&&(QBM[m.id]||[]).length);
 if(!L.length)return EDITMODE?`<div class="card sf"><h3>${T('hsuj.h','📝 DOCUMENT DE REVISION INFAS')}</h3><div class="empty">${esc('Coche « 📝 Sujets sur l’accueil » sur une matière (Éditeur → 📚 Contenu → Matières) : ses sujets apparaîtront ici.')}</div></div>`:'';
 return `<div class="secT">${T('hsuj.h','📝 DOCUMENT DE REVISION INFAS')}<span class="ln"></span></div>`+L.map((m,i)=>`<details class="card sf hsuj" ${i===0?'open':''}><summary style="cursor:pointer"><b>${esc(m.emo+' '+revTitre(m))}</b> <small class="muted">· ${sujets(m.id).length} ${esc(Tx('hsuj.n','sujets'))}</small></summary><div style="margin-top:8px">${sujListeHTML(m)}</div></details>`).join('')});
(function(){const H=SCREENS.home.blocks;if(!H.includes('home.sujets')){const i=H.indexOf('home.mat');H.splice(i<0?H.length:i,0,'home.sujets')}})();
/* une mise en page de l'accueil enregistrée avant cette version reçoit la rubrique, sans modifier la configuration */
const _layoutOfSuj=layoutOf;layoutOf=function(sc){const L=_layoutOfSuj(sc);if(sc!=='home'||!Array.isArray(L)||L.some(b=>b.id==='home.sujets'))return L;const C=L.slice(),i=C.findIndex(b=>b.id==='home.mat');C.splice(i<0?C.length:i,0,{id:'home.sujets',inst:'home.sujets'});return C};
/* volets de l'accueil : « 📝 Liste des sujets d'une matière » (type 'sujets') et bouton vers un sujet précis (go 'suj:<matière>:<n°>') */
const _custHTMLSuj=custHTML;custHTML=function(c,k){if(!c||c.type!=='sujets')return _custHTMLSuj.apply(this,arguments);const m=MATI[c.mat];
 if(!m||!(QBM[m.id]||[]).length)return EDITMODE?`<div class="card sf"><div class="empty">${esc('Volet « Sujets » : choisis une matière qui a des questions (✏️ Modifier le volet).')}</div></div>`:'';
 return `<div class="card sf">${`<h3>${esc((c.emo?c.emo+' ':'')+(c.title||m.title))}</h3>`}${sujListeHTML(m)}</div>`};
const _custGoSuj=custGo;custGo=function(k){const c=(E.custom||{})[k],g=String(c&&c.go||'');if(g.startsWith('suj:')){const p=g.split(':'),mid=p[1],n=+p[2];if(MATI[mid]&&sujets(mid)[n])startSujet(mid,n);else toast(Tx('toast.noq','Aucune question ici'));return}return _custGoSuj.apply(this,arguments)};
/* filières par sujet / chapitre : m.chFil = {n° de chapitre: ['IDE','SF']} ; sans réglage, un chapitre suit les filières de sa matière.
   Une matière devient visible pour une filière dès qu'un de ses sujets lui est attribué (ex. sujet de santé publique pour Sage-femme). */
function chFilOf(m,i){const L=(m&&m.chFil||{})[i];return Array.isArray(L)&&L.length?L:(m&&m.fil||[])}
const _isBaseFil=isBase;isBase=function(m){if(_isBaseFil(m))return true;if(!S||!S.fil||!S.niv||!m||!m.chFil)return false;const f=filBase(S.fil);
 return Object.keys(m.chFil).some(i=>Array.isArray(m.chFil[i])&&m.chFil[i].includes(f))&&nivMin(m)<=nivIdx(S.niv)};
const _visChFil=visCh;visCh=function(m){const v=_visChFil(m);if(!m||!m.chFil||!Object.keys(m.chFil).length||!S||!S.fil)return v;const f=filBase(S.fil);
 const out=v?new Set(v):new Set((m.ch||[]).map((c,i)=>i));(m.ch||[]).forEach((c,i)=>{if(!chFilOf(m,i).includes(f))out.delete(i)});return out.size===(m.ch||[]).length?null:out};
/* TOUS LES COURS POUR TOUS (décision de Fofana Mohamed, 23/11/2026) : la filière et la licence choisies à l'inscription ne cachent plus
   aucun cours ni chapitre. Elles servent au suivi (tableau de bord) et à l'ordre : les cours de sa filière et de sa licence d'abord.
   Les cours masqués au tableau de bord restent masqués, et les règles Gratuit / Premium ne changent pas. */
const RI_TOUS_COURS=true;
if(RI_TOUS_COURS){const aMoi=isBase;isBase=function(){return true};visCh=function(){return null};
 myMats=function(){const L=MAT.filter(m=>!m.off),moi=m=>{try{return aMoi(m)}catch(e){return false}};return L.filter(moi).concat(L.filter(m=>!moi(m)))}}
/* ---------- UNE SEULE APPLICATION : « cours complet » natif pour chaque matière, une seule progression ----------
   · « Voir le cours complet » (ancien « Voir l'application complète ») ouvre l'écran natif « cours » : même apparence,
     même progression et même gamification (XP, niveaux, ceintures, séries) que tout le portail. Les applis d'origine
     ne sont plus affichées aux étudiants ; en mode édition, « 📄 Appli d'origine » les ouvre encore pour référence ;
   · architecture commune aux 20 cours (modèle : Santé publique) : à revoir, Prépa D.E, quiz, flashcards, progression
     par licence, sommaire & cours, tableaux, images, glossaire, cas pratiques, formules, heures ; tuiles
     réordonnables / masquables dans le Studio (grille « cours:<matière> ») ;
   · fusion des progressions : une seule fois par appli, les résultats enregistrés par les 20 applis d'origine
     (DATA0.progMap, tools/carte_progression.py) s'ajoutent à la progression unique ; leurs clés sont seulement lues. */
/* matières qui gardent leur appli d'origine : réglage du Studio m.orig (aucune par défaut) */
/* Correction nationale garde l'accueil et l'organisation de son appli d'origine (voir § 30 : ses séances s'ouvrent dans le portail) */
const ORIG_DEF={xmvkq4zed:1};
function garderOrig(m){return!!(m&&m.src&&(m.orig===true||(m.orig!==false&&ORIG_DEF[m.id])))}
const _goCours=go;go=function(v,c,push){if(v==='appview'&&c&&c.id&&MATI[c.id]&&!c.raw&&!garderOrig(MATI[c.id]))v='cours';return _goCours.call(this,v,c||{},push)};
function chPct(mid,i){const ids=(QBM[mid]||[]).filter(q=>q.c===i);if(!ids.length)return null;let ok=0;ids.forEach(q=>{if((S.qs[q.id]||{}).l)ok++});return Math.round(ok/ids.length*100)}
function chCol(p){return p==null?'var(--line,#ddd)':p===0?'#B9C2BE':p<40?'#D64545':p<80?'#E0A12B':'#1FAE6B'}
function coursTuiles(m){const mid=m.id,R=DATA.res[mid]||{ch:[],comp:[]},T2=[],jm=jsq(mid);
 const nTab=(R.comp||[]).length+R.ch.reduce((a,c)=>a+((c.tabs||[]).length)+((c.pts||[]).length?1:0),0),nImg=R.ch.reduce((a,c)=>a+((c.imgs||[]).length),0);
 const G=glossAll(),nGl=G&&Array.isArray(G[mid])?G[mid].length:0,cas=(QBM[mid]||[]).filter(q=>q.s).length,F=fmMats(),fl=FICHE_LINKS.find(l=>l.mid===mid&&l.k==='form');
 const t=(id,e,l,n,on,c)=>T2.push({id,e,l,n,on,c});
 t('som','📖',Tx('co.som','Sommaire & cours'),Tx('co.som.s','{n} chapitres',{n:(m.ch||[]).length}),`go('sommaire',{id:'${jm}'})`,'#2B7BD8');
 t('quiz','🎯',Tx('co.quiz','Quiz'),Tx('co.quiz.s','{n} questions',{n:(QBM[mid]||[]).length}),`go('sujets',{id:'${jm}'})`,'#E8772E');
 if(cardsOf(mid).length)t('flash','🗂️',Tx('co.fl','Flashcards'),Tx('co.fl.s','{n} fiches',{n:cardsOf(mid).length}),`go('flashcfg',{id:'${jm}'})`,'#8A4FD8');
 if(cas)t('cas','🩺',Tx('co.cas','Cas pratiques'),Tx('co.cas.s','{n} questions sur cas',{n:cas}),`startFil('${jm}',QBM['${jm}'].filter(q=>q.s).map(q=>q.id),'${jsq(Tx('co.cas','Cas pratiques'))}','cas')`,'#C2410C');
 if(nTab)t('tab','📋',Tx('co.tab','Tableaux résumés'),Tx('co.tab.s','{n} résumés et tableaux',{n:nTab}),`S.resTab='ch';go('resumes',{id:'${jm}'})`,'#1F8A70');
 if((R.comp||[]).length)t('cmp','📚',Tx('co.cmp','Comparatifs'),Tx('co.cmp.s','{n} tableaux comparatifs',{n:R.comp.length}),`S.resTab='cmp';go('resumes',{id:'${jm}'})`,'#0E7490');
 if(nImg)t('img','🖼️',Tx('co.img','Images & schémas'),Tx('co.img.s','{n} images',{n:nImg}),`S.resTab='img';go('resumes',{id:'${jm}'})`,'#B45309');
 if(nGl)t('gl','🔤',Tx('co.gl','Glossaire'),Tx('co.gl.s','{n} termes',{n:nGl}),`go('gloss',{id:'${jm}'})`,'#475569');
 if(fl&&F[fl.m])t('form','🧮',Tx('co.form','Formules'),Tx('co.form.s','{n} chapitre(s)',{n:F[fl.m].length}),`go('formules',{m:'${jsq(fl.m)}'})`,'#7C3AED');
 t('heures','🕒',Tx('co.h','Heures de cours'),Tx('co.h.s','Planning du cours'),`go('heures',{id:'${jm}'})`,'#64748B');
 t('stats','📈',Tx('co.st','Statistiques'),Tx('co.st.s','Ta progression'),`tab('stats')`,'#0F766E');
 if(EDITMODE&&m.src)t('orig','📄',Tx('co.orig','Appli d’origine'),Tx('co.orig.s','Référence (mode édition seulement)'),`go('appview',{id:'${jm}',raw:1})`,'#94A3B8');
 return T2}
SCREENS.cours={n:'Cours complet',ctx:1,hdr:()=>{const m=matOf(ctx.id);return miniHeader(esc((m.fil||[]).join(' · '))+' · '+esc(nivLbl(m)),esc(m.emo+' '+m.short))},blocks:['matiere.badge','cours.main']};
B('cours.main','Cours complet (sommaire, quiz, flashcards…)',()=>{const m=matOf(ctx.id),mid=m.id,jm=jsq(mid),nd=diffIds(mid).length,pl=FICHE_LINKS.find(l=>l.mid===mid&&l.k==='prep'),pL=pl?prepChs(pl.pre):[];
 let h=nd?`<button class="btn coral" onclick="startDiff('${jm}')">${T('co.cont','▶ Continuer : {n} question(s) à revoir',{n:nd})}</button>`:'';
 if(pL.length)h+=actBtn(`go('prepmat',{id:'${jm}'})`,'star','🎓',T('fx.prep','Prépa examen D.E'),T('co.prep.s','{s} séries d’examen corrigées',{s:pL.length}));
 {const lc=FICHE_LINKS.find(l=>l.mid===mid&&l.k==='chap'),c=lc?chIdx(mid,lc.rx):-1;if(c>=0)h+=actBtn(`go('dech',{id:'${jm}',c:${c}})`,'star','🎓',T('fx.prep','Prépa examen D.E')+' · '+esc(chName(mid,c)),T('fx.chap.s','{n} questions corrigées',{n:(QBM[mid]||[]).filter(q=>q.c===c).length}))}
 if(vueSuj(m))h+=actBtn(`go('matiere',{id:'${jm}'})`,'edit','📝',T('co.suj','Sujets d’examen'),T('co.suj.s','{s} sujets, en entier',{s:sujets(mid).length}));
 h+=actBtn(`go('sujets',{id:'${jm}'})`,'edit','🎯',T('co.quiz2','Lancer le quiz'),T('co.quiz2.s','{n} questions · {s} sujets',{n:(QBM[mid]||[]).length,s:sujets(mid).length}));
 if(cardsOf(mid).length)h+=actBtn(`go('flashcfg',{id:'${jm}'})`,'cards','🗂️',T('co.fl2','Lancer les flashcards'),T('co.fl2.s','{n} fiches · répétition espacée',{n:cardsOf(mid).length}));
 const niv=DATA.niveaux.map(n=>({n,L:(m.ch||[]).map((c,i)=>i).filter(i=>(typeof chLvlAff==='function'?chLvlAff(m,i):chLvl(m,i))===n&&chVisible(mid,i))})).filter(x=>x.L.length);
 if(niv.length)h+=`<div class="card sf"><h3>${T('co.lic','Progression par licence')}</h3>${niv.map(x=>`<div style="margin:8px 0"><b>${esc(x.n)}</b> <small class="muted">· ${x.L.length} ${esc(Tx('co.chs','chapitres'))}</small><div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px">${x.L.map(i=>{const p=chPct(mid,i);return `<button title="${esc((i+1)+'. '+chName(mid,i)+(p==null?'':' · '+p+' %'))}" onclick="go('dech',{id:'${jm}',c:${i}})" style="width:26px;height:26px;border-radius:7px;border:0;cursor:pointer;background:${chCol(p)};color:#fff;font-size:11px;font-weight:700">${i+1}</button>`}).join('')}</div></div>`).join('')}<div class="muted small">${T('co.leg','Gris : non commencé · rouge < 40 % · ambre 40-79 % · vert ≥ 80 %')}</div></div>`;
 return h+grid('cours:'+mid,coursTuiles(m))});
SCREENS.sommaire={n:'Sommaire & cours',ctx:1,hdr:()=>{const m=matOf(ctx.id);return miniHeader(T('so.small','📖 Sommaire & cours'),esc(m.emo+' '+m.short))},blocks:['sommaire.main']};
B('sommaire.main','Sommaire du cours',()=>{const m=matOf(ctx.id),mid=m.id,jm=jsq(mid);const niv=DATA.niveaux.map(n=>({n,L:(m.ch||[]).map((c,i)=>i).filter(i=>(typeof chLvlAff==='function'?chLvlAff(m,i):chLvl(m,i))===n&&chVisible(mid,i))})).filter(x=>x.L.length);
 return niv.map(x=>`<div class="secT">${esc(x.n)}<span class="ln"></span></div>`+x.L.map(i=>{const p=chPct(mid,i),nq=(QBM[mid]||[]).filter(q=>q.c===i).length;
  return `<div class="card sf" style="padding:12px"><div style="display:flex;gap:10px;align-items:center"><span style="min-width:30px;height:30px;border-radius:8px;display:grid;place-items:center;background:${chCol(p)};color:#fff;font-weight:800">${i+1}</span><b style="flex:1">${esc(chName(mid,i))}</b>${p==null?'':`<small class="muted">${p} %</small>`}</div>
  <div class="row2" style="margin-top:8px"><button class="btn light" onclick="readCourse('${jm}',${i})">${T('so.read','📖 Lire le cours')}</button>${nq?`<button class="btn" onclick="startChap('${jm}',${i})">${T('so.quiz','🎯 Quiz du chapitre ({n})',{n:nq})}</button>`:''}</div></div>`}).join('')).join('')||`<div class="empty">${T('so.none','Aucun chapitre.')}</div>`});
/* fusion des progressions des 20 applis d'origine (une fois par appli ; leurs clés ne sont que lues) */
function recAppli(r){if(r==null||typeof r!=='object')return null;const nb=v=>typeof v==='number'&&isFinite(v)?v:undefined;
 let vus=nb(r.n);if(vus===undefined)vus=nb(r.s);if(vus===undefined)vus=nb(r.seenCount);let j=nb(r.k);if(j===undefined)j=nb(r.c);if(j===undefined)j=nb(r.good);if(j===undefined)j=nb(r.correctCount);if(j===undefined&&typeof r.ok==='number')j=r.ok;
 if(vus===undefined&&nb(r.c)!==undefined&&nb(r.w)!==undefined)vus=r.c+r.w;if(vus===undefined&&nb(r.good)!==undefined&&nb(r.bad)!==undefined)vus=r.good+r.bad;
 let ok;if(r.l===0||r.l===1)ok=r.l===1;else if(typeof r.last==='boolean'||r.last===0||r.last===1)ok=!!r.last;else if(typeof r.lastOk==='boolean')ok=r.lastOk;else if(typeof r.lastCorrect==='boolean')ok=r.lastCorrect;else if(typeof r.ok==='boolean')ok=r.ok;else if(typeof r.correct==='boolean')ok=r.correct;
 const dt=v=>typeof v==='number'&&isFinite(v)?v:(typeof v==='string'&&/^\d{4}-\d{2}-\d{2}/.test(v)?Date.parse(v.length===10?v+'T12:00:00Z':v):undefined);let t=dt(r.t);if(!t)t=dt(r.ts);if(!t)t=dt(r.lastSeenAt);if(!t)t=dt(r.d);
 if(vus===undefined&&ok!==undefined)vus=1;if(!vus)return null;if(j===undefined)j=ok?1:0;return{vus,j:Math.min(j,vus),ok,t}}
function cleQuestion(a,k){if(Object.prototype.hasOwnProperty.call(a.x||{},k))return a.x[k];const m=String(k).match(/^(.*?)(\d+)$/);return m&&m[1]===a.p?+m[2]+a.d:null}
function fusionApplis(){const M=typeof PROGMAP!=="undefined"?PROGMAP:null;if(!M||!S||!S.qs)return 0;let nq=0,xp=0,fait=false;S.fusion=S.fusion||{};
 Object.keys(M).forEach(app=>{const a=M[app];if(S.fusion[a.k]!=null)return;let raw=null;try{raw=localStorage.getItem(a.k)}catch(e){}if(raw==null)return;fait=true;
  let st=null;try{st=JSON.parse(raw)}catch(e){}const T3=st&&(a.c===''?st:st[a.c]);let n=0;
  if(T3&&typeof T3==='object')Object.keys(T3).forEach(k=>{const i=cleQuestion(a,k);if(i==null)return;const id=a.m+'.'+i;if(!QI[id])return;const r=recAppli(T3[k]);if(!r)return;
   const s=S.qs[id]||{n:0,k:0};const avant=!!S.qs[id];s.n+=r.vus;s.k+=r.j;if(r.ok!==undefined&&(!avant||(r.t&&(!s.t||r.t>=s.t))))s.l=r.ok?1:0;if(r.t)s.t=Math.max(s.t||0,r.t);if(!s.t)s.t=Date.now();S.qs[id]=s;
   if(r.ok===false)S.diff[id]=S.diff[id]||1;n++;xp+=r.j*10+(r.vus-r.j)*2});
  S.fusion[a.k]=n;nq+=n});
 if(!fait){if(!Object.keys(S.fusion).length)delete S.fusion;return 0}S.xp=(S.xp||0)+xp;save();if(nq)toast(Tx('fu.ok','📥 Ta progression des cours a été regroupée : {n} question(s) reprises',{n:nq}),5000);return nq}
/* les applis d'origine ne sont plus préchargées (elles ne s'affichent plus aux étudiants) ; en mode édition seulement */
const _prefetchCo=prefetchApp;prefetchApp=function(mid){if(!EDITMODE&&!garderOrig(MATI[mid]))return;return _prefetchCo.apply(this,arguments)};
const _keepPrepCo=keepPrepare;keepPrepare=function(mid){if(!EDITMODE&&!garderOrig(MATI[mid]))return;return _keepPrepCo.apply(this,arguments)};
/* libellé du bouton de la fiche matière : « application complète » pour une matière qui garde son appli d'origine */
const _matActOrig=BLK['matiere.actions'].html;BLK['matiere.actions'].html=function(){const h=_matActOrig.apply(this,arguments),m=matOf(ctx.id);if(!garderOrig(m))return h;
 return h.split(Tx('matiere.a3','Voir le cours complet')).join(Tx('matiere.a3o','Voir l’application complète')).split(Tx('matiere.a3.s','Sommaire, cours, quiz, flashcards, tableaux, images… dans la même appli')).join(Tx('matiere.a3o.s','L’application d’origine, avec sa structure'))};
/* « Sujets préparation D.E » de l'accueil : une matière « Sujets d'examen » s'ouvre directement sur la liste de ses sujets */
const _openDECo=openDE;openDE=function(id){const m=MATI[id];if(vueSuj(m)&&!garderOrig(m)){S.lastMat=id;save();VSTACK=[];go('matiere',{id});return}return _openDECo.apply(this,arguments)};
let FUSION0=false;const _renderFu=render;render=function(){const r=_renderFu.apply(this,arguments);if(!FUSION0&&S&&S.qs&&QI){FUSION0=true;try{if(fusionApplis())_renderFu.apply(this,arguments)}catch(e){console.error(e)}}return r};
/* volets : destinations par matière (cours complet, quiz, flashcards, prépa D.E) */
const _custGoCo=custGo;custGo=function(k){const c=(E.custom||{})[k],g=String(c&&c.go||''),m=g.match(/^(cours|quiz|flash|prep):(.+)$/);if(m&&MATI[m[2]]){const id=m[2];S.lastMat=id;
 if(m[1]==='cours')go('cours',{id});else if(m[1]==='quiz')go('sujets',{id});else if(m[1]==='flash')go('flashcfg',{id});else go('prepmat',{id});return}return _custGoCo.apply(this,arguments)};
/* ---------- CONTENUS RAPATRIÉS DES APPLIS D'ORIGINE (source/master/plus, blocs app-xdata-plus-<matière>) ----------
   blocs (progression par bloc), lic (licence des chapitres), course (cours absents du portail), nums (chiffres clés),
   div (divergences), cmp (cours comparés), fiches (molécules, algorithmes, médicaments, pathologies), cas (cas
   cliniques), prep (épreuves de prépa D.E : questions jamais mélangées aux quiz du cours), groupes (sujets par antenne).
   Rien n'est modifié dans les données d'origine : ces contenus s'ajoutent à l'affichage. */
function plusOf(mid){return XD['plus-'+mid]||null}
function plusPret(mid){return typeof needX==='function'&&needX('plus-'+mid)?ensureX('plus-'+mid):null}   // site publié : chargé à la demande
(function(){const st=document.createElement('style');st.textContent='.ptab{width:100%;border-collapse:collapse;font-size:13px;margin:6px 0}.ptab th,.ptab td{border:1px solid var(--line,#ddd);padding:5px 7px;text-align:left;vertical-align:top}.ptab th{background:var(--soft,#f3f3f3)}.palgo{padding-left:18px;font-size:14px}.palgo li{margin:4px 0}.pfr{white-space:pre-line}';document.head.appendChild(st)})();
const _courseHTMLPlus=courseHTML;courseHTML=function(mid,c){const L=(DATA.course||{})[mid],t=L&&L[c],P=plusOf(mid);if(!(t&&t.length>40)&&P&&P.course&&P.course[c])return P.course[c];return _courseHTMLPlus.apply(this,arguments)};
const _readCoursePlus=readCourse;readCourse=function(mid,c,qid){const p=plusPret(mid);if(p)return p.then(()=>readCourse(mid,c,qid));return _readCoursePlus.apply(this,arguments)};
/* licence d'affichage d'un chapitre (progression par licence, sommaire) : réglage du Studio, sinon celle de l'appli
   d'origine (plus.lic), sinon celle du cours ; elle ne masque aucun chapitre (la visibilité reste celle du Studio) */
function chLvlAff(m,i){const o=(m.chLvl||{})[i];if(o&&nivIdx(o)>=0)return o;const P=plusOf(m.id),l=P&&P.lic&&P.lic[i];return l&&nivIdx(l)>=0?l:chLvl(m,i)}
/* questions des épreuves de prépa D.E (identifiants <matière>.x<n>, hors des quiz du cours) */
const _applyContentPlus=applyContent;applyContent=function(){_applyContentPlus.apply(this,arguments);
 MAT.forEach(m=>{const P=plusOf(m.id);if(!P)return;
  if(P.prep){let n=0,h=0;P.prep.sujets.forEach(s=>{s.ids=s.q.map(q=>{const id=m.id+(q.nc?'.xh'+(h++):'.x'+(n++));QI[id]=ncEdit(Object.assign({},q,{id,m:m.id,c:-1}));return id})})}})};
/* rubriques en plus dans « cours complet » */
const PLUS_RUB={nums:['🔢','Chiffres clés','#0E7490'],div:['⚠️','Divergences entre les cours','#B45309'],cmp:['📚','Cours comparés','#1F8A70'],fiches:['💊','Fiches','#7C3AED'],cas:['🩺','Cas cliniques','#C2410C']};
const _coursTuilesPlus=coursTuiles;coursTuiles=function(m){const T2=_coursTuilesPlus.apply(this,arguments),P=plusOf(m.id),jm=jsq(m.id);
 if(P)Object.keys(PLUS_RUB).forEach(k=>{if(!(P[k]||[]).length)return;const r=PLUS_RUB[k];const lab=k==='fiches'?[...new Set(P.fiches.map(f=>f.g))].join(' · '):Tx('plus.'+k,r[1]);
  T2.splice(T2.length-2,0,{id:'p'+k,e:r[0],l:esc(lab),n:esc(Tx('plus.n','{n} éléments',{n:P[k].length})),on:`go('plus',{id:'${jm}',k:'${k}'})`,c:r[2]})});
 T2.splice(T2.length-2,0,{id:'exam',e:'⏱️',l:esc(Tx('co.exam','Examen blanc')),n:esc(Tx('co.exam.s','{n} questions chronométrées',{n:(S.examCfg||{n:40}).n})),on:`go('examcfg',{id:'${jm}'})`,c:'#BE123C'});
 return T2};
const _coursMainPlus=BLK['cours.main'].html;BLK['cours.main'].html=function(){let h=_coursMainPlus.apply(this,arguments);const m=matOf(ctx.id),P=plusOf(m.id),jm=jsq(m.id);if(!P)return h;
 if(P.prep){const n=P.prep.sujets.reduce((a,s)=>a+s.q.length,0);const b=actBtn(`go('prepplus',{id:'${jm}'})`,'star','🎓',T('pp.t','Prépa examen D.E'),T('pp.s','{s} épreuves corrigées · {n} questions',{s:P.prep.sujets.length,n}));const i=h.indexOf('<button class="act');h=i<0?b+h:h.slice(0,i)+b+h.slice(i)}
 if((P.blocs||[]).length){const card=`<div class="card sf"><h3>${T('co.blocs','Progression par bloc')}</h3>${P.blocs.map(b=>{const L=b.ch.filter(i=>chVisible(m.id,i));if(!L.length)return'';let ok=0,tot=0;L.forEach(i=>{const p=chPct(m.id,i);if(p!=null){tot++;ok+=p}});
   return `<div style="margin:8px 0"><b>${esc(b.t)}</b> <small class="muted">· ${L.length} ${esc(Tx('co.chs','chapitres'))}${tot?' · '+Math.round(ok/tot)+' %':''}</small><div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px">${L.map(i=>{const p=chPct(m.id,i);return `<button title="${esc((i+1)+'. '+chName(m.id,i)+(p==null?'':' · '+p+' %'))}" onclick="go('dech',{id:'${jm}',c:${i}})" style="width:26px;height:26px;border-radius:7px;border:0;cursor:pointer;background:${chCol(p)};color:#fff;font-size:11px;font-weight:700">${i+1}</button>`}).join('')}</div></div>`}).join('')}</div>`;
  const i=h.indexOf('<div class="grid"');h=i<0?h+card:h.slice(0,i)+card+h.slice(i)}
 return h};
/* écran d'une rubrique en plus */
/* images rapatriées : k = image du fichier maître ; i = image intégrée (res, chargée à la demande sur le site publié) */
function plusImgKey(mid,g){if(!g)return null;if(g.k)return g.k;const P=plusOf(mid),L=P&&P.res&&P.res.ch&&P.res.ch[0]&&P.res.ch[0].imgs,v=L&&L[g.i]&&L[g.i][0];if(!v)return null;
 if(String(v).startsWith('data:')){const k='xp'+mid+'_'+g.i;IMGR[k]=v;return k}return v}
function plusQimg(mid){const P=plusOf(mid);if(!P||!P.qimg)return;Object.keys(P.qimg).forEach(i=>{const q=QI[mid+'.'+i];if(q&&q.img==null){const k=plusImgKey(mid,(P.gal||[])[P.qimg[i]]);if(k)q.img=k}})}
const _applyContentImg=applyContent;applyContent=function(){_applyContentImg.apply(this,arguments);MAT.forEach(m=>{try{plusQimg(m.id)}catch(e){}})};
const _startFilImg=startFil;startFil=function(mid){const a=arguments,p=mid&&plusPret(mid);if(p){p.then(()=>{plusQimg(mid);_startFilImg.apply(this,a)});return}return _startFilImg.apply(this,a)};
const _coursTuilesImg=coursTuiles;coursTuiles=function(m){const T2=_coursTuilesImg.apply(this,arguments),P=plusOf(m.id);
 if(P&&(P.gal||[]).length&&!T2.some(t=>t.id==='img'))T2.splice(T2.length-2,0,{id:'img',e:'🖼️',l:esc(Tx('co.img','Images & schémas')),n:esc(Tx('co.img.s','{n} images',{n:P.gal.length})),on:`go('plus',{id:'${jsq(m.id)}',k:'gal'})`,c:'#B45309'});return T2};
PLUS_RUB.gal=['🖼️','Images & schémas','#B45309'];

SCREENS.plus={n:'Rubrique du cours',ctx:1,hdr:()=>{const m=matOf(ctx.id),r=PLUS_RUB[ctx.k]||['','',''];return miniHeader(esc(m.emo+' '+m.short),esc(r[0]+' '+Tx('plus.'+ctx.k,r[1])))},blocks:['plus.main']};
function plusChTitre(mid,c){return c==null?'':esc((c+1)+'. '+chName(mid,c))}
B('plus.main','Rubrique (chiffres, divergences, comparés, fiches, cas)',()=>{const mid=ctx.id,P=plusOf(mid),k=ctx.k,L=(P&&P[k])||[];if(!L.length)return `<div class="empty">${T('fm.none','Bientôt disponible.')}</div>`;
 if(k==='nums'){const by=new Map();L.forEach(x=>{const c=x.ch==null?-1:x.ch;if(!by.has(c))by.set(c,[]);by.get(c).push(x)});
  return [...by.keys()].sort((a,b)=>a-b).map(c=>`${c>=0?`<div class="secT">${plusChTitre(mid,c)}<span class="ln"></span></div>`:''}<div class="card sf">${by.get(c).map(x=>`<div style="padding:6px 0;border-bottom:1px solid var(--line,#eee)"><b style="color:var(--coral)">${esc(x.v)}</b><div class="small">${esc(x.l)}</div></div>`).join('')}</div>`).join('')}
 if(k==='fiches'){const G=[...new Set(L.map(f=>f.g))];return G.map(g=>`<div class="secT">${esc(g)}<span class="ln"></span></div>`+L.filter(f=>f.g===g).map(f=>`<details class="card sf"><summary style="cursor:pointer"><b>${esc(f.t)}</b></summary><div style="margin-top:8px">${f.html}</div></details>`).join('')).join('')}
 if(k==='cas')return L.map((c,i)=>`<details class="card sf" ${i?'':'open'}><summary style="cursor:pointer"><b>🩺 ${esc(c.t)}</b></summary><div class="pfr small" style="margin:8px 0">${esc(c.ctx)}</div>${(c.steps||[]).map((s,j)=>`<div style="margin:8px 0"><b>${esc(s.q)}</b><details><summary style="cursor:pointer" class="muted small">${T('pl.voir','Voir la réponse')}</summary><div class="fb good pfr">${esc(s.r)}</div></details></div>`).join('')}</details>`).join('');
 return L.map(x=>`<details class="card sf"><summary style="cursor:pointer"><b>${esc(x.t)}</b>${x.ch!=null?` <small class="muted">· ${plusChTitre(mid,x.ch)}</small>`:''}</summary><div style="margin-top:8px">${x.html}</div></details>`).join('')});
const _plusMainImg=BLK['plus.main'].html;BLK['plus.main'].html=function(){if(ctx.k!=='gal')return _plusMainImg.apply(this,arguments);const mid=ctx.id,P=plusOf(mid);
 const p=plusPret(mid);if(p){p.then(()=>{if(VIEW==='plus')render()});return `<div class="empty">${T('pl.load','Chargement des images…')}</div>`}
 const L=(P&&P.gal)||[],by=new Map();L.forEach(g=>{const c=g.ch==null?-1:g.ch;if(!by.has(c))by.set(c,[]);by.get(c).push(g)});
 return [...by.keys()].sort((a,b)=>a-b).map(c=>`${c>=0?`<div class="secT">${plusChTitre(mid,c)}<span class="ln"></span></div>`:''}`+by.get(c).map(g=>{const k=plusImgKey(mid,g),src=k&&imgSrc(k);return src?`<figure class="xfig card sf"><img loading="lazy" decoding="async" src="${src}" alt="" loading="lazy" onclick="zoomImg('${jsq(k)}','${jsq(g.cap||'')}')">${g.cap?`<figcaption>🖼️ ${esc(g.cap)}</figcaption>`:''}</figure>`:''}).join('')).join('')||`<div class="empty">${T('fm.none','Bientôt disponible.')}</div>`};
/* épreuves de prépa D.E rapatriées */
SCREENS.prepplus={n:'Prépa examen D.E (épreuves)',ctx:1,hdr:()=>{const m=matOf(ctx.id);return miniHeader(T('pm.small','🎓 Prépa examen D.E'),esc(m.emo+' '+m.short))},blocks:['prepplus.main']};
B('prepplus.main','Épreuves de prépa D.E',()=>{const mid=ctx.id,P=plusOf(mid),jm=jsq(mid);if(!P||!P.prep)return `<div class="empty">${T('fm.none','Bientôt disponible.')}</div>`;
 return `<div class="muted small" style="margin-bottom:8px">${esc(P.prep.t||'')}</div>`+P.prep.sujets.map((s,k)=>{let seen=0,ok=0;(s.ids||[]).forEach(id=>{const r=S.qs[id];if(r){seen++;if(r.l)ok++}});
  return `<div class="suj sf" onclick="startFil('${jm}',plusOf('${jm}').prep.sujets[${k}].ids,'${jsq(s.t)}','prep')"><div class="no"><small>${esc(Tx('pp.no','ÉPREUVE'))}</small>${k+1}</div><div class="tx"><b>${esc(s.t)}</b><small>${T('hsuj.s','{n} questions · {seen} faites · ✅ {ok}',{n:s.q.length,seen,ok})}</small></div></div>`}).join('')});
/* Correction 2025 : sujets regroupés par antenne */
const _sujListePlus=sujListeHTML;sujListeHTML=function(m){const P=plusOf(m.id);if(!P||!(P.groupes||[]).length||!vueSuj(m))return _sujListePlus.apply(this,arguments);
 const L=sujets(m.id),pos={};L.forEach((ids,k)=>pos[ids.c]=k);const vu=new Set();const row=k=>{vu.add(k);const ids=L[k];let seen=0,ok=0;ids.forEach(id=>{const s=S.qs[id];if(s){seen++;if(s.l)ok++}});const done=(S.done||[]).some(x=>x.mid===m.id&&x.k===k);
  return `<div class="suj sf ${done?'done':''}" onclick="startSujet('${jsq(m.id)}',${k})"><div class="no"><small>${esc(Tx('sujets.no','SUJET'))}</small>${k+1}</div><div class="tx"><b>${esc(sujTitre(m.id,k))}</b><small>${T('hsuj.s','{n} questions · {seen} faites · ✅ {ok}',{n:ids.length,seen,ok})}</small></div></div>`};
 let h=P.groupes.map(g=>{const ks=g.ch.map(c=>pos[c]).filter(k=>k!=null&&!vu.has(k));return ks.length?`<details class="card sf"><summary style="cursor:pointer"><b>${esc(g.t)}</b> <small class="muted">· ${ks.length} ${esc(Tx('hsuj.n','sujets'))}</small></summary><div style="margin-top:8px">${ks.map(row).join('')}</div></details>`:''}).join('');
 const reste=L.map((x,k)=>k).filter(k=>!vu.has(k));if(reste.length)h+=reste.map(row).join('');return h};
/* ---------- 30. APPLIS GARDÉES (Correction nationale) : accueil et organisation de l'appli d'origine ; chaque séance qu'elle lance
   s'ouvre dans le portail — toutes les questions en une fois, correction dès qu'on coche, « ✏️ Modifier » en mode édition —
   avec la progression unique (et la progression de l'appli tenue à jour, pour ses propres compteurs) ---------- */
const FIL_APPLI={xmvkq4zed:'cn25'};
function filPont(){var P=window.parent;function pose(){var o=window.startSession;if(typeof o!=='function'||o.__ri)return;
  var f=function(opts){try{var ids=((opts&&opts.questions)||[]).map(function(q){return q&&q.id});if(P&&P.riFilAppli&&P.riFilAppli(window,ids,(opts&&opts.title)||''))return}catch(e){}return o.apply(this,arguments)};f.__ri=1;window.startSession=f}
 document.addEventListener('DOMContentLoaded',pose);setTimeout(pose,0);setInterval(pose,1500)}
const _appExtraFil=appExtra;appExtra=function(m){const r=_appExtraFil.apply(this,arguments);if(m&&FIL_APPLI[m.src]&&typeof PROGMAP!=='undefined'&&PROGMAP[FIL_APPLI[m.src]])r.js+='<script>('+filPont.toString()+')()<'+'/script>';return r};
window.riFilAppli=function(win,ids,titre){const mid=VIEW==='appview'&&ctx&&ctx.id;const m=mid&&MATI[mid];const a=m&&FIL_APPLI[m.src]&&PROGMAP[FIL_APPLI[m.src]];if(!a)return false;
 const map={},L=[];(ids||[]).forEach(k=>{const i=cleQuestion(a,k);if(i==null)return;const id=a.m+'.'+i;if(!QI[id]||map[id])return;map[id]=k;L.push(id)});if(!L.length)return false;
 if(window.__riSonde){try{window.__riSonde(L)}catch(e){}return true}
 startFil(a.m,L,titre||m.title,'app',null);if(FILS)FILS.app={win,map,a};return true};
/* la progression de l'appli (ses propres compteurs, format « seenCount ») suit : par l'appli si son cadre est encore affiché, sinon
   directement dans sa clé (le cadre rechargé la relit). La fusion vers la progression unique est déjà faite une fois pour toutes. */
function filAppliRec(a,k,ok){let P={};try{P=JSON.parse(localStorage.getItem(a.k)||'{}')||{}}catch(e){}const T=a.c===''?P:(P[a.c]=P[a.c]||{});
 const c=T[k]||{seenCount:0,correctCount:0,streak:0},I=[1,1,3,7,16,35,60];c.seenCount=(c.seenCount||0)+1;if(ok)c.correctCount=(c.correctCount||0)+1;c.lastCorrect=ok;c.status=ok?'mastered':'missed';
 c.streak=ok?(c.streak||0)+1:0;c.lastSeenAt=Date.now();c.nextReviewAt=c.lastSeenAt+I[Math.min(c.streak,I.length-1)]*864e5;T[k]=c;try{localStorage.setItem(a.k,JSON.stringify(P))}catch(e){}}
const _recFil=rec;rec=function(q,ok){const r=_recFil.apply(this,arguments);try{const A=FILS&&FILS.app;if(A&&q&&A.map[q.id]){const w=A.win,fe=w&&!w.closed&&w.frameElement;
 if(fe&&document.contains(fe)&&typeof w.recordAnswer==='function')w.recordAnswer(A.map[q.id],!!ok);else filAppliRec(A.a,A.map[q.id],!!ok)}}catch(e){}return r};
/* ---------- 31. QUESTIONS HORS DES COURS FOURNIS : remises dans leurs sujets, SANS corrigé (rien n'est inventé) ----------
   plus/<matière>.json : prep.sujets[].q[] avec nc:1 (épreuves rapatriées) et nc:[{a, av, …}] (sujets du portail : placée
   après — ou avant si av — la question n° a). Ces questions ne sont ni notées ni comptées, ne vont dans aucun tirage (quiz,
   examen blanc, notions à revoir) : elles s'affichent dans le sujet entier. Le Studio peut leur donner un corrigé
   (« ✏️ Modifier cette question ») : elles deviennent alors des questions normales du sujet. */
let NCA={},NCB={};
const isNC=q=>!!(q&&q.nc&&!((q.t==='qcm'&&q.a!=null&&q.a>=0&&(q.o||[]).length>1)||(q.t==='vf'&&(q.v===0||q.v===1))||(q.t==='open'&&q.r)));
function ncEdit(q){const c=E.content||{};return c.q&&c.q[q.id]?Object.assign({},q,c.q[q.id],{id:q.id,m:q.m,c:q.c}):q}
const _applyContentNC=applyContent;applyContent=function(){_applyContentNC.apply(this,arguments);NCA={};NCB={};const del=new Set((E.content||{}).qDel||[]);
 /* questions corrigées depuis l'appli d'origine (plus.fix : n° → champs ; ex. QCM / QCD de la Correction nationale importés en questions
    ouvertes) ; une modification faite dans le Studio reste prioritaire */
 const cq=(E.content||{}).q||{};MAT.forEach(m=>{const P=plusOf(m.id);if(!P||!P.fix)return;Object.keys(P.fix).forEach(n=>{const id=m.id+'.'+n,q=QI[id];if(!q||cq[id])return;
  Object.assign(q,{r:undefined,acc:undefined,a:undefined,am:undefined,v:undefined},P.fix[n]);['r','acc','a','am','v'].forEach(k=>{if(q[k]===undefined)delete q[k]})})});
 MAT.forEach(m=>{const P=plusOf(m.id);if(P&&P.prep&&del.size)P.prep.sujets.forEach(s=>{if(s.ids)s.ids=s.ids.filter(id=>!del.has(id))});if(!P||!Array.isArray(P.nc))return;P.nc.forEach((x,j)=>{const id=m.id+'.h'+j,an=m.id+'.'+x.a,A=QI[an];if(del.has(id)||!A)return;
  const q=Object.assign({},x,{id,m:m.id,c:A.c});delete q.a;delete q.av;QI[id]=ncEdit(q);const T=x.av?NCB:NCA;(T[an]=T[an]||[]).push(id)})})};
/* sujet ou chapitre affiché en entier : les questions hors cours reprennent leur place ; ailleurs (tirages, examens) : retirées */
const NC_MODES=['suj','ch','chap','app','prep'];
const _startFilNC=startFil;startFil=function(mid,ids,label,mode){let L=(ids||[]).slice();
 if(NC_MODES.includes(mode||'suj')){const o=[];L.forEach(id=>{(NCB[id]||[]).forEach(x=>o.push(x));o.push(id);(NCA[id]||[]).forEach(x=>o.push(x))});L=o.filter((x,i)=>o.indexOf(x)===i)}
 else L=L.filter(id=>!isNC(QI[id]));arguments[1]=L;return _startFilNC.apply(this,arguments)};
/* comptes, note et fin du sujet : sans les questions hors cours */
function sansNC(f,self,args){if(!FILS)return f.apply(self,args);const ids=FILS.ids,ans=FILS.ans;if(!ids.some(id=>isNC(QI[id])))return f.apply(self,args);
 FILS.ids=ids.filter(id=>!isNC(QI[id]));FILS.ans={};Object.keys(ans).forEach(k=>{if(!isNC(QI[k]))FILS.ans[k]=ans[k]});try{return f.apply(self,args)}finally{FILS.ids=ids;FILS.ans=ans}}
const _filTopNC=filTopHTML;filTopHTML=function(){return sansNC(_filTopNC,this,arguments)};
const _filBilNC=filBilanHTML;filBilanHTML=function(){return sansNC(_filBilNC,this,arguments)};
const _filFinNC=filFin;filFin=function(){return sansNC(_filFinNC,this,arguments)};
const _filCarteNC=filCarte;filCarte=function(q,i){if(!isNC(q))return _filCarteNC.apply(this,arguments);const L='ABCDEFGH';
 const body=(q.t==='qcm'?(q.o||[]).map((o,oi)=>`<div class="opt ncopt"><span class="k">${L[oi]}</span><span>${esc(o)}</span></div>`).join(''):q.t==='vf'?`<div class="vfrow"><div class="opt ncopt">${esc(Tx('quiz.true','Vrai'))}</div><div class="opt ncopt">${esc(Tx('quiz.false','Faux'))}</div></div>`:'')+
  `<div class="fb neu ncfb">${q.ncr?`<div class="h">${T('ncr.h','📎 Pas de proposition retenue dans le corrigé')}</div><div>${T('ncr.sub','Le corrigé ne valide aucune de ces propositions. Question non notée.')}</div>`:`<div class="h">${T('nc.h','📎 Hors des cours fournis')}</div><div>${T('nc.sub','Cette question du sujet n’est pas traitée dans les cours : aucun corrigé n’est proposé pour ne rien inventer. Elle n’est pas notée.')}</div>`}${q.why?`<div class="ex">${esc(q.why)}</div>`:''}</div>`;
 return `<div class="filq ncq" id="fq-${esc(q.id)}" style="margin-bottom:18px">${edOn()?`<div class="riedq">${qEdBtn(q.id)}</div>`:''}${qCard(Object.assign({},q,{c:q.c<0?-1:q.c}),`<div class="muted small" style="margin:2px 0 6px">${T('fil.num','Question {i}/{n}',{i:i+1,n:FILS.ids.length})}</div>`+body)}</div>`};
(function(){const st=document.createElement('style');st.textContent='.ncq .card{opacity:.92;border-style:dashed}.ncopt{cursor:default;pointer-events:none}.ncfb .ex{margin-top:6px}';document.head.appendChild(st)})();
/* ---------- 32. COUVERTURES de tous les cours et de tous les sujets (taille réglable : voir § 28) ----------
   cours : clé 'mat:<matière>' (fiche matière, cours complet) ; sujet : 'ch:<matière>:<chapitre>' quand le sujet est un chapitre
   (affichage « Sujets d'examen », séries D.E), 'suj:<matière>:<n°>' (sujets d'environ 50 questions), 'prep:<matière>:<n°>'
   (épreuves de prépa D.E), 'fil:<matière>:<titre>' (séances lancées par une appli gardée). */
function sujCvKey(mid,k){const m=MATI[mid];if(vueSuj(m)){const L=sujets(mid)[k];if(L&&L.c!=null)return'ch:'+mid+':'+L.c}return'suj:'+mid+':'+k}
function filCvKey(){if(!FILS)return'';const F=FILS,mid=F.mid||'';if(F.mode==='suj'&&F.k!=null)return sujCvKey(mid,F.k);
 if(F.mode==='prep'){const P=plusOf(mid),i=P&&P.prep?P.prep.sujets.findIndex(s=>s.t===F.label):-1;if(i>=0)return'prep:'+mid+':'+i}
 if(F.mode==='ch'||F.mode==='chap'){const cs=[...new Set(F.ids.map(id=>QI[id]&&QI[id].c))];if(cs.length===1&&cs[0]!=null&&cs[0]>=0)return'ch:'+mid+':'+cs[0]}
 return'fil:'+mid+':'+String(F.label||'').slice(0,80)}
const _coursCv=BLK['cours.main'].html;BLK['cours.main'].html=function(){const k='mat:'+ctx.id;return cvBan(k)+coverEd(k)+_coursCv.apply(this,arguments)};
const _filCv=BLK['fil.main'].html;BLK['fil.main'].html=function(){const h=_filCv.apply(this,arguments);if(!FILS)return h;const k=filCvKey();return cvBan(k)+coverEd(k)+h};
(function(){const st=document.createElement('style');st.textContent='.cvsuj{width:58px;height:58px;object-fit:cover;border-radius:12px;flex:none}.cvsz{display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:12px;font-weight:800;font-size:13px;background:#fff3cd;color:#5A3B00;border:1px dashed #d4a43a}.cvsz input{width:120px}.cvban img{width:100%}';document.head.appendChild(st)})();
/* ---------- 33. SUPPRIMER DES IMAGES dans l'éditeur : ✕ sur chaque image (galeries, images & schémas, corrections) ----------
   E.content.imgDel = clés d'image supprimées (la même image disparaît partout où elle sert) ; rien n'est effacé des données :
   « ↶ Annuler » du Studio ou « ♻️ Rétablir les images supprimées » (Studio → Matières) les fait revenir. */
const imgDelSet=()=>new Set(((E.content||{}).imgDel)||[]);
function imgCle(el){const m=(el.getAttribute('onclick')||'').match(/zoomImg\('((?:[^'\\]|\\.)*)'/);return m?m[1].replace(/\\(.)/g,'$1'):null}
function imgDelPass(){const D=imgDelSet(),ed=edOn();$$('[onclick*="zoomImg("]').forEach(el=>{if(el.closest('#lb'))return;const k=imgCle(el);if(k==null)return;const h=el.closest('figure')||el;
  if(D.has(k)){if(h.style.display!=='none'){h.style.display='none';h.dataset.imgdel='1'}return}if(h.dataset.imgdel){h.style.display='';delete h.dataset.imgdel}
  const b=h.querySelector(':scope > .imgdel');if(!ed){if(b)b.remove();return}if(b)return;if(getComputedStyle(h).position==='static')h.style.position='relative';
  h.insertAdjacentHTML('beforeend',`<button class="imgdel" title="${esc(Tx('img.del.t','Supprimer cette image'))}" onclick="event.stopPropagation();imgSupprimer('${jsq(k)}')">✕</button>`)})}
function imgSupprimer(k){const go=()=>{const c=E.content=E.content||{};c.imgDel=[...new Set((c.imgDel||[]).concat([k]))];try{window.PORTAIL_EDITOR.commit('Image supprimée')}catch(e){}
  toast(Tx('img.del.ok','🗑️ Image supprimée (↶ Annuler dans le Studio pour la rétablir)'));imgDelPass()};
 askRI(Tx('img.del.q','Supprimer cette image ? Elle disparaîtra partout où elle est utilisée (galeries, images & schémas, corrections). Vous pourrez la rétablir.'),go,Tx('img.del.ok2','Supprimer'),Tx('img.del.no','Annuler'))}
function imgRetablir(){const c=E.content||{};if(!(c.imgDel||[]).length)return;delete c.imgDel;try{window.PORTAIL_EDITOR.commit('Images supprimées rétablies')}catch(e){}imgDelPass();render()}
(function(){let p=0;const run=()=>{p=0;try{imgDelPass()}catch(e){}};const mo=new MutationObserver(()=>{if(!p)p=requestAnimationFrame(run)});
 const on=()=>{mo.observe(document.body,{childList:true,subtree:true});run()};if(document.body)on();else document.addEventListener('DOMContentLoaded',on);
 const st=document.createElement('style');st.textContent='.imgdel{position:absolute;top:6px;right:6px;z-index:3;background:#c0392b;color:#fff;border:none;border-radius:10px;padding:5px 9px;font-weight:800;font-size:14px;line-height:1;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.25)}';document.head.appendChild(st)})();
/* ---------- 34. COUVERTURE DEPUIS LES LISTES (mode édition) : bouton « 🖼️ » sur chaque sujet / épreuve de prépa D.E / série,
   sans avoir à l'ouvrir (la taille et le retrait se règlent en haut du sujet) ---------- */
function cvCleDe(el){const oc=el.getAttribute('onclick')||'';let m=oc.match(/go\('dech',\{id:'([^']+)',c:(\d+)/);if(m)return'ch:'+m[1]+':'+m[2];
 m=oc.match(/startSujet\('([^']+)',(\d+)\)/);if(m)return sujCvKey(m[1],+m[2]);m=oc.match(/startFil\('([^']+)',plusOf\('[^']+'\)\.prep\.sujets\[(\d+)\]/);if(m)return'prep:'+m[1]+':'+m[2];return''}
function cvRowPass(){const ed=edOn(),liste=['prepmat','prepplus','sujets','sujexam'].includes(VIEW);$$('#app [onclick]').forEach(el=>{if(!liste&&!el.matches('.suj,.act')&&!el.querySelector(':scope > .cvrow'))return;if(el.closest('.ed-tb,.cved'))return;const b=el.querySelector(':scope > .cvrow');if(!ed){if(b)b.remove();return}if(b)return;
  const k=cvCleDe(el);if(!k)return;if(getComputedStyle(el).position==='static')el.style.position='relative';
  el.insertAdjacentHTML('beforeend',`<button class="cvrow" title="${esc(Tx('cv.add','Ajouter une couverture'))}" onclick="event.stopPropagation();coverPick('${jsq(k)}')">🖼️${coverOf(k)?'✓':'＋'}</button>`)})}
(function(){let p=0;const run=()=>{p=0;try{cvRowPass()}catch(e){}};const mo=new MutationObserver(()=>{if(!p)p=requestAnimationFrame(run)});
 const on=()=>{mo.observe(document.body,{childList:true,subtree:true});run()};if(document.body)on();else document.addEventListener('DOMContentLoaded',on);
 const st=document.createElement('style');st.textContent='.cvrow{position:absolute;top:6px;right:6px;z-index:3;background:#fff3cd;color:#5A3B00;border:1px dashed #d4a43a;border-radius:10px;padding:4px 8px;font-weight:800;font-size:13px;line-height:1;cursor:pointer}';document.head.appendChild(st)})();
/* PROGMAP:début (tools/carte_progression.py) */const PROGMAP={"sonu":{"k":"sonu_infas_noufe_v1","c":"last","m":"sonu","p":"q","d":-1,"x":{}},"gyneco":{"k":"gyneco_l2_ide_noufe_v1","c":"qs","m":"gyneco","p":"q","d":-1,"x":{}},"vih":{"k":"vih_l2_infas_v1","c":"q","m":"vih","p":"","d":-1,"x":{}},"pathotrop":{"k":"pathotrop_v1","c":"ans","m":"pathotrop","p":"","d":0,"x":{}},"orl":{"k":"orl_infas_l3_v1","c":"ans","m":"orl","p":"q","d":-1,"x":{}},"dermato":{"k":"dermato_l3_dn_v1","c":"ans","m":"dermato","p":"q","d":-1,"x":{}},"chir":{"k":"chirurgieInfas_progress_v1","c":"qs","m":"chir","p":"","d":0,"x":{}},"cn25":{"k":"infas_correction_nationale_2025_v1","c":"","m":"xmvkq4zed","p":"j-preparation-de__j3-sujet-1__","d":-1,"x":{"j-preparation-de__j3-sujet-2__1":52,"j-preparation-de__j3-sujet-2__2":53,"j-preparation-de__j3-sujet-2__3":54,"j-preparation-de__j3-sujet-2__4":55,"j-preparation-de__j3-sujet-2__5":56,"j-preparation-de__j3-sujet-2__6":57,"j-preparation-de__j3-sujet-2__7":58,"j-preparation-de__j3-sujet-2__8":59,"j-preparation-de__j3-sujet-2__9":60,"j-preparation-de__j3-sujet-2__10":61,"j-preparation-de__j3-sujet-2__11":62,"j-preparation-de__j3-sujet-2__12":63,"j-preparation-de__j3-sujet-2__13":64,"j-preparation-de__j3-sujet-2__14":65,"j-preparation-de__j3-sujet-2__15":66,"j-preparation-de__j3-sujet-2__16":67,"j-preparation-de__j3-sujet-2__17":68,"j-preparation-de__j3-sujet-2__18":69,"j-preparation-de__j3-sujet-2__19":70,"j-preparation-de__j3-sujet-2__20":71,"j-preparation-de__j3-sujet-2__21":72,"j-preparation-de__j3-sujet-2__22":73,"j-preparation-de__j3-sujet-2__23":74,"j-preparation-de__j3-sujet-2__24":75,"j-preparation-de__j3-sujet-2__25":76,"j-preparation-de__j3-sujet-2__26":77,"j-preparation-de__j3-sujet-2__27":78,"j-preparation-de__j3-sujet-2__28":79,"j-preparation-de__j3-sujet-2__29":80,"j-preparation-de__j3-sujet-2__30":81,"j-preparation-de__j3-sujet-2__31":82,"j-preparation-de__j3-sujet-2__32":83,"j-preparation-de__j3-sujet-2__33":84,"j-preparation-de__j3-sujet-2__34":85,"j-preparation-de__j3-sujet-2__35":86,"j-preparation-de__j3-sujet-2__36":87,"j-preparation-de__j3-sujet-2__37":88,"j-preparation-de__j3-sujet-2__38":89,"j-preparation-de__j3-sujet-2__39":90,"j-preparation-de__j3-sujet-2__40":91,"j-preparation-de__j3-sujet-2__41":92,"j-preparation-de__j3-sujet-2__42":93,"j-preparation-de__j3-sujet-2__43":94,"j-preparation-de__j3-sujet-2__44":95,"j-preparation-de__j3-sujet-2__45":96,"j-preparation-de__j3-sujet-2__46":97,"j-preparation-de__j3-sujet-2__47":98,"j-preparation-de__j3-sujet-2__48":99,"j-preparation-de__j3-sujet-3__1":100,"j-preparation-de__j3-sujet-3__2":101,"j-preparation-de__j3-sujet-3__3":102,"j-preparation-de__j3-sujet-3__4":103,"j-preparation-de__j3-sujet-3__5":104,"j-preparation-de__j3-sujet-3__6":105,"j-preparation-de__j3-sujet-3__7":106,"j-preparation-de__j3-sujet-3__8":107,"j-preparation-de__j3-sujet-3__9":108,"j-preparation-de__j3-sujet-3__10":109,"j-preparation-de__j3-sujet-3__11":110,"j-preparation-de__j3-sujet-3__12":111,"j-preparation-de__j3-sujet-3__13":112,"j-preparation-de__j3-sujet-3__14":113,"j-preparation-de__j3-sujet-3__15":114,"j-preparation-de__j3-sujet-3__16":115,"j-preparation-de__j3-sujet-3__17":116,"j-preparation-de__j3-sujet-3__18":117,"j-preparation-de__j3-sujet-3__19":118,"j-preparation-de__j3-sujet-3__20":119,"j-preparation-de__j3-sujet-3__21":120,"j-preparation-de__j3-sujet-3__22":121,"j-preparation-de__j3-sujet-3__23":122,"j-preparation-de__j3-sujet-3__24":123,"j-preparation-de__j3-sujet-3__25":124,"j-preparation-de__j3-sujet-3__26":125,"j-preparation-de__j3-sujet-3__27":126,"j-preparation-de__j3-sujet-3__28":127,"j-preparation-de__j3-sujet-3__29":128,"j-preparation-de__j3-sujet-3__30":129,"j-preparation-de__j3-sujet-3__31":130,"j-preparation-de__j3-sujet-3__32":131,"j-preparation-de__j3-sujet-3__33":132,"j-preparation-de__j3-sujet-3__34":133,"j-preparation-de__j3-sujet-3__35":134,"j-preparation-de__j3-sujet-3__36":135,"j-preparation-de__j3-sujet-3__37":136,"j-preparation-de__j3-sujet-3__38":137,"j-preparation-de__j3-sujet-3__39":138,"j-preparation-de__j3-sujet-3__40":139,"j-preparation-de__j3-sujet-3__41":140,"j-preparation-de__j3-sujet-3__42":141,"j-preparation-de__j3-sujet-3__43":142,"j-preparation-de__j3-sujet-3__44":143,"j-preparation-de__j3-sujet-3__45":144,"j-preparation-de__jmed-sujet-1__1":145,"j-preparation-de__jmed-sujet-1__2":146,"j-preparation-de__jmed-sujet-1__3":147,"j-preparation-de__jmed-sujet-1__4":148,"j-preparation-de__jmed-sujet-1__5":149,"j-preparation-de__jmed-sujet-1__6":150,"j-preparation-de__jmed-sujet-1__7":151,"j-preparation-de__jmed-sujet-1__8":152,"j-preparation-de__jmed-sujet-1__9":153,"j-preparation-de__jmed-sujet-1__10":154,"j-preparation-de__jmed-sujet-1__11":155,"j-preparation-de__jmed-sujet-1__12":156,"j-preparation-de__jmed-sujet-1__13":157,"j-preparation-de__jmed-sujet-1__14":158,"j-preparation-de__jmed-sujet-1__15":159,"j-preparation-de__jmed-sujet-1__16":160,"j-preparation-de__jmed-sujet-1__17":161,"j-preparation-de__jmed-sujet-1__18":162,"j-preparation-de__jmed-sujet-1__19":163,"j-preparation-de__jmed-sujet-1__20":164,"j-preparation-de__jmed-sujet-1__21":165,"j-preparation-de__jmed-sujet-1__22":166,"j-preparation-de__jmed-sujet-1__23":167,"j-preparation-de__jmed-sujet-1__24":168,"j-preparation-de__jmed-sujet-1__25":169,"j-preparation-de__jmed-sujet-1__26":170,"j-preparation-de__jmed-sujet-1__27":171,"j-preparation-de__jmed-sujet-1__28":172,"j-preparation-de__jmed-sujet-1__29":173,"j-preparation-de__jmed-sujet-1__30":174,"j-preparation-de__jmed-sujet-1__31":175,"j-preparation-de__jmed-sujet-1__32":176,"j-preparation-de__jmed-sujet-1__33":177,"j-preparation-de__jmed-sujet-1__34":178,"j-preparation-de__jmed-sujet-1__35":179,"j-preparation-de__jmed-sujet-1__36":180,"j-preparation-de__jmed-sujet-1__37":181,"j-preparation-de__jmed-sujet-1__38":182,"j-preparation-de__jmed-sujet-1__39":183,"j-preparation-de__jmed-sujet-1__40":184,"j-preparation-de__jmed-sujet-1__41":185,"j-preparation-de__jmed-sujet-1__42":186,"j-preparation-de__jmed-sujet-1__43":187,"j-preparation-de__jmed-sujet-1__44":188,"j-preparation-de__jmed-sujet-1__45":189,"j-preparation-de__jmed-sujet-2__1":190,"j-preparation-de__jmed-sujet-2__2":191,"j-preparation-de__jmed-sujet-2__3":192,"j-preparation-de__jmed-sujet-2__4":193,"j-preparation-de__jmed-sujet-2__5":194,"j-preparation-de__jmed-sujet-2__6":195,"j-preparation-de__jmed-sujet-2__7":196,"j-preparation-de__jmed-sujet-2__8":197,"j-preparation-de__jmed-sujet-2__9":198,"j-preparation-de__jmed-sujet-2__10":199,"j-preparation-de__jmed-sujet-2__11":200,"j-preparation-de__jmed-sujet-2__12":201,"j-preparation-de__jmed-sujet-2__13":202,"j-preparation-de__jmed-sujet-2__14":203,"j-preparation-de__jmed-sujet-2__15":204,"j-preparation-de__jmed-sujet-2__16":205,"j-preparation-de__jmed-sujet-2__17":206,"j-preparation-de__jmed-sujet-2__18":207,"j-preparation-de__jmed-sujet-2__19":208,"j-preparation-de__jmed-sujet-2__20":209,"j-preparation-de__jmed-sujet-2__21":210,"j-preparation-de__jmed-sujet-2__22":211,"j-preparation-de__jmed-sujet-2__23":212,"j-preparation-de__jmed-sujet-2__24":213,"j-preparation-de__jmed-sujet-2__25":214,"j-preparation-de__jmed-sujet-2__26":215,"j-preparation-de__jmed-sujet-2__27":216,"j-preparation-de__jmed-sujet-2__28":217,"j-preparation-de__jmed-sujet-2__29":218,"j-preparation-de__jmed-sujet-2__30":219,"j-preparation-de__jmed-sujet-2__31":220,"j-preparation-de__jmed-sujet-2__32":221,"j-preparation-de__jmed-sujet-2__33":222,"j-preparation-de__jmed-sujet-2__34":223,"j-preparation-de__jmed-sujet-2__35":224,"j-preparation-de__jmed-sujet-2__36":225,"j-preparation-de__jmed-sujet-2__37":226,"j-preparation-de__jmed-sujet-2__38":227,"j-preparation-de__jmed-sujet-2__39":228,"j-preparation-de__jmed-sujet-2__40":229,"j-preparation-de__jmed-sujet-2__41":230,"j-preparation-de__jmed-sujet-2__42":231,"j-preparation-de__jmed-sujet-2__43":232,"j-preparation-de__jmed-sujet-2__44":233,"j-preparation-de__jmed-sujet-2__45":234,"j-preparation-de__jmed-sujet-2__46":235,"j-preparation-de__jmed-sujet-2__47":236,"j-preparation-de__jmed-sujet-2__48":237,"j-preparation-de__jmed-sujet-2__49":238,"j-preparation-de__jmed-sujet-2__50":239,"j-preparation-de__jmed-sujet-3__1":240,"j-preparation-de__jmed-sujet-3__2":241,"j-preparation-de__jmed-sujet-3__3":242,"j-preparation-de__jmed-sujet-3__4":243,"j-preparation-de__jmed-sujet-3__5":244,"j-preparation-de__jmed-sujet-3__6":245,"j-preparation-de__jmed-sujet-3__7":246,"j-preparation-de__jmed-sujet-3__8":247,"j-preparation-de__jmed-sujet-3__9":248,"j-preparation-de__jmed-sujet-3__10":249,"j-preparation-de__jmed-sujet-3__11":250,"j-preparation-de__jmed-sujet-3__12":251,"j-preparation-de__jmed-sujet-3__13":252,"j-preparation-de__jmed-sujet-3__14":253,"j-preparation-de__jmed-sujet-3__15":254,"j-preparation-de__jmed-sujet-3__16":255,"j-preparation-de__jmed-sujet-3__17":256,"j-preparation-de__jmed-sujet-3__18":257,"j-preparation-de__jmed-sujet-3__19":258,"j-preparation-de__jmed-sujet-3__20":259,"j-preparation-de__jmed-sujet-3__21":260,"j-preparation-de__jmed-sujet-3__22":261,"j-preparation-de__jmed-sujet-3__23":262,"j-preparation-de__jmed-sujet-3__24":263,"j-preparation-de__jmed-sujet-3__25":264,"j-preparation-de__jmed-sujet-3__26":265,"j-preparation-de__jmed-sujet-3__27":266,"j-preparation-de__jmed-sujet-3__28":267,"j-preparation-de__jmed-sujet-3__29":268,"j-preparation-de__jmed-sujet-3__30":269,"j-preparation-de__jmed-sujet-3__31":270,"j-preparation-de__jmed-sujet-3__32":271,"j-preparation-de__jmed-sujet-3__33":272,"j-preparation-de__jmed-sujet-3__34":273,"j-preparation-de__jmed-sujet-4__1":274,"j-preparation-de__jmed-sujet-4__2":275,"j-preparation-de__jmed-sujet-4__3":276,"j-preparation-de__jmed-sujet-4__4":277,"j-preparation-de__jmed-sujet-4__5":278,"j-preparation-de__jmed-sujet-4__6":279,"j-preparation-de__jmed-sujet-4__7":280,"j-preparation-de__jmed-sujet-4__8":281,"j-preparation-de__jmed-sujet-4__9":282,"j-preparation-de__jmed-sujet-4__10":283,"j-preparation-de__jmed-sujet-4__11":284,"j-preparation-de__jmed-sujet-4__12":285,"j-preparation-de__jmed-sujet-4__13":286,"j-preparation-de__jmed-sujet-4__14":287,"j-preparation-de__jmed-sujet-4__15":288,"j-preparation-de__jmed-sujet-4__16":289,"j-preparation-de__jmed-sujet-4__17":290,"j-preparation-de__jmed-sujet-4__18":291,"j-preparation-de__jmed-sujet-4__19":292,"j-preparation-de__jmed-sujet-4__20":293,"j-preparation-de__jmed-sujet-4__21":294,"j-preparation-de__jmed-sujet-4__22":295,"j-preparation-de__jmed-sujet-4__23":296,"j-preparation-de__jmed-sujet-4__24":297,"j-preparation-de__jmed-sujet-4__25":298,"j-preparation-de__jmed-sujet-4__26":299,"j-preparation-de__jmed-sujet-4__27":300,"j-preparation-de__jmed-sujet-4__28":301,"j-preparation-de__jmed-sujet-4__29":302,"j-preparation-de__jmed-sujet-4__30":303,"j-preparation-de__jmed-sujet-4__31":304,"j-preparation-de__jmed-sujet-4__32":305,"j-preparation-de__jmed-sujet-4__33":306,"j-preparation-de__jmed-sujet-4__34":307,"j-preparation-de__jmed-sujet-4__35":308,"j-preparation-de__jmed-sujet-4__36":309,"j-preparation-de__jmed-sujet-4__37":310,"j-preparation-de__jmed-sujet-4__38":311,"j-preparation-de__jmed-sujet-4__39":312,"j-preparation-de__jmed-sujet-4__40":313,"j-preparation-de__jmed-sujet-4__41":314,"j-preparation-de__jmed-sujet-4__42":315,"j-preparation-de__jmed-sujet-4__43":316,"j-preparation-de__jmed-sujet-4__44":317,"j-preparation-de__jmed-sujet-4__45":318,"j-preparation-de__jmed-sujet-4__46":319,"j-preparation-de__jmed-sujet-4__47":320,"j-preparation-de__jmed-sujet-4__48":321,"j-preparation-de__jmed-sujet-4__49":322,"j-preparation-de__jmed-sujet-4__50":323,"daloa__chirurgie__0__1":324,"daloa__chirurgie__1__2":325,"daloa__chirurgie__2__3":326,"daloa__chirurgie__3__4":327,"daloa__chirurgie__4__5":328,"daloa__chirurgie__5__6":329,"daloa__chirurgie__6__7":330,"daloa__chirurgie__7__8":331,"daloa__chirurgie__8__9":332,"daloa__chirurgie__9__10":333,"daloa__chirurgie__10__11":334,"daloa__chirurgie__11__12":335,"daloa__chirurgie__12__13":336,"daloa__chirurgie__13__14":337,"daloa__chirurgie__14__15":338,"daloa__chirurgie__15__16":339,"daloa__chirurgie__16__17":340,"daloa__chirurgie__17__18":341,"daloa__chirurgie__18__19":342,"daloa__chirurgie__19__20":343,"daloa__chirurgie__20__21":344,"daloa__chirurgie__21__22":345,"daloa__chirurgie__22__23":346,"daloa__chirurgie__23__24":347,"daloa__chirurgie__24__25":348,"daloa__chirurgie__25__26":349,"daloa__chirurgie__26__27":350,"daloa__chirurgie__27__28":351,"daloa__chirurgie__28__29":352,"daloa__chirurgie__29__30":353,"daloa__chirurgie__30__31":354,"daloa__chirurgie__31__32":355,"daloa__chirurgie__32__33":356,"daloa__chirurgie__33__34":357,"daloa__chirurgie__34__35":358,"daloa__chirurgie__35__36":359,"daloa__chirurgie__36__37":360,"daloa__chirurgie__37__38":361,"daloa__chirurgie__38__39":362,"daloa__chirurgie__39__40":363,"daloa__chirurgie__40__41":364,"daloa__chirurgie__41__42":365,"daloa__chirurgie__42__43":366,"daloa__chirurgie__43__44":367,"daloa__chirurgie__44__45":368,"daloa__chirurgie__45__46":369,"daloa__chirurgie__46__47":370,"daloa__chirurgie__47__48":371,"daloa__pediatrie__0__49":372,"daloa__pediatrie__1__50":373,"daloa__pediatrie__2__51":374,"daloa__pediatrie__3__52":375,"daloa__pediatrie__4__53":376,"daloa__pediatrie__5__54":377,"daloa__pediatrie__6__55":378,"daloa__pediatrie__7__56":379,"daloa__pediatrie__8__57":380,"daloa__pediatrie__9__58":381,"daloa__pediatrie__10__59":382,"daloa__pediatrie__11__60":383,"daloa__pediatrie__12__61":384,"daloa__pediatrie__13__62":385,"daloa__pediatrie__14__63":386,"daloa__pediatrie__15__64":387,"daloa__pediatrie__16__65":388,"daloa__pediatrie__17__66":389,"daloa__pediatrie__18__67":390,"daloa__pediatrie__19__68":391,"daloa__pediatrie__20__69":392,"daloa__pediatrie__21__70":393,"daloa__pediatrie__22__71":394,"daloa__pediatrie__23__72":395,"daloa__pediatrie__24__73":396,"daloa__pediatrie__25__74":397,"daloa__pediatrie__26__75":398,"daloa__pediatrie__27__76":399,"daloa__pediatrie__28__77":400,"daloa__pediatrie__29__78":401,"daloa__pediatrie__30__79":402,"daloa__pediatrie__31__80":403,"daloa__pediatrie__32__81":404,"daloa__pediatrie__33__82":405,"daloa__pediatrie__34__83":406,"daloa__pediatrie__35__84":407,"daloa__pediatrie__36__85":408,"daloa__pediatrie__37__86":409,"daloa__pediatrie__38__87":410,"daloa__pediatrie__39__88":411,"daloa__pediatrie__40__89":412,"daloa__pediatrie__41__90":413,"daloa__pediatrie__42__91":414,"daloa__pediatrie__43__92":415,"daloa__pediatrie__44__93":416,"daloa__pediatrie__45__94":417,"daloa__pediatrie__46__95":418,"daloa__pediatrie__47__96":419,"daloa__pediatrie__48__97":420,"daloa__pediatrie__49__98":421,"daloa__pediatrie__50__99":422,"daloa__pediatrie__51__100":423,"daloa__medecine__0__101":424,"daloa__medecine__1__102":425,"daloa__medecine__2__103":426,"daloa__medecine__3__104":427,"daloa__medecine__4__105":428,"daloa__medecine__5__106":429,"daloa__medecine__6__107":430,"daloa__medecine__7__108":431,"daloa__medecine__8__109":432,"daloa__medecine__9__110":433,"daloa__medecine__10__111":434,"daloa__medecine__11__112":435,"daloa__medecine__12__113":436,"daloa__medecine__13__114":437,"daloa__medecine__14__115":438,"daloa__medecine__15__116":439,"daloa__medecine__16__117":440,"daloa__medecine__17__118":441,"daloa__medecine__18__119":442,"daloa__medecine__19__120":443,"daloa__medecine__20__121":444,"daloa__medecine__21__122":445,"daloa__medecine__22__123":446,"daloa__medecine__23__124":447,"daloa__medecine__24__125":448,"daloa__medecine__25__126":449,"daloa__medecine__26__127":450,"daloa__medecine__27__128":451,"daloa__medecine__28__129":452,"daloa__medecine__29__130":453,"daloa__medecine__30__131":454,"daloa__medecine__31__132":455,"daloa__medecine__32__133":456,"daloa__medecine__33__134":457,"daloa__medecine__34__135":458,"daloa__medecine__35__136":459,"daloa__medecine__36__137":460,"daloa__medecine__37__138":461,"daloa__medecine__38__139":462,"daloa__medecine__39__140":463,"daloa__medecine__40__141":464,"daloa__medecine__41__142":465,"daloa__medecine__42__143":466,"daloa__medecine__43__144":467,"daloa__sante-publique__0__145":468,"daloa__sante-publique__1__146":469,"daloa__sante-publique__2__147":470,"daloa__sante-publique__3__148":471,"daloa__sante-publique__4__149":472,"daloa__sante-publique__5__150":473,"daloa__sante-publique__6__151":474,"daloa__sante-publique__7__152":475,"daloa__sante-publique__8__153":476,"daloa__sante-publique__9__154":477,"daloa__sante-publique__10__155":478,"daloa__sante-publique__11__156":479,"daloa__sante-publique__12__157":480,"daloa__sante-publique__13__158":481,"daloa__sante-publique__14__159":482,"daloa__sante-publique__15__160":483,"daloa__sante-publique__16__161":484,"daloa__sante-publique__17__162":485,"daloa__sante-publique__18__163":486,"daloa__sante-publique__19__164":487,"daloa__sante-publique__20__165":488,"daloa__sante-publique__21__166":489,"daloa__sante-publique__22__167":490,"daloa__sante-publique__23__168":491,"daloa__sante-publique__24__169":492,"daloa__sante-publique__25__170":493,"daloa__sante-publique__26__171":494,"daloa__sante-publique__27__172":495,"daloa__sante-publique__28__173":496,"daloa__sante-publique__29__174":497,"daloa__sante-publique__30__175":498,"daloa__sante-publique__31__176":499,"daloa__sante-publique__32__177":500,"daloa__sante-publique__33__178":501,"daloa__sante-publique__34__179":502,"daloa__sante-publique__35__180":503,"daloa__sante-publique__36__181":504,"daloa__sante-publique__37__182":505,"daloa__sante-publique__38__183":506,"daloa__sante-publique__39__184":507,"daloa__sante-publique__40__185":508,"daloa__sante-publique__41__186":509,"daloa__sante-publique__42__187":510,"daloa__sante-publique__43__188":511,"daloa__sante-publique__44__189":512,"daloa__sante-publique__45__190":513,"daloa__sante-publique__46__191":514,"daloa__sante-publique__47__192":515,"daloa__sante-publique__48__193":516,"daloa__sante-publique__49__194":517,"daloa__sante-publique__50__195":518,"daloa__sante-publique__51__196":519,"daloa__sante-publique__52__197":520,"daloa__sante-publique__53__198":521,"daloa__sante-publique__54__199":522,"daloa__sante-publique__55__200":523,"agboville__chirurgie__0__201":524,"agboville__chirurgie__1__202":525,"agboville__chirurgie__2__203":526,"agboville__chirurgie__3__204":527,"agboville__chirurgie__4__205":528,"agboville__chirurgie__5__206":529,"agboville__chirurgie__6__207":530,"agboville__chirurgie__7__208":531,"agboville__chirurgie__8__209":532,"agboville__chirurgie__9__210":533,"agboville__chirurgie__10__211":534,"agboville__chirurgie__11__212":535,"agboville__chirurgie__12__213":536,"agboville__chirurgie__13__214":537,"agboville__chirurgie__14__215":538,"agboville__chirurgie__15__216":539,"agboville__chirurgie__16__217":540,"agboville__chirurgie__17__218":541,"agboville__chirurgie__18__219":542,"agboville__chirurgie__19__220":543,"agboville__chirurgie__20__221":544,"agboville__chirurgie__21__222":545,"agboville__chirurgie__22__223":546,"agboville__chirurgie__23__224":547,"agboville__chirurgie__24__225":548,"agboville__chirurgie__25__226":549,"agboville__chirurgie__26__227":550,"agboville__chirurgie__27__228":551,"agboville__chirurgie__28__229":552,"agboville__chirurgie__29__230":553,"agboville__chirurgie__30__231":554,"agboville__chirurgie__31__232":555,"agboville__chirurgie__32__233":556,"agboville__chirurgie__33__234":557,"agboville__chirurgie__34__235":558,"agboville__chirurgie__35__236":559,"agboville__chirurgie__36__237":560,"agboville__chirurgie__37__238":561,"agboville__chirurgie__38__239":562,"agboville__chirurgie__39__240":563,"agboville__chirurgie__40__241":564,"agboville__chirurgie__41__242":565,"agboville__chirurgie__42__243":566,"agboville__chirurgie__43__244":567,"agboville__chirurgie__44__245":568,"agboville__chirurgie__45__246":569,"agboville__chirurgie__46__247":570,"agboville__chirurgie__47__248":571,"agboville__chirurgie__48__249":572,"agboville__chirurgie__49__250":573,"agboville__chirurgie__50__251":574,"agboville__chirurgie__51__252":575,"agboville__chirurgie__52__253":576,"agboville__chirurgie__53__254":577,"agboville__chirurgie__54__255":578,"agboville__chirurgie__55__256":579,"agboville__chirurgie__56__257":580,"agboville__chirurgie__57__258":581,"agboville__chirurgie__58__259":582,"agboville__pediatrie__0__260":583,"agboville__pediatrie__1__261":584,"agboville__pediatrie__2__262":585,"agboville__pediatrie__3__263":586,"agboville__pediatrie__4__264":587,"agboville__pediatrie__5__265":588,"agboville__pediatrie__6__266":589,"agboville__pediatrie__7__267":590,"agboville__pediatrie__8__268":591,"agboville__pediatrie__9__269":592,"agboville__pediatrie__10__270":593,"agboville__pediatrie__11__271":594,"agboville__pediatrie__12__272":595,"agboville__pediatrie__13__273":596,"agboville__pediatrie__14__274":597,"agboville__pediatrie__15__275":598,"agboville__pediatrie__16__276":599,"agboville__pediatrie__17__277":600,"agboville__pediatrie__18__278":601,"agboville__pediatrie__19__279":602,"agboville__pediatrie__20__280":603,"agboville__pediatrie__21__281":604,"agboville__pediatrie__22__282":605,"agboville__pediatrie__23__283":606,"agboville__pediatrie__24__284":607,"agboville__pediatrie__25__285":608,"agboville__pediatrie__26__286":609,"agboville__pediatrie__27__287":610,"agboville__pediatrie__28__288":611,"agboville__pediatrie__29__289":612,"agboville__pediatrie__30__290":613,"agboville__pediatrie__31__291":614,"agboville__pediatrie__32__292":615,"agboville__pediatrie__33__293":616,"agboville__pediatrie__34__294":617,"agboville__pediatrie__35__295":618,"agboville__pediatrie__36__296":619,"agboville__pediatrie__37__297":620,"agboville__pediatrie__38__298":621,"agboville__pediatrie__39__299":622,"agboville__pediatrie__40__300":623,"agboville__pediatrie__41__301":624,"agboville__pediatrie__42__302":625,"agboville__pediatrie__43__303":626,"agboville__pediatrie__44__304":627,"agboville__pediatrie__45__305":628,"agboville__pediatrie__46__306":629,"agboville__pediatrie__47__307":630,"agboville__pediatrie__48__308":631,"agboville__pediatrie__49__309":632,"agboville__pediatrie__50__310":633,"agboville__pediatrie__51__311":634,"agboville__pediatrie__52__312":635,"agboville__pediatrie__53__313":636,"agboville__pediatrie__54__314":637,"agboville__pediatrie__55__315":638,"agboville__pediatrie__56__316":639,"agboville__medecine__0__317":640,"agboville__medecine__1__318":641,"agboville__medecine__2__319":642,"agboville__medecine__3__320":643,"agboville__medecine__4__321":644,"agboville__medecine__5__322":645,"agboville__medecine__6__323":646,"agboville__medecine__7__324":647,"agboville__medecine__8__325":648,"agboville__medecine__9__326":649,"agboville__medecine__10__327":650,"agboville__medecine__11__328":651,"agboville__medecine__12__329":652,"agboville__medecine__13__330":653,"agboville__medecine__14__331":654,"agboville__medecine__15__332":655,"agboville__medecine__16__333":656,"agboville__medecine__17__334":657,"agboville__medecine__18__335":658,"agboville__medecine__19__336":659,"agboville__medecine__20__337":660,"agboville__medecine__21__338":661,"agboville__medecine__22__339":662,"agboville__medecine__23__340":663,"agboville__medecine__24__341":664,"agboville__medecine__25__342":665,"agboville__medecine__26__343":666,"agboville__medecine__27__344":667,"agboville__medecine__28__345":668,"agboville__medecine__29__346":669,"agboville__medecine__30__347":670,"agboville__medecine__31__348":671,"agboville__medecine__32__349":672,"agboville__medecine__33__350":673,"agboville__medecine__34__351":674,"agboville__medecine__35__352":675,"agboville__medecine__36__353":676,"agboville__medecine__37__354":677,"agboville__medecine__38__355":678,"agboville__medecine__39__356":679,"agboville__medecine__40__357":680,"agboville__medecine__41__358":681,"agboville__medecine__42__359":682,"agboville__medecine__43__360":683,"agboville__medecine__44__361":684,"agboville__medecine__45__362":685,"agboville__medecine__46__363":686,"agboville__medecine__47__364":687,"agboville__medecine__48__365":688,"agboville__medecine__49__366":689,"agboville__medecine__50__367":690,"agboville__medecine__51__368":691,"agboville__medecine__52__369":692,"agboville__medecine__53__370":693,"agboville__medecine__54__371":694,"agboville__medecine__55__372":695,"agboville__medecine__56__373":696,"agboville__medecine__57__374":697,"agboville__medecine__58__375":698,"agboville__sante-publique__0__376":699,"agboville__sante-publique__1__377":700,"agboville__sante-publique__2__378":701,"agboville__sante-publique__3__379":702,"agboville__sante-publique__4__380":703,"agboville__sante-publique__5__381":704,"agboville__sante-publique__6__382":705,"agboville__sante-publique__7__383":706,"agboville__sante-publique__8__384":707,"agboville__sante-publique__9__385":708,"agboville__sante-publique__10__386":709,"agboville__sante-publique__11__387":710,"agboville__sante-publique__12__388":711,"agboville__sante-publique__13__389":712,"agboville__sante-publique__14__390":713,"agboville__sante-publique__15__391":714,"agboville__sante-publique__16__392":715,"agboville__sante-publique__17__393":716,"agboville__sante-publique__18__394":717,"agboville__sante-publique__19__395":718,"agboville__sante-publique__20__396":719,"agboville__sante-publique__21__397":720,"agboville__sante-publique__22__398":721,"agboville__sante-publique__23__399":722,"agboville__sante-publique__24__400":723,"agboville__sante-publique__25__401":724,"agboville__sante-publique__26__402":725,"agboville__sante-publique__27__403":726,"agboville__sante-publique__28__404":727,"agboville__sante-publique__29__405":728,"agboville__sante-publique__30__406":729,"agboville__sante-publique__31__407":730,"agboville__sante-publique__32__408":731,"agboville__sante-publique__33__409":732,"agboville__sante-publique__34__410":733,"agboville__sante-publique__35__411":734,"agboville__sante-publique__36__412":735,"agboville__sante-publique__37__413":736,"agboville__sante-publique__38__414":737,"agboville__sante-publique__39__415":738,"agboville__sante-publique__40__416":739,"agboville__sante-publique__41__417":740,"agboville__sante-publique__42__418":741,"agboville__sante-publique__43__419":742,"agboville__sante-publique__44__420":743,"agboville__sante-publique__45__421":744,"agboville__sante-publique__46__422":745,"agboville__sante-publique__47__423":746,"agboville__sante-publique__48__424":747,"agboville__sante-publique__49__425":748,"agboville__sante-publique__50__426":749,"agboville__sante-publique__51__427":750,"agboville__sante-publique__52__428":751,"agboville__sante-publique__53__429":752,"agboville__sante-publique__54__430":753,"agboville__sante-publique__55__431":754,"agboville__sante-publique__56__432":755,"aboisso__chirurgie__0__433":756,"aboisso__chirurgie__1__434":757,"aboisso__chirurgie__2__435":758,"aboisso__chirurgie__3__436":759,"aboisso__chirurgie__4__437":760,"aboisso__chirurgie__5__438":761,"aboisso__chirurgie__6__439":762,"aboisso__chirurgie__7__440":763,"aboisso__chirurgie__8__441":764,"aboisso__chirurgie__9__442":765,"aboisso__chirurgie__10__443":766,"aboisso__chirurgie__11__444":767,"aboisso__chirurgie__12__445":768,"aboisso__chirurgie__13__446":769,"aboisso__chirurgie__14__447":770,"aboisso__chirurgie__15__448":771,"aboisso__chirurgie__16__449":772,"aboisso__chirurgie__17__450":773,"aboisso__chirurgie__18__451":774,"aboisso__chirurgie__19__452":775,"aboisso__chirurgie__20__453":776,"aboisso__chirurgie__21__454":777,"aboisso__chirurgie__22__455":778,"aboisso__chirurgie__23__456":779,"aboisso__chirurgie__24__457":780,"aboisso__chirurgie__25__458":781,"aboisso__chirurgie__26__459":782,"aboisso__chirurgie__27__460":783,"aboisso__chirurgie__28__461":784,"aboisso__chirurgie__29__462":785,"aboisso__chirurgie__30__463":786,"aboisso__chirurgie__31__464":787,"aboisso__chirurgie__32__465":788,"aboisso__chirurgie__33__466":789,"aboisso__chirurgie__34__467":790,"aboisso__chirurgie__35__468":791,"aboisso__chirurgie__36__469":792,"aboisso__chirurgie__37__470":793,"aboisso__chirurgie__38__471":794,"aboisso__chirurgie__39__472":795,"aboisso__chirurgie__40__473":796,"aboisso__chirurgie__41__474":797,"aboisso__chirurgie__42__475":798,"aboisso__chirurgie__43__476":799,"aboisso__chirurgie__44__477":800,"aboisso__chirurgie__45__478":801,"aboisso__chirurgie__46__479":802,"aboisso__chirurgie__47__480":803,"aboisso__chirurgie__48__481":804,"aboisso__chirurgie__49__482":805,"aboisso__chirurgie__50__483":806,"aboisso__chirurgie__51__484":807,"aboisso__chirurgie__52__485":808,"aboisso__chirurgie__53__486":809,"aboisso__chirurgie__54__487":810,"aboisso__chirurgie__55__488":811,"aboisso__chirurgie__56__489":812,"aboisso__chirurgie__57__490":813,"aboisso__chirurgie__58__491":814,"aboisso__chirurgie__59__492":815,"aboisso__pediatrie__0__493":816,"aboisso__pediatrie__1__494":817,"aboisso__pediatrie__2__495":818,"aboisso__pediatrie__3__496":819,"aboisso__pediatrie__4__497":820,"aboisso__pediatrie__5__498":821,"aboisso__pediatrie__6__499":822,"aboisso__pediatrie__7__500":823,"aboisso__pediatrie__8__501":824,"aboisso__pediatrie__9__502":825,"aboisso__pediatrie__10__503":826,"aboisso__pediatrie__11__504":827,"aboisso__pediatrie__12__505":828,"aboisso__pediatrie__13__506":829,"aboisso__pediatrie__14__507":830,"aboisso__pediatrie__15__508":831,"aboisso__pediatrie__16__509":832,"aboisso__pediatrie__17__510":833,"aboisso__pediatrie__18__511":834,"aboisso__pediatrie__19__512":835,"aboisso__pediatrie__20__513":836,"aboisso__pediatrie__21__514":837,"aboisso__pediatrie__22__515":838,"aboisso__pediatrie__23__516":839,"aboisso__pediatrie__24__517":840,"aboisso__pediatrie__25__518":841,"aboisso__pediatrie__26__519":842,"aboisso__pediatrie__27__520":843,"aboisso__pediatrie__28__521":844,"aboisso__pediatrie__29__522":845,"aboisso__pediatrie__30__523":846,"aboisso__pediatrie__31__524":847,"aboisso__pediatrie__32__525":848,"aboisso__pediatrie__33__526":849,"aboisso__pediatrie__34__527":850,"aboisso__pediatrie__35__528":851,"aboisso__pediatrie__36__529":852,"aboisso__pediatrie__37__530":853,"aboisso__pediatrie__38__531":854,"aboisso__pediatrie__39__532":855,"aboisso__pediatrie__40__533":856,"aboisso__pediatrie__41__534":857,"aboisso__pediatrie__42__535":858,"aboisso__pediatrie__43__536":859,"aboisso__pediatrie__44__537":860,"aboisso__pediatrie__45__538":861,"aboisso__pediatrie__46__539":862,"aboisso__pediatrie__47__540":863,"aboisso__pediatrie__48__541":864,"aboisso__pediatrie__49__542":865,"aboisso__pediatrie__50__543":866,"aboisso__pediatrie__51__544":867,"aboisso__pediatrie__52__545":868,"aboisso__pediatrie__53__546":869,"aboisso__pediatrie__54__547":870,"aboisso__pediatrie__55__548":871,"aboisso__pediatrie__56__549":872,"aboisso__pediatrie__57__550":873,"aboisso__pediatrie__58__551":874,"aboisso__pediatrie__59__552":875,"aboisso__pediatrie__60__553":876,"aboisso__pediatrie__61__554":877,"aboisso__pediatrie__62__555":878,"aboisso__pediatrie__63__556":879,"aboisso__pediatrie__64__557":880,"aboisso__pediatrie__65__558":881,"aboisso__pediatrie__66__559":882,"aboisso__pediatrie__67__560":883,"aboisso__pediatrie__68__561":884,"aboisso__pediatrie__69__562":885,"aboisso__pediatrie__70__563":886,"aboisso__pediatrie__71__564":887,"aboisso__pediatrie__72__565":888,"aboisso__pediatrie__73__566":889,"aboisso__pediatrie__74__567":890,"aboisso__pediatrie__75__568":891,"aboisso__pediatrie__76__569":892,"aboisso__pediatrie__77__570":893,"aboisso__pediatrie__78__571":894,"aboisso__medecine__0__572":895,"aboisso__medecine__1__573":896,"aboisso__medecine__2__574":897,"aboisso__medecine__3__575":898,"aboisso__medecine__4__576":899,"aboisso__medecine__5__577":900,"aboisso__medecine__6__578":901,"aboisso__medecine__7__579":902,"aboisso__medecine__8__580":903,"aboisso__medecine__9__581":904,"aboisso__medecine__10__582":905,"aboisso__medecine__11__583":906,"aboisso__medecine__12__584":907,"aboisso__medecine__13__585":908,"aboisso__medecine__14__586":909,"aboisso__medecine__15__587":910,"aboisso__medecine__16__588":911,"aboisso__medecine__17__589":912,"aboisso__medecine__18__590":913,"aboisso__medecine__19__591":914,"aboisso__medecine__20__592":915,"aboisso__medecine__21__593":916,"aboisso__medecine__22__594":917,"aboisso__medecine__23__595":918,"aboisso__medecine__24__596":919,"aboisso__medecine__25__597":920,"aboisso__medecine__26__598":921,"aboisso__medecine__27__599":922,"aboisso__medecine__28__600":923,"aboisso__medecine__29__601":924,"aboisso__medecine__30__602":925,"aboisso__medecine__31__603":926,"aboisso__medecine__32__604":927,"aboisso__medecine__33__605":928,"aboisso__medecine__34__606":929,"aboisso__medecine__35__607":930,"aboisso__medecine__36__608":931,"aboisso__medecine__37__609":932,"aboisso__medecine__38__610":933,"aboisso__medecine__39__611":934,"aboisso__medecine__40__612":935,"aboisso__medecine__41__613":936,"aboisso__medecine__42__614":937,"aboisso__medecine__43__615":938,"aboisso__medecine__44__616":939,"aboisso__medecine__45__617":940,"aboisso__medecine__46__618":941,"aboisso__medecine__47__619":942,"aboisso__medecine__48__620":943,"aboisso__medecine__49__621":944,"aboisso__medecine__50__622":945,"aboisso__medecine__51__623":946,"aboisso__medecine__52__624":947,"aboisso__medecine__53__625":948,"aboisso__medecine__54__626":949,"aboisso__medecine__55__627":950,"aboisso__medecine__56__628":951,"aboisso__medecine__57__629":952,"aboisso__medecine__58__630":953,"aboisso__medecine__59__631":954,"aboisso__medecine__60__632":955,"aboisso__medecine__61__633":956,"aboisso__medecine__62__634":957,"aboisso__medecine__63__635":958,"aboisso__medecine__64__636":959,"aboisso__medecine__65__637":960,"aboisso__medecine__66__638":961,"aboisso__medecine__67__639":962,"aboisso__medecine__68__640":963,"aboisso__medecine__69__641":964,"aboisso__medecine__70__642":965,"aboisso__sante-publique__0__643":966,"aboisso__sante-publique__1__644":967,"aboisso__sante-publique__2__645":968,"aboisso__sante-publique__3__646":969,"aboisso__sante-publique__4__647":970,"aboisso__sante-publique__5__648":971,"aboisso__sante-publique__6__649":972,"aboisso__sante-publique__7__650":973,"aboisso__sante-publique__8__651":974,"aboisso__sante-publique__9__652":975,"aboisso__sante-publique__10__653":976,"aboisso__sante-publique__11__654":977,"aboisso__sante-publique__12__655":978,"aboisso__sante-publique__13__656":979,"aboisso__sante-publique__14__657":980,"aboisso__sante-publique__15__658":981,"aboisso__sante-publique__16__659":982,"aboisso__sante-publique__17__660":983,"aboisso__sante-publique__18__661":984,"aboisso__sante-publique__19__662":985,"aboisso__sante-publique__20__663":986,"aboisso__sante-publique__21__664":987,"aboisso__sante-publique__22__665":988,"aboisso__sante-publique__23__666":989,"aboisso__sante-publique__24__667":990,"aboisso__sante-publique__25__668":991,"aboisso__sante-publique__26__669":992,"aboisso__sante-publique__27__670":993,"aboisso__sante-publique__28__671":994,"aboisso__sante-publique__29__672":995,"aboisso__sante-publique__30__673":996,"aboisso__sante-publique__31__674":997,"aboisso__sante-publique__32__675":998,"aboisso__sante-publique__33__676":999,"aboisso__sante-publique__34__677":1000,"aboisso__sante-publique__35__678":1001,"aboisso__sante-publique__36__679":1002,"aboisso__sante-publique__37__680":1003,"aboisso__sante-publique__38__681":1004,"aboisso__sante-publique__39__682":1005,"aboisso__sante-publique__40__683":1006,"abidjan__pediatrie__0__684":1007,"abidjan__pediatrie__1__685":1008,"abidjan__pediatrie__2__686":1009,"abidjan__pediatrie__3__687":1010,"abidjan__pediatrie__4__688":1011,"abidjan__pediatrie__5__689":1012,"abidjan__pediatrie__6__690":1013,"abidjan__pediatrie__7__691":1014,"abidjan__pediatrie__8__692":1015,"abidjan__pediatrie__9__693":1016,"abidjan__pediatrie__10__694":1017,"abidjan__pediatrie__11__695":1018,"abidjan__pediatrie__12__696":1019,"abidjan__pediatrie__13__697":1020,"abidjan__pediatrie__14__698":1021,"abidjan__pediatrie__15__699":1022,"abidjan__pediatrie__16__700":1023,"abidjan__pediatrie__17__701":1024,"abidjan__pediatrie__18__702":1025,"abidjan__pediatrie__19__703":1026,"abidjan__pediatrie__20__704":1027,"abidjan__pediatrie__21__705":1028,"abidjan__pediatrie__22__706":1029,"abidjan__pediatrie__23__707":1030,"abidjan__pediatrie__24__708":1031,"abidjan__pediatrie__25__709":1032,"abidjan__pediatrie__26__710":1033,"abidjan__pediatrie__27__711":1034,"abidjan__pediatrie__28__712":1035,"abidjan__pediatrie__29__713":1036,"abidjan__pediatrie__30__714":1037,"abidjan__pediatrie__31__715":1038,"abidjan__pediatrie__32__716":1039,"abidjan__pediatrie__33__717":1040,"abidjan__pediatrie__34__718":1041,"abidjan__pediatrie__35__719":1042,"abidjan__pediatrie__36__720":1043,"abidjan__pediatrie__37__721":1044,"abidjan__pediatrie__38__722":1045,"abidjan__pediatrie__39__723":1046,"abidjan__pediatrie__40__724":1047,"abidjan__pediatrie__41__725":1048,"abidjan__pediatrie__42__726":1049,"abidjan__pediatrie__43__727":1050,"abidjan__pediatrie__44__728":1051,"abidjan__pediatrie__45__729":1052,"abidjan__pediatrie__46__730":1053,"abidjan__pediatrie__47__731":1054,"abidjan__pediatrie__48__732":1055,"abidjan__pediatrie__49__733":1056,"abidjan__pediatrie__50__734":1057,"abidjan__pediatrie__51__735":1058,"abidjan__pediatrie__52__736":1059,"abidjan__pediatrie__53__737":1060,"abidjan__pediatrie__54__738":1061,"abidjan__pediatrie__55__739":1062,"abidjan__pediatrie__56__740":1063,"abidjan__pediatrie__57__741":1064,"abidjan__pediatrie__58__742":1065,"abidjan__pediatrie__59__743":1066,"abidjan__medecine__0__744":1067,"abidjan__medecine__1__745":1068,"abidjan__medecine__2__746":1069,"abidjan__medecine__3__747":1070,"abidjan__medecine__4__748":1071,"abidjan__medecine__5__749":1072,"abidjan__medecine__6__750":1073,"abidjan__medecine__7__751":1074,"abidjan__medecine__8__752":1075,"abidjan__medecine__9__753":1076,"abidjan__medecine__10__754":1077,"abidjan__medecine__11__755":1078,"abidjan__medecine__12__756":1079,"abidjan__medecine__13__757":1080,"abidjan__medecine__14__758":1081,"abidjan__medecine__15__759":1082,"abidjan__medecine__16__760":1083,"abidjan__medecine__17__761":1084,"abidjan__medecine__18__762":1085,"abidjan__medecine__19__763":1086,"abidjan__medecine__20__764":1087,"abidjan__medecine__21__765":1088,"abidjan__medecine__22__766":1089,"abidjan__medecine__23__767":1090,"abidjan__medecine__24__768":1091,"abidjan__medecine__25__769":1092,"abidjan__medecine__26__770":1093,"abidjan__medecine__27__771":1094,"abidjan__medecine__28__772":1095,"abidjan__medecine__29__773":1096,"abidjan__medecine__30__774":1097,"abidjan__medecine__31__775":1098,"abidjan__medecine__32__776":1099,"abidjan__medecine__33__777":1100,"abidjan__medecine__34__778":1101,"abidjan__medecine__35__779":1102,"abidjan__medecine__36__780":1103,"abidjan__medecine__37__781":1104,"abidjan__medecine__38__782":1105,"abidjan__medecine__39__783":1106,"abidjan__medecine__40__784":1107,"abidjan__medecine__41__785":1108,"abidjan__medecine__42__786":1109,"abidjan__medecine__43__787":1110,"abidjan__medecine__44__788":1111,"abidjan__medecine__45__789":1112,"abidjan__medecine__46__790":1113,"abidjan__medecine__47__791":1114,"abidjan__medecine__48__792":1115,"abidjan__medecine__49__793":1116,"abidjan__medecine__50__794":1117,"abidjan__medecine__51__795":1118,"abidjan__medecine__52__796":1119,"abidjan__medecine__53__797":1120,"abidjan__medecine__54__798":1121,"abidjan__medecine__55__799":1122,"abidjan__medecine__56__800":1123,"abidjan__medecine__57__801":1124,"abidjan__medecine__58__802":1125,"abidjan__medecine__59__803":1126,"abidjan__sante-publique__0__804":1127,"abidjan__sante-publique__1__805":1128,"abidjan__sante-publique__2__806":1129,"abidjan__sante-publique__3__807":1130,"abidjan__sante-publique__4__808":1131,"abidjan__sante-publique__5__809":1132,"abidjan__sante-publique__6__810":1133,"abidjan__sante-publique__7__811":1134,"abidjan__sante-publique__8__812":1135,"abidjan__sante-publique__9__813":1136,"abidjan__sante-publique__10__814":1137,"abidjan__sante-publique__11__815":1138,"abidjan__sante-publique__12__816":1139,"abidjan__sante-publique__13__817":1140,"abidjan__sante-publique__14__818":1141,"abidjan__sante-publique__15__819":1142,"abidjan__sante-publique__16__820":1143,"abidjan__sante-publique__17__821":1144,"abidjan__sante-publique__18__822":1145,"abidjan__sante-publique__19__823":1146,"abidjan__sante-publique__20__824":1147,"abidjan__sante-publique__21__825":1148,"abidjan__sante-publique__22__826":1149,"abidjan__sante-publique__23__827":1150,"abidjan__sante-publique__24__828":1151,"abidjan__sante-publique__25__829":1152,"abidjan__sante-publique__26__830":1153,"abidjan__sante-publique__27__831":1154,"abidjan__sante-publique__28__832":1155,"abidjan__sante-publique__29__833":1156,"abidjan__sante-publique__30__834":1157,"abidjan__sante-publique__31__835":1158,"abidjan__sante-publique__32__836":1159,"abidjan__sante-publique__33__837":1160,"abidjan__sante-publique__34__838":1161,"abidjan__sante-publique__35__839":1162,"abidjan__sante-publique__36__840":1163,"abidjan__sante-publique__37__841":1164,"abidjan__sante-publique__38__842":1165,"abidjan__sante-publique__39__843":1166,"abidjan__sante-publique__40__844":1167,"abidjan__sante-publique__41__845":1168,"abidjan__sante-publique__42__846":1169,"abidjan__sante-publique__43__847":1170,"abidjan__sante-publique__44__848":1171,"man__chirurgie__0__849":1172,"man__chirurgie__1__850":1173,"man__chirurgie__2__851":1174,"man__chirurgie__3__852":1175,"man__chirurgie__4__853":1176,"man__chirurgie__5__854":1177,"man__chirurgie__6__855":1178,"man__chirurgie__7__856":1179,"man__chirurgie__8__857":1180,"man__chirurgie__9__858":1181,"man__chirurgie__10__859":1182,"man__chirurgie__11__860":1183,"man__chirurgie__12__861":1184,"man__chirurgie__13__862":1185,"man__chirurgie__14__863":1186,"man__chirurgie__15__864":1187,"man__chirurgie__16__865":1188,"man__chirurgie__17__866":1189,"man__chirurgie__18__867":1190,"man__chirurgie__19__868":1191,"man__chirurgie__20__869":1192,"man__chirurgie__21__870":1193,"man__chirurgie__22__871":1194,"man__chirurgie__23__872":1195,"man__chirurgie__24__873":1196,"man__chirurgie__25__874":1197,"man__chirurgie__26__875":1198,"man__chirurgie__27__876":1199,"man__chirurgie__28__877":1200,"man__chirurgie__29__878":1201,"man__chirurgie__30__879":1202,"man__chirurgie__31__880":1203,"man__chirurgie__32__881":1204,"man__chirurgie__33__882":1205,"man__chirurgie__34__883":1206,"man__chirurgie__35__884":1207,"man__chirurgie__36__885":1208,"man__chirurgie__37__886":1209,"man__chirurgie__38__887":1210,"man__chirurgie__39__888":1211,"man__chirurgie__40__889":1212,"man__chirurgie__41__890":1213,"man__chirurgie__42__891":1214,"man__pediatrie__0__892":1215,"man__pediatrie__1__893":1216,"man__pediatrie__2__894":1217,"man__pediatrie__3__895":1218,"man__pediatrie__4__896":1219,"man__pediatrie__5__897":1220,"man__pediatrie__6__898":1221,"man__pediatrie__7__899":1222,"man__pediatrie__8__900":1223,"man__pediatrie__9__901":1224,"man__pediatrie__10__902":1225,"man__pediatrie__11__903":1226,"man__pediatrie__12__904":1227,"man__pediatrie__13__905":1228,"man__pediatrie__14__906":1229,"man__pediatrie__15__907":1230,"man__pediatrie__16__908":1231,"man__pediatrie__17__909":1232,"man__pediatrie__18__910":1233,"man__pediatrie__19__911":1234,"man__pediatrie__20__912":1235,"man__pediatrie__21__913":1236,"man__pediatrie__22__914":1237,"man__pediatrie__23__915":1238,"man__pediatrie__24__916":1239,"man__pediatrie__25__917":1240,"man__pediatrie__26__918":1241,"man__pediatrie__27__919":1242,"man__pediatrie__28__920":1243,"man__pediatrie__29__921":1244,"man__pediatrie__30__922":1245,"man__pediatrie__31__923":1246,"man__pediatrie__32__924":1247,"man__pediatrie__33__925":1248,"man__pediatrie__34__926":1249,"man__pediatrie__35__927":1250,"man__pediatrie__36__928":1251,"man__pediatrie__37__929":1252,"man__pediatrie__38__930":1253,"man__pediatrie__39__931":1254,"man__pediatrie__40__932":1255,"man__pediatrie__41__933":1256,"man__pediatrie__42__934":1257,"man__pediatrie__43__935":1258,"man__pediatrie__44__936":1259,"man__pediatrie__45__937":1260,"man__pediatrie__46__938":1261,"man__pediatrie__47__939":1262,"man__pediatrie__48__940":1263,"man__medecine__0__941":1264,"man__medecine__1__942":1265,"man__medecine__2__943":1266,"man__medecine__3__944":1267,"man__medecine__4__945":1268,"man__medecine__5__946":1269,"man__medecine__6__947":1270,"man__medecine__7__948":1271,"man__medecine__8__949":1272,"man__medecine__9__950":1273,"man__medecine__10__951":1274,"man__medecine__11__952":1275,"man__medecine__12__953":1276,"man__medecine__13__954":1277,"man__medecine__14__955":1278,"man__medecine__15__956":1279,"man__medecine__16__957":1280,"man__medecine__17__958":1281,"man__medecine__18__959":1282,"man__medecine__19__960":1283,"man__medecine__20__961":1284,"man__medecine__21__962":1285,"man__medecine__22__963":1286,"man__medecine__23__964":1287,"man__medecine__24__965":1288,"man__medecine__25__966":1289,"man__medecine__26__967":1290,"man__medecine__27__968":1291,"man__medecine__28__969":1292,"man__medecine__29__970":1293,"man__medecine__30__971":1294,"man__medecine__31__972":1295,"man__medecine__32__973":1296,"man__medecine__33__974":1297,"man__medecine__34__975":1298,"man__medecine__35__976":1299,"man__medecine__36__977":1300,"man__medecine__37__978":1301,"man__medecine__38__979":1302,"man__medecine__39__980":1303,"man__medecine__40__981":1304,"man__medecine__41__982":1305,"man__medecine__42__983":1306,"man__medecine__43__984":1307,"man__medecine__44__985":1308,"man__medecine__45__986":1309,"man__medecine__46__987":1310,"man__medecine__47__988":1311,"man__medecine__48__989":1312,"man__medecine__49__990":1313,"bouake__sante-publique__0__991":1314,"bouake__sante-publique__1__992":1315,"bouake__sante-publique__2__993":1316,"bouake__sante-publique__3__994":1317,"bouake__sante-publique__4__995":1318,"bouake__sante-publique__5__996":1319,"bouake__sante-publique__6__997":1320,"bouake__sante-publique__7__998":1321,"bouake__sante-publique__8__999":1322,"bouake__sante-publique__9__1000":1323,"bouake__sante-publique__10__1001":1324,"bouake__sante-publique__11__1002":1325,"bouake__sante-publique__12__1003":1326,"bouake__sante-publique__13__1004":1327,"bouake__sante-publique__14__1005":1328,"bouake__sante-publique__15__1006":1329,"bouake__sante-publique__16__1007":1330,"bouake__sante-publique__17__1008":1331,"bouake__sante-publique__18__1009":1332,"bouake__sante-publique__19__1010":1333,"bouake__sante-publique__20__1011":1334,"bouake__sante-publique__21__1012":1335,"bouake__sante-publique__22__1013":1336,"bouake__sante-publique__23__1014":1337,"bouake__sante-publique__24__1015":1338,"bouake__sante-publique__25__1016":1339,"bouake__sante-publique__26__1017":1340,"bouake__sante-publique__27__1018":1341,"bouake__sante-publique__28__1019":1342,"bouake__sante-publique__29__1020":1343,"bouake__sante-publique__30__1021":1344,"bouake__sante-publique__31__1022":1345,"bouake__sante-publique__32__1023":1346,"bouake__sante-publique__33__1024":1347,"bouake__sante-publique__34__1025":1348,"bouake__sante-publique__35__1026":1349,"bouake__sante-publique__36__1027":1350,"bouake__sante-publique__37__1028":1351,"bouake__sante-publique__38__1029":1352,"bouake__sante-publique__39__1030":1353,"bouake__sante-publique__40__1031":1354,"bouake__sante-publique__41__1032":1355,"bouake__sante-publique__42__1033":1356,"bouake__sante-publique__43__1034":1357,"bouake__sante-publique__44__1035":1358,"bouake__sante-publique__45__1036":1359,"bouake__sante-publique__46__1037":1360,"bouake__sante-publique__47__1038":1361,"bouake__sante-publique__48__1039":1362,"bouake__sante-publique__49__1040":1363,"bouake__sante-publique__50__1041":1364,"bouake__sante-publique__51__1042":1365,"bouake__sante-publique__52__1043":1366,"abengourou-2__chirurgie__0__1":1367,"abengourou-2__chirurgie__1__2":1368,"abengourou-2__chirurgie__2__3":1369,"abengourou-2__chirurgie__3__4":1370,"abengourou-2__chirurgie__4__5":1371,"abengourou-2__chirurgie__5__6":1372,"abengourou-2__chirurgie__6__7":1373,"abengourou-2__chirurgie__7__8":1374,"abengourou-2__chirurgie__8__9":1375,"abengourou-2__chirurgie__9__10":1376,"abengourou-2__chirurgie__10__11":1377,"abengourou-2__chirurgie__11__12":1378,"abengourou-2__chirurgie__12__13":1379,"abengourou-2__chirurgie__13__14":1380,"abengourou-2__chirurgie__14__15":1381,"abengourou-2__chirurgie__15__16":1382,"abengourou-2__chirurgie__16__17":1383,"abengourou-2__chirurgie__17__18":1384,"abengourou-2__chirurgie__18__19":1385,"abengourou-2__chirurgie__19__20":1386,"abengourou-2__chirurgie__20__21":1387,"abengourou-2__chirurgie__21__22":1388,"abengourou-2__chirurgie__22__23":1389,"abengourou-2__chirurgie__23__24":1390,"abengourou-2__chirurgie__24__25":1391,"abengourou-2__chirurgie__25__26":1392,"abengourou-2__chirurgie__26__27":1393,"abengourou-2__chirurgie__27__28":1394,"abengourou-2__chirurgie__28__29":1395,"abengourou-2__chirurgie__29__30":1396,"abengourou-2__chirurgie__30__31":1397,"abengourou-2__chirurgie__31__32":1398,"abengourou-2__chirurgie__32__33":1399,"abengourou-2__chirurgie__33__34":1400,"abengourou-2__chirurgie__34__35":1401,"abengourou-2__chirurgie__35__36":1402,"abengourou-2__chirurgie__36__37":1403,"abengourou-2__chirurgie__37__38":1404,"abengourou-2__chirurgie__38__39":1405,"abengourou-2__chirurgie__39__40":1406,"abengourou-2__chirurgie__40__41":1407,"abengourou-2__chirurgie__41__42":1408,"abengourou-2__chirurgie__42__43":1409,"abengourou-2__chirurgie__43__44":1410,"abengourou-2__chirurgie__44__45":1411,"abengourou-2__chirurgie__45__46":1412,"abengourou-2__chirurgie__46__47":1413,"abengourou-2__chirurgie__47__48":1414,"abengourou-2__chirurgie__48__49":1415,"abengourou-2__chirurgie__49__50":1416,"abengourou-2__chirurgie__50__51":1417,"abengourou-2__chirurgie__51__52":1418,"abengourou-2__medecine__0__53":1419,"abengourou-2__medecine__1__54":1420,"abengourou-2__medecine__2__55":1421,"abengourou-2__medecine__3__56":1422,"abengourou-2__medecine__4__57":1423,"abengourou-2__medecine__5__58":1424,"abengourou-2__medecine__6__59":1425,"abengourou-2__medecine__7__60":1426,"abengourou-2__medecine__8__61":1427,"abengourou-2__medecine__9__62":1428,"abengourou-2__medecine__10__63":1429,"abengourou-2__medecine__11__64":1430,"abengourou-2__medecine__12__65":1431,"abengourou-2__medecine__13__66":1432,"abengourou-2__medecine__14__67":1433,"abengourou-2__medecine__15__68":1434,"abengourou-2__medecine__16__69":1435,"abengourou-2__medecine__17__70":1436,"abengourou-2__medecine__18__71":1437,"abengourou-2__medecine__19__72":1438,"abengourou-2__medecine__20__73":1439,"abengourou-2__medecine__21__74":1440,"abengourou-2__medecine__22__75":1441,"abengourou-2__medecine__23__76":1442,"abengourou-2__medecine__24__77":1443,"abengourou-2__medecine__25__78":1444,"abengourou-2__medecine__26__79":1445,"abengourou-2__medecine__27__80":1446,"abengourou-2__medecine__28__81":1447,"abengourou-2__medecine__29__82":1448,"abengourou-2__medecine__30__83":1449,"abengourou-2__medecine__31__84":1450,"abengourou-2__medecine__32__85":1451,"abengourou-2__medecine__33__86":1452,"abengourou-2__medecine__34__87":1453,"abengourou-2__medecine__35__88":1454,"abengourou-2__medecine__36__89":1455,"abengourou-2__medecine__37__90":1456,"abengourou-2__medecine__38__91":1457,"abengourou-2__medecine__39__92":1458,"abengourou-2__medecine__40__93":1459,"abengourou-2__medecine__41__94":1460,"abengourou-2__medecine__42__95":1461,"abengourou-2__medecine__43__96":1462,"abengourou-2__medecine__44__97":1463,"abengourou-2__medecine__45__98":1464,"abengourou-2__medecine__46__99":1465,"abengourou-2__medecine__47__100":1466,"abengourou-2__medecine__48__101":1467,"abengourou-2__medecine__49__102":1468,"abengourou-2__pediatrie__0__103":1469,"abengourou-2__pediatrie__1__104":1470,"abengourou-2__pediatrie__2__105":1471,"abengourou-2__pediatrie__3__106":1472,"abengourou-2__pediatrie__4__107":1473,"abengourou-2__pediatrie__5__108":1474,"abengourou-2__pediatrie__6__109":1475,"abengourou-2__pediatrie__7__110":1476,"abengourou-2__pediatrie__8__111":1477,"abengourou-2__pediatrie__9__112":1478,"abengourou-2__pediatrie__10__113":1479,"abengourou-2__pediatrie__11__114":1480,"abengourou-2__pediatrie__12__115":1481,"abengourou-2__pediatrie__13__116":1482,"abengourou-2__pediatrie__14__117":1483,"abengourou-2__pediatrie__15__118":1484,"abengourou-2__pediatrie__16__119":1485,"abengourou-2__pediatrie__17__120":1486,"abengourou-2__pediatrie__18__121":1487,"abengourou-2__pediatrie__19__122":1488,"abengourou-2__pediatrie__20__123":1489,"abengourou-2__pediatrie__21__124":1490,"abengourou-2__pediatrie__22__125":1491,"abengourou-2__pediatrie__23__126":1492,"abengourou-2__pediatrie__24__127":1493,"abengourou-2__pediatrie__25__128":1494,"abengourou-2__pediatrie__26__129":1495,"abengourou-2__pediatrie__27__130":1496,"abengourou-2__pediatrie__28__131":1497,"abengourou-2__pediatrie__29__132":1498,"abengourou-2__pediatrie__30__133":1499,"abengourou-2__pediatrie__31__134":1500,"abengourou-2__pediatrie__32__135":1501,"abengourou-2__pediatrie__33__136":1502,"abengourou-2__pediatrie__34__137":1503,"abengourou-2__pediatrie__35__138":1504,"abengourou-2__pediatrie__36__139":1505,"abengourou-2__pediatrie__37__140":1506,"abengourou-2__pediatrie__38__141":1507,"abengourou-2__pediatrie__39__142":1508,"abengourou-2__pediatrie__40__143":1509,"abengourou-2__pediatrie__41__144":1510,"abengourou-2__pediatrie__42__145":1511,"abengourou-2__pediatrie__43__146":1512,"abengourou-2__pediatrie__44__147":1513,"abengourou-2__pediatrie__45__148":1514,"abengourou-2__pediatrie__46__149":1515,"abengourou-2__pediatrie__47__150":1516,"abengourou-2__pediatrie__48__151":1517,"abengourou-2__pediatrie__49__152":1518,"abengourou-2__pediatrie__50__153":1519,"abengourou-2__pediatrie__51__154":1520,"abengourou-2__pediatrie__52__155":1521,"abengourou-2__pediatrie__53__156":1522,"abengourou-2__pediatrie__54__157":1523,"abengourou-2__sante-publique__0__158":1524,"abengourou-2__sante-publique__1__159":1525,"abengourou-2__sante-publique__2__160":1526,"abengourou-2__sante-publique__3__161":1527,"abengourou-2__sante-publique__4__162":1528,"abengourou-2__sante-publique__5__163":1529,"abengourou-2__sante-publique__6__164":1530,"abengourou-2__sante-publique__7__165":1531,"abengourou-2__sante-publique__8__166":1532,"abengourou-2__sante-publique__9__167":1533,"abengourou-2__sante-publique__10__168":1534,"abengourou-2__sante-publique__11__169":1535,"abengourou-2__sante-publique__12__170":1536,"abengourou-2__sante-publique__13__171":1537,"abengourou-2__sante-publique__14__172":1538,"abengourou-2__sante-publique__15__173":1539,"abengourou-2__sante-publique__16__174":1540,"abengourou-2__sante-publique__17__175":1541,"abengourou-2__sante-publique__18__176":1542,"abengourou-2__sante-publique__19__177":1543,"abengourou-2__sante-publique__20__178":1544,"abengourou-2__sante-publique__21__179":1545,"abengourou-2__sante-publique__22__180":1546,"abengourou-2__sante-publique__23__181":1547,"abengourou-2__sante-publique__24__182":1548,"abengourou-2__sante-publique__25__183":1549,"abengourou-2__sante-publique__26__184":1550,"abengourou-2__sante-publique__27__185":1551,"abengourou-2__sante-publique__28__186":1552,"abengourou-2__sante-publique__29__187":1553,"abengourou-2__sante-publique__30__188":1554,"abengourou-2__sante-publique__31__189":1555,"abengourou-2__sante-publique__32__190":1556,"abengourou-2__sante-publique__33__191":1557,"abengourou-2__sante-publique__34__192":1558,"abengourou-2__sante-publique__35__193":1559,"abengourou-2__sante-publique__36__194":1560,"abengourou-2__sante-publique__37__195":1561,"abengourou-2__sante-publique__38__196":1562,"abengourou-2__sante-publique__39__197":1563,"abengourou-2__sante-publique__40__198":1564,"abengourou-2__sante-publique__41__199":1565,"abengourou-2__sante-publique__42__200":1566,"abengourou-2__sante-publique__43__201":1567,"abengourou-2__sante-publique__44__202":1568,"abengourou-2__sante-publique__45__203":1569,"abengourou-2__sante-publique__46__204":1570,"abengourou-2__sante-publique__47__205":1571,"abidjan-2__chirurgie__0__206":1572,"abidjan-2__chirurgie__1__207":1573,"abidjan-2__chirurgie__2__208":1574,"abidjan-2__chirurgie__3__209":1575,"abidjan-2__chirurgie__4__210":1576,"abidjan-2__chirurgie__5__211":1577,"abidjan-2__chirurgie__6__212":1578,"abidjan-2__chirurgie__7__213":1579,"abidjan-2__chirurgie__8__214":1580,"abidjan-2__chirurgie__9__215":1581,"abidjan-2__chirurgie__10__216":1582,"abidjan-2__chirurgie__11__217":1583,"abidjan-2__chirurgie__12__218":1584,"abidjan-2__chirurgie__13__219":1585,"abidjan-2__chirurgie__14__220":1586,"abidjan-2__chirurgie__15__221":1587,"abidjan-2__chirurgie__16__222":1588,"abidjan-2__chirurgie__17__223":1589,"abidjan-2__chirurgie__18__224":1590,"abidjan-2__chirurgie__19__225":1591,"abidjan-2__chirurgie__20__226":1592,"abidjan-2__chirurgie__21__227":1593,"abidjan-2__chirurgie__22__228":1594,"abidjan-2__chirurgie__23__229":1595,"abidjan-2__chirurgie__24__230":1596,"abidjan-2__chirurgie__25__231":1597,"abidjan-2__chirurgie__26__232":1598,"abidjan-2__chirurgie__27__233":1599,"abidjan-2__chirurgie__28__234":1600,"abidjan-2__chirurgie__29__235":1601,"abidjan-2__chirurgie__30__236":1602,"abidjan-2__chirurgie__31__237":1603,"abidjan-2__chirurgie__32__238":1604,"abidjan-2__chirurgie__33__239":1605,"abidjan-2__chirurgie__34__240":1606,"abidjan-2__chirurgie__35__241":1607,"abidjan-2__chirurgie__36__242":1608,"abidjan-2__chirurgie__37__243":1609,"abidjan-2__chirurgie__38__244":1610,"abidjan-2__chirurgie__39__245":1611,"abidjan-2__chirurgie__40__246":1612,"abidjan-2__chirurgie__41__247":1613,"abidjan-2__chirurgie__42__248":1614,"abidjan-2__chirurgie__43__249":1615,"abidjan-2__chirurgie__44__250":1616,"abidjan-2__chirurgie__45__251":1617,"abidjan-2__chirurgie__46__252":1618,"abidjan-2__chirurgie__47__253":1619,"abidjan-2__chirurgie__48__254":1620,"abidjan-2__chirurgie__49__255":1621,"abidjan-2__chirurgie__50__256":1622,"abidjan-2__chirurgie__51__257":1623,"abidjan-2__chirurgie__52__258":1624,"abidjan-2__chirurgie__53__259":1625,"abidjan-2__chirurgie__54__260":1626,"abidjan-2__chirurgie__55__261":1627,"abidjan-2__chirurgie__56__262":1628,"abidjan-2__chirurgie__57__263":1629,"abidjan-2__chirurgie__58__264":1630,"abidjan-2__chirurgie__59__265":1631,"abidjan-2__chirurgie__60__266":1632,"abidjan-2__chirurgie__61__267":1633,"abidjan-2__chirurgie__62__268":1634,"abidjan-2__chirurgie__63__269":1635,"abidjan-2__chirurgie__64__270":1636,"abidjan-2__chirurgie__65__271":1637,"abidjan-2__chirurgie__66__272":1638,"abidjan-2__chirurgie__67__273":1639,"abidjan-2__chirurgie__68__274":1640,"abidjan-2__chirurgie__69__275":1641,"abidjan-2__chirurgie__70__276":1642,"abidjan-2__chirurgie__71__277":1643,"abidjan-2__chirurgie__72__278":1644,"abidjan-2__chirurgie__73__279":1645,"abidjan-2__chirurgie__74__280":1646,"abidjan-2__chirurgie__75__281":1647,"abidjan-2__chirurgie__76__282":1648,"abidjan-2__chirurgie__77__283":1649,"abidjan-2__chirurgie__78__284":1650,"abidjan-2__chirurgie__79__285":1651,"abidjan-2__chirurgie__80__286":1652,"abidjan-2__chirurgie__81__287":1653,"abidjan-2__chirurgie__82__288":1654,"abidjan-2__chirurgie__83__289":1655,"abidjan-2__chirurgie__84__290":1656,"abidjan-2__chirurgie__85__291":1657,"abidjan-2__chirurgie__86__292":1658,"abidjan-2__chirurgie__87__293":1659,"abidjan-2__chirurgie__88__294":1660,"abidjan-2__chirurgie__89__295":1661,"abidjan-2__chirurgie__90__296":1662,"abidjan-2__chirurgie__91__297":1663,"abidjan-2__chirurgie__92__298":1664,"abidjan-2__chirurgie__93__299":1665,"abidjan-2__chirurgie__94__300":1666,"abidjan-2__chirurgie__95__301":1667,"abidjan-2__chirurgie__96__302":1668,"abidjan-2__chirurgie__97__303":1669,"abidjan-2__chirurgie__98__304":1670,"abidjan-2__chirurgie__99__305":1671,"abidjan-2__chirurgie__100__306":1672,"abidjan-2__chirurgie__101__307":1673,"abidjan-2__chirurgie__102__308":1674,"abidjan-2__chirurgie__103__309":1675,"abidjan-2__chirurgie__104__310":1676,"abidjan-2__chirurgie__105__311":1677,"abidjan-2__chirurgie__106__312":1678,"abidjan-2__chirurgie__107__313":1679,"abidjan-2__chirurgie__108__314":1680,"abidjan-2__chirurgie__109__315":1681,"abidjan-2__chirurgie__110__316":1682,"abidjan-2__chirurgie__111__317":1683,"abidjan-2__chirurgie__112__318":1684,"abidjan-2__chirurgie__113__319":1685,"abidjan-2__chirurgie__114__320":1686,"abidjan-2__chirurgie__115__321":1687,"abidjan-2__chirurgie__116__322":1688,"abidjan-2__chirurgie__117__323":1689,"abidjan-2__medecine__0__324":1690,"abidjan-2__medecine__1__325":1691,"abidjan-2__medecine__2__326":1692,"abidjan-2__medecine__3__327":1693,"abidjan-2__medecine__4__328":1694,"abidjan-2__medecine__5__329":1695,"abidjan-2__medecine__6__330":1696,"abidjan-2__medecine__7__331":1697,"abidjan-2__medecine__8__332":1698,"abidjan-2__medecine__9__333":1699,"abidjan-2__medecine__10__334":1700,"abidjan-2__medecine__11__335":1701,"abidjan-2__medecine__12__336":1702,"abidjan-2__medecine__13__337":1703,"abidjan-2__medecine__14__338":1704,"abidjan-2__medecine__15__339":1705,"abidjan-2__medecine__16__340":1706,"abidjan-2__medecine__17__341":1707,"abidjan-2__medecine__18__342":1708,"abidjan-2__medecine__19__343":1709,"abidjan-2__medecine__20__344":1710,"abidjan-2__medecine__21__345":1711,"abidjan-2__medecine__22__346":1712,"abidjan-2__medecine__23__347":1713,"abidjan-2__medecine__24__348":1714,"abidjan-2__medecine__25__349":1715,"abidjan-2__medecine__26__350":1716,"abidjan-2__medecine__27__351":1717,"abidjan-2__medecine__28__352":1718,"abidjan-2__medecine__29__353":1719,"abidjan-2__medecine__30__354":1720,"abidjan-2__medecine__31__355":1721,"abidjan-2__medecine__32__356":1722,"abidjan-2__medecine__33__357":1723,"abidjan-2__medecine__34__358":1724,"abidjan-2__medecine__35__359":1725,"abidjan-2__medecine__36__360":1726,"abidjan-2__medecine__37__361":1727,"abidjan-2__medecine__38__362":1728,"abidjan-2__medecine__39__363":1729,"abidjan-2__medecine__40__364":1730,"abidjan-2__medecine__41__365":1731,"abidjan-2__medecine__42__366":1732,"abidjan-2__medecine__43__367":1733,"abidjan-2__medecine__44__368":1734,"abidjan-2__medecine__45__369":1735,"abidjan-2__medecine__46__370":1736,"abidjan-2__medecine__47__371":1737,"abidjan-2__medecine__48__372":1738,"abidjan-2__medecine__49__373":1739,"abidjan-2__medecine__50__374":1740,"abidjan-2__medecine__51__375":1741,"abidjan-2__medecine__52__376":1742,"abidjan-2__medecine__53__377":1743,"abidjan-2__medecine__54__378":1744,"abidjan-2__medecine__55__379":1745,"abidjan-2__medecine__56__380":1746,"abidjan-2__medecine__57__381":1747,"abidjan-2__medecine__58__382":1748,"abidjan-2__medecine__59__383":1749,"abidjan-2__medecine__60__384":1750,"abidjan-2__medecine__61__385":1751,"abidjan-2__medecine__62__386":1752,"abidjan-2__medecine__63__387":1753,"abidjan-2__medecine__64__388":1754,"abidjan-2__medecine__65__389":1755,"abidjan-2__medecine__66__390":1756,"abidjan-2__medecine__67__391":1757,"abidjan-2__medecine__68__392":1758,"abidjan-2__medecine__69__393":1759,"abidjan-2__medecine__70__394":1760,"abidjan-2__medecine__71__395":1761,"abidjan-2__medecine__72__396":1762,"abidjan-2__medecine__73__397":1763,"abidjan-2__medecine__74__398":1764,"abidjan-2__medecine__75__399":1765,"abidjan-2__medecine__76__400":1766,"abidjan-2__medecine__77__401":1767,"abidjan-2__medecine__78__402":1768,"abidjan-2__medecine__79__403":1769,"abidjan-2__medecine__80__404":1770,"abidjan-2__medecine__81__405":1771,"abidjan-2__medecine__82__406":1772,"abidjan-2__medecine__83__407":1773,"abidjan-2__medecine__84__408":1774,"abidjan-2__medecine__85__409":1775,"abidjan-2__medecine__86__410":1776,"abidjan-2__medecine__87__411":1777,"abidjan-2__medecine__88__412":1778,"abidjan-2__medecine__89__413":1779,"abidjan-2__medecine__90__414":1780,"abidjan-2__medecine__91__415":1781,"abidjan-2__medecine__92__416":1782,"abidjan-2__medecine__93__417":1783,"abidjan-2__medecine__94__418":1784,"abidjan-2__medecine__95__419":1785,"abidjan-2__medecine__96__420":1786,"abidjan-2__medecine__97__421":1787,"abidjan-2__medecine__98__422":1788,"abidjan-2__medecine__99__423":1789,"abidjan-2__medecine__100__424":1790,"abidjan-2__medecine__101__425":1791,"abidjan-2__medecine__102__426":1792,"abidjan-2__medecine__103__427":1793,"abidjan-2__medecine__104__428":1794,"abidjan-2__medecine__105__429":1795,"abidjan-2__medecine__106__430":1796,"abidjan-2__medecine__107__431":1797,"abidjan-2__medecine__108__432":1798,"abidjan-2__medecine__109__433":1799,"abidjan-2__medecine__110__434":1800,"abidjan-2__medecine__111__435":1801,"abidjan-2__medecine__112__436":1802,"abidjan-2__medecine__113__437":1803,"abidjan-2__medecine__114__438":1804,"abidjan-2__medecine__115__439":1805,"abidjan-2__medecine__116__440":1806,"abidjan-2__medecine__117__441":1807,"abidjan-2__medecine__118__442":1808,"abidjan-2__medecine__119__443":1809,"abidjan-2__medecine__120__444":1810,"abidjan-2__pediatrie__0__445":1811,"abidjan-2__pediatrie__1__446":1812,"abidjan-2__pediatrie__2__447":1813,"abidjan-2__pediatrie__3__448":1814,"abidjan-2__pediatrie__4__449":1815,"abidjan-2__pediatrie__5__450":1816,"abidjan-2__pediatrie__6__451":1817,"abidjan-2__pediatrie__7__452":1818,"abidjan-2__pediatrie__8__453":1819,"abidjan-2__pediatrie__9__454":1820,"abidjan-2__pediatrie__10__455":1821,"abidjan-2__pediatrie__11__456":1822,"abidjan-2__pediatrie__12__457":1823,"abidjan-2__pediatrie__13__458":1824,"abidjan-2__pediatrie__14__459":1825,"abidjan-2__pediatrie__15__460":1826,"abidjan-2__pediatrie__16__461":1827,"abidjan-2__pediatrie__17__462":1828,"abidjan-2__pediatrie__18__463":1829,"abidjan-2__pediatrie__19__464":1830,"abidjan-2__pediatrie__20__465":1831,"abidjan-2__pediatrie__21__466":1832,"abidjan-2__pediatrie__22__467":1833,"abidjan-2__pediatrie__23__468":1834,"abidjan-2__pediatrie__24__469":1835,"abidjan-2__pediatrie__25__470":1836,"abidjan-2__pediatrie__26__471":1837,"abidjan-2__pediatrie__27__472":1838,"abidjan-2__pediatrie__28__473":1839,"abidjan-2__pediatrie__29__474":1840,"abidjan-2__pediatrie__30__475":1841,"abidjan-2__pediatrie__31__476":1842,"abidjan-2__pediatrie__32__477":1843,"abidjan-2__pediatrie__33__478":1844,"abidjan-2__pediatrie__34__479":1845,"abidjan-2__pediatrie__35__480":1846,"abidjan-2__pediatrie__36__481":1847,"abidjan-2__pediatrie__37__482":1848,"abidjan-2__pediatrie__38__483":1849,"abidjan-2__pediatrie__39__484":1850,"abidjan-2__pediatrie__40__485":1851,"abidjan-2__pediatrie__41__486":1852,"abidjan-2__pediatrie__42__487":1853,"abidjan-2__pediatrie__43__488":1854,"abidjan-2__pediatrie__44__489":1855,"abidjan-2__pediatrie__45__490":1856,"abidjan-2__pediatrie__46__491":1857,"abidjan-2__pediatrie__47__492":1858,"abidjan-2__pediatrie__48__493":1859,"abidjan-2__pediatrie__49__494":1860,"abidjan-2__pediatrie__50__495":1861,"abidjan-2__pediatrie__51__496":1862,"abidjan-2__pediatrie__52__497":1863,"abidjan-2__pediatrie__53__498":1864,"abidjan-2__pediatrie__54__499":1865,"abidjan-2__pediatrie__55__500":1866,"abidjan-2__pediatrie__56__501":1867,"abidjan-2__pediatrie__57__502":1868,"abidjan-2__pediatrie__58__503":1869,"abidjan-2__pediatrie__59__504":1870,"abidjan-2__pediatrie__60__505":1871,"abidjan-2__pediatrie__61__506":1872,"abidjan-2__pediatrie__62__507":1873,"abidjan-2__pediatrie__63__508":1874,"abidjan-2__pediatrie__64__509":1875,"abidjan-2__pediatrie__65__510":1876,"abidjan-2__pediatrie__66__511":1877,"abidjan-2__pediatrie__67__512":1878,"abidjan-2__pediatrie__68__513":1879,"abidjan-2__pediatrie__69__514":1880,"abidjan-2__pediatrie__70__515":1881,"abidjan-2__pediatrie__71__516":1882,"abidjan-2__pediatrie__72__517":1883,"abidjan-2__pediatrie__73__518":1884,"abidjan-2__pediatrie__74__519":1885,"abidjan-2__pediatrie__75__520":1886,"abidjan-2__pediatrie__76__521":1887,"abidjan-2__pediatrie__77__522":1888,"abidjan-2__pediatrie__78__523":1889,"abidjan-2__pediatrie__79__524":1890,"abidjan-2__pediatrie__80__525":1891,"abidjan-2__pediatrie__81__526":1892,"abidjan-2__pediatrie__82__527":1893,"abidjan-2__pediatrie__83__528":1894,"abidjan-2__pediatrie__84__529":1895,"abidjan-2__pediatrie__85__530":1896,"abidjan-2__pediatrie__86__531":1897,"abidjan-2__pediatrie__87__532":1898,"abidjan-2__pediatrie__88__533":1899,"abidjan-2__pediatrie__89__534":1900,"abidjan-2__pediatrie__90__535":1901,"abidjan-2__pediatrie__91__536":1902,"abidjan-2__pediatrie__92__537":1903,"abidjan-2__pediatrie__93__538":1904,"abidjan-2__pediatrie__94__539":1905,"abidjan-2__pediatrie__95__540":1906,"abidjan-2__pediatrie__96__541":1907,"abidjan-2__pediatrie__97__542":1908,"abidjan-2__pediatrie__98__543":1909,"abidjan-2__pediatrie__99__544":1910,"abidjan-2__pediatrie__100__545":1911,"abidjan-2__pediatrie__101__546":1912,"abidjan-2__pediatrie__102__547":1913,"abidjan-2__pediatrie__103__548":1914,"abidjan-2__pediatrie__104__549":1915,"abidjan-2__pediatrie__105__550":1916,"abidjan-2__pediatrie__106__551":1917,"abidjan-2__pediatrie__107__552":1918,"abidjan-2__pediatrie__108__553":1919,"abidjan-2__pediatrie__109__554":1920,"abidjan-2__pediatrie__110__555":1921,"abidjan-2__pediatrie__111__556":1922,"abidjan-2__pediatrie__112__557":1923,"abidjan-2__pediatrie__113__558":1924,"abidjan-2__pediatrie__114__559":1925,"abidjan-2__pediatrie__115__560":1926,"abidjan-2__pediatrie__116__561":1927,"abidjan-2__pediatrie__117__562":1928,"abidjan-2__pediatrie__118__563":1929,"abidjan-2__pediatrie__119__564":1930,"abidjan-2__sante-publique__0__565":1931,"abidjan-2__sante-publique__1__566":1932,"abidjan-2__sante-publique__2__567":1933,"abidjan-2__sante-publique__3__568":1934,"abidjan-2__sante-publique__4__569":1935,"abidjan-2__sante-publique__5__570":1936,"abidjan-2__sante-publique__6__571":1937,"abidjan-2__sante-publique__7__572":1938,"abidjan-2__sante-publique__8__573":1939,"abidjan-2__sante-publique__9__574":1940,"abidjan-2__sante-publique__10__575":1941,"abidjan-2__sante-publique__11__576":1942,"abidjan-2__sante-publique__12__577":1943,"abidjan-2__sante-publique__13__578":1944,"abidjan-2__sante-publique__14__579":1945,"abidjan-2__sante-publique__15__580":1946,"abidjan-2__sante-publique__16__581":1947,"abidjan-2__sante-publique__17__582":1948,"abidjan-2__sante-publique__18__583":1949,"abidjan-2__sante-publique__19__584":1950,"abidjan-2__sante-publique__20__585":1951,"abidjan-2__sante-publique__21__586":1952,"abidjan-2__sante-publique__22__587":1953,"abidjan-2__sante-publique__23__588":1954,"abidjan-2__sante-publique__24__589":1955,"abidjan-2__sante-publique__25__590":1956,"abidjan-2__sante-publique__26__591":1957,"abidjan-2__sante-publique__27__592":1958,"abidjan-2__sante-publique__28__593":1959,"abidjan-2__sante-publique__29__594":1960,"abidjan-2__sante-publique__30__595":1961,"abidjan-2__sante-publique__31__596":1962,"abidjan-2__sante-publique__32__597":1963,"abidjan-2__sante-publique__33__598":1964,"abidjan-2__sante-publique__34__599":1965,"abidjan-2__sante-publique__35__600":1966,"abidjan-2__sante-publique__36__601":1967,"abidjan-2__sante-publique__37__602":1968,"abidjan-2__sante-publique__38__603":1969,"abidjan-2__sante-publique__39__604":1970,"abidjan-2__sante-publique__40__605":1971,"abidjan-2__sante-publique__41__606":1972,"abidjan-2__sante-publique__42__607":1973,"abidjan-2__sante-publique__43__608":1974,"abidjan-2__sante-publique__44__609":1975,"abidjan-2__sante-publique__45__610":1976,"abidjan-2__sante-publique__46__611":1977,"abidjan-2__sante-publique__47__612":1978,"abidjan-2__sante-publique__48__613":1979,"abidjan-2__sante-publique__49__614":1980,"abidjan-2__sante-publique__50__615":1981,"abidjan-2__sante-publique__51__616":1982,"abidjan-2__sante-publique__52__617":1983,"abidjan-2__sante-publique__53__618":1984,"abidjan-2__sante-publique__54__619":1985,"abidjan-2__sante-publique__55__620":1986,"abidjan-2__sante-publique__56__621":1987,"abidjan-2__sante-publique__57__622":1988,"abidjan-2__sante-publique__58__623":1989,"abidjan-2__sante-publique__59__624":1990,"abidjan-2__sante-publique__60__625":1991,"abidjan-2__sante-publique__61__626":1992,"abidjan-2__sante-publique__62__627":1993,"abidjan-2__sante-publique__63__628":1994,"abidjan-2__sante-publique__64__629":1995,"abidjan-2__sante-publique__65__630":1996,"abidjan-2__sante-publique__66__631":1997,"abidjan-2__sante-publique__67__632":1998,"abidjan-2__sante-publique__68__633":1999,"abidjan-2__sante-publique__69__634":2000,"abidjan-2__sante-publique__70__635":2001,"abidjan-2__sante-publique__71__636":2002,"abidjan-2__sante-publique__72__637":2003,"abidjan-2__sante-publique__73__638":2004,"abidjan-2__sante-publique__74__639":2005,"abidjan-2__sante-publique__75__640":2006,"abidjan-2__sante-publique__76__641":2007,"abidjan-2__sante-publique__77__642":2008,"abidjan-2__sante-publique__78__643":2009,"abidjan-2__sante-publique__79__644":2010,"abidjan-2__sante-publique__80__645":2011,"abidjan-2__sante-publique__81__646":2012,"abidjan-2__sante-publique__82__647":2013,"abidjan-2__sante-publique__83__648":2014,"abidjan-2__sante-publique__84__649":2015,"abidjan-2__sante-publique__85__650":2016,"abidjan-2__sante-publique__86__651":2017,"abidjan-2__sante-publique__87__652":2018,"abidjan-2__sante-publique__88__653":2019,"abidjan-2__sante-publique__89__654":2020,"abidjan-2__sante-publique__90__655":2021,"abidjan-2__sante-publique__91__656":2022,"abidjan-2__sante-publique__92__657":2023,"abidjan-2__sante-publique__93__658":2024,"abidjan-2__sante-publique__94__659":2025,"abidjan-2__sante-publique__95__660":2026,"abidjan-2__sante-publique__96__661":2027,"abidjan-2__sante-publique__97__662":2028,"abidjan-2__sante-publique__98__663":2029,"aboisso-2__chirurgie__0__664":2030,"aboisso-2__chirurgie__1__665":2031,"aboisso-2__chirurgie__2__666":2032,"aboisso-2__chirurgie__3__667":2033,"aboisso-2__chirurgie__4__668":2034,"aboisso-2__chirurgie__5__669":2035,"aboisso-2__chirurgie__6__670":2036,"aboisso-2__chirurgie__7__671":2037,"aboisso-2__chirurgie__8__672":2038,"aboisso-2__chirurgie__9__673":2039,"aboisso-2__chirurgie__10__674":2040,"aboisso-2__chirurgie__11__675":2041,"aboisso-2__chirurgie__12__676":2042,"aboisso-2__chirurgie__13__677":2043,"aboisso-2__chirurgie__14__678":2044,"aboisso-2__chirurgie__15__679":2045,"aboisso-2__chirurgie__16__680":2046,"aboisso-2__chirurgie__17__681":2047,"aboisso-2__chirurgie__18__682":2048,"aboisso-2__chirurgie__19__683":2049,"aboisso-2__chirurgie__20__684":2050,"aboisso-2__chirurgie__21__685":2051,"aboisso-2__chirurgie__22__686":2052,"aboisso-2__chirurgie__23__687":2053,"aboisso-2__chirurgie__24__688":2054,"aboisso-2__chirurgie__25__689":2055,"aboisso-2__chirurgie__26__690":2056,"aboisso-2__chirurgie__27__691":2057,"aboisso-2__chirurgie__28__692":2058,"aboisso-2__chirurgie__29__693":2059,"aboisso-2__chirurgie__30__694":2060,"aboisso-2__chirurgie__31__695":2061,"aboisso-2__chirurgie__32__696":2062,"aboisso-2__chirurgie__33__697":2063,"aboisso-2__chirurgie__34__698":2064,"aboisso-2__chirurgie__35__699":2065,"aboisso-2__chirurgie__36__700":2066,"aboisso-2__chirurgie__37__701":2067,"aboisso-2__chirurgie__38__702":2068,"aboisso-2__chirurgie__39__703":2069,"aboisso-2__chirurgie__40__704":2070,"aboisso-2__chirurgie__41__705":2071,"aboisso-2__chirurgie__42__706":2072,"aboisso-2__chirurgie__43__707":2073,"aboisso-2__chirurgie__44__708":2074,"aboisso-2__chirurgie__45__709":2075,"aboisso-2__chirurgie__46__710":2076,"aboisso-2__chirurgie__47__711":2077,"aboisso-2__chirurgie__48__712":2078,"aboisso-2__chirurgie__49__713":2079,"aboisso-2__chirurgie__50__714":2080,"aboisso-2__chirurgie__51__715":2081,"aboisso-2__chirurgie__52__716":2082,"aboisso-2__chirurgie__53__717":2083,"aboisso-2__chirurgie__54__718":2084,"aboisso-2__medecine__0__719":2085,"aboisso-2__medecine__1__720":2086,"aboisso-2__medecine__2__721":2087,"aboisso-2__medecine__3__722":2088,"aboisso-2__medecine__4__723":2089,"aboisso-2__medecine__5__724":2090,"aboisso-2__medecine__6__725":2091,"aboisso-2__medecine__7__726":2092,"aboisso-2__medecine__8__727":2093,"aboisso-2__medecine__9__728":2094,"aboisso-2__medecine__10__729":2095,"aboisso-2__medecine__11__730":2096,"aboisso-2__medecine__12__731":2097,"aboisso-2__medecine__13__732":2098,"aboisso-2__medecine__14__733":2099,"aboisso-2__medecine__15__734":2100,"aboisso-2__medecine__16__735":2101,"aboisso-2__medecine__17__736":2102,"aboisso-2__medecine__18__737":2103,"aboisso-2__medecine__19__738":2104,"aboisso-2__medecine__20__739":2105,"aboisso-2__medecine__21__740":2106,"aboisso-2__medecine__22__741":2107,"aboisso-2__medecine__23__742":2108,"aboisso-2__medecine__24__743":2109,"aboisso-2__medecine__25__744":2110,"aboisso-2__medecine__26__745":2111,"aboisso-2__medecine__27__746":2112,"aboisso-2__medecine__28__747":2113,"aboisso-2__medecine__29__748":2114,"aboisso-2__medecine__30__749":2115,"aboisso-2__medecine__31__750":2116,"aboisso-2__medecine__32__751":2117,"aboisso-2__medecine__33__752":2118,"aboisso-2__medecine__34__753":2119,"aboisso-2__medecine__35__754":2120,"aboisso-2__medecine__36__755":2121,"aboisso-2__medecine__37__756":2122,"aboisso-2__medecine__38__757":2123,"aboisso-2__medecine__39__758":2124,"aboisso-2__medecine__40__759":2125,"aboisso-2__medecine__41__760":2126,"aboisso-2__medecine__42__761":2127,"aboisso-2__medecine__43__762":2128,"aboisso-2__medecine__44__763":2129,"aboisso-2__medecine__45__764":2130,"aboisso-2__medecine__46__765":2131,"aboisso-2__medecine__47__766":2132,"aboisso-2__medecine__48__767":2133,"aboisso-2__medecine__49__768":2134,"aboisso-2__medecine__50__769":2135,"aboisso-2__pediatrie__0__770":2136,"aboisso-2__pediatrie__1__771":2137,"aboisso-2__pediatrie__2__772":2138,"aboisso-2__pediatrie__3__773":2139,"aboisso-2__pediatrie__4__774":2140,"aboisso-2__pediatrie__5__775":2141,"aboisso-2__pediatrie__6__776":2142,"aboisso-2__pediatrie__7__777":2143,"aboisso-2__pediatrie__8__778":2144,"aboisso-2__pediatrie__9__779":2145,"aboisso-2__pediatrie__10__780":2146,"aboisso-2__pediatrie__11__781":2147,"aboisso-2__pediatrie__12__782":2148,"aboisso-2__pediatrie__13__783":2149,"aboisso-2__pediatrie__14__784":2150,"aboisso-2__pediatrie__15__785":2151,"aboisso-2__pediatrie__16__786":2152,"aboisso-2__pediatrie__17__787":2153,"aboisso-2__pediatrie__18__788":2154,"aboisso-2__pediatrie__19__789":2155,"aboisso-2__pediatrie__20__790":2156,"aboisso-2__pediatrie__21__791":2157,"aboisso-2__pediatrie__22__792":2158,"aboisso-2__pediatrie__23__793":2159,"aboisso-2__pediatrie__24__794":2160,"aboisso-2__pediatrie__25__795":2161,"aboisso-2__pediatrie__26__796":2162,"aboisso-2__pediatrie__27__797":2163,"aboisso-2__pediatrie__28__798":2164,"aboisso-2__pediatrie__29__799":2165,"aboisso-2__pediatrie__30__800":2166,"aboisso-2__pediatrie__31__801":2167,"aboisso-2__pediatrie__32__802":2168,"aboisso-2__pediatrie__33__803":2169,"aboisso-2__pediatrie__34__804":2170,"aboisso-2__pediatrie__35__805":2171,"aboisso-2__pediatrie__36__806":2172,"aboisso-2__pediatrie__37__807":2173,"aboisso-2__pediatrie__38__808":2174,"aboisso-2__pediatrie__39__809":2175,"aboisso-2__pediatrie__40__810":2176,"aboisso-2__pediatrie__41__811":2177,"aboisso-2__pediatrie__42__812":2178,"aboisso-2__pediatrie__43__813":2179,"aboisso-2__pediatrie__44__814":2180,"aboisso-2__pediatrie__45__815":2181,"aboisso-2__pediatrie__46__816":2182,"aboisso-2__pediatrie__47__817":2183,"aboisso-2__pediatrie__48__818":2184,"aboisso-2__pediatrie__49__819":2185,"aboisso-2__pediatrie__50__820":2186,"aboisso-2__pediatrie__51__821":2187,"aboisso-2__pediatrie__52__822":2188,"aboisso-2__pediatrie__53__823":2189,"aboisso-2__pediatrie__54__824":2190,"aboisso-2__pediatrie__55__825":2191,"aboisso-2__pediatrie__56__826":2192,"aboisso-2__pediatrie__57__827":2193,"aboisso-2__pediatrie__58__828":2194,"aboisso-2__sante-publique__0__829":2195,"aboisso-2__sante-publique__1__830":2196,"aboisso-2__sante-publique__2__831":2197,"aboisso-2__sante-publique__3__832":2198,"aboisso-2__sante-publique__4__833":2199,"aboisso-2__sante-publique__5__834":2200,"aboisso-2__sante-publique__6__835":2201,"aboisso-2__sante-publique__7__836":2202,"aboisso-2__sante-publique__8__837":2203,"aboisso-2__sante-publique__9__838":2204,"aboisso-2__sante-publique__10__839":2205,"aboisso-2__sante-publique__11__840":2206,"aboisso-2__sante-publique__12__841":2207,"aboisso-2__sante-publique__13__842":2208,"aboisso-2__sante-publique__14__843":2209,"aboisso-2__sante-publique__15__844":2210,"aboisso-2__sante-publique__16__845":2211,"aboisso-2__sante-publique__17__846":2212,"aboisso-2__sante-publique__18__847":2213,"aboisso-2__sante-publique__19__848":2214,"aboisso-2__sante-publique__20__849":2215,"aboisso-2__sante-publique__21__850":2216,"aboisso-2__sante-publique__22__851":2217,"aboisso-2__sante-publique__23__852":2218,"aboisso-2__sante-publique__24__853":2219,"aboisso-2__sante-publique__25__854":2220,"aboisso-2__sante-publique__26__855":2221,"aboisso-2__sante-publique__27__856":2222,"aboisso-2__sante-publique__28__857":2223,"aboisso-2__sante-publique__29__858":2224,"aboisso-2__sante-publique__30__859":2225,"aboisso-2__sante-publique__31__860":2226,"aboisso-2__sante-publique__32__861":2227,"aboisso-2__sante-publique__33__862":2228,"aboisso-2__sante-publique__34__863":2229,"aboisso-2__sante-publique__35__864":2230,"aboisso-2__sante-publique__36__865":2231,"aboisso-2__sante-publique__37__866":2232,"aboisso-2__sante-publique__38__867":2233,"aboisso-2__sante-publique__39__868":2234,"aboisso-2__sante-publique__40__869":2235,"aboisso-2__sante-publique__41__870":2236,"aboisso-2__sante-publique__42__871":2237,"aboisso-2__sante-publique__43__872":2238,"aboisso-2__sante-publique__44__873":2239,"aboisso-2__sante-publique__45__874":2240,"aboisso-2__sante-publique__46__875":2241,"aboisso-2__sante-publique__47__876":2242,"aboisso-2__sante-publique__48__877":2243,"aboisso-2__sante-publique__49__878":2244,"aboisso-2__sante-publique__50__879":2245,"agboville-2__chirurgie__0__880":2246,"agboville-2__chirurgie__1__881":2247,"agboville-2__chirurgie__2__882":2248,"agboville-2__chirurgie__3__883":2249,"agboville-2__chirurgie__4__884":2250,"agboville-2__chirurgie__5__885":2251,"agboville-2__chirurgie__6__886":2252,"agboville-2__chirurgie__7__887":2253,"agboville-2__chirurgie__8__888":2254,"agboville-2__chirurgie__9__889":2255,"agboville-2__chirurgie__10__890":2256,"agboville-2__chirurgie__11__891":2257,"agboville-2__chirurgie__12__892":2258,"agboville-2__chirurgie__13__893":2259,"agboville-2__chirurgie__14__894":2260,"agboville-2__chirurgie__15__895":2261,"agboville-2__chirurgie__16__896":2262,"agboville-2__chirurgie__17__897":2263,"agboville-2__chirurgie__18__898":2264,"agboville-2__chirurgie__19__899":2265,"agboville-2__chirurgie__20__900":2266,"agboville-2__chirurgie__21__901":2267,"agboville-2__chirurgie__22__902":2268,"agboville-2__chirurgie__23__903":2269,"agboville-2__chirurgie__24__904":2270,"agboville-2__chirurgie__25__905":2271,"agboville-2__chirurgie__26__906":2272,"agboville-2__chirurgie__27__907":2273,"agboville-2__chirurgie__28__908":2274,"agboville-2__chirurgie__29__909":2275,"agboville-2__chirurgie__30__910":2276,"agboville-2__chirurgie__31__911":2277,"agboville-2__chirurgie__32__912":2278,"agboville-2__chirurgie__33__913":2279,"agboville-2__chirurgie__34__914":2280,"agboville-2__chirurgie__35__915":2281,"agboville-2__chirurgie__36__916":2282,"agboville-2__chirurgie__37__917":2283,"agboville-2__chirurgie__38__918":2284,"agboville-2__chirurgie__39__919":2285,"agboville-2__chirurgie__40__920":2286,"agboville-2__chirurgie__41__921":2287,"agboville-2__chirurgie__42__922":2288,"agboville-2__chirurgie__43__923":2289,"agboville-2__chirurgie__44__924":2290,"agboville-2__chirurgie__45__925":2291,"agboville-2__chirurgie__46__926":2292,"agboville-2__chirurgie__47__927":2293,"agboville-2__chirurgie__48__928":2294,"agboville-2__chirurgie__49__929":2295,"agboville-2__chirurgie__50__930":2296,"agboville-2__chirurgie__51__931":2297,"agboville-2__chirurgie__52__932":2298,"agboville-2__chirurgie__53__933":2299,"agboville-2__chirurgie__54__934":2300,"agboville-2__chirurgie__55__935":2301,"agboville-2__chirurgie__56__936":2302,"agboville-2__chirurgie__57__937":2303,"agboville-2__chirurgie__58__938":2304,"agboville-2__medecine__0__939":2305,"agboville-2__medecine__1__940":2306,"agboville-2__medecine__2__941":2307,"agboville-2__medecine__3__942":2308,"agboville-2__medecine__4__943":2309,"agboville-2__medecine__5__944":2310,"agboville-2__medecine__6__945":2311,"agboville-2__medecine__7__946":2312,"agboville-2__medecine__8__947":2313,"agboville-2__medecine__9__948":2314,"agboville-2__medecine__10__949":2315,"agboville-2__medecine__11__950":2316,"agboville-2__medecine__12__951":2317,"agboville-2__medecine__13__952":2318,"agboville-2__medecine__14__953":2319,"agboville-2__medecine__15__954":2320,"agboville-2__medecine__16__955":2321,"agboville-2__medecine__17__956":2322,"agboville-2__medecine__18__957":2323,"agboville-2__medecine__19__958":2324,"agboville-2__medecine__20__959":2325,"agboville-2__medecine__21__960":2326,"agboville-2__medecine__22__961":2327,"agboville-2__medecine__23__962":2328,"agboville-2__medecine__24__963":2329,"agboville-2__medecine__25__964":2330,"agboville-2__medecine__26__965":2331,"agboville-2__medecine__27__966":2332,"agboville-2__medecine__28__967":2333,"agboville-2__medecine__29__968":2334,"agboville-2__medecine__30__969":2335,"agboville-2__medecine__31__970":2336,"agboville-2__medecine__32__971":2337,"agboville-2__medecine__33__972":2338,"agboville-2__medecine__34__973":2339,"agboville-2__medecine__35__974":2340,"agboville-2__medecine__36__975":2341,"agboville-2__medecine__37__976":2342,"agboville-2__medecine__38__977":2343,"agboville-2__medecine__39__978":2344,"agboville-2__medecine__40__979":2345,"agboville-2__medecine__41__980":2346,"agboville-2__medecine__42__981":2347,"agboville-2__medecine__43__982":2348,"agboville-2__medecine__44__983":2349,"agboville-2__medecine__45__984":2350,"agboville-2__medecine__46__985":2351,"agboville-2__medecine__47__986":2352,"agboville-2__medecine__48__987":2353,"agboville-2__medecine__49__988":2354,"agboville-2__medecine__50__989":2355,"agboville-2__medecine__51__990":2356,"agboville-2__medecine__52__991":2357,"agboville-2__medecine__53__992":2358,"agboville-2__medecine__54__993":2359,"agboville-2__medecine__55__994":2360,"agboville-2__medecine__56__995":2361,"agboville-2__medecine__57__996":2362,"agboville-2__medecine__58__997":2363,"agboville-2__medecine__59__998":2364,"agboville-2__pediatrie__0__999":2365,"agboville-2__pediatrie__1__1000":2366,"agboville-2__pediatrie__2__1001":2367,"agboville-2__pediatrie__3__1002":2368,"agboville-2__pediatrie__4__1003":2369,"agboville-2__pediatrie__5__1004":2370,"agboville-2__pediatrie__6__1005":2371,"agboville-2__pediatrie__7__1006":2372,"agboville-2__pediatrie__8__1007":2373,"agboville-2__pediatrie__9__1008":2374,"agboville-2__pediatrie__10__1009":2375,"agboville-2__pediatrie__11__1010":2376,"agboville-2__pediatrie__12__1011":2377,"agboville-2__pediatrie__13__1012":2378,"agboville-2__pediatrie__14__1013":2379,"agboville-2__pediatrie__15__1014":2380,"agboville-2__pediatrie__16__1015":2381,"agboville-2__pediatrie__17__1016":2382,"agboville-2__pediatrie__18__1017":2383,"agboville-2__pediatrie__19__1018":2384,"agboville-2__pediatrie__20__1019":2385,"agboville-2__pediatrie__21__1020":2386,"agboville-2__pediatrie__22__1021":2387,"agboville-2__pediatrie__23__1022":2388,"agboville-2__pediatrie__24__1023":2389,"agboville-2__pediatrie__25__1024":2390,"agboville-2__pediatrie__26__1025":2391,"agboville-2__pediatrie__27__1026":2392,"agboville-2__pediatrie__28__1027":2393,"agboville-2__pediatrie__29__1028":2394,"agboville-2__pediatrie__30__1029":2395,"agboville-2__pediatrie__31__1030":2396,"agboville-2__pediatrie__32__1031":2397,"agboville-2__pediatrie__33__1032":2398,"agboville-2__pediatrie__34__1033":2399,"agboville-2__pediatrie__35__1034":2400,"agboville-2__pediatrie__36__1035":2401,"agboville-2__pediatrie__37__1036":2402,"agboville-2__pediatrie__38__1037":2403,"agboville-2__pediatrie__39__1038":2404,"agboville-2__pediatrie__40__1039":2405,"agboville-2__pediatrie__41__1040":2406,"agboville-2__pediatrie__42__1041":2407,"agboville-2__pediatrie__43__1042":2408,"agboville-2__pediatrie__44__1043":2409,"agboville-2__pediatrie__45__1044":2410,"agboville-2__pediatrie__46__1045":2411,"agboville-2__pediatrie__47__1046":2412,"agboville-2__pediatrie__48__1047":2413,"agboville-2__pediatrie__49__1048":2414,"agboville-2__pediatrie__50__1049":2415,"agboville-2__pediatrie__51__1050":2416,"agboville-2__pediatrie__52__1051":2417,"agboville-2__pediatrie__53__1052":2418,"agboville-2__pediatrie__54__1053":2419,"agboville-2__pediatrie__55__1054":2420,"agboville-2__sante-publique__0__1055":2421,"agboville-2__sante-publique__1__1056":2422,"agboville-2__sante-publique__2__1057":2423,"agboville-2__sante-publique__3__1058":2424,"agboville-2__sante-publique__4__1059":2425,"agboville-2__sante-publique__5__1060":2426,"agboville-2__sante-publique__6__1061":2427,"agboville-2__sante-publique__7__1062":2428,"agboville-2__sante-publique__8__1063":2429,"agboville-2__sante-publique__9__1064":2430,"agboville-2__sante-publique__10__1065":2431,"agboville-2__sante-publique__11__1066":2432,"agboville-2__sante-publique__12__1067":2433,"agboville-2__sante-publique__13__1068":2434,"agboville-2__sante-publique__14__1069":2435,"agboville-2__sante-publique__15__1070":2436,"agboville-2__sante-publique__16__1071":2437,"agboville-2__sante-publique__17__1072":2438,"agboville-2__sante-publique__18__1073":2439,"agboville-2__sante-publique__19__1074":2440,"agboville-2__sante-publique__20__1075":2441,"agboville-2__sante-publique__21__1076":2442,"agboville-2__sante-publique__22__1077":2443,"agboville-2__sante-publique__23__1078":2444,"agboville-2__sante-publique__24__1079":2445,"agboville-2__sante-publique__25__1080":2446,"agboville-2__sante-publique__26__1081":2447,"agboville-2__sante-publique__27__1082":2448,"agboville-2__sante-publique__28__1083":2449,"agboville-2__sante-publique__29__1084":2450,"agboville-2__sante-publique__30__1085":2451,"agboville-2__sante-publique__31__1086":2452,"agboville-2__sante-publique__32__1087":2453,"agboville-2__sante-publique__33__1088":2454,"agboville-2__sante-publique__34__1089":2455,"agboville-2__sante-publique__35__1090":2456,"agboville-2__sante-publique__36__1091":2457,"agboville-2__sante-publique__37__1092":2458,"agboville-2__sante-publique__38__1093":2459,"agboville-2__sante-publique__39__1094":2460,"agboville-2__sante-publique__40__1095":2461,"agboville-2__sante-publique__41__1096":2462,"agboville-2__sante-publique__42__1097":2463,"agboville-2__sante-publique__43__1098":2464,"agboville-2__sante-publique__44__1099":2465,"agboville-2__sante-publique__45__1100":2466,"agboville-2__sante-publique__46__1101":2467,"agboville-2__sante-publique__47__1102":2468,"agboville-2__sante-publique__48__1103":2469,"agboville-2__sante-publique__49__1104":2470,"agboville-2__sante-publique__50__1105":2471,"agboville-2__sante-publique__51__1106":2472,"agboville-2__sante-publique__52__1107":2473,"agboville-2__sante-publique__53__1108":2474,"agboville-2__sante-publique__54__1109":2475,"agboville-2__sante-publique__55__1110":2476,"agboville-2__sante-publique__56__1111":2477,"bouake-2__chirurgie__0__1112":2478,"bouake-2__chirurgie__1__1113":2479,"bouake-2__chirurgie__2__1114":2480,"bouake-2__chirurgie__3__1115":2481,"bouake-2__chirurgie__4__1116":2482,"bouake-2__chirurgie__5__1117":2483,"bouake-2__chirurgie__6__1118":2484,"bouake-2__chirurgie__7__1119":2485,"bouake-2__chirurgie__8__1120":2486,"bouake-2__chirurgie__9__1121":2487,"bouake-2__chirurgie__10__1122":2488,"bouake-2__chirurgie__11__1123":2489,"bouake-2__chirurgie__12__1124":2490,"bouake-2__chirurgie__13__1125":2491,"bouake-2__chirurgie__14__1126":2492,"bouake-2__chirurgie__15__1127":2493,"bouake-2__chirurgie__16__1128":2494,"bouake-2__chirurgie__17__1129":2495,"bouake-2__chirurgie__18__1130":2496,"bouake-2__chirurgie__19__1131":2497,"bouake-2__chirurgie__20__1132":2498,"bouake-2__chirurgie__21__1133":2499,"bouake-2__chirurgie__22__1134":2500,"bouake-2__chirurgie__23__1135":2501,"bouake-2__chirurgie__24__1136":2502,"bouake-2__chirurgie__25__1137":2503,"bouake-2__chirurgie__26__1138":2504,"bouake-2__chirurgie__27__1139":2505,"bouake-2__chirurgie__28__1140":2506,"bouake-2__chirurgie__29__1141":2507,"bouake-2__chirurgie__30__1142":2508,"bouake-2__chirurgie__31__1143":2509,"bouake-2__chirurgie__32__1144":2510,"bouake-2__chirurgie__33__1145":2511,"bouake-2__chirurgie__34__1146":2512,"bouake-2__chirurgie__35__1147":2513,"bouake-2__chirurgie__36__1148":2514,"bouake-2__chirurgie__37__1149":2515,"bouake-2__chirurgie__38__1150":2516,"bouake-2__chirurgie__39__1151":2517,"bouake-2__chirurgie__40__1152":2518,"bouake-2__chirurgie__41__1153":2519,"bouake-2__chirurgie__42__1154":2520,"bouake-2__chirurgie__43__1155":2521,"bouake-2__chirurgie__44__1156":2522,"bouake-2__medecine__0__1157":2523,"bouake-2__medecine__1__1158":2524,"bouake-2__medecine__2__1159":2525,"bouake-2__medecine__3__1160":2526,"bouake-2__medecine__4__1161":2527,"bouake-2__medecine__5__1162":2528,"bouake-2__medecine__6__1163":2529,"bouake-2__medecine__7__1164":2530,"bouake-2__medecine__8__1165":2531,"bouake-2__medecine__9__1166":2532,"bouake-2__medecine__10__1167":2533,"bouake-2__medecine__11__1168":2534,"bouake-2__medecine__12__1169":2535,"bouake-2__medecine__13__1170":2536,"bouake-2__medecine__14__1171":2537,"bouake-2__medecine__15__1172":2538,"bouake-2__medecine__16__1173":2539,"bouake-2__medecine__17__1174":2540,"bouake-2__medecine__18__1175":2541,"bouake-2__medecine__19__1176":2542,"bouake-2__medecine__20__1177":2543,"bouake-2__medecine__21__1178":2544,"bouake-2__medecine__22__1179":2545,"bouake-2__medecine__23__1180":2546,"bouake-2__medecine__24__1181":2547,"bouake-2__medecine__25__1182":2548,"bouake-2__medecine__26__1183":2549,"bouake-2__medecine__27__1184":2550,"bouake-2__medecine__28__1185":2551,"bouake-2__medecine__29__1186":2552,"bouake-2__medecine__30__1187":2553,"bouake-2__medecine__31__1188":2554,"bouake-2__medecine__32__1189":2555,"bouake-2__medecine__33__1190":2556,"bouake-2__medecine__34__1191":2557,"bouake-2__medecine__35__1192":2558,"bouake-2__medecine__36__1193":2559,"bouake-2__medecine__37__1194":2560,"bouake-2__medecine__38__1195":2561,"bouake-2__medecine__39__1196":2562,"bouake-2__medecine__40__1197":2563,"bouake-2__medecine__41__1198":2564,"bouake-2__medecine__42__1199":2565,"bouake-2__medecine__43__1200":2566,"bouake-2__medecine__44__1201":2567,"bouake-2__medecine__45__1202":2568,"bouake-2__medecine__46__1203":2569,"bouake-2__medecine__47__1204":2570,"bouake-2__medecine__48__1205":2571,"bouake-2__medecine__49__1206":2572,"bouake-2__medecine__50__1207":2573,"bouake-2__medecine__51__1208":2574,"bouake-2__medecine__52__1209":2575,"bouake-2__medecine__53__1210":2576,"bouake-2__medecine__54__1211":2577,"bouake-2__medecine__55__1212":2578,"bouake-2__medecine__56__1213":2579,"bouake-2__medecine__57__1214":2580,"bouake-2__medecine__58__1215":2581,"bouake-2__medecine__59__1216":2582,"bouake-2__pediatrie__0__1217":2583,"bouake-2__pediatrie__1__1218":2584,"bouake-2__pediatrie__2__1219":2585,"bouake-2__pediatrie__3__1220":2586,"bouake-2__pediatrie__4__1221":2587,"bouake-2__pediatrie__5__1222":2588,"bouake-2__pediatrie__6__1223":2589,"bouake-2__pediatrie__7__1224":2590,"bouake-2__pediatrie__8__1225":2591,"bouake-2__pediatrie__9__1226":2592,"bouake-2__pediatrie__10__1227":2593,"bouake-2__pediatrie__11__1228":2594,"bouake-2__pediatrie__12__1229":2595,"bouake-2__pediatrie__13__1230":2596,"bouake-2__pediatrie__14__1231":2597,"bouake-2__pediatrie__15__1232":2598,"bouake-2__pediatrie__16__1233":2599,"bouake-2__pediatrie__17__1234":2600,"bouake-2__pediatrie__18__1235":2601,"bouake-2__pediatrie__19__1236":2602,"bouake-2__pediatrie__20__1237":2603,"bouake-2__pediatrie__21__1238":2604,"bouake-2__pediatrie__22__1239":2605,"bouake-2__pediatrie__23__1240":2606,"bouake-2__pediatrie__24__1241":2607,"bouake-2__pediatrie__25__1242":2608,"bouake-2__pediatrie__26__1243":2609,"bouake-2__pediatrie__27__1244":2610,"bouake-2__pediatrie__28__1245":2611,"bouake-2__pediatrie__29__1246":2612,"bouake-2__pediatrie__30__1247":2613,"bouake-2__pediatrie__31__1248":2614,"bouake-2__pediatrie__32__1249":2615,"bouake-2__pediatrie__33__1250":2616,"bouake-2__pediatrie__34__1251":2617,"bouake-2__pediatrie__35__1252":2618,"bouake-2__pediatrie__36__1253":2619,"bouake-2__pediatrie__37__1254":2620,"bouake-2__pediatrie__38__1255":2621,"bouake-2__pediatrie__39__1256":2622,"bouake-2__pediatrie__40__1257":2623,"bouake-2__pediatrie__41__1258":2624,"bouake-2__pediatrie__42__1259":2625,"bouake-2__pediatrie__43__1260":2626,"bouake-2__pediatrie__44__1261":2627,"bouake-2__pediatrie__45__1262":2628,"bouake-2__pediatrie__46__1263":2629,"bouake-2__pediatrie__47__1264":2630,"bouake-2__pediatrie__48__1265":2631,"bouake-2__pediatrie__49__1266":2632,"bouake-2__sante-publique__0__1267":2633,"bouake-2__sante-publique__1__1268":2634,"bouake-2__sante-publique__2__1269":2635,"bouake-2__sante-publique__3__1270":2636,"bouake-2__sante-publique__4__1271":2637,"bouake-2__sante-publique__5__1272":2638,"bouake-2__sante-publique__6__1273":2639,"bouake-2__sante-publique__7__1274":2640,"bouake-2__sante-publique__8__1275":2641,"bouake-2__sante-publique__9__1276":2642,"bouake-2__sante-publique__10__1277":2643,"bouake-2__sante-publique__11__1278":2644,"bouake-2__sante-publique__12__1279":2645,"bouake-2__sante-publique__13__1280":2646,"bouake-2__sante-publique__14__1281":2647,"bouake-2__sante-publique__15__1282":2648,"bouake-2__sante-publique__16__1283":2649,"bouake-2__sante-publique__17__1284":2650,"bouake-2__sante-publique__18__1285":2651,"bouake-2__sante-publique__19__1286":2652,"bouake-2__sante-publique__20__1287":2653,"bouake-2__sante-publique__21__1288":2654,"bouake-2__sante-publique__22__1289":2655,"bouake-2__sante-publique__23__1290":2656,"bouake-2__sante-publique__24__1291":2657,"bouake-2__sante-publique__25__1292":2658,"bouake-2__sante-publique__26__1293":2659,"bouake-2__sante-publique__27__1294":2660,"bouake-2__sante-publique__28__1295":2661,"bouake-2__sante-publique__29__1296":2662,"bouake-2__sante-publique__30__1297":2663,"bouake-2__sante-publique__31__1298":2664,"bouake-2__sante-publique__32__1299":2665,"bouake-2__sante-publique__33__1300":2666,"bouake-2__sante-publique__34__1301":2667,"bouake-2__sante-publique__35__1302":2668,"bouake-2__sante-publique__36__1303":2669,"bouake-2__sante-publique__37__1304":2670,"bouake-2__sante-publique__38__1305":2671,"bouake-2__sante-publique__39__1306":2672,"bouake-2__sante-publique__40__1307":2673,"bouake-2__sante-publique__41__1308":2674,"bouake-2__sante-publique__42__1309":2675,"bouake-2__sante-publique__43__1310":2676,"bouake-2__sante-publique__44__1311":2677,"bouake-2__sante-publique__45__1312":2678,"bouake-2__sante-publique__46__1313":2679,"bouake-2__sante-publique__47__1314":2680,"bouake-2__sante-publique__48__1315":2681,"bouake-2__sante-publique__49__1316":2682,"bouake-2__sante-publique__50__1317":2683,"bouake-2__sante-publique__51__1318":2684,"bouake-2__sante-publique__52__1319":2685,"bouake-2__sante-publique__53__1320":2686,"bouake-2__sante-publique__54__1321":2687,"bouake-2__sante-publique__55__1322":2688,"bouake-2__sante-publique__56__1323":2689,"bouake-2__sante-publique__57__1324":2690,"bouake-2__sante-publique__58__1325":2691,"bouake-2__sante-publique__59__1326":2692,"bouake-2__sante-publique__60__1327":2693,"bouake-2__sante-publique__61__1328":2694,"bouake-2__sante-publique__62__1329":2695,"bouake-2__sante-publique__63__1330":2696,"bouake-2__sante-publique__64__1331":2697,"bouake-2__sante-publique__65__1332":2698,"bouake-2__sante-publique__66__1333":2699,"bouake-2__sante-publique__67__1334":2700,"bouake-2__sante-publique__68__1335":2701,"bouake-2__sante-publique__69__1336":2702,"bouake-2__sante-publique__70__1337":2703,"bouake-2__sante-publique__71__1338":2704,"bouake-2__sante-publique__72__1339":2705,"bouake-2__sante-publique__73__1340":2706,"bouake-2__sante-publique__74__1341":2707,"bouake-2__sante-publique__75__1342":2708,"bouake-2__sante-publique__76__1343":2709,"bouake-2__sante-publique__77__1344":2710,"bouake-2__sante-publique__78__1345":2711,"bouake-2__sante-publique__79__1346":2712,"bouake-2__sante-publique__80__1347":2713,"bouake-2__sante-publique__81__1348":2714,"bouake-2__sante-publique__82__1349":2715,"bouake-2__sante-publique__83__1350":2716,"bouake-2__sante-publique__84__1351":2717,"bouake-2__sante-publique__85__1352":2718,"bouake-2__sante-publique__86__1353":2719,"bouake-2__sante-publique__87__1354":2720,"bouake-2__sante-publique__88__1355":2721,"bouake-2__sante-publique__89__1356":2722,"bouake-2__sante-publique__90__1357":2723,"bouake-2__sante-publique__91__1358":2724,"bouake-2__sante-publique__92__1359":2725,"bouake-2__sante-publique__93__1360":2726,"bouake-2__sante-publique__94__1361":2727,"bouake-2__sante-publique__95__1362":2728,"bouake-2__sante-publique__96__1363":2729,"bouake-2__sante-publique__97__1364":2730,"bouake-2__sante-publique__98__1365":2731,"bouake-2__sante-publique__99__1366":2732,"bouake-2__sante-publique__100__1367":2733,"bouake-2__sante-publique__101__1368":2734,"bouake-2__sante-publique__102__1369":2735,"bouake-2__sante-publique__103__1370":2736,"bouake-2__sante-publique__104__1371":2737,"daloa-2__chirurgie__0__1372":2738,"daloa-2__chirurgie__1__1373":2739,"daloa-2__chirurgie__2__1374":2740,"daloa-2__chirurgie__3__1375":2741,"daloa-2__chirurgie__4__1376":2742,"daloa-2__chirurgie__5__1377":2743,"daloa-2__chirurgie__6__1378":2744,"daloa-2__chirurgie__7__1379":2745,"daloa-2__chirurgie__8__1380":2746,"daloa-2__chirurgie__9__1381":2747,"daloa-2__chirurgie__10__1382":2748,"daloa-2__chirurgie__11__1383":2749,"daloa-2__chirurgie__12__1384":2750,"daloa-2__chirurgie__13__1385":2751,"daloa-2__chirurgie__14__1386":2752,"daloa-2__chirurgie__15__1387":2753,"daloa-2__chirurgie__16__1388":2754,"daloa-2__chirurgie__17__1389":2755,"daloa-2__chirurgie__18__1390":2756,"daloa-2__chirurgie__19__1391":2757,"daloa-2__chirurgie__20__1392":2758,"daloa-2__chirurgie__21__1393":2759,"daloa-2__chirurgie__22__1394":2760,"daloa-2__chirurgie__23__1395":2761,"daloa-2__chirurgie__24__1396":2762,"daloa-2__chirurgie__25__1397":2763,"daloa-2__chirurgie__26__1398":2764,"daloa-2__chirurgie__27__1399":2765,"daloa-2__chirurgie__28__1400":2766,"daloa-2__chirurgie__29__1401":2767,"daloa-2__chirurgie__30__1402":2768,"daloa-2__chirurgie__31__1403":2769,"daloa-2__chirurgie__32__1404":2770,"daloa-2__chirurgie__33__1405":2771,"daloa-2__chirurgie__34__1406":2772,"daloa-2__chirurgie__35__1407":2773,"daloa-2__chirurgie__36__1408":2774,"daloa-2__chirurgie__37__1409":2775,"daloa-2__chirurgie__38__1410":2776,"daloa-2__chirurgie__39__1411":2777,"daloa-2__chirurgie__40__1412":2778,"daloa-2__chirurgie__41__1413":2779,"daloa-2__chirurgie__42__1414":2780,"daloa-2__chirurgie__43__1415":2781,"daloa-2__chirurgie__44__1416":2782,"daloa-2__chirurgie__45__1417":2783,"daloa-2__chirurgie__46__1418":2784,"daloa-2__chirurgie__47__1419":2785,"daloa-2__chirurgie__48__1420":2786,"daloa-2__chirurgie__49__1421":2787,"daloa-2__chirurgie__50__1422":2788,"daloa-2__chirurgie__51__1423":2789,"daloa-2__medecine__0__1424":2790,"daloa-2__medecine__1__1425":2791,"daloa-2__medecine__2__1426":2792,"daloa-2__medecine__3__1427":2793,"daloa-2__medecine__4__1428":2794,"daloa-2__medecine__5__1429":2795,"daloa-2__medecine__6__1430":2796,"daloa-2__medecine__7__1431":2797,"daloa-2__medecine__8__1432":2798,"daloa-2__medecine__9__1433":2799,"daloa-2__medecine__10__1434":2800,"daloa-2__medecine__11__1435":2801,"daloa-2__medecine__12__1436":2802,"daloa-2__medecine__13__1437":2803,"daloa-2__medecine__14__1438":2804,"daloa-2__medecine__15__1439":2805,"daloa-2__medecine__16__1440":2806,"daloa-2__medecine__17__1441":2807,"daloa-2__medecine__18__1442":2808,"daloa-2__medecine__19__1443":2809,"daloa-2__medecine__20__1444":2810,"daloa-2__medecine__21__1445":2811,"daloa-2__medecine__22__1446":2812,"daloa-2__medecine__23__1447":2813,"daloa-2__medecine__24__1448":2814,"daloa-2__medecine__25__1449":2815,"daloa-2__medecine__26__1450":2816,"daloa-2__medecine__27__1451":2817,"daloa-2__medecine__28__1452":2818,"daloa-2__medecine__29__1453":2819,"daloa-2__medecine__30__1454":2820,"daloa-2__medecine__31__1455":2821,"daloa-2__medecine__32__1456":2822,"daloa-2__medecine__33__1457":2823,"daloa-2__medecine__34__1458":2824,"daloa-2__medecine__35__1459":2825,"daloa-2__medecine__36__1460":2826,"daloa-2__medecine__37__1461":2827,"daloa-2__medecine__38__1462":2828,"daloa-2__medecine__39__1463":2829,"daloa-2__medecine__40__1464":2830,"daloa-2__medecine__41__1465":2831,"daloa-2__medecine__42__1466":2832,"daloa-2__medecine__43__1467":2833,"daloa-2__pediatrie__0__1468":2834,"daloa-2__pediatrie__1__1469":2835,"daloa-2__pediatrie__2__1470":2836,"daloa-2__pediatrie__3__1471":2837,"daloa-2__pediatrie__4__1472":2838,"daloa-2__pediatrie__5__1473":2839,"daloa-2__pediatrie__6__1474":2840,"daloa-2__pediatrie__7__1475":2841,"daloa-2__pediatrie__8__1476":2842,"daloa-2__pediatrie__9__1477":2843,"daloa-2__pediatrie__10__1478":2844,"daloa-2__pediatrie__11__1479":2845,"daloa-2__pediatrie__12__1480":2846,"daloa-2__pediatrie__13__1481":2847,"daloa-2__pediatrie__14__1482":2848,"daloa-2__pediatrie__15__1483":2849,"daloa-2__pediatrie__16__1484":2850,"daloa-2__pediatrie__17__1485":2851,"daloa-2__pediatrie__18__1486":2852,"daloa-2__pediatrie__19__1487":2853,"daloa-2__pediatrie__20__1488":2854,"daloa-2__pediatrie__21__1489":2855,"daloa-2__pediatrie__22__1490":2856,"daloa-2__pediatrie__23__1491":2857,"daloa-2__pediatrie__24__1492":2858,"daloa-2__pediatrie__25__1493":2859,"daloa-2__pediatrie__26__1494":2860,"daloa-2__pediatrie__27__1495":2861,"daloa-2__pediatrie__28__1496":2862,"daloa-2__pediatrie__29__1497":2863,"daloa-2__pediatrie__30__1498":2864,"daloa-2__pediatrie__31__1499":2865,"daloa-2__pediatrie__32__1500":2866,"daloa-2__pediatrie__33__1501":2867,"daloa-2__pediatrie__34__1502":2868,"daloa-2__pediatrie__35__1503":2869,"daloa-2__pediatrie__36__1504":2870,"daloa-2__pediatrie__37__1505":2871,"daloa-2__pediatrie__38__1506":2872,"daloa-2__pediatrie__39__1507":2873,"daloa-2__pediatrie__40__1508":2874,"daloa-2__pediatrie__41__1509":2875,"daloa-2__pediatrie__42__1510":2876,"daloa-2__pediatrie__43__1511":2877,"daloa-2__pediatrie__44__1512":2878,"daloa-2__pediatrie__45__1513":2879,"daloa-2__pediatrie__46__1514":2880,"daloa-2__pediatrie__47__1515":2881,"daloa-2__pediatrie__48__1516":2882,"daloa-2__pediatrie__49__1517":2883,"daloa-2__pediatrie__50__1518":2884,"daloa-2__pediatrie__51__1519":2885,"daloa-2__sante-publique__0__1520":2886,"daloa-2__sante-publique__1__1521":2887,"daloa-2__sante-publique__2__1522":2888,"daloa-2__sante-publique__3__1523":2889,"daloa-2__sante-publique__4__1524":2890,"daloa-2__sante-publique__5__1525":2891,"daloa-2__sante-publique__6__1526":2892,"daloa-2__sante-publique__7__1527":2893,"daloa-2__sante-publique__8__1528":2894,"daloa-2__sante-publique__9__1529":2895,"daloa-2__sante-publique__10__1530":2896,"daloa-2__sante-publique__11__1531":2897,"daloa-2__sante-publique__12__1532":2898,"daloa-2__sante-publique__13__1533":2899,"daloa-2__sante-publique__14__1534":2900,"daloa-2__sante-publique__15__1535":2901,"daloa-2__sante-publique__16__1536":2902,"daloa-2__sante-publique__17__1537":2903,"daloa-2__sante-publique__18__1538":2904,"daloa-2__sante-publique__19__1539":2905,"daloa-2__sante-publique__20__1540":2906,"daloa-2__sante-publique__21__1541":2907,"daloa-2__sante-publique__22__1542":2908,"daloa-2__sante-publique__23__1543":2909,"daloa-2__sante-publique__24__1544":2910,"daloa-2__sante-publique__25__1545":2911,"daloa-2__sante-publique__26__1546":2912,"daloa-2__sante-publique__27__1547":2913,"daloa-2__sante-publique__28__1548":2914,"daloa-2__sante-publique__29__1549":2915,"daloa-2__sante-publique__30__1550":2916,"daloa-2__sante-publique__31__1551":2917,"daloa-2__sante-publique__32__1552":2918,"daloa-2__sante-publique__33__1553":2919,"daloa-2__sante-publique__34__1554":2920,"daloa-2__sante-publique__35__1555":2921,"daloa-2__sante-publique__36__1556":2922,"daloa-2__sante-publique__37__1557":2923,"daloa-2__sante-publique__38__1558":2924,"daloa-2__sante-publique__39__1559":2925,"daloa-2__sante-publique__40__1560":2926,"daloa-2__sante-publique__41__1561":2927,"daloa-2__sante-publique__42__1562":2928,"daloa-2__sante-publique__43__1563":2929,"daloa-2__sante-publique__44__1564":2930,"daloa-2__sante-publique__45__1565":2931,"daloa-2__sante-publique__46__1566":2932,"daloa-2__sante-publique__47__1567":2933,"daloa-2__sante-publique__48__1568":2934,"daloa-2__sante-publique__49__1569":2935,"daloa-2__sante-publique__50__1570":2936,"daloa-2__sante-publique__51__1571":2937,"daloa-2__sante-publique__52__1572":2938,"daloa-2__sante-publique__53__1573":2939,"daloa-2__sante-publique__54__1574":2940,"daloa-2__sante-publique__55__1575":2941,"daloa-2__sante-publique__56__1576":2942,"daloa-2__sante-publique__57__1577":2943,"daloa-2__sante-publique__58__1578":2944,"daloa-2__sante-publique__59__1579":2945,"daloa-2__sante-publique__60__1580":2946,"korhogo-2__chirurgie__0__1581":2947,"korhogo-2__chirurgie__1__1582":2948,"korhogo-2__chirurgie__2__1583":2949,"korhogo-2__chirurgie__3__1584":2950,"korhogo-2__chirurgie__4__1585":2951,"korhogo-2__chirurgie__5__1586":2952,"korhogo-2__chirurgie__6__1587":2953,"korhogo-2__chirurgie__7__1588":2954,"korhogo-2__chirurgie__8__1589":2955,"korhogo-2__chirurgie__9__1590":2956,"korhogo-2__chirurgie__10__1591":2957,"korhogo-2__chirurgie__11__1592":2958,"korhogo-2__chirurgie__12__1593":2959,"korhogo-2__chirurgie__13__1594":2960,"korhogo-2__chirurgie__14__1595":2961,"korhogo-2__chirurgie__15__1596":2962,"korhogo-2__chirurgie__16__1597":2963,"korhogo-2__chirurgie__17__1598":2964,"korhogo-2__chirurgie__18__1599":2965,"korhogo-2__chirurgie__19__1600":2966,"korhogo-2__chirurgie__20__1601":2967,"korhogo-2__chirurgie__21__1602":2968,"korhogo-2__chirurgie__22__1603":2969,"korhogo-2__chirurgie__23__1604":2970,"korhogo-2__chirurgie__24__1605":2971,"korhogo-2__chirurgie__25__1606":2972,"korhogo-2__chirurgie__26__1607":2973,"korhogo-2__chirurgie__27__1608":2974,"korhogo-2__chirurgie__28__1609":2975,"korhogo-2__chirurgie__29__1610":2976,"korhogo-2__chirurgie__30__1611":2977,"korhogo-2__chirurgie__31__1612":2978,"korhogo-2__chirurgie__32__1613":2979,"korhogo-2__chirurgie__33__1614":2980,"korhogo-2__chirurgie__34__1615":2981,"korhogo-2__chirurgie__35__1616":2982,"korhogo-2__chirurgie__36__1617":2983,"korhogo-2__chirurgie__37__1618":2984,"korhogo-2__chirurgie__38__1619":2985,"korhogo-2__chirurgie__39__1620":2986,"korhogo-2__chirurgie__40__1621":2987,"korhogo-2__chirurgie__41__1622":2988,"korhogo-2__chirurgie__42__1623":2989,"korhogo-2__chirurgie__43__1624":2990,"korhogo-2__chirurgie__44__1625":2991,"korhogo-2__chirurgie__45__1626":2992,"korhogo-2__chirurgie__46__1627":2993,"korhogo-2__chirurgie__47__1628":2994,"korhogo-2__chirurgie__48__1629":2995,"korhogo-2__chirurgie__49__1630":2996,"korhogo-2__chirurgie__50__1631":2997,"korhogo-2__chirurgie__51__1632":2998,"korhogo-2__chirurgie__52__1633":2999,"korhogo-2__chirurgie__53__1634":3000,"korhogo-2__chirurgie__54__1635":3001,"korhogo-2__chirurgie__55__1636":3002,"korhogo-2__chirurgie__56__1637":3003,"korhogo-2__chirurgie__57__1638":3004,"korhogo-2__chirurgie__58__1639":3005,"korhogo-2__chirurgie__59__1640":3006,"korhogo-2__chirurgie__60__1641":3007,"korhogo-2__chirurgie__61__1642":3008,"korhogo-2__chirurgie__62__1643":3009,"korhogo-2__chirurgie__63__1644":3010,"korhogo-2__medecine__0__1645":3011,"korhogo-2__medecine__1__1646":3012,"korhogo-2__medecine__2__1647":3013,"korhogo-2__medecine__3__1648":3014,"korhogo-2__medecine__4__1649":3015,"korhogo-2__medecine__5__1650":3016,"korhogo-2__medecine__6__1651":3017,"korhogo-2__medecine__7__1652":3018,"korhogo-2__medecine__8__1653":3019,"korhogo-2__medecine__9__1654":3020,"korhogo-2__medecine__10__1655":3021,"korhogo-2__medecine__11__1656":3022,"korhogo-2__medecine__12__1657":3023,"korhogo-2__medecine__13__1658":3024,"korhogo-2__medecine__14__1659":3025,"korhogo-2__medecine__15__1660":3026,"korhogo-2__medecine__16__1661":3027,"korhogo-2__medecine__17__1662":3028,"korhogo-2__medecine__18__1663":3029,"korhogo-2__medecine__19__1664":3030,"korhogo-2__medecine__20__1665":3031,"korhogo-2__medecine__21__1666":3032,"korhogo-2__medecine__22__1667":3033,"korhogo-2__medecine__23__1668":3034,"korhogo-2__medecine__24__1669":3035,"korhogo-2__medecine__25__1670":3036,"korhogo-2__medecine__26__1671":3037,"korhogo-2__medecine__27__1672":3038,"korhogo-2__medecine__28__1673":3039,"korhogo-2__medecine__29__1674":3040,"korhogo-2__medecine__30__1675":3041,"korhogo-2__medecine__31__1676":3042,"korhogo-2__medecine__32__1677":3043,"korhogo-2__medecine__33__1678":3044,"korhogo-2__medecine__34__1679":3045,"korhogo-2__medecine__35__1680":3046,"korhogo-2__medecine__36__1681":3047,"korhogo-2__medecine__37__1682":3048,"korhogo-2__medecine__38__1683":3049,"korhogo-2__medecine__39__1684":3050,"korhogo-2__medecine__40__1685":3051,"korhogo-2__medecine__41__1686":3052,"korhogo-2__medecine__42__1687":3053,"korhogo-2__medecine__43__1688":3054,"korhogo-2__medecine__44__1689":3055,"korhogo-2__medecine__45__1690":3056,"korhogo-2__medecine__46__1691":3057,"korhogo-2__medecine__47__1692":3058,"korhogo-2__medecine__48__1693":3059,"korhogo-2__medecine__49__1694":3060,"korhogo-2__medecine__50__1695":3061,"korhogo-2__medecine__51__1696":3062,"korhogo-2__medecine__52__1697":3063,"korhogo-2__medecine__53__1698":3064,"korhogo-2__medecine__54__1699":3065,"korhogo-2__medecine__55__1700":3066,"korhogo-2__medecine__56__1701":3067,"korhogo-2__medecine__57__1702":3068,"korhogo-2__medecine__58__1703":3069,"korhogo-2__medecine__59__1704":3070,"korhogo-2__pediatrie__0__1705":3071,"korhogo-2__pediatrie__1__1706":3072,"korhogo-2__pediatrie__2__1707":3073,"korhogo-2__pediatrie__3__1708":3074,"korhogo-2__pediatrie__4__1709":3075,"korhogo-2__pediatrie__5__1710":3076,"korhogo-2__pediatrie__6__1711":3077,"korhogo-2__pediatrie__7__1712":3078,"korhogo-2__pediatrie__8__1713":3079,"korhogo-2__pediatrie__9__1714":3080,"korhogo-2__pediatrie__10__1715":3081,"korhogo-2__pediatrie__11__1716":3082,"korhogo-2__pediatrie__12__1717":3083,"korhogo-2__pediatrie__13__1718":3084,"korhogo-2__pediatrie__14__1719":3085,"korhogo-2__pediatrie__15__1720":3086,"korhogo-2__pediatrie__16__1721":3087,"korhogo-2__pediatrie__17__1722":3088,"korhogo-2__pediatrie__18__1723":3089,"korhogo-2__pediatrie__19__1724":3090,"korhogo-2__pediatrie__20__1725":3091,"korhogo-2__pediatrie__21__1726":3092,"korhogo-2__pediatrie__22__1727":3093,"korhogo-2__pediatrie__23__1728":3094,"korhogo-2__pediatrie__24__1729":3095,"korhogo-2__pediatrie__25__1730":3096,"korhogo-2__pediatrie__26__1731":3097,"korhogo-2__pediatrie__27__1732":3098,"korhogo-2__pediatrie__28__1733":3099,"korhogo-2__pediatrie__29__1734":3100,"korhogo-2__pediatrie__30__1735":3101,"korhogo-2__pediatrie__31__1736":3102,"korhogo-2__pediatrie__32__1737":3103,"korhogo-2__pediatrie__33__1738":3104,"korhogo-2__pediatrie__34__1739":3105,"korhogo-2__pediatrie__35__1740":3106,"korhogo-2__pediatrie__36__1741":3107,"korhogo-2__pediatrie__37__1742":3108,"korhogo-2__pediatrie__38__1743":3109,"korhogo-2__pediatrie__39__1744":3110,"korhogo-2__pediatrie__40__1745":3111,"korhogo-2__pediatrie__41__1746":3112,"korhogo-2__pediatrie__42__1747":3113,"korhogo-2__pediatrie__43__1748":3114,"korhogo-2__pediatrie__44__1749":3115,"korhogo-2__pediatrie__45__1750":3116,"korhogo-2__pediatrie__46__1751":3117,"korhogo-2__sante-publique__0__1752":3118,"korhogo-2__sante-publique__1__1753":3119,"korhogo-2__sante-publique__2__1754":3120,"korhogo-2__sante-publique__3__1755":3121,"korhogo-2__sante-publique__4__1756":3122,"korhogo-2__sante-publique__5__1757":3123,"korhogo-2__sante-publique__6__1758":3124,"korhogo-2__sante-publique__7__1759":3125,"korhogo-2__sante-publique__8__1760":3126,"korhogo-2__sante-publique__9__1761":3127,"korhogo-2__sante-publique__10__1762":3128,"korhogo-2__sante-publique__11__1763":3129,"korhogo-2__sante-publique__12__1764":3130,"korhogo-2__sante-publique__13__1765":3131,"korhogo-2__sante-publique__14__1766":3132,"korhogo-2__sante-publique__15__1767":3133,"korhogo-2__sante-publique__16__1768":3134,"korhogo-2__sante-publique__17__1769":3135,"korhogo-2__sante-publique__18__1770":3136,"korhogo-2__sante-publique__19__1771":3137,"korhogo-2__sante-publique__20__1772":3138,"korhogo-2__sante-publique__21__1773":3139,"korhogo-2__sante-publique__22__1774":3140,"korhogo-2__sante-publique__23__1775":3141,"korhogo-2__sante-publique__24__1776":3142,"korhogo-2__sante-publique__25__1777":3143,"korhogo-2__sante-publique__26__1778":3144,"korhogo-2__sante-publique__27__1779":3145,"korhogo-2__sante-publique__28__1780":3146,"korhogo-2__sante-publique__29__1781":3147,"korhogo-2__sante-publique__30__1782":3148,"korhogo-2__sante-publique__31__1783":3149,"korhogo-2__sante-publique__32__1784":3150,"korhogo-2__sante-publique__33__1785":3151,"korhogo-2__sante-publique__34__1786":3152,"korhogo-2__sante-publique__35__1787":3153,"korhogo-2__sante-publique__36__1788":3154,"korhogo-2__sante-publique__37__1789":3155,"korhogo-2__sante-publique__38__1790":3156,"korhogo-2__sante-publique__39__1791":3157,"korhogo-2__sante-publique__40__1792":3158,"korhogo-2__sante-publique__41__1793":3159,"korhogo-2__sante-publique__42__1794":3160,"korhogo-2__sante-publique__43__1795":3161,"korhogo-2__sante-publique__44__1796":3162,"man-2__chirurgie__0__1797":3163,"man-2__chirurgie__1__1798":3164,"man-2__chirurgie__2__1799":3165,"man-2__chirurgie__3__1800":3166,"man-2__chirurgie__4__1801":3167,"man-2__chirurgie__5__1802":3168,"man-2__chirurgie__6__1803":3169,"man-2__chirurgie__7__1804":3170,"man-2__chirurgie__8__1805":3171,"man-2__chirurgie__9__1806":3172,"man-2__chirurgie__10__1807":3173,"man-2__chirurgie__11__1808":3174,"man-2__chirurgie__12__1809":3175,"man-2__chirurgie__13__1810":3176,"man-2__chirurgie__14__1811":3177,"man-2__chirurgie__15__1812":3178,"man-2__chirurgie__16__1813":3179,"man-2__chirurgie__17__1814":3180,"man-2__chirurgie__18__1815":3181,"man-2__chirurgie__19__1816":3182,"man-2__chirurgie__20__1817":3183,"man-2__chirurgie__21__1818":3184,"man-2__chirurgie__22__1819":3185,"man-2__chirurgie__23__1820":3186,"man-2__chirurgie__24__1821":3187,"man-2__chirurgie__25__1822":3188,"man-2__chirurgie__26__1823":3189,"man-2__chirurgie__27__1824":3190,"man-2__chirurgie__28__1825":3191,"man-2__chirurgie__29__1826":3192,"man-2__chirurgie__30__1827":3193,"man-2__chirurgie__31__1828":3194,"man-2__chirurgie__32__1829":3195,"man-2__chirurgie__33__1830":3196,"man-2__chirurgie__34__1831":3197,"man-2__chirurgie__35__1832":3198,"man-2__chirurgie__36__1833":3199,"man-2__chirurgie__37__1834":3200,"man-2__chirurgie__38__1835":3201,"man-2__chirurgie__39__1836":3202,"man-2__chirurgie__40__1837":3203,"man-2__chirurgie__41__1838":3204,"man-2__chirurgie__42__1839":3205,"man-2__medecine__0__1840":3206,"man-2__medecine__1__1841":3207,"man-2__medecine__2__1842":3208,"man-2__medecine__3__1843":3209,"man-2__medecine__4__1844":3210,"man-2__medecine__5__1845":3211,"man-2__medecine__6__1846":3212,"man-2__medecine__7__1847":3213,"man-2__medecine__8__1848":3214,"man-2__medecine__9__1849":3215,"man-2__medecine__10__1850":3216,"man-2__medecine__11__1851":3217,"man-2__medecine__12__1852":3218,"man-2__medecine__13__1853":3219,"man-2__medecine__14__1854":3220,"man-2__medecine__15__1855":3221,"man-2__medecine__16__1856":3222,"man-2__medecine__17__1857":3223,"man-2__medecine__18__1858":3224,"man-2__medecine__19__1859":3225,"man-2__medecine__20__1860":3226,"man-2__medecine__21__1861":3227,"man-2__medecine__22__1862":3228,"man-2__medecine__23__1863":3229,"man-2__medecine__24__1864":3230,"man-2__medecine__25__1865":3231,"man-2__medecine__26__1866":3232,"man-2__medecine__27__1867":3233,"man-2__medecine__28__1868":3234,"man-2__medecine__29__1869":3235,"man-2__medecine__30__1870":3236,"man-2__medecine__31__1871":3237,"man-2__medecine__32__1872":3238,"man-2__medecine__33__1873":3239,"man-2__medecine__34__1874":3240,"man-2__medecine__35__1875":3241,"man-2__medecine__36__1876":3242,"man-2__medecine__37__1877":3243,"man-2__medecine__38__1878":3244,"man-2__medecine__39__1879":3245,"man-2__medecine__40__1880":3246,"man-2__medecine__41__1881":3247,"man-2__medecine__42__1882":3248,"man-2__medecine__43__1883":3249,"man-2__medecine__44__1884":3250,"man-2__medecine__45__1885":3251,"man-2__medecine__46__1886":3252,"man-2__medecine__47__1887":3253,"man-2__medecine__48__1888":3254,"man-2__medecine__49__1889":3255,"man-2__sante-publique__0__1890":3256,"man-2__sante-publique__1__1891":3257,"man-2__sante-publique__2__1892":3258,"man-2__sante-publique__3__1893":3259,"man-2__sante-publique__4__1894":3260,"man-2__sante-publique__5__1895":3261,"man-2__sante-publique__6__1896":3262,"man-2__sante-publique__7__1897":3263,"man-2__sante-publique__8__1898":3264,"man-2__sante-publique__9__1899":3265,"man-2__sante-publique__10__1900":3266,"man-2__sante-publique__11__1901":3267,"man-2__sante-publique__12__1902":3268,"man-2__sante-publique__13__1903":3269,"man-2__sante-publique__14__1904":3270,"man-2__sante-publique__15__1905":3271,"man-2__sante-publique__16__1906":3272,"man-2__sante-publique__17__1907":3273,"man-2__sante-publique__18__1908":3274,"man-2__sante-publique__19__1909":3275,"man-2__sante-publique__20__1910":3276,"man-2__sante-publique__21__1911":3277,"man-2__sante-publique__22__1912":3278,"man-2__sante-publique__23__1913":3279,"man-2__sante-publique__24__1914":3280,"man-2__sante-publique__25__1915":3281,"man-2__sante-publique__26__1916":3282,"man-2__sante-publique__27__1917":3283,"man-2__sante-publique__28__1918":3284,"man-2__sante-publique__29__1919":3285,"man-2__sante-publique__30__1920":3286,"man-2__sante-publique__31__1921":3287,"man-2__sante-publique__32__1922":3288,"man-2__sante-publique__33__1923":3289,"man-2__sante-publique__34__1924":3290,"man-2__sante-publique__35__1925":3291,"man-2__sante-publique__36__1926":3292,"man-2__sante-publique__37__1927":3293,"man-2__sante-publique__38__1928":3294,"man-2__sante-publique__39__1929":3295,"man-2__sante-publique__40__1930":3296,"man-2__sante-publique__41__1931":3297,"man-2__sante-publique__42__1932":3298,"man-2__sante-publique__43__1933":3299,"man-2__sante-publique__44__1934":3300,"man-2__sante-publique__45__1935":3301}},"xmvkq53re":{"k":"pharmacoInfasProgress_v1","c":"mastery","m":"xmvkq53re","p":"nx","d":170,"x":{"g001":0,"g002":1,"g003":2,"g004":3,"g005":4,"g006":5,"g007":6,"g008":7,"g009":8,"g010":9,"g011":10,"g012":11,"g013":12,"a001":13,"a002":14,"a003":15,"a004":16,"a005":17,"a006":18,"a007":19,"a008":20,"a009":21,"a010":22,"a011":23,"a012":24,"a013":25,"i001":26,"i002":27,"i003":28,"i004":29,"i005":30,"i006":31,"i007":32,"i008":33,"i009":34,"i010":35,"i011":36,"i012":37,"i013":38,"i014":39,"r001":40,"r002":41,"r003":42,"r004":43,"h001":44,"h002":45,"d001":46,"d002":47,"d003":48,"d004":49,"d005":50,"d006":51,"d007":52,"d008":53,"d009":54,"d010":55,"d011":56,"d012":57,"d013":58,"s001":59,"s002":60,"s003":61,"s004":62,"s005":63,"s006":64,"o001":65,"o002":66,"o003":67,"o004":68,"o005":69,"o006":70,"c001":71,"c002":72,"c003":73,"c004":74,"c005":75,"c006":76,"v001":77,"v002":78,"v003":79,"v004":80,"v005":81,"i015":82,"i016":83,"i017":84,"pec001":85,"pec002":86,"pec003":87,"pec004":88,"pec005":89,"pec006":90,"ad001":91,"ad002":92,"ad003":93,"ad004":94,"ad005":95,"as001":96,"as002":97,"as003":98,"as004":99,"as005":100,"as006":101,"as007":102,"as008":103,"r005":104,"h003":105,"ng001":106,"ng002":107,"ng003":108,"ng004":109,"ng005":110,"ng006":111,"ng007":112,"ng008":113,"ng009":114,"ng010":115,"ng011":116,"ng012":117,"ng013":118,"ng014":119,"ng015":120,"ng016":121,"ng017":122,"ng018":123,"ng019":124,"ng020":125,"ng021":126,"ng022":127,"ng023":128,"ng024":129,"ng025":130,"ng026":131,"ng027":132,"ng028":133,"na001":134,"na002":135,"na003":136,"na004":137,"na005":138,"na006":139,"na007":140,"na008":141,"na009":142,"na010":143,"na011":144,"na012":145,"na013":146,"na014":147,"na015":148,"na016":149,"na017":150,"na018":151,"na019":152,"na020":153,"na021":154,"nai001":155,"nai002":156,"nai003":157,"nai004":158,"nai005":159,"nai006":160,"nai007":161,"nai008":162,"nai009":163,"nai010":164,"nai011":165,"nai012":166,"nai013":167,"nai014":168,"nai015":169,"nai016":170,"np001":210,"np002":211,"np003":212,"np004":213,"np005":214,"np006":215,"np007":216,"np008":217,"np009":218,"np010":219,"np011":220,"np012":221,"np013":222,"np014":223,"np015":224,"ndb001":225,"ndb002":226,"ndb003":227,"ndb004":228,"ndb005":229,"ndb006":230,"ndb007":231,"ndb008":232,"ndb009":233,"ndb010":234,"ndb011":235,"nrs001":236,"nrs002":237,"nrs003":238,"nrs004":239,"nrs005":240,"nrs006":241,"nrs007":242,"nrs008":243,"nrs009":244,"nrs010":245,"nrs011":246,"nrs012":247,"nrs013":248,"nrs014":249,"nrs015":250,"nhs001":251,"nhs002":252,"nhs003":253,"nhs004":254,"nhs005":255,"nhs006":256,"nhs007":257,"ndg001":258,"ndg002":259,"ndg003":260,"ndg004":261,"ndg005":262,"ndg006":263,"ndg007":264,"ndg008":265,"ndg009":266,"ndg010":267,"ndg011":268,"ndg012":269,"ndg013":270,"ndg014":271,"ndg015":272,"ndg016":273,"ndg017":274,"ndg018":275,"ndg019":276,"ndg020":277,"ndg021":278,"ndg022":279,"ndg023":280,"ndg024":281,"ndg025":282,"ndg026":283,"ndg027":284,"ndg028":285,"nsn001":286,"nsn002":287,"nsn003":288,"nsn004":289,"nsn005":290,"nsn006":291,"nsn007":292,"nsn008":293,"nsn009":294,"nsn010":295,"nsn011":296,"nsn012":297,"nsn013":298,"nsn014":299,"nsn015":300,"nsn016":301,"ngy001":302,"ngy002":303,"ngy003":304,"ngy004":305,"ngy005":306,"ngy006":307,"ngy007":308,"ngy008":309,"ngy009":310,"ngy010":311,"ngy011":312,"ngy012":313,"ngy013":314,"ngy014":315,"ngy015":316,"ngy016":317,"ncv001":318,"ncv002":319,"ncv003":320,"ncv004":321,"ncv005":322,"ncv006":323,"ncv007":324,"ncv008":325,"ncv009":326,"ncv010":327,"ncv011":328,"ncv012":329,"ncv013":330,"ncv014":331,"ncv015":332,"ncv016":333,"ncv017":334,"ncv018":335,"ncv019":336,"ncv020":337,"ncv021":338,"ncv022":339,"ncv023":340,"ncv024":341,"ncv025":342,"nvt001":343,"nvt002":344,"nvt003":345,"nvt004":346,"nvt005":347,"nvt006":348,"nvt007":349,"nvt008":350,"nvt009":351,"nvt010":352,"nvt011":353,"nvt012":354,"nvt013":355,"nvt014":356,"nvt015":357,"nvt016":358,"nvt017":359,"nvt018":360,"nvt019":361,"nvt020":362,"nvt021":363,"nvt022":364,"nvt023":365,"nvt024":366,"nvt025":367,"nvt026":368,"nvt027":369,"nvt028":370,"nvt029":371,"nas001":372,"nas002":373,"nas003":374,"nas004":375,"nas005":376,"nas006":377,"nas007":378,"nas008":379,"nas009":380,"nas010":381,"nas011":382,"nas012":383,"nas013":384,"nas014":385,"nas015":386,"nas016":387,"nas017":388,"nas018":389}},"xmvkq580o":{"k":"ssrPfL2SF_progress_v1","c":"qs","m":"xmvkq580o","p":"","d":-15,"x":{"0":0,"1":1,"2":2,"3":3,"5":4,"6":5,"7":6,"8":7,"9":8,"10":9,"11":10,"13":11,"14":12,"15":13,"16":14,"17":15,"18":16,"19":17,"20":18,"21":19,"22":20,"23":21,"25":22,"26":23,"27":24,"28":25,"29":26,"31":27,"32":28,"33":29,"34":30,"35":31,"36":32,"37":33,"38":34,"40":35,"41":36,"42":37,"43":38,"44":39,"45":40,"47":41,"49":42,"50":43,"51":44,"52":45,"53":46,"54":47,"55":48,"56":49,"58":50,"59":51,"60":52,"61":53,"62":54,"63":55,"64":56,"65":57,"66":58,"67":59,"68":60,"70":61,"71":62,"72":63,"73":64,"75":65,"76":66,"77":67,"78":68,"79":69,"81":70,"82":71,"84":72,"85":73,"86":74,"87":75,"88":76,"89":77,"90":78,"92":79,"94":80,"95":81,"96":82,"97":83,"98":84,"99":85,"115":98,"116":99,"117":100,"118":101,"119":102,"120":103,"121":104,"122":105,"123":106,"124":107,"126":108,"127":109,"128":110,"130":111,"131":112,"132":113,"133":114,"134":115,"135":116,"136":117,"138":118,"139":119,"140":120,"141":121,"143":122,"144":123,"145":124,"146":125,"147":126,"148":127,"149":128,"150":129,"151":130,"152":131,"153":132,"154":133,"156":134,"157":135,"159":136,"160":137,"161":138,"162":139,"163":140,"164":141,"165":142,"166":143,"167":144,"168":145,"169":146,"170":147,"172":148,"173":149,"174":150,"176":151,"177":152,"178":153,"180":154,"181":155,"182":156,"183":157,"184":158,"185":159,"186":160,"188":161,"189":162,"190":163,"191":164,"192":165,"193":166,"194":167,"195":168,"196":169,"197":170,"198":171,"200":172,"201":173,"202":174,"203":175,"204":176,"205":177,"206":178,"207":179,"209":180,"210":181,"211":182,"212":183,"213":184,"214":185,"215":186,"217":187,"218":188,"219":189,"221":190,"222":191,"223":192,"224":193,"225":194,"226":195,"227":196,"228":197,"229":198,"231":199,"232":200,"233":201,"234":202,"235":203,"236":204,"237":205,"238":206,"240":207,"241":208,"242":209,"243":210,"244":211,"245":212,"246":213,"247":214,"4":215,"12":216,"24":217,"30":218,"39":219,"46":220,"48":221,"57":222,"69":223,"74":224,"80":225,"83":226,"91":227,"93":228,"100":229,"113":230,"114":231,"125":232,"129":233,"137":234,"142":235,"155":236,"158":237,"171":238,"175":239,"179":240,"187":241,"199":242,"208":243,"216":244,"220":245,"230":246,"239":247}},"xmvkq5cba":{"k":"santeInfantileL1L2_progress_v1","c":"qs","m":"xmvkq5cba","p":"","d":-25,"x":{"0":0,"2":1,"4":2,"5":3,"6":4,"7":5,"8":6,"9":7,"10":8,"11":9,"12":10,"13":11,"14":12,"15":13,"17":14,"18":15,"19":16,"20":17,"21":18,"22":19,"24":20,"25":21,"26":22,"27":23,"28":24,"29":25,"30":26,"32":27,"33":28,"34":29,"35":30,"36":31,"38":32,"39":33,"40":34,"41":35,"42":36,"43":37,"45":38,"46":39,"47":40,"48":41,"49":42,"50":43,"51":44,"52":45,"53":46,"55":47,"56":48,"57":49,"58":50,"59":51,"60":52,"61":53,"62":54,"63":55,"65":56,"66":57,"67":58,"68":59,"69":60,"70":61,"71":62,"72":63,"73":64,"74":65,"75":66,"76":67,"78":68,"79":69,"80":70,"82":71,"83":72,"84":73,"85":74,"86":75,"87":76,"88":77,"89":78,"90":79,"91":80,"92":81,"93":82,"94":83,"95":84,"96":85,"98":86,"99":87,"101":88,"102":89,"103":90,"104":91,"105":92,"106":93,"107":94,"108":95,"109":96,"110":97,"111":98,"112":99,"114":100,"115":101,"116":102,"117":103,"118":104,"119":105,"120":106,"121":107,"122":108,"124":109,"125":110,"126":111,"128":112,"129":113,"130":114,"131":115,"132":116,"133":117,"134":118,"135":119,"136":120,"137":121,"138":122,"139":123,"141":124,"142":125,"143":126,"144":127,"145":128,"147":129,"148":130,"149":131,"151":132,"152":133,"153":134,"154":135,"155":136,"157":137,"158":138,"159":139,"160":140,"161":141,"162":142,"163":143,"164":144,"166":145,"167":146,"169":147,"170":148,"171":149,"172":150,"174":151,"176":152,"177":153,"178":154,"179":155,"208":182,"209":183,"210":184,"211":185,"213":186,"214":187,"216":188,"217":189,"218":190,"219":191,"220":192,"222":193,"223":194,"224":195,"225":196,"226":197,"227":198,"229":199,"230":200,"231":201,"232":202,"233":203,"234":204,"236":205,"237":206,"238":207,"240":208,"241":209,"242":210,"243":211,"244":212,"245":213,"246":214,"248":215,"249":216,"250":217,"251":218,"252":219,"253":220,"254":221,"255":222,"256":223,"257":224,"259":225,"260":226,"261":227,"262":228,"263":229,"265":230,"266":231,"267":232,"268":233,"269":234,"270":235,"271":236,"272":237,"273":238,"274":239,"275":240,"276":241,"277":242,"278":243,"279":244,"281":245,"282":246,"283":247,"284":248,"286":249,"287":250,"289":251,"290":252,"291":253,"292":254,"293":255,"294":256,"295":257,"296":258,"297":259,"298":260,"299":261,"300":262,"302":263,"303":264,"304":265,"305":266,"306":267,"307":268,"308":269,"309":270,"310":271,"311":272,"312":273,"313":274,"314":275,"315":276,"317":277,"318":278,"319":279,"320":280,"321":281,"323":282,"324":283,"325":284,"326":285,"327":286,"328":287,"329":288,"330":289,"331":290,"332":291,"333":292,"334":293,"335":294,"336":295,"337":296,"339":297,"340":298,"341":299,"342":300,"343":301,"344":302,"345":303,"348":304,"349":305,"350":306,"351":307,"352":308,"353":309,"354":310,"355":311,"357":312,"358":313,"359":314,"360":315,"361":316,"362":317,"363":318,"364":319,"365":320,"367":321,"368":322,"371":323,"372":324,"373":325,"374":326,"375":327,"376":328,"377":329,"378":330,"380":331,"381":332,"382":333,"383":334,"384":335,"385":336,"386":337,"387":338,"388":339,"389":340,"390":341,"391":342,"392":343,"393":344,"394":345,"396":346,"397":347,"398":348,"400":349,"401":350,"402":351,"403":352,"404":353,"405":354,"406":355,"407":356,"408":357,"409":358,"410":359,"411":360,"412":361,"413":362,"414":363,"416":364,"417":365,"418":366,"420":367,"421":368,"422":369,"423":370,"424":371,"425":372,"426":373,"427":374,"428":375,"430":376,"431":377,"432":378,"433":379,"435":380,"436":381,"437":382,"438":383,"439":384,"440":385,"441":386,"442":387,"443":388,"444":389,"446":390,"447":391,"448":392,"449":393,"450":394,"451":395,"452":396,"454":397,"455":398,"456":399,"457":400,"458":401,"459":402,"460":403,"461":404,"463":405,"464":406,"465":407,"466":408,"467":409,"468":410,"469":411,"470":412,"472":413,"473":414,"474":415,"476":416,"477":417,"478":418,"479":419,"480":420,"481":421,"482":422,"483":423,"484":424,"485":425,"486":426,"487":427,"488":428,"489":429,"491":430,"492":431,"493":432,"494":433,"495":434,"496":435,"497":436,"498":437,"499":438,"500":439,"502":440,"503":441,"504":442,"505":443,"506":444,"507":445,"508":446,"509":447,"511":448,"512":449,"513":450,"514":451,"515":452,"516":453,"517":454,"518":455,"519":456,"520":457,"521":458,"522":459,"523":460,"524":461,"526":462,"527":463,"528":464,"529":465,"531":466,"532":467,"533":468,"534":469,"535":470,"536":471,"537":472,"538":473,"539":474,"540":475,"541":476,"542":477,"543":478,"544":479,"545":480,"546":481,"547":482,"548":483,"549":484,"550":485,"552":486,"553":487,"554":488,"555":489,"556":490,"557":491,"558":492,"559":493,"561":494,"562":495,"563":496,"564":497,"565":498,"566":499,"567":500,"568":501,"569":502,"570":503,"571":504,"572":505,"573":506,"575":507,"576":508,"577":509,"578":510,"579":511,"580":512,"582":513,"583":514,"584":515,"585":516,"586":517,"587":518,"589":519,"590":520,"591":521,"592":522,"593":523,"594":524,"595":525,"596":526,"597":527,"598":528,"599":529,"600":530,"601":531,"602":532,"603":533,"605":534,"606":535,"607":536,"608":537,"609":538,"610":539,"611":540,"613":541,"614":542,"615":543,"616":544,"617":545,"618":546,"619":547,"620":548,"621":549,"623":550,"624":551,"626":552,"627":553,"628":554,"629":555,"630":556,"631":557,"632":558,"633":559,"634":560,"635":561,"636":562,"637":563,"638":564,"640":565,"641":566,"642":567,"643":568,"644":569,"646":570,"647":571,"648":572,"649":573,"651":574,"652":575,"653":576,"654":577,"655":578,"656":579,"657":580,"658":581,"660":582,"661":583,"662":584,"663":585,"664":586,"665":587,"666":588,"667":589,"668":590,"670":591,"671":592,"672":593,"673":594,"674":595,"675":596,"677":597,"678":598,"679":599,"680":600,"681":601,"682":602,"683":603,"684":604,"685":605,"686":606,"687":607,"688":608,"689":609,"690":610,"691":611,"693":612,"695":613,"697":614,"698":615,"699":616,"700":617,"702":618,"703":619,"704":620,"705":621,"706":622,"707":623,"708":624,"709":625,"710":626,"711":627,"713":628,"714":629,"715":630,"716":631,"718":632,"719":633,"720":634,"721":635,"723":636,"724":637,"725":638,"726":639,"727":640,"728":641,"729":642,"730":643,"731":644,"733":645,"734":646,"735":647,"736":648,"737":649,"738":650,"740":651,"741":652,"742":653,"744":654,"745":655,"746":656,"747":657,"749":658,"750":659,"751":660,"752":661,"753":662,"754":663,"755":664,"757":665,"758":666,"759":667,"760":668,"762":669,"763":670,"764":671,"765":672,"766":673,"767":674,"768":675,"769":676,"770":677,"772":678,"773":679,"774":680,"775":681,"776":682,"777":683,"779":684,"780":685,"781":686,"783":687,"784":688,"785":689,"786":690,"787":691,"788":692,"789":693,"790":694,"1":695,"3":696,"16":697,"23":698,"31":699,"37":700,"44":701,"54":702,"64":703,"77":704,"81":705,"97":706,"100":707,"113":708,"123":709,"127":710,"140":711,"146":712,"150":713,"156":714,"165":715,"168":716,"173":717,"175":718,"180":719,"207":720,"212":721,"215":722,"221":723,"228":724,"235":725,"239":726,"247":727,"258":728,"264":729,"280":730,"285":731,"288":732,"301":733,"316":734,"322":735,"338":736,"346":737,"347":738,"356":739,"366":740,"369":741,"370":742,"379":743,"395":744,"399":745,"415":746,"419":747,"429":748,"434":749,"445":750,"453":751,"462":752,"471":753,"475":754,"490":755,"501":756,"510":757,"525":758,"530":759,"551":760,"560":761,"574":762,"581":763,"588":764,"604":765,"612":766,"622":767,"625":768,"639":769,"645":770,"650":771,"659":772,"669":773,"676":774,"692":775,"694":776,"696":777,"701":778,"712":779,"717":780,"722":781,"732":782,"739":783,"743":784,"748":785,"756":786,"761":787,"771":788,"778":789,"782":790}},"xmvkq5gqn":{"k":"pedia_infas_v1","c":"ans","m":"xmvkq5gqn","p":"","d":0,"x":{"EM1":800,"EM2":801,"EM3":802,"EM4":803,"EM5":804,"EM6":805,"EM7":806,"EM8":807,"EM9":808,"EM10":809,"EM11":810,"EM12":811,"EM13":812,"EM14":813,"EM15":814,"EM16":815,"EM17":816,"EM18":817,"EM19":818,"EM20":819,"EM21":820,"EM22":821,"EM23":822,"EM24":823,"EM25":824,"EM26":825,"EM27":826,"EM28":827,"EM29":828,"EM30":829,"EM31":830,"EM32":831,"EM33":832,"EM34":833,"EM35":834,"EM36":835,"EM37":836,"EM38":837,"EM39":838,"EM40":839,"EM41":840,"EM42":841,"EM43":842,"EM44":843,"EM45":844,"EM46":845,"EM47":846,"EM48":847,"EM49":848,"EM50":849,"EM51":850,"EM52":851,"EM53":852,"EM54":853,"EM55":854,"EM56":855,"EM57":856,"EM58":857,"EM59":858,"EM60":859,"EM61":860,"EM62":861,"EM63":862,"EM64":863,"EM65":864,"EM66":865,"EM67":866,"EM68":867,"EM69":868,"EM70":869,"EM71":870,"EM72":871,"EM73":872,"EM74":873,"EM75":874,"EM76":875,"EM77":876,"EM78":877,"EM79":878,"EM80":879,"EM81":880,"EM82":881,"EM83":882,"EM84":883,"EM85":884,"EM86":885,"EM87":886,"EM88":887,"EM89":888,"EM90":889,"EM91":890,"EM92":891,"EM93":892,"EM94":893,"EM95":894,"EM96":895,"EM97":896,"EM98":897,"EM99":898,"EM100":899,"EM101":900,"EM102":901,"EM103":902,"EM104":903,"EM105":904,"EM106":905,"EM107":906,"EM108":907,"EM109":908,"EM110":909,"EM111":910,"EM112":911,"EM113":912,"EM114":913,"EM115":914,"EM116":915,"EM117":916,"EM118":917,"EM119":918,"EM120":919,"EM121":920,"EM122":921,"EM123":922,"EM124":923,"EM125":924,"EM126":925,"EM127":926,"EM128":927,"EM129":928,"EM130":929,"EM131":930,"EM132":931,"EM133":932,"EM134":933,"EM135":934,"EM136":935,"EM137":936,"EM138":937,"EM139":938,"EM140":939,"EM141":940,"EM142":941,"EM143":942,"EM144":943,"EM145":944,"EM146":945,"EM147":946,"EM148":947,"EM149":948,"EM150":949,"EM151":950,"EM152":951,"EM153":952,"EM154":953,"EM155":954,"EM156":955,"EM157":956,"EM158":957,"EM159":958,"EM160":959,"EM161":960,"EM162":961,"EM163":962,"EM164":963,"EM165":964,"EM166":965,"EM167":966,"EM168":967,"EM169":968,"EM170":969,"EM171":970,"EM172":971,"EM173":972,"EM174":973,"EM175":974,"EM176":975,"EM177":976,"EM178":977,"EM179":978,"EM180":979,"EM181":980,"EM182":981,"EM183":982,"EM184":983,"EM185":984,"EM186":985,"EM187":986,"EM188":987,"EM189":988,"EM190":989,"EM191":990,"EM192":991,"EM193":992,"EM194":993,"EM195":994,"EM196":995,"EM197":996,"EM198":997,"EM199":998,"EM200":999,"EM201":1000,"EM202":1001,"EM203":1002,"EM204":1003,"EM205":1004,"EM206":1005,"EM207":1006,"EM208":1007,"EM209":1008,"EM210":1009,"EM211":1010,"EM212":1011,"EM213":1012,"EM214":1013,"EM215":1014,"EM216":1015,"EM217":1016,"EM218":1017,"EM219":1018,"EM220":1019,"EM221":1020,"EM222":1021,"EM223":1022,"EM224":1023,"EM225":1024,"EM226":1025,"EM227":1026,"EM228":1027,"EM229":1028,"EM230":1029,"EM231":1030,"EM232":1031,"EM233":1032,"EM234":1033,"EM235":1034,"EM236":1035,"EM237":1036,"EM238":1037,"EM239":1038,"EM240":1039,"EM241":1040,"EM242":1041,"EM243":1042,"EM244":1043,"EM245":1044,"EM246":1045,"EM247":1046,"EM248":1047,"EM249":1048,"EM250":1049,"EM251":1050,"EM252":1051,"EM253":1052,"EM254":1053,"EM255":1054,"EM256":1055,"EM257":1056,"EM258":1057,"EM259":1058,"EM260":1059,"EM261":1060,"EM262":1061,"EM263":1062,"EM264":1063,"EM265":1064,"EM266":1065,"EM267":1066,"EM268":1067,"EM269":1068,"EM270":1069,"EM271":1070,"EM272":1071,"EM273":1072,"EM274":1073,"EM275":1074,"EM276":1075,"EM277":1076,"EM278":1077,"EM279":1078,"EM280":1079,"EM281":1080,"EM282":1081,"EM283":1082,"EM284":1083,"EM285":1084,"EM286":1085,"EM287":1086,"EM288":1087,"EM289":1088,"EM290":1089,"EM291":1090,"EM292":1091,"EM293":1092,"EM294":1093,"EM295":1094,"EM296":1095,"EM297":1096,"EM298":1097,"EM299":1098,"EM300":1099,"EM301":1100,"EM302":1101,"EM303":1102,"EM304":1103,"EM305":1104,"EM306":1105,"EM307":1106,"EM308":1107,"EM309":1108,"EM310":1109,"EM311":1110,"EM312":1111,"EM313":1112,"EM314":1113,"EM315":1114,"EM316":1115,"EM317":1116,"EM318":1117,"EM319":1118,"EM320":1119,"EM321":1120,"EM322":1121,"EM323":1122,"EM324":1123,"EM325":1124,"EM326":1125,"EM327":1126,"EM328":1127,"EM329":1128,"EM330":1129,"EM331":1130,"EM332":1131,"EM333":1132,"EM334":1133,"EM335":1134,"EM336":1135,"EM337":1136,"EM338":1137,"EM339":1138,"EM340":1139,"EM341":1140,"EM342":1141,"EM343":1142,"EM344":1143,"EM345":1144,"EM346":1145,"EM347":1146,"EM348":1147,"EM349":1148,"EM350":1149,"EM351":1150,"EM352":1151,"EM353":1152,"EM354":1153,"EM355":1154,"EM356":1155,"EM357":1156,"EM358":1157,"EM359":1158,"EM360":1159,"EM361":1160,"EM362":1161,"EM363":1162,"EM364":1163,"EM365":1164,"EM366":1165,"EM367":1166,"EM368":1167,"EM369":1168,"EM370":1169,"EM371":1170,"EM372":1171,"EM373":1172,"EM374":1173,"EM375":1174,"EM376":1175,"EM377":1176,"EM378":1177,"EM379":1178,"EM380":1179,"EM381":1180,"EM382":1181,"EM383":1182,"EM384":1183,"EM385":1184,"EM386":1185,"EM387":1186,"EM388":1187,"EM389":1188,"EM390":1189,"EM391":1190,"EM392":1191,"EM393":1192,"EM394":1193,"EM395":1194,"EM396":1195,"EM397":1196,"EM398":1197,"EM399":1198,"EM400":1199,"EM401":1200,"EM402":1201,"EM403":1202,"EM404":1203,"EM405":1204,"EM406":1205,"EM407":1206,"EM408":1207,"EM409":1208,"EM410":1209,"EM411":1210,"EM412":1211,"EM413":1212,"EM414":1213,"EM415":1214,"EM416":1215,"EM417":1216,"EM418":1217,"EM419":1218,"ED1":1219,"ED2":1220,"ED3":1221,"ED4":1222,"ED5":1223,"ED6":1224,"ED7":1225,"ED8":1226,"ED9":1227,"ED10":1228,"ED11":1229,"ED12":1230,"ED13":1231,"ED14":1232,"ED15":1233,"ED16":1234,"ED17":1235,"ED18":1236,"ED19":1237,"ED20":1238,"ED21":1239,"ED22":1240,"ED23":1241,"ED24":1242,"ED25":1243,"ED26":1244,"ED27":1245,"ED28":1246,"ED29":1247,"ED30":1248,"ED31":1249,"ED32":1250,"ED33":1251,"ED34":1252,"ED35":1253,"ED36":1254,"ED37":1255,"ED38":1256,"ED39":1257,"ED40":1258,"ED41":1259,"ED42":1260,"ED43":1261,"ED44":1262,"ED45":1263,"ED46":1264,"ED47":1265,"ED48":1266,"ED49":1267,"ED50":1268,"ED51":1269,"ED52":1270,"ED53":1271,"ED54":1272,"ED55":1273,"ED56":1274,"ED57":1275,"ED58":1276,"ED59":1277,"ED60":1278,"ED61":1279,"ED62":1280,"ED63":1281,"ED64":1282,"ED65":1283,"ED66":1284,"ED67":1285,"ED68":1286,"ED69":1287,"ED70":1288,"ED71":1289,"ED72":1290,"ED73":1291,"ED74":1292,"ED75":1293,"ED76":1294,"ED77":1295,"ED78":1296,"ED79":1297,"ED80":1298,"ED81":1299,"ED82":1300,"ED83":1301,"ED84":1302,"ED85":1303,"ED86":1304,"ED87":1305,"ED88":1306,"ED89":1307,"ED90":1308,"ED91":1309,"ED92":1310,"ED93":1311,"ED94":1312,"ED95":1313,"ED96":1314,"ED97":1315,"ED98":1316,"ED99":1317,"ED100":1318,"ED101":1319,"ED102":1320,"ED103":1321,"ED104":1322,"ED105":1323,"ED106":1324,"ED107":1325,"ED108":1326,"ED109":1327,"ED110":1328,"ED111":1329,"ED112":1330,"ED113":1331,"ED114":1332,"ED115":1333,"ED116":1334,"ED117":1335,"ED118":1336,"ED119":1337,"ED120":1338,"ED121":1339,"ED122":1340,"ED123":1341,"ED124":1342,"ED125":1343,"ED126":1344,"ED127":1345,"ED128":1346,"ED129":1347,"ED130":1348,"ED131":1349,"ED132":1350,"ED133":1351,"ED134":1352,"ED135":1353,"ED136":1354,"ED137":1355,"ED138":1356,"ED139":1357,"ED140":1358,"ED141":1359,"ED142":1360,"ED143":1361,"ED144":1362,"ED145":1363,"ED146":1364,"ED147":1365,"ED148":1366,"ED149":1367,"ED150":1368,"ED151":1369,"ED152":1370,"ED153":1371,"ED154":1372,"ED155":1373,"ED156":1374,"ED157":1375,"ED158":1376,"ED159":1377,"ED160":1378,"ED161":1379,"ED162":1380,"ED163":1381,"ED164":1382,"ED165":1383,"ED166":1384,"ED167":1385,"ED168":1386,"ED169":1387,"ED170":1388,"ED171":1389,"ED172":1390,"ED173":1391,"ED174":1392,"ED175":1393,"ED176":1394,"ED177":1395,"ED178":1396,"ED179":1397,"ED180":1398,"ED181":1399,"ED182":1400,"ED183":1401,"ED184":1402,"ED185":1403,"ED186":1404,"ED187":1405,"ED188":1406,"ED189":1407,"ED190":1408,"ED191":1409,"ED192":1410,"ED193":1411,"ED194":1412,"ED195":1413,"ED196":1414,"ED197":1415,"ED198":1416,"ED199":1417,"ED200":1418,"ED201":1419,"ED202":1420,"ED203":1421,"ED204":1422,"ED205":1423,"ED206":1424,"ED207":1425,"ED208":1426,"ED209":1427,"ED210":1428,"ED211":1429,"ED212":1430,"ED213":1431,"ED214":1432,"ED215":1433,"ED216":1434,"ED217":1435,"ED218":1436,"ED219":1437,"ED220":1438,"ED221":1439,"ED222":1440,"ED223":1441,"ED224":1442,"ED225":1443,"ED226":1444,"ED227":1445,"ED228":1446,"ED229":1447,"ED230":1448,"ED231":1449,"ED232":1450,"ED233":1451,"ED234":1452,"ED235":1453,"ED236":1454,"ED237":1455,"ED238":1456,"ED239":1457,"ED240":1458,"ED241":1459,"ED242":1460,"ED243":1461,"ED244":1462,"ED245":1463,"ED246":1464,"ED247":1465,"ED248":1466,"ED249":1467,"ED250":1468,"ED251":1469,"ED252":1470,"ED253":1471,"ED254":1472,"ED255":1473,"ED256":1474,"ED257":1475,"ED258":1476,"ED259":1477,"ED260":1478,"ED261":1479,"ED262":1480,"ED263":1481,"ED264":1482,"ED265":1483,"ED266":1484,"ED267":1485,"ED268":1486,"ED269":1487,"ED270":1488,"ED271":1489,"ED272":1490,"ED273":1491,"ED274":1492,"ED275":1493,"ED276":1494,"ED277":1495,"ED278":1496,"ED279":1497,"ED280":1498,"ED281":1499,"ED282":1500,"ED283":1501,"ED284":1502,"ED285":1503,"ED286":1504,"ED287":1505,"ED288":1506,"ED289":1507,"ED290":1508,"ED291":1509,"ED292":1510,"ED293":1511,"ED294":1512,"ED295":1513,"ED296":1514,"ED297":1515,"ED298":1516,"ED299":1517,"ED300":1518,"ED301":1519,"ED302":1520,"ED303":1521,"ED304":1522,"ED305":1523,"ED306":1524,"ED307":1525,"ED308":1526,"ED309":1527,"ED310":1528,"ED311":1529,"ED312":1530,"ED313":1531,"ED314":1532,"ED315":1533,"ED316":1534,"ED317":1535,"ED318":1536,"ED319":1537,"ED320":1538,"ED321":1539,"ED322":1540,"ED323":1541,"ED324":1542,"ED325":1543,"ED326":1544,"ED327":1545,"ED328":1546,"ED329":1547,"ED330":1548,"ER1":1549,"ER2":1550,"ER3":1551,"ER4":1552,"ER5":1553,"ER6":1554,"ER7":1555,"ER8":1556,"ER9":1557,"ER10":1558,"ER11":1559,"ER12":1560,"ER13":1561,"ER14":1562,"ER15":1563,"ER16":1564,"ER17":1565,"ER18":1566,"ER19":1567,"ER20":1568,"ER21":1569,"ER22":1570,"ER23":1571,"ER24":1572,"ER25":1573,"ER26":1574,"ER27":1575,"ER28":1576,"ER29":1577,"ER30":1578,"N0":1579,"N1":1580,"N2":1581,"N3":1582,"N4":1583,"N5":1584,"N6":1585,"N7":1586,"N8":1587,"N9":1588,"N10":1589,"N11":1590,"N12":1591,"N13":1592,"N14":1593,"N15":1594,"N16":1595,"N17":1596,"N18":1597,"N19":1598,"N20":1599,"N21":1600,"N22":1601,"N23":1602,"N24":1603,"N25":1604,"N26":1605,"N27":1606,"N28":1607,"N29":1608,"N30":1609,"N31":1610,"N32":1611,"N33":1612,"N34":1613,"N35":1614,"N36":1615,"N37":1616,"N38":1617,"N39":1618,"N40":1619,"N41":1620,"N42":1621,"N43":1622,"N44":1623,"N45":1624,"N46":1625,"N47":1626,"N48":1627,"N49":1628,"N50":1629,"N51":1630,"N52":1631,"N53":1632,"N54":1633,"N55":1634,"N56":1635,"N57":1636,"N58":1637,"N59":1638,"N60":1639,"N61":1640,"N62":1641,"N63":1642,"N64":1643,"N65":1644,"N66":1645,"N67":1646,"N68":1647,"N69":1648,"N70":1649,"N71":1650,"N72":1651,"N73":1652,"N74":1653,"N75":1654,"N76":1655,"N77":1656,"N78":1657,"N79":1658,"N80":1659,"N81":1660,"N82":1661,"N83":1662,"N84":1663,"N85":1664,"N86":1665,"N87":1666,"N88":1667,"N89":1668,"N90":1669,"N91":1670,"N92":1671,"N93":1672,"N94":1673,"N95":1674,"N96":1675,"N97":1676,"N98":1677,"N99":1678,"N100":1679,"N101":1680,"N102":1681,"N103":1682,"N104":1683,"N105":1684,"N106":1685,"N107":1686,"N108":1687,"N109":1688,"N110":1689,"N111":1690,"N112":1691,"N113":1692,"N114":1693,"N115":1694,"N116":1695,"N117":1696,"N118":1697,"N119":1698,"N120":1699,"N121":1700,"N122":1701,"N123":1702,"N124":1703,"N125":1704,"N126":1705,"N127":1706,"N128":1707,"N129":1708,"N130":1709,"N131":1710,"N132":1711,"N133":1712,"N134":1713,"N135":1714,"N136":1715,"N137":1716,"N138":1717,"N139":1718,"N140":1719,"N141":1720,"N142":1721,"N143":1722,"N144":1723,"N145":1724,"N146":1725,"N147":1726,"N148":1727,"N149":1728,"N150":1729,"N151":1730,"N152":1731,"N153":1732,"N154":1733,"N155":1734,"N156":1735,"N157":1736,"N158":1737,"N159":1738,"N160":1739,"N161":1740,"N162":1741,"N163":1742,"N164":1743,"N165":1744,"N166":1745,"N167":1746,"N168":1747,"N169":1748,"N170":1749,"N171":1750,"N172":1751,"N173":1752,"N174":1753,"N175":1754,"N176":1755,"N177":1756,"N178":1757,"N179":1758,"N180":1759,"N181":1760,"N182":1761,"N183":1762,"N184":1763,"N185":1764,"N186":1765,"N187":1766,"N188":1767,"N189":1768,"N190":1769,"N191":1770,"N192":1771,"N193":1772,"N194":1773,"N195":1774,"N196":1775,"N197":1776,"N198":1777,"N199":1778,"N200":1779,"N201":1780,"N202":1781,"N203":1782,"N204":1783,"N205":1784,"N206":1785,"N207":1786,"N208":1787,"N209":1788,"N210":1789,"N211":1790,"N212":1791,"N213":1792,"N214":1793,"N215":1794,"N216":1795,"N217":1796,"N218":1797,"N219":1798,"N220":1799,"N221":1800,"N222":1801,"N223":1802,"N224":1803,"N225":1804,"N226":1805,"N227":1806,"N228":1807,"N229":1808,"N230":1809,"N231":1810,"N232":1811,"N233":1812,"N234":1813,"N235":1814,"N236":1815,"N237":1816,"N238":1817,"N239":1818,"N240":1819,"N241":1820,"N242":1821,"N243":1822,"N244":1823,"N245":1824,"N246":1825,"N247":1826,"N248":1827,"N249":1828,"N250":1829,"N251":1830,"N252":1831,"N253":1832,"N254":1833,"N255":1834,"N256":1835,"N257":1836,"N258":1837,"N259":1838,"N260":1839,"N261":1840,"N262":1841,"N263":1842,"N264":1843,"N265":1844,"N266":1845,"N267":1846,"N268":1847,"N269":1848,"N270":1849,"N271":1850,"N272":1851,"N273":1852,"N274":1853,"N275":1854,"N276":1855,"N277":1856,"N278":1857,"N279":1858,"N280":1859,"N281":1860,"N282":1861,"N283":1862,"N284":1863,"N285":1864,"N286":1865,"N287":1866,"N288":1867,"N289":1868,"N290":1869,"N291":1870,"N292":1871,"N293":1872,"N294":1873,"N295":1874,"N296":1875,"N297":1876,"N298":1877,"N299":1878}},"xmvkq5l1e":{"k":"medecine_ide2_infas_v1","c":"ans","m":"xmvkq5l1e","p":"","d":0,"x":{}},"xmvkq5pc5":{"k":"infas_digestif_portail_v1","c":"qs","m":"xmvkq5pc5","p":"A4-","d":32,"x":{"A1-02":0,"A1-07":1,"A1-09":2,"A1-10":3,"A1-11":4,"A1-12":5,"A1-14":6,"A1-16":7,"A1-17":8,"A1-18":9,"A1-20":10,"A1-22":11,"A1-23":12,"A1-25":13,"A1-28":14,"A1-30":15,"A1-31":16,"A2-02":17,"A2-03":18,"A2-05":19,"A2-06":20,"A2-08":21,"A2-11":22,"A2-12":23,"A2-14":24,"A3-01":25,"A3-03":26,"A3-05":27,"A3-07":28,"A3-10":29,"A3-12":30,"A3-13":31,"A3-14":32,"A3-16":33,"A3-20":34,"A4-01":35,"A4-03":36,"A4-04":37,"A4-05":38,"A4-06":39,"A4-15":46,"A4-16":47,"A4-17":48,"A4-20":49,"A5-01":50,"A5-03":51,"A5-06":52,"A5-07":53,"A5-08":54,"A5-10":55,"A5-11":56,"A5-13":57,"A5-16":58,"A5-18":59,"A5-19":60,"A6-01":61,"A6-02":62,"A6-04":63,"A6-05":64,"A6-06":65,"A6-07":66,"A6-09":67,"A6-10":68,"A6-12":69,"A6-13":70,"A6-16":71,"A6-17":72,"A6-18":73,"A6-21":74,"A6-24":75,"A7-03":76,"A7-04":77,"A7-05":78,"A7-07":79,"A7-08":80,"A7-11":81,"A7-14":82,"A7-15":83,"A7-16":84,"A7-17":85,"A7-18":86,"A8-03":87,"A8-04":88,"A8-09":89,"A8-11":90,"A8-12":91,"A8-14":92,"A8-15":93,"A8-17":94,"A8-20":95,"A8-21":96,"A8-22":97,"A8-23":98,"P1-05":99,"P1-07":100,"P1-08":101,"P1-11":102,"P1-13":103,"P1-15":104,"P1-16":105,"P1-19":106,"P1-20":107,"P1-21":108,"P1-22":109,"P1-23":110,"P1-25":111,"P1-26":112,"P1-27":113,"P1-28":114,"P1-30":115,"P2-02":116,"P2-03":117,"P2-04":118,"P2-07":119,"P2-09":120,"P2-11":121,"P3-02":122,"P3-03":123,"P3-05":124,"P3-06":125,"P3-09":126,"P3-12":127,"P3-13":128,"P3-14":129,"P3-16":130,"P3-19":131,"P3-20":132,"P3-22":133,"P3-24":134,"P4-01":135,"P4-02":136,"P4-03":137,"P4-06":138,"P4-08":139,"P4-09":140,"P4-10":141,"P4-12":142,"P4-13":143,"P4-17":144,"P4-18":145,"P4-19":146,"P4-20":147,"P4-22":148,"P4-23":149,"P4-25":150,"P4-26":151,"P5-01":152,"P5-02":153,"P5-04":154,"P5-05":155,"P5-08":156,"P5-09":157,"P5-13":158,"P5-14":159,"P5-15":160,"P5-18":161,"P5-19":162,"P5-20":163,"P5-21":164,"P5-23":165,"P6-02":166,"P6-03":167,"P6-06":168,"P6-08":169,"P7-03":170,"P7-04":171,"P7-07":172,"P7-08":173,"P7-09":174,"P7-11":175,"P7-13":176,"P7-15":177,"P7-16":178,"P7-17":179,"P7-18":180,"P7-19":181,"P8-02":182,"P8-03":183,"P8-05":184,"A1-01":185,"A1-03":186,"A1-04":187,"A1-05":188,"A1-06":189,"A1-08":190,"A1-13":191,"A1-15":192,"A1-19":193,"A1-21":194,"A1-24":195,"A1-26":196,"A1-27":197,"A1-29":198,"A1-32":199,"A2-01":200,"A2-04":201,"A2-07":202,"A2-09":203,"A2-10":204,"A2-13":205,"A2-15":206,"A3-02":207,"A3-04":208,"A3-06":209,"A3-08":210,"A3-09":211,"A3-11":212,"A3-15":213,"A3-17":214,"A3-18":215,"A3-19":216,"A4-02":217,"A4-07":218,"A4-14":219,"A4-18":220,"A4-19":221,"A5-02":222,"A5-04":223,"A5-05":224,"A5-09":225,"A5-12":226,"A5-14":227,"A5-15":228,"A5-17":229,"A5-20":230,"A6-03":231,"A6-08":232,"A6-11":233,"A6-14":234,"A6-15":235,"A6-19":236,"A6-20":237,"A6-22":238,"A6-23":239,"A7-01":240,"A7-02":241,"A7-06":242,"A7-09":243,"A7-10":244,"A7-12":245,"A7-13":246,"A8-01":247,"A8-02":248,"A8-05":249,"A8-06":250,"A8-07":251,"A8-08":252,"A8-10":253,"A8-13":254,"A8-16":255,"A8-18":256,"A8-19":257,"P1-01":258,"P1-02":259,"P1-03":260,"P1-04":261,"P1-06":262,"P1-09":263,"P1-10":264,"P1-12":265,"P1-14":266,"P1-17":267,"P1-18":268,"P1-24":269,"P1-29":270,"P1-31":271,"P2-01":272,"P2-05":273,"P2-06":274,"P2-08":275,"P2-10":276,"P2-12":277,"P2-13":278,"P3-01":279,"P3-04":280,"P3-07":281,"P3-08":282,"P3-10":283,"P3-11":284,"P3-15":285,"P3-17":286,"P3-18":287,"P3-21":288,"P3-23":289,"P4-04":290,"P4-05":291,"P4-07":292,"P4-11":293,"P4-14":294,"P4-15":295,"P4-16":296,"P4-21":297,"P4-24":298,"P5-03":299,"P5-06":300,"P5-07":301,"P5-10":302,"P5-11":303,"P5-12":304,"P5-16":305,"P5-17":306,"P5-22":307,"P5-24":308,"P6-01":309,"P6-04":310,"P6-05":311,"P6-07":312,"P7-01":313,"P7-02":314,"P7-05":315,"P7-06":316,"P7-10":317,"P7-12":318,"P7-14":319,"P7-20":320,"P7-21":321,"P8-01":322,"P8-04":323,"P8-06":324}},"xmvkq5tml":{"k":"snx_infas_v1","c":"qs","m":"xmvkq5tml","p":"o_n","d":-1,"x":{"o_n20":18,"o_n21":19,"o_n22":20,"o_n23":21,"o_n24":22,"o_n25":23,"o_n26":24,"o_n27":25,"o_n28":26,"o_n29":27,"o_n30":28,"o_n36":29,"o_n37":30,"o_n38":31,"o_n39":32,"o_n40":33,"o_n41":34,"o_n42":35,"o_n43":36,"o_n44":37,"o_n45":38,"o_o1":39,"o_o2":40,"o_o3":41,"o_o5":42,"o_o6":43,"o_o7":44,"o_o8":45,"o_o9":46,"o_o10":47,"o_o11":48,"o_o12":49,"o_o13":50,"o_o14":51,"o_o15":52,"o_o16":53,"o_o20":54,"o_o22":55,"o_o23":56,"o_o24":57,"o_o25":58,"o_s1":59,"o_s2":60,"o_s3":61,"o_s4":62,"o_s5":63,"o_s7":64,"o_s8":65,"o_s9":66,"o_s10":67,"o_s11":68,"o_s12":69,"o_s13":70,"o_s14":71,"o_s15":72,"o_s16":73,"o_s17":74,"o_s18":75,"o_s19":76,"o_s21":77,"o_s23":78,"o_s24":79,"o_s25":80,"o_s26":81,"o_s28":82,"o_s29":83,"o_s30":84,"o_s33":85,"o_s34":86,"o_s35":87,"o_s37":88,"o_s39":89,"o_s40":90,"o_s41":91,"o_s42":92,"o_s44":93,"o_s45":94,"o_s47":95,"o_s48":96,"o_s49":97,"o_s50":98,"o_s51":99,"o_s52":100,"o_s53":101,"o_s54":102,"o_s55":103,"o_s56":104,"o_s57":105,"o_s59":106,"o_s60":107,"o_s61":108,"o_s62":109,"o_s63":110,"o_s64":111,"o_s65":112,"o_p1":113,"o_p2":114,"o_p3":115,"o_p4":116,"o_p5":117,"o_p6":118,"o_p8":119,"o_p10":120,"o_p11":121,"o_p12":122,"o_p13":123,"o_p14":124,"o_p16":125,"o_p17":126,"o_p18":127,"o_p19":128,"o_p21":129,"o_p22":130,"o_p23":131,"o_p24":132,"o_p26":133,"o_p27":134,"o_p28":135,"o_p29":136,"o_p30":137,"o_p31":138,"o_p32":139,"o_p33":140,"o_p34":141,"o_p35":142,"o_p37":143,"o_p38":144,"o_p39":145,"o_p40":146,"o_p41":147,"o_p42":148,"o_p43":149,"o_p44":150,"o_p45":151,"o_p46":152,"o_p47":153,"o_p48":154,"o_p50":155,"o_p51":156,"o_p52":157,"o_p53":158,"o_p54":159,"o_p56":160,"o_p57":161,"o_p58":162,"o_p60":163,"o_p61":164,"o_p62":165,"o_p63":166,"o_p65":167,"o_p66":168,"o_p67":169,"o_p68":170,"o_p69":171,"o_p70":172,"o_m1":173,"o_m2":174,"o_m4":175,"o_m5":176,"o_m7":177,"o_m8":178,"o_m9":179,"o_m10":180,"o_m11":181,"o_m12":182,"o_m13":183,"o_m14":184,"o_m16":185,"o_m17":186,"o_m18":187,"o_m19":188,"o_m21":189,"o_m23":190,"o_m24":191,"o_m25":192,"o_m26":193,"o_an1":194,"o_an2":195,"o_an3":196,"o_an4":197,"o_an5":198,"o_an6":199,"o_an7":200,"o_an8":201,"o_am1":202,"o_am2":203,"o_am3":204,"o_am4":205,"o_am5":206,"o_am6":207,"o_ar1":208,"o_ar2":209,"o_ar3":210,"o_ar4":211,"o_ar5":212,"o_ar6":213,"o_ar7":214,"o_al1":215,"o_al2":216,"o_al3":217,"o_al4":218,"o_al5":219,"o_al6":220,"ch1_qcm_1":221,"ch1_qcm_2":222,"ch1_qcm_3":223,"ch1_qcm_4":224,"ch1_qcm_5":225,"ch1_qcm_6":226,"ch1_qcm_7":227,"ch1_qcm_8":228,"ch1_qcm_9":229,"ch1_qcm_10":230,"ch1_vf_15":231,"ch1_vf_16":232,"ch1_vf_17":233,"ch1_vf_18":234,"ch1_vf_19":235,"ch1_vf_20":236,"ch1_vf_21":237,"ch1_vf_22":238,"ch1_vf_23":239,"ch1_vf_24":240,"ch1_vf_25":241,"ch1_vf_26":242,"ch1_vf_27":243,"ch1_vf_28":244,"ch1_qroc_29":245,"ch1_qroc_30":246,"ch1_qroc_31":247,"ch1_qroc_32":248,"ch1_qroc_33":249,"ch1_qroc_34":250,"ch1_qroc_35":251,"ch1_cas_36":252,"ch1_cas_37":253,"ch1_cas_38":254,"ch1_cas_39":255,"ch2_qcm_1":256,"ch2_qcm_2":257,"ch2_qcm_3":258,"ch2_qcm_4":259,"ch2_qcm_5":260,"ch2_vf_8":261,"ch2_vf_9":262,"ch2_vf_10":263,"ch2_vf_11":264,"ch2_vf_12":265,"ch2_vf_13":266,"ch2_qroc_14":267,"ch2_qroc_15":268,"ch2_qroc_16":269,"ch2_cas_17":270,"ch2_cas_18":271,"ch3_qcm_1":272,"ch3_qcm_2":273,"ch3_qcm_3":274,"ch3_qcm_4":275,"ch3_qcm_5":276,"ch3_vf_9":277,"ch3_vf_10":278,"ch3_vf_11":279,"ch3_vf_12":280,"ch3_vf_13":281,"ch3_vf_14":282,"ch3_vf_15":283,"ch3_vf_16":284,"ch3_qroc_17":285,"ch3_qroc_18":286,"ch3_qroc_19":287,"ch3_cas_20":288,"ch3_cas_21":289,"ch3_cas_22":290,"ch3_cas_23":291,"ch4_qcm_1":292,"ch4_qcm_2":293,"ch4_qcm_3":294,"ch4_qcm_4":295,"ch4_qcm_5":296,"ch4_qcm_6":297,"ch4_vf_9":298,"ch4_vf_10":299,"ch4_vf_11":300,"ch4_vf_12":301,"ch4_vf_13":302,"ch4_vf_14":303,"ch4_qroc_15":304,"ch4_qroc_16":305,"ch4_qroc_17":306,"ch4_cas_18":307,"ch4_cas_19":308,"ch5_qcm_1":309,"ch5_qcm_2":310,"ch5_qcm_3":311,"ch5_qcm_4":312,"ch5_vf_7":313,"ch5_vf_8":314,"ch5_vf_9":315,"ch5_vf_10":316,"ch5_vf_11":317,"ch5_qroc_12":318,"ch5_qroc_13":319,"ch5_cas_14":320,"ch5_cas_15":321,"ch6_qcm_1":322,"ch6_qcm_2":323,"ch6_qcm_3":324,"ch6_qcm_4":325,"ch6_qcm_5":326,"ch6_qcm_6":327,"ch6_qcm_7":328,"ch6_vf_10":329,"ch6_vf_11":330,"ch6_vf_12":331,"ch6_vf_13":332,"ch6_vf_14":333,"ch6_vf_15":334,"ch6_qroc_16":335,"ch6_qroc_17":336,"ch6_qroc_18":337,"ch6_qroc_19":338,"ch6_cas_20":339,"ch6_cas_21":340,"ch6_cas_22":341,"ch7_qcm_1":342,"ch7_qcm_2":343,"ch7_qcm_3":344,"ch7_qcm_4":345,"ch7_qcm_5":346,"ch7_qcm_6":347,"ch7_qcm_7":348,"ch7_qcm_8":349,"ch7_qcm_9":350,"ch7_qcm_10":351,"ch7_qcm_11":352,"ch7_qcm_12":353,"ch7_qcm_13":354,"ch7_qcm_14":355,"ch7_vf_20":356,"ch7_vf_21":357,"ch7_vf_22":358,"ch7_vf_23":359,"ch7_vf_24":360,"ch7_vf_25":361,"ch7_vf_26":362,"ch7_vf_27":363,"ch7_vf_28":364,"ch7_vf_29":365,"ch7_vf_30":366,"ch7_qroc_31":367,"ch7_qroc_32":368,"ch7_qroc_33":369,"ch7_qroc_34":370,"ch7_qroc_35":371,"ch7_qroc_36":372,"ch7_cas_37":373,"ch7_cas_38":374,"ch7_cas_39":375,"ch7_cas_40":376,"ch7_cas_41":377,"ch7_cas_42":378,"ch7_cas_43":379,"ch8_qcm_1":380,"ch8_qcm_2":381,"ch8_qcm_3":382,"ch8_qcm_4":383,"ch8_qcm_5":384,"ch8_qcm_6":385,"ch8_qcm_7":386,"ch8_vf_12":387,"ch8_vf_13":388,"ch8_vf_14":389,"ch8_vf_15":390,"ch8_vf_16":391,"ch8_vf_17":392,"ch8_vf_18":393,"ch8_qroc_19":394,"ch8_qroc_20":395,"ch8_qroc_21":396,"ch8_qroc_22":397,"ch8_cas_23":398,"ch8_cas_24":399,"ch8_cas_25":400,"ch9_qcm_1":401,"ch9_qcm_2":402,"ch9_qcm_3":403,"ch9_qcm_4":404,"ch9_qcm_5":405,"ch9_vf_8":406,"ch9_vf_9":407,"ch9_vf_10":408,"ch9_vf_11":409,"ch9_vf_12":410,"ch9_qroc_13":411,"ch9_qroc_14":412,"ch9_cas_15":413,"ch9_cas_16":414,"ch9_cas_17":415,"ch10_qcm_1":416,"ch10_qcm_2":417,"ch10_qcm_3":418,"ch10_qcm_4":419,"ch10_qcm_5":420,"ch10_qcm_6":421,"ch10_qcm_7":422,"ch10_qcm_8":423,"ch10_vf_12":424,"ch10_vf_13":425,"ch10_vf_14":426,"ch10_vf_15":427,"ch10_vf_16":428,"ch10_vf_17":429,"ch10_vf_18":430,"ch10_vf_19":431,"ch10_qroc_20":432,"ch10_qroc_21":433,"ch10_qroc_22":434,"ch10_qroc_23":435,"ch10_qroc_24":436,"ch10_qroc_25":437,"ch10_cas_26":438,"ch10_cas_27":439,"ch10_cas_28":440,"ch10_cas_29":441,"ch10_cas_30":442,"ch11_qcm_1":443,"ch11_qcm_2":444,"ch11_qcm_3":445,"ch11_qcm_4":446,"ch11_qcm_5":447,"ch11_qcm_6":448,"ch11_qcm_7":449,"ch11_qcm_8":450,"ch11_qcm_9":451,"ch11_qcm_10":452,"ch11_qcm_11":453,"ch11_vf_16":454,"ch11_vf_17":455,"ch11_vf_18":456,"ch11_vf_19":457,"ch11_vf_20":458,"ch11_vf_21":459,"ch11_vf_22":460,"ch11_vf_23":461,"ch11_qroc_24":462,"ch11_qroc_25":463,"ch11_qroc_26":464,"ch11_qroc_27":465,"ch11_qroc_28":466,"ch11_cas_29":467,"ch11_cas_30":468,"ch11_cas_31":469,"ch11_cas_32":470,"ch11_cas_33":471,"ch11_cas_34":472,"ch11_cas_35":473,"ch11_sch_36":474,"ch12_qcm_1":475,"ch12_qcm_2":476,"ch12_qcm_3":477,"ch12_qcm_4":478,"ch12_qcm_5":479,"ch12_qcm_6":480,"ch12_qcm_7":481,"ch12_qcm_8":482,"ch12_qcm_9":483,"ch12_qcm_10":484,"ch12_qcm_11":485,"ch12_vf_15":486,"ch12_vf_16":487,"ch12_vf_17":488,"ch12_vf_18":489,"ch12_vf_19":490,"ch12_vf_20":491,"ch12_vf_21":492,"ch12_qroc_22":493,"ch12_qroc_23":494,"ch12_qroc_24":495,"ch12_qroc_25":496,"ch12_cas_26":497,"ch12_cas_27":498,"ch12_cas_28":499,"ch12_cas_29":500,"ch12_cas_30":501,"ch12_sch_31":502,"ch12_sch_32":503,"ch12_sch_33":504,"ch13_qcm_1":505,"ch13_qcm_2":506,"ch13_qcm_3":507,"ch13_qcm_4":508,"ch13_qcm_5":509,"ch13_qcm_6":510,"ch13_qcm_7":511,"ch13_vf_11":512,"ch13_vf_12":513,"ch13_vf_13":514,"ch13_vf_14":515,"ch13_vf_15":516,"ch13_vf_16":517,"ch13_qroc_17":518,"ch13_qroc_18":519,"ch13_qroc_19":520,"ch13_qroc_20":521,"ch13_qroc_21":522,"ch13_cas_22":523,"ch13_cas_23":524,"ch13_cas_24":525,"ch13_cas_25":526,"ch13_sch_26":527,"ch13_sch_27":528,"ch14_qcm_1":529,"ch14_qcm_2":530,"ch14_qcm_3":531,"ch14_qcm_4":532,"ch14_qcm_5":533,"ch14_qcm_6":534,"ch14_qcm_7":535,"ch14_qcm_8":536,"ch14_qcm_9":537,"ch14_vf_13":538,"ch14_vf_14":539,"ch14_vf_15":540,"ch14_vf_16":541,"ch14_vf_17":542,"ch14_vf_18":543,"ch14_vf_19":544,"ch14_qroc_20":545,"ch14_qroc_21":546,"ch14_qroc_22":547,"ch14_qroc_23":548,"ch14_qroc_24":549,"ch14_cas_25":550,"ch14_cas_26":551,"ch14_cas_27":552,"ch14_cas_28":553,"ch14_sch_29":554,"ch15_qcm_1":555,"ch15_qcm_2":556,"ch15_qcm_3":557,"ch15_qcm_4":558,"ch15_qcm_5":559,"ch15_qcm_6":560,"ch15_vf_10":561,"ch15_vf_11":562,"ch15_vf_12":563,"ch15_vf_13":564,"ch15_vf_14":565,"ch15_vf_15":566,"ch15_qroc_16":567,"ch15_qroc_17":568,"ch15_qroc_18":569,"ch15_cas_19":570,"ch15_cas_20":571,"ch15_cas_21":572,"ch15_cas_22":573,"ch15_sch_23":574,"ch16_qcm_1":575,"ch16_qcm_2":576,"ch16_qcm_3":577,"ch16_qcm_4":578,"ch16_qcm_5":579,"ch16_qcm_6":580,"ch16_vf_9":581,"ch16_vf_10":582,"ch16_vf_11":583,"ch16_vf_12":584,"ch16_vf_13":585,"ch16_vf_14":586,"ch16_vf_15":587,"ch16_qroc_16":588,"ch16_qroc_17":589,"ch16_qroc_18":590,"ch16_qroc_19":591,"ch16_cas_20":592,"ch16_cas_21":593,"ch16_cas_22":594,"ch16_sch_23":595,"ch16_sch_24":596,"ch17_qcm_1":597,"ch17_qcm_2":598,"ch17_qcm_3":599,"ch17_qcm_4":600,"ch17_qcm_5":601,"ch17_qcm_6":602,"ch17_qcm_7":603,"ch17_qcm_8":604,"ch17_vf_11":605,"ch17_vf_12":606,"ch17_vf_13":607,"ch17_vf_14":608,"ch17_vf_15":609,"ch17_vf_16":610,"ch17_vf_17":611,"ch17_qroc_18":612,"ch17_qroc_19":613,"ch17_qroc_20":614,"ch17_qroc_21":615,"ch17_cas_22":616,"ch17_cas_23":617,"ch17_cas_24":618,"ch17_cas_25":619,"ch17_sch_26":620,"ch17_sch_27":621,"ch1_sch_40":622,"ch1_sch_41":623,"ch1_sch_42":624,"ch1_sch_43":625,"ch1_sch_44":626,"ch1_sch_45":627,"ch1_sch_46":628,"ch1_sch_47":629,"ch1_sch_48":630,"ch1_sch_49":631,"ch1_sch_50":632,"ch1_sch_51":633,"ch4_sch_20":634,"ch4_sch_21":635,"ch4_sch_22":636,"ch6_sch_23":637,"ch6_sch_24":638,"ch6_sch_25":639,"ch6_sch_26":640,"ch6_sch_27":641,"ch6_sch_28":642,"ch6_sch_29":643,"ch7_sch_44":644,"ch7_sch_45":645,"ch7_sch_46":646,"ch7_sch_47":647,"ch7_sch_48":648,"ch7_sch_49":649,"ch8_sch_26":650,"ch8_sch_27":651,"ch8_sch_28":652,"ch8_sch_29":653,"ch8_sch_30":654,"ch8_sch_31":655,"ch8_sch_32":656,"ch8_sch_33":657,"ch9_sch_18":658,"ch9_sch_19":659,"ch9_sch_20":660,"ch9_sch_21":661,"ch9_sch_22":662,"ch9_sch_23":663,"ch9_sch_24":664,"ch9_sch_25":665,"ch9_sch_26":666,"ch10_sch_31":667,"ch10_sch_32":668,"ch10_sch_33":669,"ch10_sch_34":670,"ch10_sch_35":671,"ch10_sch_36":672,"ch10_sch_37":673,"ch10_sch_38":674,"ch10_sch_39":675,"ch10_sch_40":676,"ch10_sch_41":677,"ch10_sch_42":678,"ch10_sch_43":679,"ch10_sch_44":680,"ch12_sch_34":681,"ch12_sch_35":682,"ch12_sch_36":683,"ch14_sch_30":684,"ch14_sch_31":685,"ch14_sch_32":686,"o_n31":687,"o_n32":688,"o_n33":689,"o_n34":690,"o_n35":691,"o_o17":692,"o_o18":693,"o_o19":694,"o_s6":695,"o_s20":696,"o_s27":697,"o_s31":698,"o_s32":699,"o_s36":700,"o_s38":701,"o_s58":702,"o_p7":703,"o_p9":704,"o_p15":705,"o_p20":706,"o_p25":707,"o_p36":708,"o_p49":709,"o_p55":710,"o_p59":711,"o_p64":712,"o_m3":713,"o_m6":714,"o_m15":715,"o_m20":716,"o_m22":717,"ch1_qcmm_11":718,"ch1_qcmm_12":719,"ch1_qcmm_13":720,"ch1_qcmm_14":721,"ch2_qcmm_6":722,"ch2_qcmm_7":723,"ch3_qcmm_6":724,"ch3_qcmm_7":725,"ch3_qcmm_8":726,"ch4_qcmm_7":727,"ch4_qcmm_8":728,"ch5_qcmm_5":729,"ch5_qcmm_6":730,"ch6_qcmm_8":731,"ch6_qcmm_9":732,"ch7_qcmm_15":733,"ch7_qcmm_16":734,"ch7_qcmm_17":735,"ch7_qcmm_18":736,"ch7_qcmm_19":737,"ch8_qcmm_8":738,"ch8_qcmm_9":739,"ch8_qcmm_10":740,"ch8_qcmm_11":741,"ch9_qcmm_6":742,"ch9_qcmm_7":743,"ch10_qcmm_9":744,"ch10_qcmm_10":745,"ch10_qcmm_11":746,"ch11_qcmm_12":747,"ch11_qcmm_13":748,"ch11_qcmm_14":749,"ch11_qcmm_15":750,"ch12_qcmm_12":751,"ch12_qcmm_13":752,"ch12_qcmm_14":753,"ch13_qcmm_8":754,"ch13_qcmm_9":755,"ch13_qcmm_10":756,"ch14_qcmm_10":757,"ch14_qcmm_11":758,"ch14_qcmm_12":759,"ch15_qcmm_7":760,"ch15_qcmm_8":761,"ch15_qcmm_9":762,"ch16_qcmm_7":763,"ch16_qcmm_8":764,"ch17_qcmm_9":765,"ch17_qcmm_10":766}},"xmvkq5y0h":{"k":"osteoArthroPortal_v1","c":"qs","m":"xmvkq5y0h","p":"","d":-63,"x":{"0":0,"1":1,"3":2,"5":3,"7":4,"8":5,"9":6,"10":7,"11":8,"12":9,"13":10,"14":11,"19":12,"21":13,"22":14,"23":15,"24":16,"25":17,"26":18,"27":19,"29":20,"30":21,"32":22,"33":23,"34":24,"35":25,"36":26,"37":27,"39":28,"40":29,"41":30,"42":31,"43":32,"44":33,"45":34,"46":35,"47":36,"49":37,"50":38,"51":39,"52":40,"53":41,"54":42,"55":43,"56":44,"58":45,"59":46,"60":47,"61":48,"62":49,"63":50,"64":51,"65":52,"66":53,"68":54,"69":55,"70":56,"71":57,"73":58,"74":59,"75":60,"76":61,"77":62,"79":63,"80":64,"81":65,"83":66,"85":67,"86":68,"87":69,"88":70,"89":71,"90":72,"91":73,"92":74,"93":75,"94":76,"95":77,"96":78,"97":79,"100":80,"102":81,"103":82,"104":83,"105":84,"108":85,"109":86,"110":87,"111":88,"112":89,"113":90,"114":91,"116":92,"117":93,"120":94,"121":95,"122":96,"123":97,"124":98,"125":99,"126":100,"129":101,"130":102,"131":103,"132":104,"134":105,"135":106,"136":107,"137":108,"138":109,"139":110,"140":111,"141":112,"142":113,"143":114,"144":115,"145":116,"146":117,"147":118,"148":119,"150":120,"151":121,"152":122,"153":123,"154":124,"155":125,"156":126,"157":127,"158":128,"159":129,"160":130,"161":131,"162":132,"164":133,"165":134,"166":135,"168":136,"169":137,"170":138,"171":139,"172":140,"173":141,"174":142,"176":143,"178":144,"179":145,"180":146,"181":147,"182":148,"183":149,"185":150,"186":151,"188":152,"190":153,"191":154,"192":155,"194":156,"195":157,"196":158,"197":159,"198":160,"200":161,"201":162,"202":163,"203":164,"204":165,"205":166,"206":167,"207":168,"209":169,"210":170,"211":171,"212":172,"214":173,"215":174,"217":175,"219":176,"220":177,"221":178,"222":179,"223":180,"224":181,"225":182,"227":183,"228":184,"229":185,"230":186,"232":187,"235":188,"236":189,"237":190,"238":191,"239":192,"240":193,"241":194,"244":195,"245":196,"246":197,"247":198,"248":199,"249":200,"250":201,"251":202,"252":203,"253":204,"254":205,"255":206,"256":207,"257":208,"259":209,"261":210,"262":211,"263":212,"264":213,"266":214,"267":215,"269":216,"270":217,"271":218,"273":219,"274":220,"276":221,"277":222,"278":223,"279":224,"280":225,"281":226,"282":227,"283":228,"284":229,"286":230,"288":231,"290":232,"291":233,"292":234,"293":235,"295":236,"297":237,"298":238,"299":239,"300":240,"301":241,"302":242,"303":243,"304":244,"305":245,"306":246,"307":247,"308":248,"309":249,"310":250,"311":251,"312":252,"313":253,"314":254,"315":255,"317":256,"318":257,"319":258,"320":259,"321":260,"322":261,"323":262,"324":263,"325":264,"326":265,"328":266,"329":267,"330":268,"331":269,"332":270,"333":271,"334":272,"335":273,"336":274,"337":275,"338":276,"339":277,"340":278,"341":279,"342":280,"343":281,"344":282,"345":283,"346":284,"384":320,"385":321,"386":322,"387":323,"388":324,"389":325,"390":326,"391":327,"392":328,"393":329,"394":330,"395":331,"396":332,"397":333,"398":334,"399":335,"400":336,"402":337,"403":338,"404":339,"405":340,"406":341,"407":342,"408":343,"409":344,"410":345,"411":346,"412":347,"413":348,"414":349,"415":350,"416":351,"417":352,"418":353,"419":354,"420":355,"422":356,"423":357,"424":358,"425":359,"426":360,"427":361,"428":362,"429":363,"430":364,"431":365,"432":366,"433":367,"434":368,"435":369,"436":370,"437":371,"438":372,"439":373,"440":374,"441":375,"442":376,"443":377,"444":378,"445":379,"447":380,"448":381,"449":382,"450":383,"451":384,"452":385,"453":386,"454":387,"455":388,"456":389,"457":390,"459":391,"460":392,"461":393,"462":394,"463":395,"464":396,"466":397,"467":398,"468":399,"469":400,"470":401,"471":402,"472":403,"473":404,"474":405,"475":406,"476":407,"477":408,"481":409,"482":410,"483":411,"484":412,"485":413,"486":414,"487":415,"488":416,"489":417,"490":418,"491":419,"494":420,"495":421,"496":422,"497":423,"498":424,"499":425,"500":426,"501":427,"502":428,"503":429,"504":430,"505":431,"506":432,"509":433,"510":434,"511":435,"512":436,"513":437,"514":438,"515":439,"516":440,"517":441,"518":442,"519":443,"520":444,"521":445,"522":446,"524":447,"525":448,"526":449,"527":450,"528":451,"529":452,"530":453,"533":454,"534":455,"535":456,"536":457,"537":458,"538":459,"539":460,"540":461,"541":462,"542":463,"543":464,"545":465,"546":466,"547":467,"548":468,"549":469,"550":470,"551":471,"552":472,"553":473,"555":474,"556":475,"557":476,"558":477,"561":478,"562":479,"563":480,"564":481,"565":482,"566":483,"567":484,"568":485,"569":486,"570":487,"571":488,"572":489,"573":490,"574":491,"575":492,"576":493,"577":494,"578":495,"579":496,"580":497,"581":498,"582":499,"583":500,"584":501,"585":502,"586":503,"587":504,"588":505,"589":506,"590":507,"591":508,"592":509,"593":510,"597":511,"598":512,"599":513,"600":514,"601":515,"602":516,"603":517,"604":518,"605":519,"606":520,"607":521,"608":522,"609":523,"610":524,"611":525,"612":526,"613":527,"614":528,"615":529,"616":530,"617":531,"618":532,"619":533,"620":534,"621":535,"622":536,"623":537,"624":538,"625":539,"626":540,"631":541,"632":542,"633":543,"634":544,"635":545,"636":546,"637":547,"638":548,"640":549,"641":550,"642":551,"643":552,"644":553,"645":554,"646":555,"647":556,"648":557,"649":558,"650":559,"651":560,"652":561,"653":562,"654":563,"655":564,"656":565,"657":566,"658":567,"659":568,"660":569,"661":570,"662":571,"663":572,"664":573,"665":574,"667":575,"668":576,"669":577,"671":578,"672":579,"673":580,"674":581,"675":582,"676":583,"677":584,"678":585,"679":586,"680":587,"681":588,"682":589,"683":590,"684":591,"685":592,"686":593,"687":594,"688":595,"689":596,"690":597,"691":598,"692":599,"693":600,"694":601,"695":602,"696":603,"697":604,"698":605,"699":606,"700":607,"701":608,"702":609,"703":610,"704":611,"707":612,"708":613,"709":614,"710":615,"711":616,"712":617,"713":618,"714":619,"715":620,"716":621,"717":622,"718":623,"719":624,"720":625,"721":626,"722":627,"723":628,"724":629,"725":630,"726":631,"727":632,"728":633,"729":634,"730":635,"731":636,"732":637,"733":638,"734":639,"737":640,"738":641,"739":642,"740":643,"741":644,"742":645,"743":646,"744":647,"745":648,"746":649,"747":650,"748":651,"749":652,"750":653,"2":654,"4":655,"6":656,"15":657,"16":658,"17":659,"18":660,"20":661,"28":662,"31":663,"38":664,"48":665,"57":666,"67":667,"72":668,"78":669,"82":670,"84":671,"98":672,"99":673,"101":674,"106":675,"107":676,"115":677,"118":678,"119":679,"127":680,"128":681,"133":682,"149":683,"163":684,"167":685,"175":686,"177":687,"184":688,"187":689,"189":690,"193":691,"199":692,"208":693,"213":694,"216":695,"218":696,"226":697,"231":698,"233":699,"234":700,"242":701,"243":702,"258":703,"260":704,"265":705,"268":706,"272":707,"275":708,"285":709,"287":710,"289":711,"294":712,"296":713,"316":714,"327":715,"347":716,"383":717,"401":718,"421":719,"446":720,"458":721,"465":722,"478":723,"479":724,"480":725,"492":726,"493":727,"507":728,"508":729,"523":730,"531":731,"532":732,"544":733,"554":734,"559":735,"560":736,"594":737,"595":738,"596":739,"627":740,"628":741,"629":742,"630":743,"639":744,"666":745,"670":746,"705":747,"706":748,"735":749,"736":750}},"xmvkq62d4":{"k":"cellmus_infas_l1_v1","c":"ans","m":"xmvkq62d4","p":"S","d":526,"x":{"AC1-01":0,"AC1-02":1,"AC1-08":2,"AC1-09":3,"AC1-10":4,"AC1-12":5,"AC1-13":6,"AC1-15":7,"AC2-02":8,"AC2-03":9,"AC2-04":10,"AC2-08":11,"AC2-10":12,"AC2-11":13,"AC2-12":14,"AC2-13":15,"AC3-03":16,"AC3-05":17,"AC3-06":18,"AC3-08":19,"AC3-09":20,"AC3-10":21,"AC3-11":22,"AC3-12":23,"AC3-14":24,"AC3-17":25,"AC3-18":26,"AC3-19":27,"AC3-20":28,"AC3-22":29,"AC4-03":30,"AC4-05":31,"AC4-06":32,"AC4-07":33,"AC4-08":34,"AC4-09":35,"AC4-10":36,"AC4-12":37,"AC5-03":38,"AC5-04":39,"AC5-05":40,"AC5-06":41,"AC5-12":42,"AC5-13":43,"AC5-14":44,"AC6-02":45,"AC6-03":46,"AC6-04":47,"AC6-05":48,"AC6-06":49,"AC6-09":50,"AC6-10":51,"AC6-11":52,"AC6-12":53,"AC6-13":54,"AC6-15":55,"AC6-16":56,"AC7-01":57,"AC7-02":58,"AC7-03":59,"AC7-04":60,"AC7-05":61,"AC7-08":62,"AC7-11":63,"AC7-13":64,"AC7-14":65,"AC7-16":66,"AH1-02":67,"AH1-03":68,"AH1-04":69,"AH1-05":70,"AH1-06":71,"AH1-08":72,"AH2-02":73,"AH2-03":74,"AH2-10":75,"AH2-11":76,"AH2-13":77,"AH2-14":78,"AH2-15":79,"AH3-04":80,"AH3-05":81,"AH3-06":82,"AH3-07":83,"AH3-09":84,"AH3-10":85,"AH3-11":86,"AH3-12":87,"AH3-13":88,"AH3-14":89,"AH4-01":90,"AH4-02":91,"AH4-06":92,"AH4-08":93,"AH4-10":94,"AH4-14":95,"AH5-04":96,"AH5-06":97,"AH5-07":98,"AH5-09":99,"AH5-14":100,"AH6-02":101,"AH6-03":102,"AH6-04":103,"AH6-06":104,"AH6-07":105,"AH6-08":106,"AH6-11":107,"AH6-12":108,"AH6-16":109,"AH6-18":110,"AH7-01":111,"AH7-03":112,"AH7-05":113,"AH7-06":114,"AH7-07":115,"AH7-08":116,"N001":117,"N002":118,"N003":119,"N004":120,"N005":121,"N006":122,"N007":123,"N008":124,"N009":125,"N011":126,"N012":127,"N013":128,"N014":129,"N015":130,"N016":131,"N017":132,"N018":133,"N019":134,"N020":135,"N021":136,"N023":137,"N024":138,"N025":139,"N026":140,"N027":141,"N028":142,"N029":143,"N030":144,"N031":145,"N032":146,"N033":147,"N034":148,"N035":149,"N036":150,"N039":151,"N040":152,"N041":153,"N042":154,"N043":155,"N044":156,"N045":157,"N046":158,"N047":159,"N048":160,"N049":161,"N050":162,"N051":163,"N052":164,"N053":165,"N054":166,"N055":167,"N056":168,"N057":169,"N058":170,"N059":171,"N060":172,"N061":173,"N062":174,"N063":175,"N064":176,"N065":177,"N066":178,"N067":179,"N068":180,"N070":181,"N071":182,"N072":183,"N073":184,"N074":185,"N075":186,"N076":187,"N077":188,"N078":189,"N079":190,"N080":191,"N081":192,"N082":193,"N083":194,"N085":195,"N086":196,"N087":197,"N088":198,"N089":199,"N090":200,"N091":201,"N092":202,"N093":203,"N094":204,"N095":205,"N096":206,"N097":207,"N098":208,"N099":209,"N100":210,"N101":211,"N102":212,"N103":213,"N104":214,"N105":215,"N106":216,"N107":217,"N108":218,"N109":219,"N110":220,"N111":221,"N112":222,"N113":223,"N114":224,"N115":225,"N116":226,"N117":227,"N118":228,"N119":229,"N120":230,"N121":231,"N122":232,"N123":233,"N124":234,"N125":235,"N126":236,"N127":237,"N128":238,"N129":239,"N131":240,"N132":241,"N133":242,"N134":243,"N135":244,"N136":245,"N137":246,"N138":247,"N139":248,"N140":249,"N141":250,"N143":251,"N144":252,"N145":253,"N146":254,"N147":255,"N148":256,"N149":257,"N150":258,"N151":259,"N152":260,"N153":261,"N155":262,"N156":263,"N157":264,"N158":265,"N159":266,"N160":267,"N161":268,"N162":269,"N163":270,"N164":271,"N165":272,"N166":273,"N167":274,"N168":275,"N169":276,"N171":277,"N172":278,"N173":279,"N174":280,"N176":281,"N177":282,"N178":283,"N179":284,"N180":285,"N181":286,"N182":287,"N183":288,"N184":289,"N185":290,"N186":291,"N187":292,"N188":293,"N189":294,"N190":295,"N192":296,"N193":297,"N194":298,"N195":299,"N196":300,"N198":301,"N199":302,"N200":303,"N201":304,"N202":305,"N203":306,"N204":307,"N206":308,"N207":309,"N209":310,"N210":311,"N211":312,"N212":313,"N214":314,"N215":315,"N216":316,"N217":317,"N218":318,"N219":319,"N220":320,"N221":321,"N222":322,"N223":323,"N224":324,"N226":325,"N227":326,"N228":327,"N229":328,"N230":329,"N231":330,"N232":331,"N233":332,"N234":333,"N235":334,"N236":335,"N237":336,"N239":337,"N242":338,"N243":339,"N244":340,"N247":341,"N248":342,"N249":343,"N251":344,"N252":345,"N253":346,"N254":347,"N256":348,"N257":349,"N258":350,"N259":351,"N260":352,"N261":353,"N262":354,"N263":355,"N264":356,"N265":357,"N267":358,"N268":359,"N269":360,"N270":361,"N271":362,"N272":363,"N273":364,"N274":365,"N276":366,"N277":367,"N278":368,"N279":369,"N281":370,"N282":371,"N283":372,"N284":373,"N287":374,"N288":375,"N291":376,"N292":377,"N293":378,"N294":379,"N295":380,"N298":381,"N299":382,"N300":383,"N301":384,"N302":385,"N304":386,"N305":387,"N306":388,"N307":389,"N308":390,"N309":391,"N310":392,"N311":393,"N312":394,"N313":395,"N315":396,"N316":397,"N318":398,"N319":399,"N320":400,"N321":401,"N324":402,"N326":403,"N327":404,"N329":405,"N330":406,"N331":407,"N332":408,"N333":409,"N334":410,"N335":411,"N337":412,"N338":413,"N339":414,"N340":415,"N341":416,"N342":417,"N344":418,"N345":419,"N346":420,"N347":421,"N348":422,"N349":423,"N350":424,"N351":425,"N352":426,"N354":427,"N355":428,"N357":429,"N358":430,"N359":431,"N360":432,"N362":433,"N363":434,"N364":435,"N365":436,"N368":437,"N369":438,"N371":439,"N372":440,"N373":441,"N374":442,"N376":443,"N377":444,"N379":445,"N380":446,"N381":447,"N383":448,"N385":449,"N387":450,"N388":451,"N390":452,"N392":453,"N393":454,"N394":455,"N396":456,"N397":457,"N398":458,"N399":459,"N401":460,"N402":461,"N403":462,"N404":463,"N406":464,"N407":465,"N410":466,"N411":467,"N414":468,"N415":469,"N416":470,"N418":471,"N420":472,"N421":473,"N422":474,"N423":475,"N424":476,"N426":477,"N428":478,"N429":479,"N432":480,"N433":481,"N435":482,"N436":483,"N438":484,"N440":485,"N443":486,"N444":487,"N445":488,"N446":489,"N447":490,"N449":491,"N450":492,"N451":493,"N453":494,"N454":495,"N455":496,"N457":497,"N458":498,"N460":499,"N461":500,"N462":501,"N463":502,"N464":503,"N467":504,"N468":505,"N469":506,"N470":507,"N471":508,"N472":509,"N473":510,"N474":511,"N475":512,"N476":513,"N477":514,"N478":515,"N479":516,"N480":517,"N481":518,"N482":519,"N483":520,"N484":521,"N485":522,"N486":523,"N487":524,"N488":525,"N489":526,"AC1-03":625,"AC1-04":626,"AC1-05":627,"AC1-06":628,"AC1-07":629,"AC1-11":630,"AC1-14":631,"AC1-16":632,"AC2-01":633,"AC2-05":634,"AC2-06":635,"AC2-07":636,"AC2-14":637,"AC3-01":638,"AC3-02":639,"AC3-04":640,"AC3-07":641,"AC3-13":642,"AC3-15":643,"AC3-16":644,"AC3-21":645,"AC4-01":646,"AC4-02":647,"AC4-04":648,"AC4-11":649,"AC5-01":650,"AC5-02":651,"AC5-07":652,"AC5-08":653,"AC5-09":654,"AC5-10":655,"AC5-11":656,"AC6-01":657,"AC6-07":658,"AC6-08":659,"AC7-06":660,"AC7-07":661,"AC7-09":662,"AC7-10":663,"AC7-12":664,"AC7-15":665,"AH1-01":666,"AH1-07":667,"AH2-01":668,"AH2-04":669,"AH2-05":670,"AH2-06":671,"AH2-07":672,"AH2-08":673,"AH2-09":674,"AH2-12":675,"AH2-16":676,"AH3-01":677,"AH3-02":678,"AH3-03":679,"AH3-08":680,"AH4-03":681,"AH4-04":682,"AH4-05":683,"AH4-07":684,"AH4-09":685,"AH4-11":686,"AH4-13":687,"AH5-01":688,"AH5-02":689,"AH5-03":690,"AH5-05":691,"AH5-08":692,"AH5-10":693,"AH5-11":694,"AH5-12":695,"AH5-13":696,"AH6-01":697,"AH6-05":698,"AH6-09":699,"AH6-10":700,"AH6-13":701,"AH6-14":702,"AH6-15":703,"AH6-17":704,"AH7-02":705,"AH7-04":706,"N010":707,"N022":708,"N037":709,"N038":710,"N069":711,"N084":712,"N130":713,"N142":714,"N154":715,"N170":716,"N175":717,"N191":718,"N197":719,"N205":720,"N208":721,"N213":722,"N225":723,"N238":724,"N240":725,"N241":726,"N245":727,"N246":728,"N250":729,"N255":730,"N266":731,"N275":732,"N280":733,"N285":734,"N286":735,"N289":736,"N290":737,"N296":738,"N297":739,"N303":740,"N314":741,"N317":742,"N322":743,"N323":744,"N325":745,"N328":746,"N336":747,"N343":748,"N353":749,"N356":750,"N361":751,"N366":752,"N367":753,"N370":754,"N375":755,"N378":756,"N382":757,"N384":758,"N386":759,"N389":760,"N391":761,"N395":762,"N400":763,"N405":764,"N408":765,"N409":766,"N412":767,"N413":768,"N417":769,"N419":770,"N425":771,"N427":772,"N430":773,"N431":774,"N434":775,"N437":776,"N439":777,"N441":778,"N442":779,"N448":780,"N452":781,"N456":782,"N459":783,"N465":784,"N466":785}},"xmvkq66ok":{"k":"sp360_noufe_v1","c":"ans","m":"xmvkq66ok","p":"","d":0,"x":{}},"xmvm9jr75":{"k":"ophtalmoL3_progress_v1","c":"qs","m":"xmvm9jr75","p":"","d":-39,"x":{"0":0,"1":1,"2":2,"3":3,"4":4,"6":5,"7":6,"8":7,"9":8,"10":9,"12":10,"13":11,"14":12,"15":13,"17":14,"18":15,"19":16,"20":17,"21":18,"22":19,"23":20,"24":21,"25":22,"26":23,"27":24,"28":25,"29":26,"30":27,"32":28,"33":29,"35":30,"36":31,"37":32,"38":33,"40":34,"41":35,"42":36,"43":37,"44":38,"45":39,"46":40,"47":41,"48":42,"49":43,"50":44,"51":45,"52":46,"54":47,"55":48,"56":49,"58":50,"59":51,"60":52,"61":53,"62":54,"63":55,"64":56,"65":57,"67":58,"68":59,"69":60,"70":61,"71":62,"72":63,"73":64,"74":65,"75":66,"76":67,"77":68,"79":69,"80":70,"81":71,"82":72,"84":73,"85":74,"87":75,"88":76,"89":77,"90":78,"91":79,"93":80,"94":81,"95":82,"96":83,"97":84,"99":85,"101":86,"102":87,"104":88,"105":89,"106":90,"107":91,"108":92,"109":93,"110":94,"112":95,"113":96,"114":97,"115":98,"116":99,"117":100,"118":101,"119":102,"120":103,"121":104,"122":105,"123":106,"125":107,"127":108,"128":109,"129":110,"130":111,"131":112,"132":113,"133":114,"134":115,"135":116,"136":117,"137":118,"138":119,"139":120,"140":121,"141":122,"143":123,"144":124,"145":125,"146":126,"147":127,"148":128,"150":129,"151":130,"152":131,"155":132,"156":133,"158":134,"159":135,"160":136,"161":137,"162":138,"164":139,"165":140,"166":141,"168":142,"169":143,"171":144,"172":145,"173":146,"174":147,"175":148,"179":149,"181":150,"182":151,"183":152,"184":153,"185":154,"186":155,"188":156,"189":157,"190":158,"191":159,"192":160,"194":161,"195":162,"197":163,"198":164,"199":165,"201":166,"202":167,"203":168,"204":169,"205":170,"206":171,"207":172,"208":173,"209":174,"211":175,"212":176,"213":177,"214":178,"215":179,"216":180,"218":181,"219":182,"220":183,"221":184,"223":185,"246":206,"247":207,"248":208,"249":209,"250":210,"252":211,"253":212,"254":213,"255":214,"256":215,"257":216,"258":217,"259":218,"260":219,"262":220,"263":221,"264":222,"266":223,"268":224,"270":225,"271":226,"272":227,"273":228,"275":229,"276":230,"277":231,"278":232,"280":233,"281":234,"282":235,"283":236,"285":237,"286":238,"287":239,"288":240,"290":241,"291":242,"292":243,"293":244,"294":245,"295":246,"296":247,"5":248,"11":249,"16":250,"31":251,"34":252,"39":253,"53":254,"57":255,"66":256,"78":257,"83":258,"86":259,"92":260,"98":261,"100":262,"103":263,"111":264,"124":265,"126":266,"142":267,"149":268,"153":269,"154":270,"157":271,"163":272,"167":273,"170":274,"176":275,"177":276,"178":277,"180":278,"187":279,"193":280,"196":281,"200":282,"210":283,"217":284,"222":285,"224":286,"245":287,"251":288,"261":289,"265":290,"267":291,"269":292,"274":293,"279":294,"284":295,"289":296}}};/* PROGMAP:fin */



/* ---------- CONTENUS AJOUTÉS (skill « ajouter-contenu-revision-infas ») : source/master/ajouts/<id>.json → bloc app-xdata-ajout-<id>
   Chaque contenu ajouté se déclare lui-même, sans toucher à la configuration de l'auteur ni aux données d'origine :
   mat (fiche de la matière : titre, emoji, couleur, src = appli complète app-src-<id>, de, pont = couleurs du pont),
   suit (matière dont il reprend filière, années et accès Gratuit / Premium tant qu'il n'a pas de règle propre),
   groupes ([{g:groupe, apres:matière | pos:'debut'}]), accueil (carte sur l'accueil), cours (bouton sur la page de ce cours),
   ouvrir:'appli' (la tuile ouvre directement l'appli), corriges ({identifiant de question: corrigé officiel d'origine}). */
function ajouts(){return Object.keys(XD).filter(k=>k.startsWith('ajout-')).map(k=>XD[k]).filter(a=>a&&a.mat&&a.mat.id)}
function ajOf(mid){const a=XD['ajout-'+mid];return a&&a.mat?a:null}
function ajSuit(mid){const a=ajOf(mid);return a&&a.suit&&a.suit!==mid?a.suit:null}
const _applyContentAj=applyContent;applyContent=function(){const add=[];ajouts().forEach(a=>{const c=E.content=E.content||{};c.newMat=c.newMat||[];if(c.newMat.some(m=>m.id===a.mat.id)||(DATA0.mat||[]).some(m=>m.id===a.mat.id))return;add.push(a.mat.id);c.newMat.push(Object.assign({niv:'L1',fil:[],ch:[]},clone(a.mat),{aj:1,ajG:((a.groupes||[])[0]||{}).g||''}))});
 try{_applyContentAj.apply(this,arguments)}finally{if(add.length&&E.content&&E.content.newMat)E.content.newMat=E.content.newMat.filter(m=>!(m.aj&&add.includes(m.id)))}
 ajouts().forEach(a=>{const m=MATI[a.mat.id],su=a.suit&&MATI[a.suit];if(!m||!su)return;const ov=((E.content||{}).mat||{})[m.id]||{};if(!a.mat.fil&&!ov.fil)m.fil=clone(su.fil||[]);if(!a.mat.niv&&!a.mat.nivs&&!ov.nivs&&!ov.niv){m.niv=su.niv;if(su.nivs)m.nivs=clone(su.nivs)}})};
const _groupsAj=groups;groups=function(){const G=_groupsAj.apply(this,arguments);ajouts().forEach(a=>{const id=a.mat.id;if(!MATI[id])return;
  G.forEach(g=>{if(g.id==='_autres')g.subs.forEach(s=>s.mats=s.mats.filter(x=>x!==id))});
  (a.groupes||[]).forEach(p=>{const g=G.find(x=>x.id===p.g);if(!g||g.subs.some(s=>s.mats.includes(id)))return;const sub={id:'aj-'+id,n:p.n||'',mats:[id]};let i=g.subs.length;
   if(p.apres){const j=g.subs.findIndex(s=>s.mats.includes(p.apres));if(j>=0)i=j+1}else if(p.pos==='debut')i=0;g.subs.splice(i,0,sub)})});
 return G.filter(g=>g.id!=='_autres'||g.subs.some(s=>s.mats.length))};
/* filet de sécurité : si la fiche d'un contenu ajouté arrive après le calcul des matières (mise à jour de l'appli,
   cache hors ligne, chargement tardif), on recalcule une fois pour qu'il apparaisse sans attendre un nouveau démarrage */
function ajVerifier(){try{if(!MAT||!E)return;if(ajouts().some(a=>!MATI[a.mat.id])){recalc();if(typeof render==='function'&&typeof VIEW!=='undefined')render()}}catch(e){}}
const _regXAj=regX;regX=function(id,x){_regXAj.apply(this,arguments);if(String(id).startsWith('ajout-')&&typeof MAT!=='undefined'&&MAT)setTimeout(ajVerifier,0)};
window.addEventListener('load',()=>setTimeout(ajVerifier,50));document.addEventListener('visibilitychange',()=>{if(!document.hidden)ajVerifier()});
/* la tuile d'un contenu « appli » ouvre directement l'appli */
const _openMatAj=openMat;openMat=function(id){const a=ajOf(id);if(a&&a.ouvrir==='appli'&&MATI[id]&&MATI[id].src){if(typeof RIC!=='undefined'&&RIC.hidden&&RIC.hidden('matiere:'+id)){toast(Tx('aj.off','Ce contenu n’est pas disponible.'));return}return openDE(id)}return _openMatAj.apply(this,arguments)};
/* bouton sur la page du cours choisi */
const _ficheAj=ficheLinks;ficheLinks=function(mid){const out=_ficheAj.apply(this,arguments);ajouts().forEach(a=>{const m=MATI[a.mat.id];if(a.cours!==mid||!m)return;if(typeof RIC!=='undefined'&&RIC.hidden&&RIC.hidden('matiere:'+m.id))return;
  out.push(actBtn(`openMat('${jsq(m.id)}')`,'star',m.emo||'✍️',esc(a.bouton||m.title),esc(a.boutonSous||m.sub||'')))});return out};
/* carte sur l'accueil */
B('home.ajouts','Contenus ajoutés (accueil)',()=>{const mine=new Set(myMats().map(m=>m.id));const L=ajouts().filter(a=>a.accueil&&MATI[a.mat.id]&&mine.has(a.mat.id)&&!(typeof RIC!=='undefined'&&RIC.hidden&&RIC.hidden('matiere:'+a.mat.id)));if(!L.length)return'';
  return `<div class="card sf"><h3>${T('aj.h','✨ À découvrir')}</h3>${L.map(a=>{const m=MATI[a.mat.id];return `<div class="li" onclick="openMat('${jsq(m.id)}')"><span class="em">${esc(m.emo||'✍️')}</span><span class="tx"><b>${esc(m.title)}</b><small>${esc(a.boutonSous||m.sub||'')}</small></span><span class="go">›</span></div>`}).join('')}</div>`});
(function(){const H=SCREENS.home.blocks;if(!H.includes('home.ajouts')){const i=H.indexOf('home.mat');H.splice(i<0?H.length:i,0,'home.ajouts')}})();
const _layoutOfAj=layoutOf;layoutOf=function(sc){const L=_layoutOfAj(sc);if(sc!=='home'||!Array.isArray(L)||L.some(b=>b.id==='home.ajouts'))return L;const C=L.slice(),i=C.findIndex(b=>b.id==='home.mat');C.splice(i<0?C.length:i,0,{id:'home.ajouts',inst:'home.ajouts'});return C};
/* liste « Mes matières » : une appli ajoutée n'a pas de questions natives ; on affiche son résumé au lieu de « 0 questions » */
const _matListAj=BLK['matieres.list'].html;BLK['matieres.list'].html=function(){let h=_matListAj.apply(this,arguments);ajouts().forEach(a=>{const m=MATI[a.mat.id];if(!m||!a.resume)return;
  const re=new RegExp("(openMat\\('"+a.mat.id.replace(/[^\w-]/g,'')+"'\\)\"[\\s\\S]*?<small>)[\\s\\S]*?(</small>)",'g');h=h.replace(re,(x,p1,p2)=>p1+esc((m.fil||[]).join(' · ')+' · '+(typeof nivLbl==='function'?nivLbl(m):m.niv)+' · '+a.resume)+p2)});return h};
/* corrigé officiel d'origine, affiché sous l'explication de la question correspondante */
function ajCorrige(qid){if(!qid)return'';for(const a of ajouts()){const t=a.corriges&&a.corriges[qid];if(t)return t}return''}
const _extrasAj=extrasHTML;extrasHTML=function(q){const h=_extrasAj.apply(this,arguments),t=ajCorrige(q&&q.id);if(!t)return h;
 const row=`<div class="xrow x-co"><div class="xh">📄 ${esc(Tx('aj.co','Corrigé officiel (texte de l’examen)'))}</div><div style="white-space:pre-line">${esc(t)}</div></div>`;return h?h.replace(/<\/div>$/,row+'</div>'):`<div class="xbox">${row}</div>`};

/* ======================= RI CLOUD · liaison avec le tableau de bord (Supabase) =======================
   Créé par Fofana Mohamed · INFAS
   - lit les règles Gratuit / Premium / Masqué, les offres et les annonces publiées par le tableau de bord ;
   - verrouille le contenu Premium (verrou visuel tant que les comptes élèves n'existent pas) ;
   - envoie des statistiques d'usage ANONYMES (appareil tiré au hasard, filière, année) et les signalements ;
   - fonctionne hors ligne : dernières règles gardées sur le téléphone, envois mis en file d'attente.
   Inactif dans le Studio (EDITMODE). Clé publique uniquement : la sécurité est assurée par la base. */
const RIC={
 // Auth et API métier doivent viser le même projet (ne jamais envoyer un jeton au précédent).
 url:window.RI_AUTH_CONFIG.url,
 key:window.RI_AUTH_CONFIG.key,
 CK:'ri_cloud_v1',QK:'ri_cloud_q',DK:'ri_device_id',VK:'ri_cloud_vu',
 cfg:null,ready:false,busy:false
};
(function(){
 const prive=k=>/^ri_(?:cloud_(?:q$|rq$|pay$|statut$|vu$|open$)|compo_|inst_sig$|pay_tel$|wave_attente$|rep_vus$|tps$|ch[vq]$|essai_fait$|of_)/.test(k);
 const publicKey=k=>k===RIC.CK?'ri-config:'+new URL(RIC.url).hostname:k;
 const LS={get(k,d){try{if(prive(k))return RICloud.store.get(k,d);const v=localStorage.getItem(publicKey(k));return v==null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{if(prive(k)){RICloud.store.set(k,v);return}localStorage.setItem(publicKey(k),JSON.stringify(v))}catch(e){}}};
 RIC.LS=LS;
 RIC.cfg=LS.get(RIC.CK,null)||{regles:{},defaut:'gratuit',version:0,plans:[],annonces:[],t:0};
 RIC.TTL=3*3600e3;
 function device(){let d=LS.get(RIC.DK,'');if(!d){d='dev-'+(window.crypto&&crypto.randomUUID?crypto.randomUUID():Math.random().toString(36).slice(2)+Date.now().toString(36));LS.set(RIC.DK,d)}return d}
 RIC.device=device;
 const H=()=>({apikey:RIC.key,'Content-Type':'application/json'});
 /* 30/11/2026 : Supabase restreint (quota dépassé, réponse 402) : plus aucun envoi ni lecture pendant 1 h ; les statistiques attendent sur le téléphone */
 RIC.P402='ri_cloud_402';RIC.pause=()=>Date.now()-LS.get(RIC.P402,0)<3600e3;const vu402=r=>{if(r&&r.status===402)LS.set(RIC.P402,Date.now());return r};
 if(!window.__riF402){window.__riF402=1;const _f=window.fetch.bind(window);   /* tous les appels Supabase de l'appli (sauf les compos) : en pause 1 h après un 402 (réponse 402 locale, sans réseau) */
  window.fetch=function(u,o){const a=typeof u==='string'?u:(u&&u.url)||'';if(!RIC.url||a.indexOf(RIC.url)!==0)return _f(u,o);
   if(RIC.pause()&&a.indexOf('/rpc/compo_')<0)return Promise.resolve(new Response('{"message":"Supabase en pause (quota)"}',{status:402,headers:{'Content-Type':'application/json'}}));return _f(u,o).then(vu402)}}
 async function get(path){const r=vu402(await fetch(RIC.url+'/rest/v1/'+path,{headers:H(),cache:'no-store'}));if(!r.ok)throw new Error(r.status+' '+path);return r.json()}
 async function post(table,rows,owner){if(!['events','reports'].includes(table))throw new Error('Table non autorisée');await RICloud.request('/rest/v1/'+table,{body:rows,headers:{Prefer:'return=minimal'},owner});return true}
 RIC.post=post;

 /* ---------- règles d'accès ---------- */
 async function refresh(force,quiet){
  if(RIC.busy||RIC.pause())return;if(!force&&Date.now()-(RIC.cfg.t||0)<RIC.TTL)return;   /* 29/11/2026 (egress Supabase) : réglages (accès, offres, annonces) gardés sur le téléphone 3 h, même après fermeture de l'appli */
  if(!navigator.onLine)return;RIC.busy=true;
  try{
   const [rules,sets,plans,ann]=await Promise.all([
    get('access_rules?select=cle,acces,quota_gratuit'),
    get('app_settings?select=cle,valeur&cle=in.(public.access,public.paiement)'),
    get('plans?select=id,nom,jours,prix_xof&order=jours.asc'),
    get('announcements?select=id,titre,texte,couleur,du,au,cible,position')]);
   const regles={};rules.forEach(r=>{regles[r.cle]=r.quota_gratuit==null?{acces:r.acces}:{acces:r.acces,quotaGratuit:r.quota_gratuit}});
   const sv=k=>{const x=sets.find(r=>r.cle===k);return(x&&x.valeur)||{}};const pa=sv('public.access'),pay=sv('public.paiement');
   const old=JSON.stringify(RIC.cfg.regles)+RIC.cfg.defaut+JSON.stringify(RIC.cfg.annonces)+JSON.stringify(RIC.cfg.questions||{})+JSON.stringify(RIC.cfg.promo||null)+JSON.stringify(RIC.cfg.offres||null)+JSON.stringify(RIC.cfg.contact||null);
   let google=false;try{const r=await fetch(RIC.url+'/auth/v1/settings',{headers:H(),cache:'no-store'});if(r.ok){const j=await r.json();google=!!(j.external&&j.external.google)}}catch(e){}
   RIC.cfg={regles,defaut:pa.defaut==='premium'?'premium':'gratuit',version:pa.version||0,questions:(pa.questions&&typeof pa.questions==='object')?pa.questions:{},plusapp:(pa.plusapp&&typeof pa.plusapp==='object')?pa.plusapp:{},plans,annonces:ann,google,paiement:pay,promo:(pa.promo&&typeof pa.promo==='object')?pa.promo:null,fincorr:(pa.fincorr&&typeof pa.fincorr==='object')?pa.fincorr:{},nosig:(pa.nosig&&typeof pa.nosig==='object')?pa.nosig:{},offres:(pa.offres&&typeof pa.offres==='object')?pa.offres:null,contact:(pa.contact&&typeof pa.contact==='object')?pa.contact:null,countdownAux:(pa.countdownAux&&typeof pa.countdownAux==='object'&&/^\d{4}-\d\d-\d\d$/.test(pa.countdownAux.d||''))?pa.countdownAux:null,t:Date.now()};
   LS.set(RIC.CK,RIC.cfg);RIC.ready=true;
   if(old!==JSON.stringify(regles)+RIC.cfg.defaut+JSON.stringify(ann)+JSON.stringify(RIC.cfg.questions)+JSON.stringify(RIC.cfg.promo||null)+JSON.stringify(RIC.cfg.offres||null)+JSON.stringify(RIC.cfg.contact||null)+JSON.stringify(RIC.cfg.countdownAux||null)&&typeof render==='function'&&!EDITMODE&&!quiet)render();
  }catch(e){console.warn('RI cloud : règles non mises à jour',e)}
  RIC.busy=false;flush()}
 RIC.refresh=refresh;

 /* Premium : pas encore de comptes élèves (phase 3). Interrupteur de test réservé à l'auteur : RIC.testPremium(true) */
 RIC.isPremium=()=>{if(window.RIAccess)return window.RIAccess.allowed();if(window.PORTAIL_EDITOR&&LS.get('ri_test_premium',0)===1)return true;const s=RIC.statut;return!!(RIC.session&&s&&s.statut!=='bloque'&&s.premium_fin&&new Date(s.premium_fin)>new Date())};
 RIC.testPremium=on=>{LS.set('ri_test_premium',on?1:0);render();toast(on?'Test : affichage Premium':'Test : affichage gratuit')};
 /* Inactif dans le Studio (mode édition) et dans le fichier maître de l'auteur, sauf test explicite :
    ouvrir le fichier avec ?cloud=test l'active, ?cloud=off le désactive. Les élèves (version publiée, sans éditeur) l'ont toujours. */
 try{const m=String(location.search).match(/[?&]cloud=(test|off)/);if(m){if(m[1]==='test')LS.set('ri_cloud_test',1);else localStorage.removeItem('ri_cloud_test')}}catch(e){}
 RIC.off=()=>(typeof EDITMODE!=='undefined'&&EDITMODE)||(!!window.PORTAIL_EDITOR&&LS.get('ri_cloud_test',0)!==1);

 function grpOf(mid){try{for(const g of groups())for(const s of g.subs)if(s.mats.includes(mid))return g.id}catch(e){}return null}
 function baseRule(){const R=RIC.cfg.regles;if(S&&S.fil&&S.niv){const k='niveau:'+filBase(S.fil)+'-'+S.niv;if(R[k])return R[k].acces}return RIC.cfg.defaut}
 function matRule(mid){const R=RIC.cfg.regles;if(R['matiere:'+mid])return R['matiere:'+mid].acces;const aj=typeof ajOf==='function'&&ajOf(mid);if(aj&&aj.acces)return aj.acces;const su=typeof ajSuit==='function'&&ajSuit(mid);if(su)return matRule(su);const g=grpOf(mid);if(g&&R['rubrique:'+g])return R['rubrique:'+g].acces;return baseRule()}
 function quota(mid){const R=RIC.cfg.regles,r=R['matiere:'+mid];if(r&&r.quotaGratuit!=null)return r.quotaGratuit;const su=!r&&typeof ajSuit==='function'&&ajSuit(mid);if(su)return quota(su);const g=grpOf(mid),rg=g&&R['rubrique:'+g];if(rg&&rg.quotaGratuit!=null)return rg.quotaGratuit;return 0}
 /* effective('matiere:vih/sujet:3') → 'gratuit' | 'premium' | 'masque' (la règle la plus précise l'emporte) */
 function effective(key){const R=RIC.cfg.regles;
  if(R[key])return R[key].acces;
  if(key.startsWith('fonction:'))return baseRule();
  const m=key.match(/^matiere:([^/]+)(?:\/(.+))?$/);if(!m)return baseRule();
  const mid=m[1],sub=m[2];const mr=matRule(mid);
  if(sub&&/^sujet:\d+$/.test(sub)){if(mr==='premium'&&+sub.slice(6)<=quota(mid))return 'gratuit';return mr}
  return mr}
 RIC.effective=effective;
 RIC.can=key=>{if(RIC.off())return true;const e=effective(key);if(e==='gratuit')return true;if(e==='masque')return false;return RIC.isPremium()};
 RIC.hidden=key=>!RIC.off()&&effective(key)==='masque';

 /* index question → numéro de sujet (1, 2, 3…) */
 const SIX={};
 function sujetNo(qid){const q=QI[qid];if(!q)return 0;const mid=q.m;if(!SIX[mid]){SIX[mid]={};sujets(mid).forEach((L,k)=>L.forEach(id=>SIX[mid][id]=k+1))}return SIX[mid][qid]||0}
 RIC.qOk=qid=>{const q=QI[qid];if(!q)return true;return RIC.can('matiere:'+q.m+'/sujet:'+sujetNo(qid))};

 /* ---------- statistiques anonymes ---------- */
 function track(nom,props){if(RIC.off())return;try{const q=LS.get(RIC.QK,[]);q.push({nom,appareil:device(),props:Object.assign({fil:S&&S.fil||'',niv:S&&S.niv||''},S&&String(S.name||'').trim()?{nom:String(S.name).trim().slice(0,60)}:{},props||{}),created_at:new Date().toISOString()});LS.set(RIC.QK,garderFile(q));flush(!ST_LEGERES[nom])}catch(e){}}
 RIC.track=track;
 /* arrivée depuis le site vitrine revisioninfas.org (liens …?src=vitrine&via=…) : un événement « arrivee_vitrine », puis l'adresse est nettoyée */
 (function(){try{const u=new URL(location.href);if(u.searchParams.get('src')!=='vitrine')return;
  const via=String(u.searchParams.get('via')||'').slice(0,30);let j='';const P=u.searchParams.get('sujet');
  if(P){try{j=String(JSON.parse(decodeURIComponent(escape(atob(P.replace(/-/g,'+').replace(/_/g,'/'))))).t||'').slice(0,140)}catch(e){}}
  u.searchParams.delete('src');u.searchParams.delete('via');history.replaceState(null,'',u.pathname+u.search+location.hash);
  let n=0;   /* nouveau = téléphone qui n'a pas encore fait l'accueil de l'appli */
  (function w(){if(++n>120)return;if(!window.PORTAIL_READY||typeof S==='undefined'){setTimeout(w,250);return}
   track('arrivee_vitrine',{via,j,nouveau:S&&S.onb?0:1})})()}catch(e){}})();
 let flushing=false;
 /* 04/12/2026 : plus aucune statistique perdue (le tableau de bord ne recevait plus qu'1 quiz terminé sur 5 depuis le 30/11).
    - Seules les statistiques fréquentes (temps, activite…) attendent le lot (30 en attente ou 5 min) ; toutes les autres
      (quiz terminé, signalement, paiement, connexion…) partent tout de suite, avec celles en attente.
    - File du téléphone limitée à 300 : on retire d'abord les plus anciennes statistiques fréquentes, jamais un quiz terminé
      tant qu'il en reste (au-delà de 300 importantes seulement, les plus anciennes).
    - Lot refusé par Supabase (400, 401, 403, 409, 413, 422) : coupé en deux, puis encore en deux…, jusqu'à isoler la seule ligne
      refusée ; seule celle-ci est écartée (plus aucun nom écarté 24 h). Réseau coupé, 402, 408, 429, 5xx : tout est gardé et renvoyé plus tard.
    Adapté au compte RICloud : l'envoi exige un propriétaire connecté — sans compte, les statistiques restent en attente sur l'appareil. */
 const ST_LEGERES={temps:1,activite:1,matiere_ouverte:1,reponse_lue:1,suggestion_vue:1,rappel_vu:1};
 function garderFile(q){if(q.length<=300)return q;let trop=q.length-300;const g=[];
  for(const e of q){if(trop>0&&ST_LEGERES[e.nom]){trop--;continue}g.push(e)}return g.length>300?g.slice(-300):g}
 try{localStorage.removeItem('ri_cloud_ev_refus')}catch(e){}   /* anciens noms écartés 24 h : oubliés */
 const refusDefinitif=m=>/^(400|401|403|404|409|413|422) /.test(m);
 async function envoyerLot(L,refus,owner){const rows=L.map(e=>Object.assign({user_id:null},e));
  try{await post('events',rows,owner);refus.fait+=L.length}catch(e){if(!refusDefinitif(e.message))throw e;
   if(L.length===1){refus.n++;refus.fait++;return}const m=L.length>>1;await envoyerLot(L.slice(0,m),refus,owner);await envoyerLot(L.slice(m),refus,owner)}}
 async function flush(force){const owner=RICloud.uid();if(!owner||flushing||!navigator.onLine||RIC.pause())return;const q=LS.get(RIC.QK,[]);if(!q.length)return;
  const vieux=Date.parse(q[0].created_at)||0;if(force!==true&&q.length<30&&Date.now()-vieux<5*60e3)return;
  flushing=true;const lot=q.slice(0,100),refus={n:0,fait:0};
  try{await envoyerLot(lot,refus,owner);LS.set(RIC.QK,LS.get(RIC.QK,[]).slice(lot.length));if(refus.n)console.warn('RI cloud : '+refus.n+' statistique(s) refusée(s)');if(LS.get(RIC.QK,[]).length>=30)setTimeout(()=>flush(true),2000)}
  catch(e){if(refus.fait)LS.set(RIC.QK,LS.get(RIC.QK,[]).slice(refus.fait));console.warn('RI cloud : statistiques conservées en attente',e.message)}   /* déjà envoyées : retirées (pas de doublon) */
  finally{flushing=false}}
 RIC.flush=flush;
 window.addEventListener('online',()=>{if(!RIC.off()){refresh(false);flush(true)}});
 /* retour dans l'appli (téléphone rallumé, onglet revenu) : relire les réglages Gratuit / Premium du tableau de bord, sans redessiner l'écran en cours */
 document.addEventListener('visibilitychange',()=>{if(RIC.off())return;if(document.visibilityState==='visible')refresh(false,true);else flush(true)});
 setInterval(()=>{if(!RIC.off())flush()},60e3);

 /* ---------- écran « contenu Premium » ---------- */
 function fcfa(n){return new Intl.NumberFormat('fr-FR').format(n)+' FCFA'}
 RIC.paywall=function(key,what){track('offre_vue',{cle:key});let o=$('#ripay');if(o)o.remove();o=document.createElement('div');o.id='ripay';o.className='pmod';
  const c=(E.content&&E.content.commu)||{};const adm=linkOk(c.admin)?c.admin:'';
  const payOk=RIC.payOuvert();
  const P=(RIC.paieVisible()?(RIC.cfg.plans||[]):[]).map(p=>`<div class="li" style="cursor:${payOk?'pointer':'default'}" ${payOk?`onclick="document.getElementById('ripay').remove();RIC.payer('${jsq(p.id)}')"`:''}><span class="em">⭐</span><span class="tx"><b>${esc(p.nom)}</b><small>${p.jours} jours d’accès complet</small></span><b style="white-space:nowrap">${fcfa(p.prix_xof)}</b></div>`).join('');
  o.innerHTML=`<div class="pbox"><h3>🔒 ${esc(what||'Contenu Premium')}</h3><div class="muted small">Ce contenu fait partie de la version Premium de Révision INFAS : tous les sujets, les explications complètes et les applications complètes.</div>${P?`<div style="margin:12px 0">${P}</div>`:''}${payOk?`<div class="muted small">${RIC.session?'Touche un pass pour le payer par Mobile Money (Wave, Orange Money…).':'Pour payer, connecte-toi d’abord à ton compte : ton Premium y sera activé.'}</div>${RIC.session?`<button class="btn coral" style="width:100%;margin-top:10px" onclick="document.getElementById('ripay').remove();RIC.payer()">💳 Payer par Mobile Money</button>`:''}`:!RIC.paieVisible()?`<div class="muted small" style="margin-top:8px">Si tu as reçu un code d’activation, entre-le ici.</div><button class="btn coral" style="width:100%;margin-top:10px" onclick="document.getElementById('ripay').remove();RIC.code()">🎟️ J’ai un code d’activation</button>`:`<div class="muted small">Le paiement Mobile Money dans l’appli arrive bientôt. En attendant, écris à l’administrateur pour obtenir ton accès.${RIC.session?'':' Il l’activera sur ton compte : crée-le ou connecte-toi d’abord.'}</div>`}${RIC.session?'':'<button class="btn coral" style="width:100%;margin-top:10px" onclick="document.getElementById(\'ripay\').remove();RIC.compte()">👤 Me connecter à mon compte</button>'}<div class="row2" style="margin-top:12px">${adm?`<a class="btn coral" href="${esc(adm)}" target="_blank" rel="noopener" style="text-align:center;text-decoration:none">✉️ Écrire à l’administrateur</a>`:''}<button class="btn light" id="ripayX">Fermer</button></div></div>`;
  document.body.appendChild(o);$('#ripayX',o).onclick=()=>o.remove();o.onclick=e=>{if(e.target===o)o.remove()}};

 /* ---------- signalement d'erreur (texte + photo facultative) ----------
    La photo est réduite sur le téléphone (1280 px, JPEG), déposée dans le stockage privé « signalements » de Supabase,
    puis le signalement est enregistré : le tableau de bord le reçoit, et l'administrateur est prévenu sur WhatsApp. */
 function rirPhoto(file){return new Promise((ok,ko)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{try{const M=1280,k=Math.min(1,M/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?ok(b):ko(new Error('photo')),'image/jpeg',.78)}catch(e){ko(e)}};im.onerror=()=>{URL.revokeObjectURL(u);ko(new Error('photo illisible'))};im.src=u})}
 function rirB64(b){return new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]||'');r.onerror=ko;r.readAsDataURL(b)})}
 async function rirDepot(b64,owner,path){return RICloud.photo(b64,owner,path)}
 function rirEleve(){const st=RIC.statut||{},n=[st.prenom,st.nom].filter(Boolean).join(' ')||(S&&S.name)||'';const f=(S&&[S.fil,S.niv].filter(Boolean).join(' '))||'';return(n||f)?(n||'Élève')+(f?' · '+f:'')+(RIC.session?'':' (sans compte)'):''}
 /* envoi : la photo d'abord (si besoin), puis la ligne ; si la base n'a pas encore les colonnes photo / eleve, on renvoie sans elles */
 async function rirEnvoyer(it,owner=RICloud.uid()){const row=Object.assign({},it.row);
  if(it.b64&&!row.photo){it.path=it.path||owner+'/'+new Date().toISOString().slice(0,7)+'/'+crypto.randomUUID()+'.jpg';
   row.photo=await rirDepot(it.b64,owner,it.path);it.row.photo=row.photo;delete it.b64;}
  if(!row.photo)delete row.photo;if(!row.eleve)delete row.eleve;
  await post('reports',[row],owner)}
 RIC.report=function(qid){const q=QI[qid];if(!q)return;if((window.riNosig?riNosig(qid):(RIC.cfg.nosig||{})[qid])){toast('Cette question a déjà été vérifiée par l’enseignant ✅');return}let o=$('#rirep');if(o)o.remove();o=document.createElement('div');o.id='rirep';o.className='pmod';let photo=null,b64=null;
  const m=(typeof matOf==='function'&&matOf(q.m))||{};
  o.innerHTML=`<div class="pbox"><h3>⚑ Signaler une erreur</h3><div class="muted small" style="margin-bottom:8px"><b>${esc(m.short||m.title||q.m)}</b> · ${esc(q.q).slice(0,240)}</div>
   <textarea class="tin" id="rirepT" rows="4" maxlength="1000" placeholder="Explique l’erreur : mauvaise réponse, faute, image manquante… Tu peux proposer la bonne réponse."></textarea>
   <div class="small" style="font-weight:700;margin:10px 0 6px">📷 Photo (facultatif) : ton cours, ton livre, la bonne réponse…</div>
   <div id="rirepPh"></div>
   <div class="row2" id="rirepPhB"><button class="btn light" id="rirepCam">📷 Prendre une photo</button><button class="btn light" id="rirepGal">🖼️ Joindre une image</button></div>
   <input type="file" id="rirepFc" accept="image/*" capture="environment" style="display:none"><input type="file" id="rirepFg" accept="image/*" style="display:none">
   <div id="rirepM" class="small" style="margin-top:8px;color:#c0392b"></div>
   <div class="row2" style="margin-top:10px"><button class="btn coral" id="rirepOk">Envoyer le signalement</button><button class="btn light" id="rirepX">Annuler</button></div></div>`;
  document.body.appendChild(o);$('#rirepX',o).onclick=()=>o.remove();o.onclick=e=>{if(e.target===o)o.remove()};setTimeout(()=>$('#rirepT',o).focus(),50);
  const montrer=()=>{const ph=$('#rirepPh',o);$('#rirepPhB',o).style.display=photo?'none':'';ph.innerHTML=photo?`<div style="position:relative;display:inline-block"><img loading="lazy" decoding="async" src="${photo}" alt="Photo jointe" style="max-width:100%;max-height:220px;border-radius:12px;display:block"><button class="btn light" id="rirepDel" style="position:absolute;top:6px;right:6px;padding:4px 10px;width:auto">✕ Retirer</button></div>`:'';if(photo)$('#rirepDel',o).onclick=()=>{try{URL.revokeObjectURL(photo)}catch(e){}photo=null;b64=null;montrer()}};
  const choisir=inp=>{inp.onchange=async()=>{const f=inp.files&&inp.files[0];inp.value='';if(!f)return;$('#rirepM',o).textContent='Préparation de la photo…';
   try{const b=await rirPhoto(f);b64=await rirB64(b);photo=URL.createObjectURL(b);$('#rirepM',o).textContent='';montrer()}catch(e){$('#rirepM',o).textContent='Cette image ne peut pas être lue : essaie une autre photo.'}};inp.click()};
  $('#rirepCam',o).onclick=()=>choisir($('#rirepFc',o));$('#rirepGal',o).onclick=()=>choisir($('#rirepFg',o));
  $('#rirepOk',o).onclick=async()=>{const msg=$('#rirepT',o).value.trim();if(msg.length<3&&!b64){toast('Décris l’erreur en quelques mots.');return}
   const b=$('#rirepOk',o);b.disabled=true;b.textContent='Envoi…';
   const row={user_id:null,mat:String(q.m).slice(0,80),qid:String(qid).slice(0,120),question:String((q.s?q.s+' — ':'')+q.q).slice(0,2000),message:(msg||'(voir la photo)').slice(0,1000),statut:'nouveau',note:'',appareil:device(),eleve:rirEleve().slice(0,120)};
   const owner=RICloud.uid();if(!owner){toast('Connecte-toi pour envoyer un signalement.');return}
   const it={id:crypto.randomUUID(),row,b64};track('signalement',{photo:!!b64});
   try{if(!navigator.onLine)throw new Error('hors ligne');await rirEnvoyer(it,owner);o.remove();toast('Merci ! Ton signalement a été envoyé ✅')}
   catch(e){try{const L=RICloud.store.get('ri_cloud_rq',[],owner);if(L.length>=20)throw new Error('File pleine');L.push(it);RICloud.store.set('ri_cloud_rq',L,owner);o.remove();toast('Signalement conservé pour ton compte. Envoi en attente : '+e.message)}catch(x){b.disabled=false;b.textContent='Réessayer';$('#rirepM',o).textContent='Stockage local plein : ton signalement n’a pas été sauvegardé. Garde cet écran ouvert.';}}}};
 let reportsBusy=false;
 async function flushReports(){const owner=RICloud.uid();if(!owner||reportsBusy||!navigator.onLine)return;const L=RICloud.store.get('ri_cloud_rq',[],owner);if(!L.length)return;
  reportsBusy=true;const faits=new Set();try{for(const x of L){if(RICloud.uid()!==owner)break;
   try{await rirEnvoyer(x,owner);faits.add(x.id)}catch(e){break}}
   RICloud.store.set('ri_cloud_rq',RICloud.store.get('ri_cloud_rq',[],owner).filter(x=>!faits.has(x.id)),owner);
  }finally{reportsBusy=false}}

 /* ---------- branchements dans le moteur (sans modifier les fonctions d'origine) ---------- */
 if(typeof myMats==='function'){const _myMats=myMats;myMats=function(){const L=_myMats.apply(this,arguments);return RIC.off()?L:L.filter(m=>!RIC.hidden('matiere:'+m.id))};}
 if(typeof openMat==='function'){const _openMat=openMat;openMat=function(id){if(RIC.hidden('matiere:'+id)){toast('Ce cours n’est pas disponible.');return}track('matiere_ouverte',{mat:id});return _openMat.apply(this,arguments)};}
 function filt(ids){const ok=(ids||[]).filter(id=>RIC.qOk(id));return{ok,cut:(ids||[]).length-ok.length}}
 /* toutes les façons de faire des questions passent par startFil (sujet, chapitre, notions, examen, semaine…) */
 if(typeof startFil==='function'){const _startFil=startFil;startFil=function(mid,ids){if(RIC.off())return _startFil.apply(this,arguments);const f=filt(ids);
  if(!f.ok.length&&f.cut){const id=ids[0];RIC.paywall('matiere:'+(QI[id]?QI[id].m:mid)+'/sujet:'+sujetNo(id),'Questions Premium');return}
  if(f.cut)toast(f.cut+' question(s) Premium mise(s) de côté 🔒');const a=Array.from(arguments);a[1]=f.ok;return _startFil.apply(this,a)};}
 if(typeof startSujet==='function'){const _startSujet=startSujet;startSujet=function(mid,k){const key='matiere:'+mid+'/sujet:'+(k+1);if(!RIC.can(key)){RIC.paywall(key,(typeof sujTitre==='function'?sujTitre(mid,k):'Sujet '+(k+1))+' · Premium');return}return _startSujet.apply(this,arguments)};}
 if(typeof go==='function'){const _go=go;go=function(v,c){c=c||{};if(!RIC.off()){
   if(v==='resumes'&&!RIC.can('matiere:'+c.id+'/resumes')){RIC.paywall('matiere:'+c.id+'/resumes','Résumés de cours · Premium');return}
   if(v==='appview'&&!RIC.can('matiere:'+c.id+'/appli')){RIC.paywall('matiere:'+c.id+'/appli','Application complète · Premium');return}
   if(v==='flashcfg'&&!RIC.can('fonction:flashcards')){RIC.paywall('fonction:flashcards','Flashcards · Premium');return}}
  return _go.apply(this,arguments)};}
 /* fin d'un sujet : statistique « quiz terminé » envoyée une seule fois */
 /* détail anonyme pour les « notions difficiles » du tableau de bord : chaque question réussie (1) ou ratée (0),
    et le début de l'énoncé des questions ratées (sans nom d'élève) */
 function quizDetail(){try{const r=[],t={};(FILS.ids||[]).forEach(id=>{const a=FILS.ans[id];if(!a||a.pending)return;const q=QI[id];if(!q)return;
   r.push([id,a.ok?1:0]);if(!a.ok)t[id]=String((q.s?q.s.split('\n')[0].slice(0,60)+' — ':'')+q.q).replace(/\s+/g,' ').slice(0,140)});return r.length?{r:r.slice(0,120),t}:{}}catch(e){return{}}}
 if(typeof filFin==='function'){const _filFin=filFin;filFin=function(){const avant=FILS&&FILS.fin;const r=_filFin.apply(this,arguments);
  if(FILS&&FILS.fin&&!avant){track('quiz_termine',Object.assign({mat:FILS.mid,n:FILS.ids.length,ok:FILS.ok,mode:FILS.mode,k:FILS.k},quizDetail()));if(RIC.session)RIC.rpc('mon_activite',{p_quiz:1}).catch(()=>{})}return r};}
 if(typeof filMaj==='function'){const _filMaj=filMaj;filMaj=function(){const r=_filMaj.apply(this,arguments);try{decorate()}catch(e){}return r};}


 /* ---------- comptes élèves (e-mail + mot de passe, ou Google) ---------- */
 const SK='ri_cloud_session',STK='ri_cloud_statut';
 RIC.session=window.RIAuth.currentSession?.()||null;RIC.statut=RIC.session?LS.get(STK,null):null;
 RIC.owner=()=>RICloud.uid();
 let compteActuel=RIC.session?.user?.id||'';
 window.addEventListener('ri-auth-session',event=>{const prochain=event.detail.session?.user?.id||'',change=prochain!==compteActuel;
  compteActuel=prochain;RIC.session=event.detail.session;RIC.statut=null;
  if(change){RIC.paiements=[];window.__riReps=[];document.querySelectorAll('.pmod').forEach(n=>n.remove());
   if(window.PORTAIL_READY){FILS=null;clearInterval(FILT);S=load();VIEW=S.onb?'home':'welcome';}
   window.dispatchEvent(new Event('ri-cloud-account-change'));}
  if(RIC.session){setTimeout(()=>{if(!window.PORTAIL_READY||RICloud.uid()!==prochain)return;render();RIC.syncCompte().catch(()=>{});if(change){flush(true);flushReports();}},0);}
  else if(window.PORTAIL_READY){const a=$('#app');if(a)a.innerHTML='';}});
 function frAuth(m){m=String(m||'');
  if(/Invalid login credentials/i.test(m))return'E-mail ou mot de passe incorrect.';
  if(/already registered|already been registered|already exists/i.test(m))return'Un compte existe déjà avec cet e-mail : connecte-toi.';
  if(/at least 6|Password should/i.test(m))return'Mot de passe : 6 caractères minimum.';
  if(/Email not confirmed/i.test(m))return'Confirme ton adresse avec le code numérique reçu par e-mail, puis connecte-toi.';
  if(/rate limit|too many|security purposes/i.test(m))return'Trop d’essais : réessaie dans quelques minutes.';
  if(/valid email|invalid format|Unable to validate email/i.test(m))return'Adresse e-mail invalide.';
  if(/Signups not allowed|signup is disabled/i.test(m))return'Les inscriptions sont fermées pour le moment.';
  if(/Failed to fetch|NetworkError|Load failed/i.test(m))return'Pas de connexion internet.';
  return m}
 async function authCall(path,body,tok){const h=H();if(tok)h.Authorization='Bearer '+tok;const r=await fetch(RIC.url+'/auth/v1/'+path,{method:body?'POST':'GET',headers:h,body:body?JSON.stringify(body):undefined});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.msg||j.error_description||j.message||j.error||('erreur '+r.status));return j}
 function keepSession(j,email){if(!j||!j.access_token)return false;RIC.session={access_token:j.access_token,refresh_token:j.refresh_token,expires_at:j.expires_at||Math.floor(Date.now()/1000)+(j.expires_in||3600),email:(j.user&&j.user.email)||email||(RIC.session&&RIC.session.email)||''};LS.set(SK,RIC.session);return true}
 /* compte invité : créé en coulisse avec le nom de l'élève (connexion anonyme Supabase), sans Google ni e-mail */
 RIC.estAnon=function(){try{const t=RIC.session&&RIC.session.access_token;if(!t)return false;return!!JSON.parse(decodeURIComponent(escape(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))))).is_anonymous}catch(e){return false}};
 RIC.anonyme=async function(){if(window.RIAuth&&window.RIAuth.allowed()&&RIC.session)return true;throw new Error('Connecte-toi avec un compte Gmail vérifié.')};
 RIC.sauverAcces=async function(){try{const t=await token();const r=await fetch(RIC.url+'/auth/v1/user/identities/authorize?provider=google&skip_http_redirect=true&redirect_to='+encodeURIComponent(location.origin+location.pathname),{headers:Object.assign(H(),{Authorization:'Bearer '+t})});const j=await r.json().catch(()=>({}));
  if(j&&j.url){location.href=j.url;return}toast('La sauvegarde avec Google n’est pas encore ouverte. Garde ton code : l’administrateur peut le réactiver.')}catch(e){toast('Pas de connexion internet.')}};
 function logoutLocal(){if(window.RIAuth)window.RIAuth.lock('Reconnecte-toi pour accéder à l’application.');RIC.session=null;RIC.statut=null;try{localStorage.removeItem(SK);localStorage.removeItem(STK)}catch(e){}}
 async function token(){const session=await window.RIAuth.getSession();RIC.session=session;return session?.access_token||null}
 RIC.rpc=(fn,args,owner)=>RICloud.rpc(fn,args,owner);
 function devName(){const u=navigator.userAgent||'';const m=u.match(/;\s*([^;()]+?)\s+Build\//)||u.match(/(iPhone|iPad|Android|Windows|Macintosh|Linux)/);return(m?m[1]:'Appareil').trim().slice(0,40)}
 RIC.syncCompte=async function(){if(!RIC.session||RIC.off()||!navigator.onLine)return;
  const owner=RICloud.uid();if(!owner)return;const rpc=(fn,args)=>RIC.rpc(fn,args,owner);
  try{
   const a=await rpc('enregistrer_appareil',{p_appareil:device(),p_nom:devName()});
   if(a&&!a.ok){if(a.raison==='appareils'){logoutLocal();render();RIC.info('Compte déjà utilisé sur 2 appareils','Pour l’utiliser ici, demande à l’administrateur de retirer un ancien téléphone de ton compte.');return}
    if(a.raison==='bloque'){RIC.statut={statut:'bloque'};LS.set(STK,RIC.statut);render();toast('Compte bloqué : contacte l’administrateur.');return}}
   if(S&&S.onb){const nm=String(S.name||'').trim().split(/\s+/);await rpc('maj_mon_profil',{p_prenom:nm[0]||'',p_nom:nm.slice(1).join(' '),p_filiere:S.fil?filBase(S.fil):'',p_annee:S.niv||'',p_programme:null}).catch(()=>{})}
   const st=await rpc('mon_statut',{});RIC.statut=Object.assign({t:Date.now()},st||{});LS.set(STK,RIC.statut);
   try{const prevPrem=RIC.isPremium();RIC.paiements=(await rpc('mes_paiements',{}))||[];LS.set('ri_cloud_pay',RIC.paiements)}catch(e){}
   RIC.erreurServeur='';render();return true}
  catch(e){RIC.erreurServeur=e.message;console.warn('RI compte',e.message);return false}};
 RIC.google=function(){if(window.RIAuth)window.RIAuth.show()};
 /* Les retours OAuth ne créent plus de session : passage obligatoire par RIAuth. */
 try{if(/(?:access_token|refresh_token|error_description)=/.test(location.hash))history.replaceState(null,'',location.pathname+location.search)}catch(e){}
 RIC.info=function(t,x){let o=$('#riinfo');if(o)o.remove();o=document.createElement('div');o.id='riinfo';o.className='pmod';o.innerHTML=`<div class="pbox"><h3>${esc(t)}</h3><div class="muted small">${esc(x)}</div><button class="btn light" style="width:100%;margin-top:12px" onclick="this.closest('.pmod').remove()">Compris</button></div>`;document.body.appendChild(o)};
 function finPremium(){const s=RIC.statut;return s&&s.premium_fin?new Date(s.premium_fin).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}):''}
 RIC.compte=function(mode){if(!window.RIAuth||!window.RIAuth.allowed()){if(window.RIAuth)window.RIAuth.show();return}let o=$('#ricpt');if(o)o.remove();o=document.createElement('div');o.id='ricpt';o.className='pmod';mode=mode||'creer';
  if(RIC.session){const s=RIC.statut||{};const prem=RIC.isPremium();
   const PA=(RIC.paiements||LS.get('ri_cloud_pay',[])).slice(0,3).map(p=>`<div class="muted small" style="margin:4px 0">${p.statut==='a_verifier'?(p.operateur==='wave'&&/^cos-/.test(p.reference||'')?'⏳ Paiement Wave en attente':'⏳ En vérification'):p.statut==='valide'?'✅ Validé':'❌ Refusé'} · ${esc(p.plan_nom)} · ${fcfa(p.montant_xof)} · ${esc((OPS[p.operateur]||[p.operateur])[0])}${p.statut==='refuse'&&p.motif?' — '+esc(p.motif):''}</div>`).join('');
   o.innerHTML=`<div class="pbox"><h3>👤 Mon compte</h3><a class="btn light" href="verification.html" style="display:block;margin:8px 0">Vérifications et administration</a><div class="li" style="cursor:default"><span class="em">${RIC.estAnon()?'📱':'✉️'}</span><span class="tx"><b>${RIC.estAnon()?esc([s.prenom,s.nom].filter(Boolean).join(' ')||(S&&S.name)||'Élève')+' · accès sur ce téléphone':esc(RIC.session.email||'Compte connecté')}</b><small>${s.statut==='bloque'?'Compte bloqué : contacte l’administrateur':window.RIAccess?.type()==='essai'?'Essai gratuit de 7 jours (voir la date en bas de l’écran)':prem?(finPremium()?'⭐ Premium jusqu’au '+esc(finPremium()):'⭐ Premium'):'Version gratuite'}</small></span></div>${PA?`<div style="margin:8px 0"><b class="small">Mes paiements</b>${PA}</div>`:''}${!prem&&RIC.payOuvert()?`<button class="btn coral" style="width:100%;margin:6px 0" onclick="document.getElementById('ricpt').remove();RIC.payer()">💳 Passer Premium</button>`:''}<button class="btn light" style="width:100%;margin:6px 0" onclick="document.getElementById('ricpt').remove();RIC.code()">🎟️ J’ai un code d’activation</button>${RIC.estAnon()?`<div class="ri-envoi" style="margin:8px 0"><b class="small">⚠️ Ton accès est enregistré sur ce téléphone seulement.</b><div class="muted small" style="margin-top:4px">Si tu changes de téléphone ou effaces le navigateur, écris à l’administrateur avec ton code : il le réactivera. Pour ne rien perdre, tu peux aussi le relier à Google.</div><button class="btn light" style="width:100%;margin-top:8px" onclick="RIC.sauverAcces()">🔒 Sauvegarder mon accès avec Google</button></div>`:'<div class="muted small" style="margin:8px 0">Ton compte garde ton accès Premium. Il fonctionne sur 2 téléphones au maximum.</div>'}<button class="btn light" style="width:100%;margin:6px 0" onclick="RIC.importerProgressionLocale()">📂 Reprendre mon ancienne progression sur cet appareil</button><div class="row2"><button class="btn light" id="ricRef">🔄 Actualiser</button><button class="btn light" id="ricOut">Se déconnecter</button></div><button class="btn light" style="width:100%;margin-top:8px" id="ricX">Fermer</button></div>`;
   document.body.appendChild(o);$('#ricX',o).onclick=()=>o.remove();$('#ricRef',o).onclick=async()=>{const ok=await RIC.syncCompte();if(!ok){RIC.info('Synchronisation indisponible',RIC.erreurServeur||'Serveur non installé ou indisponible.');return}o.remove();toast(RIC.isPremium()?'⭐ Premium actif':'Compte à jour')};
   $('#ricOut',o).onclick=async()=>{const bo=$('#ricOut',o);if(RIC.estAnon()&&!bo.dataset.ok){bo.dataset.ok=1;bo.textContent='⚠️ Ton Premium sera perdu sur ce téléphone · toucher encore';return}try{const t=await token();if(t)await fetch(RIC.url+'/auth/v1/logout',{method:'POST',headers:Object.assign(H(),{Authorization:'Bearer '+t})})}catch(e){}logoutLocal();o.remove();render();toast('Déconnecté')};return}
  if(window.RIAuth)window.RIAuth.show();
 };
 RIC.importerProgressionLocale=function(){if(!RICloud.uid())return;let ancien;try{ancien=JSON.parse(localStorage.getItem(SKEY)||'null')}catch(e){}
  if(!ancien){toast('Aucune ancienne progression locale trouvée.');return}
  askRI('Ces données peuvent appartenir à une autre personne utilisant ce téléphone. Remplacer la progression locale de ton compte par cet ancien fichier ? Aucun paiement ni droit Premium ne sera importé.',function(){
   localStorage.setItem(progressKey(),JSON.stringify(ancien));S=load();render();toast('Progression locale importée dans ton compte sur cet appareil.');});};
 RIC.creerComposition=async function(){const owner=RICloud.uid();await RIC.syncCompte();if(RICloud.uid()!==owner)return;
  if(RIC.statut?.role!=='admin'){RIC.info('Compte propriétaire requis','Connecte-toi avec le Gmail administrateur désigné et confirme son adresse.');return}
  let o=document.getElementById('ricreercompo');if(o)o.remove();o=document.createElement('div');o.id='ricreercompo';o.className='pmod';
  o.innerHTML=`<div class="pbox"><h3>Créer une composition</h3><p class="small">Vérifie le sujet et son corrigé avant de partager ce lien. Le barème est enregistré au serveur, mais ce n’est pas un examen surveillé.</p>
   <label>Matière<select class="tin" id="ccMat"></select></label><label>Sujet<select class="tin" id="ccSujet"></select></label>
   <label>Titre<input class="tin" id="ccTitre" required maxlength="160"></label><label>Durée en minutes<input class="tin" id="ccMin" type="number" min="1" max="240" value="30"></label>
   <label>Date limite<input class="tin" id="ccFin" type="datetime-local" required></label><label>Tentatives par compte<input class="tin" id="ccEssais" type="number" min="1" max="100" value="1"></label>
   <label>Accès<select class="tin" id="ccMode"><option value="gratuit">Réponses et explications ouvertes pour ce sujet</option><option value="reponses">Réponses ouvertes, explications selon Premium</option><option value="normal">Règles habituelles</option></select></label>
   <p id="ccMessage" class="small"></p><button class="btn coral" id="ccValider">Créer le lien après vérification du barème</button><button class="btn light" id="ccFermer">Fermer</button></div>`;
  document.body.appendChild(o);const mat=$('#ccMat',o),sujet=$('#ccSujet',o),titre=$('#ccTitre',o),msg=$('#ccMessage',o);
  MAT.filter(m=>(QBM[m.id]||[]).length).forEach(m=>{const option=document.createElement('option');option.value=m.id;option.textContent=m.title||m.short;mat.appendChild(option)});
  function sujetsDuCours(){sujet.replaceChildren();sujets(mat.value).forEach((ids,k)=>{const option=document.createElement('option');option.value=k;option.textContent=sujTitre(mat.value,k)+' · '+ids.length+' questions';sujet.appendChild(option)});titre.value=sujTitre(mat.value,+sujet.value)}
  mat.onchange=sujetsDuCours;sujet.onchange=()=>{titre.value=sujTitre(mat.value,+sujet.value)};sujetsDuCours();
  $('#ccFermer',o).onclick=()=>o.remove();$('#ccValider',o).onclick=async()=>{const button=$('#ccValider',o);button.disabled=true;
   try{if(RICloud.uid()!==owner)throw Error('Compte changé.');const mid=mat.value,k=+sujet.value,ids=sujets(mid)[k].filter(id=>QI[id]&&!isNC(QI[id]));
    if(!ids.length||ids.length>500||ids.some(id=>!['vf','qcm'].includes(QI[id].t)))throw Error('Ce sujet doit contenir de 1 à 500 questions QCM/VF, sans question ouverte.');
    const questions=ids.map(qid=>{const q=QI[qid],cle=q.t==='vf'?(q.v?'V':'F'):(Array.isArray(q.am)&&q.am.length?q.am:[q.a]).map(i=>'ABCDEFGH'[i]).filter(Boolean).sort().join('');if(!cle)throw Error('Barème absent pour '+qid);return {qid,cle};});
    const fin=new Date($('#ccFin',o).value);if(!Number.isFinite(+fin)||fin<=new Date())throw Error('Choisis une date limite future.');
    const r=await RIC.rpc('ri_admin_creer_composition',{p_titre:titre.value.trim(),p_mid:mid,p_k:k,p_sujet_titre:sujTitre(mid,k),p_questions:questions,p_chrono_min:+$('#ccMin',o).value,p_date_limite:fin.toISOString(),p_mode:$('#ccMode',o).value,p_max_essais:+$('#ccEssais',o).value},owner);
    if(RICloud.uid()!==owner)return;const lien=new URL('index.html?compo='+r.code,location.href).href;msg.textContent='Composition créée : '+lien;
    const a=document.createElement('a');a.href=lien;a.textContent='Ouvrir la composition';a.className='btn light';msg.appendChild(a);
    button.hidden=true;
   }catch(e){msg.textContent=e.message;}finally{button.disabled=false;}};
 };
 (function attendreCreation(){if(!/[?&]creer_composition=1(?:&|$)/.test(location.search))return;if(!window.PORTAIL_READY){setTimeout(attendreCreation,200);return}RIC.creerComposition();})();
 function chipCompte(){if(RIC.session){const prem=RIC.isPremium();if(window.RIAccess?.type()==='essai')return '<button class="ri-acc" onclick="RIC.compte()">⏳ Essai gratuit · 7 jours</button>';return `<button class="ri-acc ${prem?'p':''}" onclick="RIC.compte()">${prem?(finPremium()?'⭐ Premium · jusqu’au '+esc(finPremium()):'⭐ Premium'):'👤 Mon compte'}</button>`}return `<button class="ri-acc" onclick="RIC.compte('creer')">${RIC.cfg.google?'👤 Me connecter avec Google':'👤 Créer mon compte · se connecter'}</button>`}


 /* ---------- paiement manuel Mobile Money ---------- */
 const OPS={wave:['Wave','#1DC3F0'],orange:['Orange Money','#FF7900'],mtn:['MTN MoMo','#FFCB05'],moov:['Moov Money','#0066B3']};
 /* Wave automatique (API Wave + fonctions Supabase « wave-checkout » / « wave-webhook ») : réglage public.paiement.wave_auto */
 const waveOn=c=>c.wave_auto===true||(c.wave_auto==='test'&&!!(RIC.statut&&RIC.statut.role==='admin'));const opOk=(c,k)=>!!(c.numeros&&c.numeros[k])||(k==='wave'&&waveOn(c));
 /* tableau de bord › Offres › « Paiement et offres visibles par les élèves » (public.paiement.visible = false) : plus aucun prix,
    bouton Payer, numéro Mobile Money, offre, promotion ni « Faire payer un parent » dans l'appli ; les codes d'activation restent */
 RIC.paieVisible=()=>RIC.off()||((RIC.cfg&&RIC.cfg.paiement)||{}).visible===true;   /* masqué tant que Daniel ne l'a pas rendu visible */
 RIC.payOuvert=()=>{const c=RIC.cfg.paiement||{};return RIC.paieVisible()&&!!c.actif&&Object.keys(OPS).some(k=>opOk(c,k))&&(RIC.cfg.plans||[]).length>0};
 const RAISON={ferme:'Le paiement est fermé pour le moment.',operateur:'Ce moyen de paiement n’est pas disponible.',pass:'Ce pass n’est plus proposé.',reference:'Identifiant de transaction invalide : recopie-le depuis le SMS, ou laisse la case vide.',telephone:'Numéro de téléphone invalide.',trop:'Tu as déjà 3 paiements en attente de vérification : attends la réponse de l’administrateur.',deja:'Cet identifiant de transaction a déjà été déclaré.',compte:'Ton compte est bloqué : contacte l’administrateur.',connexion:'Connecte-toi d’abord à ton compte.'};
 /* retour depuis Wave : on nettoie l'adresse et on suit l'activation quelques minutes */
 RIC.retourWave=function(){const m=location.search.match(/[?&]wave=(ok|erreur)/);if(!m)return;try{history.replaceState(null,'',location.pathname+location.hash)}catch(e){}
  if(m[1]==='erreur'){RIC.info('Paiement non abouti','Le paiement Wave n’a pas été finalisé. Aucun montant n’a été validé : tu peux réessayer depuis « Passer Premium ».');return}
  RIC.info('Vérification du paiement','Le retour depuis Wave ne prouve pas un versement. Seule une validation du paiement peut activer ton accès.');let n=0;
  const t=setInterval(async()=>{n++;try{await RIC.syncCompte();await RIC.verifPaiement()}catch(e){}if(RIC.isPremium()||n>40){clearInterval(t);if(RIC.isPremium()){try{render()}catch(e){}toast('⭐ Premium activé')}}},3000)};
 setTimeout(()=>RIC.retourWave(),1500);
 /* ---------- code d'activation à usage unique (créé par l'administrateur dans le tableau de bord) ---------- */
 RIC.contact=function(){return ADMIN_CONTACT.number};
 RIC.waAdmin=function(texte){let n=RIC.contact().replace(/^\+/,'');if(!n)return'';if(/^0\d{9}$/.test(n))n='225'+n;else if(/^\d{8,10}$/.test(n)&&!/^225/.test(n))n='225'+n;return 'https://wa.me/'+n+'?text='+encodeURIComponent(texte)};
 RIC.code=function(planId){let o=$('#ricode');if(o)o.remove();o=document.createElement('div');o.id='ricode';o.className='pmod';document.body.appendChild(o);
  const st=RIC.statut||{},nom=[st.prenom,st.nom].filter(Boolean).join(' ')||(S&&S.name)||'',P=(RIC.cfg.plans||[]).find(p=>p.id===planId);
  const msg=`Bonjour, je suis ${nom||'un élève'}${S&&S.fil?' ('+[S.fil,S.niv].filter(Boolean).join(' ')+')':''} sur Révision INFAS. J’ai payé ${P?'le '+P.nom+' ('+fcfa(P.prix_xof)+')':'mon accès Premium'}. Pouvez-vous m’envoyer mon code d’activation ? Numéro qui a payé : `;
  const wa=RIC.waAdmin(msg);
  o.innerHTML=`<div class="pbox"><h3>🎟️ Activer mon accès Premium</h3>
   <div class="small" style="margin-bottom:8px">Tape le code reçu de l’administrateur (32 caractères, reçus de Fofana Mohamed).</div>
   ${RIC.session?'':`<label class="small" for="ricodeN" style="display:block;margin-bottom:4px"><b>Ton nom et prénom</b></label><input class="tin" id="ricodeN" autocomplete="name" maxlength="80" placeholder="Ex. Kouassi Awa" value="${esc(nom)}" style="margin-bottom:10px"><label class="small" for="ricodeT" style="display:block;margin-bottom:4px"><b>Ton code</b></label>`}
   <input class="tin" id="ricodeT" autocapitalize="characters" autocomplete="one-time-code" placeholder="Colle ton code de 32 caractères" maxlength="80" style="text-transform:uppercase;letter-spacing:1px;font-weight:700">
   <div id="ricodeM" class="small" style="margin-top:8px;color:#c0392b"></div>
   <button class="btn coral" style="width:100%;margin-top:10px" id="ricodeOk">Activer mon code</button>
   <div class="ri-envoi" style="margin-top:14px"><div><b>Tu as déjà payé ?</b></div><div class="muted small" style="margin-top:4px">Écris à l’administrateur pour recevoir ton code d’activation Premium.</div>
    ${wa?`<a class="btn" href="${esc(wa)}" target="_blank" rel="noopener" id="ricodeWa" style="display:block;text-align:center;text-decoration:none;margin-top:8px;background:#25D366;color:#fff">💬 Écrire à l’administrateur sur WhatsApp</a>`:`<div class="muted small" style="margin-top:6px">Le contact de l’administrateur n’est pas encore renseigné.</div>`}</div>
   ${RIC.payOuvert()?`<button class="ri-lien" id="ricodePay" style="display:block;margin-top:10px">💳 Je n’ai pas encore payé : payer maintenant</button>`:''}
   <button class="btn light" style="width:100%;margin-top:8px" id="ricodeX">Fermer</button></div>`;
  const M=$('#ricodeM',o),T=$('#ricodeT',o),N=$('#ricodeN',o);setTimeout(()=>(N&&!N.value?N:T).focus(),50);
  const anonErr=e=>/anonymous|disabled|not allowed|Signups/i.test(String(e&&e.message))?'L’activation sans compte n’est pas encore ouverte : connecte-toi avec Google pour l’instant.':/Failed to fetch|NetworkError|Load failed/i.test(String(e&&e.message))?'Pas de connexion : réessaie dans un instant.':'Impossible de créer ton accès : écris à l’administrateur.';
  const invite=async()=>{if(RIC.session)return true;const n=(N&&N.value||'').trim().replace(/\s+/g,' ');if(n.length<2){M.textContent='Écris ton nom et prénom.';N&&N.focus();return false}
   try{await RIC.anonyme(n);if(S&&!S.name){S.name=n;try{save()}catch(e){}}return true}catch(e){M.textContent=anonErr(e);return false}};
  $('#ricodeX',o).onclick=()=>o.remove();o.onclick=e=>{if(e.target===o)o.remove()};if($('#ricodePay',o))$('#ricodePay',o).onclick=async()=>{if(!(await invite()))return;o.remove();RIC.payer(planId)};
  if($('#ricodeWa',o))$('#ricodeWa',o).onclick=()=>track('contact_admin',{motif:'code'});
  T.onkeydown=e=>{if(e.key==='Enter')$('#ricodeOk',o).click()};
  const RAISON={format:'Ce code n’a pas la bonne forme. Vérifie chaque caractère.',expire:'Ce code n’est plus valable : sa date limite est passée.',complet:'Ce code a déjà été activé par le nombre maximal de personnes.',inconnu:'Ce code n’existe pas ou a été annulé. Vérifie chaque caractère.',deja:'Ce code a déjà été utilisé par un autre compte.',deja_toi:'Tu as déjà utilisé ce code : ton accès Premium est actif.',trop:'Trop d’essais : réessaie dans une heure.',connexion:'Connecte-toi d’abord à ton compte.',compte:'Ton compte ne permet pas d’activer un code. Écris à l’administrateur.'};
  $('#ricodeOk',o).onclick=async()=>{const v=T.value.trim();if(v.replace(/[^0-9a-z]/gi,'').length<4){M.textContent=RAISON.format;return}const b=$('#ricodeOk',o);b.disabled=true;b.textContent='Vérification…';M.textContent='';
   if(!(await invite())){b.disabled=false;b.textContent='Activer mon code';return}
   const nomE=(N&&N.value.trim())||[(RIC.statut||{}).prenom,(RIC.statut||{}).nom].filter(Boolean).join(' ')||(S&&S.name)||'';
   try{const r=await RIC.rpc('utiliser_code',{p_code:v,p_nom:nomE});if(r&&r.ok){track('code_active',{plan:r.plan});o.remove();try{await RIC.syncCompte()}catch(e){}if(typeof render==='function')render();
     toast(`⭐ Premium activé : ${r.plan||'pass'} jusqu’au ${new Date(r.fin).toLocaleDateString('fr-FR')}`)}
    else{M.textContent=RAISON[r&&r.raison]||'Code refusé.';b.disabled=false;b.textContent='Activer mon code'}}
   catch(e){M.textContent=/function|404|PGRST/.test(String(e&&e.message))?'L’activation par code n’est pas encore ouverte.':'Pas de connexion : réessaie dans un instant.';b.disabled=false;b.textContent='Activer mon code'}}};
 RIC.payer=function(planId){if(!RIC.session){RIC.code(planId);return}if(!RIC.payOuvert()){RIC.code();return}
  const c=RIC.cfg.paiement,ops=Object.keys(OPS).filter(k=>opOk(c,k)),plans=RIC.cfg.plans;let plan=planId&&plans.find(p=>p.id===planId)?planId:plans[0].id,op=ops[0];
  let o=$('#ripayer');if(o)o.remove();o=document.createElement('div');o.id='ripayer';o.className='pmod';document.body.appendChild(o);
  const draw=()=>{const P=plans.find(p=>p.id===plan),num=(c.numeros||{})[op]||'',auto=op==='wave'&&waveOn(c),lien=op==='wave'&&P.prix_xof>0?(/^https:\/\/pay[.]wave[.]com\//.test(c.wave_lien||'')?c.wave_lien+'?amount='+P.prix_xof:''):'';
   o.innerHTML=`<div class="pbox"><h3>💳 Payer mon accès Premium</h3>
    <button class="ri-lien" id="riCodeOn" style="display:block;margin:0 0 8px">🎟️ J’ai déjà un code d’activation</button>
    <div class="small" style="font-weight:700;margin:6px 0">1. Choisis ton pass</div>
    ${plans.map(p=>`<div class="li ri-opt ${p.id===plan?'on':''}" data-plan="${esc(p.id)}"><span class="em">${p.id===plan?'🔘':'⚪'}</span><span class="tx"><b>${esc(p.nom)}</b><small>${p.jours} jours</small></span><b style="white-space:nowrap">${fcfa(p.prix_xof)}</b></div>`).join('')}
    <div class="small" style="font-weight:700;margin:12px 0 6px">2. Choisis ton moyen de paiement</div>
    <div style="display:flex;gap:6px;flex-wrap:wrap">${ops.map(k=>`<button class="ri-op ${k===op?'on':''}" data-op="${k}" style="--c:${OPS[k][1]}">${OPS[k][0]}</button>`).join('')}</div>
${auto?`    <div class="ri-envoi"><div>Tu paies <b>${fcfa(P.prix_xof)}</b> directement dans l’appli <b>Wave</b>.</div><div class="muted small" style="margin-top:4px">Ton accès Premium s’active tout seul dès que Wave confirme le paiement : rien d’autre à envoyer.</div></div>
    <div id="riPM" class="small" style="margin-top:8px;color:#c0392b"></div>
    <button class="btn" style="width:100%;margin-top:10px;background:#1DC3F0;color:#fff" id="riWave">🌊 Payer ${fcfa(P.prix_xof)} avec Wave</button>
`:`${lien?`    <a class="btn" id="riWLien" href="${esc(lien)}" target="_blank" rel="noopener" style="display:block;text-align:center;text-decoration:none;width:100%;box-sizing:border-box;margin-top:10px;background:#1DC3F0;color:#fff">🌊 Ouvrir Wave et payer ${fcfa(P.prix_xof)}</a>
    <div class="muted small" style="margin-top:6px">Le montant est déjà rempli : valide simplement dans Wave, puis reviens ici.</div>
`:''}    <div class="ri-envoi"><div>${lien?'Ou envoie':'Envoie'} <b>${fcfa(P.prix_xof)}</b> par <b>${OPS[op][0]}</b> au</div><div class="ri-num">${esc(num)} <button class="ri-copy" id="riCopy">Copier</button></div>${op==='wave'&&c.wave_secondaire?`<div class="muted small">Ou sur ton second compte Wave (Orange) :</div><div class="ri-num">${esc(c.wave_secondaire)} <button class="ri-copy" id="riCopySecond">Copier</button></div><div class="muted small">Un seul versement sur l’un des deux comptes Wave. Le premier numéro est le compte Wave MTN.</div>`:''}${c.nom?`<div class="muted small">Au nom de ${esc(c.nom)}</div>`:''}${c.consigne?`<div class="muted small" style="margin-top:4px">${esc(c.consigne)}</div>`:''}</div>
    <div class="small" style="font-weight:700;margin:12px 0 6px">3. Après l’envoi, écris le numéro qui a payé</div>
    <input class="tin" id="riTel" type="tel" inputmode="tel" placeholder="Ex. 07 01 02 03 04" value="${esc(o.tel!=null?o.tel:LS.get('ri_pay_tel',''))}">
    ${o.refOn||o.ref?`<input class="tin" id="riRef" placeholder="Identifiant de la transaction (facultatif)" autocapitalize="characters" style="margin-top:8px" value="${esc(o.ref||'')}">`:`<button class="ri-lien" id="riRefOn">+ Ajouter l’identifiant du SMS (facultatif)</button>`}
    <div id="riPM" class="small" style="margin-top:8px;color:#c0392b"></div>
    <button class="btn coral" style="width:100%;margin-top:10px" id="riPOk">J’ai payé : envoyer pour vérification</button>
`}    <button class="btn light" style="width:100%;margin-top:8px" id="riPX">Annuler</button></div>`;
   const keep=()=>{const t=$('#riTel',o);if(!t)return;o.tel=t.value;o.ref=$('#riRef',o)?$('#riRef',o).value:o.ref};if($('#riRefOn',o))$('#riRefOn',o).onclick=()=>{keep();o.refOn=1;draw();const r=$('#riRef',o);if(r)r.focus()};
   if($('#riCodeOn',o))$('#riCodeOn',o).onclick=()=>{o.remove();RIC.code(plan)};$$('[data-plan]',o).forEach(e=>e.onclick=()=>{keep();plan=e.dataset.plan;draw()});
   $$('[data-op]',o).forEach(e=>e.onclick=()=>{keep();op=e.dataset.op;draw()});
   if(auto){$('#riPX',o).onclick=()=>o.remove();$('#riWave',o).onclick=async()=>{const m=t=>{$('#riPM',o).textContent=t},b=$('#riWave',o);b.disabled=true;m('');
     try{const t=await token();if(!t){m('Connecte-toi d’abord à ton compte.');b.disabled=false;return}
      const r=await fetch(RIC.url+'/functions/v1/wave-checkout',{method:'POST',headers:Object.assign(H(),{Authorization:'Bearer '+t}),body:JSON.stringify({plan})});const j=await r.json().catch(()=>({}));
      if(!j.ok||!j.url){m(RAISON[j.raison]||(j.raison==='wave'?'Wave ne répond pas pour le moment, réessaie dans un instant.':'Paiement impossible pour le moment, réessaie.'));b.disabled=false;return}
      track('paiement_wave',{plan});LS.set('ri_wave_attente',Date.now());if(RIC.__nouvelOnglet&&window.open(j.url,'_blank')){o.remove();RIC.info('Paiement Wave ouvert','Paie dans Wave puis reviens ici : ton accès s’active tout seul, sans perdre ta composition.')}else location.href=j.url}
     catch(e){m(/fetch|network|Load failed/i.test(e.message)?'Pas de connexion internet.':'Paiement impossible pour le moment, réessaie.');b.disabled=false}};return}
   if($('#riWLien',o))$('#riWLien',o).onclick=()=>{keep();track('paiement_wave_lien',{plan});setTimeout(()=>{const t=$('#riTel',o);if(t&&!t.value)t.focus()},800)};$('#riCopy',o).onclick=()=>{try{navigator.clipboard.writeText(String(num).replace(/\s/g,''));toast('Numéro copié')}catch(e){toast(num)}};
   if($('#riCopySecond',o))$('#riCopySecond',o).onclick=async()=>{const numero=String(c.wave_secondaire).replace(/\s/g,'');try{await navigator.clipboard.writeText(numero);toast('Second numéro Wave copié')}catch(e){toast(numero)}};
   $('#riPX',o).onclick=()=>o.remove();
   $('#riPOk',o).onclick=async()=>{const tel=$('#riTel',o).value.trim(),ref=($('#riRef',o)?$('#riRef',o).value:'').trim(),m=t=>{$('#riPM',o).textContent=t};
    if(tel.replace(/[^0-9]/g,'').length<8){m('Écris le numéro qui a envoyé l’argent.');return}if(ref&&ref.replace(/\s/g,'').length<4){m('Identifiant trop court : recopie-le depuis le SMS, ou laisse la case vide.');return}
    $('#riPOk',o).disabled=true;m('');
    try{const r=await RIC.rpc('declarer_paiement',{p_plan:plan,p_operateur:op,p_telephone:tel,p_reference:ref});
     if(!r||!r.ok){m(RAISON[r&&r.raison]||'Envoi impossible, réessaie.');$('#riPOk',o).disabled=false;return}
     LS.set('ri_pay_tel',tel);o.remove();track('paiement_declare',{plan,op});RIC.info('Paiement envoyé ✅','L’administrateur vérifie que l’argent est bien arrivé. Ton accès Premium s’activera tout seul après la validation : garde l’appli ouverte ou rouvre-la plus tard.');RIC.syncCompte()}
    catch(e){m(/fetch|network|Load failed/i.test(e.message)?'Pas de connexion internet.':'Envoi impossible, réessaie.');$('#riPOk',o).disabled=false}}};
  draw()};
 /* ---------- décorations après chaque affichage ---------- */
 function annonces(){if(!S||!S.onb)return[];const vu=LS.get(RIC.VK,{}),t=today(),prem=RIC.isPremium(),niv=S.fil&&S.niv?filBase(S.fil)+'-'+S.niv:'';
  const moi=(()=>{try{const tk=RIC.session&&RIC.session.access_token;return tk?String(JSON.parse(atob(tk.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).sub||''):''}catch(e){return''}})(),dev=RIC.device();
  const vise=c=>String(c||'').split(',').map(x=>x.trim()).some(x=>x==='tous'||(x==='premium'&&prem)||(x==='gratuit'&&!prem)||x===niv||(x.startsWith('fil:')&&S.fil&&filBase(S.fil)===x.slice(4))||(x.startsWith('niv:')&&S.niv===x.slice(4))||(x.startsWith('app:')&&x.slice(4)===dev)||(x.startsWith('uid:')&&moi&&x.slice(4)===moi));
  return(RIC.cfg.annonces||[]).filter(a=>!vu[a.id]&&a.du<=t&&a.au>=t&&vise(a.cible))}
 /* position choisie au tableau de bord › Annonces : haut (défaut), bas, bas_bouton (en bas + petit bouton en haut qui y descend) */
 const annPos=a=>['bas','bas_bouton'].includes(a&&a.position)?a.position:'haut';
 const annCol=a=>esc(/^#[0-9a-f]{3,8}$/i.test(a.couleur)?a.couleur:'#6C3BF5');
 const annHTML=a=>`<div class="ri-ann" data-ann="${esc(a.id)}" style="background:${annCol(a)}"><div><b>${esc(a.titre)}</b> — ${esc(a.texte)}</div><button aria-label="Masquer l’annonce" onclick="RIC.hideAnn('${jsq(a.id)}')">✕</button></div>`;
 function annoncesHaut(){const L=annonces()||[];return L.filter(a=>annPos(a)==='haut').map(annHTML).join('')+
   L.filter(a=>annPos(a)==='bas_bouton').map(a=>`<button class="ri-annbtn" data-ann="${esc(a.id)}" style="border-color:${annCol(a)};color:${annCol(a)}" onclick="RIC.voirAnn('${jsq(a.id)}')">📢 <b>${esc(a.titre)}</b> <span aria-hidden="true">⬇</span></button>`).join('')}
 function annoncesBas(){return(annonces()||[]).filter(a=>annPos(a)!=='haut').map(annHTML).join('')}
 RIC.voirAnn=id=>{const el=$$('.ri-anns-bas .ri-ann').find(x=>x.dataset.ann===String(id));if(!el)return;el.scrollIntoView({behavior:'smooth',block:'center'});el.classList.remove('ri-annflash');void el.offsetWidth;el.classList.add('ri-annflash')};
 RIC.hideAnn=id=>{const v=LS.get(RIC.VK,{});v[id]=1;LS.set(RIC.VK,v);$$('[data-ann]').forEach(x=>{if(x.dataset.ann===String(id))x.remove()});$$('.ri-anns').forEach(x=>{if(!x.children.length)x.remove()});render()};
 function badge(t,cls){return `<span class="ri-b ${cls}">${t}</span>`}
 function decorate(){if(RIC.off())return;const app=$('#app');if(!app)return;
  if(VIEW==='home'){const hc=$('.hello',app);if(hc&&!$('.ri-acc',hc)){const col=($('.lv',hc)||{}).parentNode||hc;const d=document.createElement('div');d.className='ri-accw';d.innerHTML=chipCompte();col.appendChild(d)}}
  /* badge de version sous le nom de l'élève (carte « Bonjour » et en-tête de l'accueil), bien visible :
     Premium = badge doré animé + couronne et halo doré autour de l'avatar ; gratuit = badge clair avec « Passer Premium » */
  if(VIEW==='home'){const prem=RIC.isPremium(),fin=finPremium();
   const h=prem?`<span class="ri-plan p" onclick="RIC.compte()" title="${esc(fin?'Premium jusqu’au '+fin:'Premium')}"><i>👑</i><b>MEMBRE PREMIUM</b></span>${fin?`<span class="ri-planf">jusqu’au ${esc(fin)}</span>`:''}`
    :`<span class="ri-plan g" onclick="RIC.compte()"><i>🌱</i><b>Version gratuite</b></span>${RIC.paieVisible()?`<span class="ri-up" onclick="RIC.session?RIC.payer():RIC.compte('creer')">Passer Premium ⭐</span>`:''}`;
   $$('.hello .nm, .ou-hi > b',app).forEach(nm=>{const x=nm.nextElementSibling;if(x&&x.classList.contains('ri-planw')){if(x.dataset.p!==String(prem)+fin){x.innerHTML=h;x.dataset.p=String(prem)+fin}}else{const d=document.createElement('div');d.className='ri-planw';d.dataset.p=String(prem)+fin;d.innerHTML=h;nm.insertAdjacentElement('afterend',d)}});
   $$('.hello',app).forEach(c=>c.classList.toggle('ri-prem',prem));$$('.ou-ava',app).forEach(a=>a.parentElement.classList.toggle('ri-prem',prem))}
  if(VIEW==='home'){const m=$('#main',app);if(m){if(!$('.ri-anns-haut',m)){const h=annoncesHaut();if(h){const d=document.createElement('div');d.className='ri-anns ri-anns-haut';d.innerHTML=h;m.insertBefore(d,m.firstChild)}}
   let b=$('.ri-anns-bas',m);if(!b){const h=annoncesBas();if(h){b=document.createElement('div');b.className='ri-anns ri-anns-bas';b.innerHTML=h;m.appendChild(b)}}else if(b!==m.lastElementChild)m.appendChild(b)}}
  $$('.suj[onclick^="startSujet"]').forEach(el=>{if(el.dataset.ri)return;el.dataset.ri=1;const m=String(el.getAttribute('onclick')).match(/startSujet\('(.*?)',(\d+)\)/);if(!m)return;const mid=m[1].replace(/\\'/g,"'"),k=+m[2]+1,key='matiere:'+mid+'/sujet:'+k;
   const tx=$('.tx b',el)||el;if(!RIC.can(key)){el.classList.add('ri-lock');tx.insertAdjacentHTML('beforeend',' '+badge('🔒 Premium','p'))}else if(matRule(mid)==='premium'&&!RIC.isPremium()&&RIC.effective(key)==='gratuit'){tx.insertAdjacentHTML('beforeend',' '+badge('🎁 Offert','f'))}});
  if(VIEW==='matiere'&&ctx&&ctx.id){const id=ctx.id;[['resumes','/resumes'],['appview','/appli'],['flashcfg','#flash']].forEach(([v,suf])=>{const b=$(`.act[onclick^="go('${v}'"]`,app);if(!b||b.dataset.ri)return;b.dataset.ri=1;const key=suf==='#flash'?'fonction:flashcards':'matiere:'+id+suf;if(!RIC.can(key)){b.classList.add('ri-lock');const t=$('b',b);if(t)t.insertAdjacentHTML('beforeend',' '+badge('🔒 Premium','p'))}})}
  if(VIEW==='fil'&&FILS){const lockEx=!RIC.can('fonction:explications');
   $$('.filq',app).forEach(card=>{const fb=$('.fb',card);if(!fb)return;
    if(lockEx)$$('.ex,.xbox',card).forEach(x=>{if(x.classList.contains('ri-lockx'))return;x.innerHTML='🔒 <b>Explication réservée aux élèves Premium.</b> <a href="#" onclick="RIC.paywall(\'fonction:explications\',\'Explications · Premium\');return false">Voir l’offre</a>';x.classList.add('ri-lockx')});
    if(!$('.ri-rep',card)){const qid=card.id.replace(/^fq-/,'');if((window.riNosig?riNosig(qid):(RIC.cfg.nosig||{})[qid]))return;card.insertAdjacentHTML('beforeend',`<button class="ri-rep" onclick="RIC.report('${jsq(qid)}')">⚑ Signaler une erreur dans cette question</button>`)}})}}
 if(typeof render==='function'){const _render=render;render=function(){const r=_render.apply(this,arguments);try{decorate()}catch(e){console.warn('RI cloud',e)}return r};}

 /* ---------- styles ---------- */
 const st=document.createElement('style');st.id='ri-cloud-css';st.textContent=`
 .ri-b{display:inline-block;font-size:11.5px;font-weight:700;border-radius:99px;padding:1px 8px;vertical-align:middle;margin-left:4px}
 .ri-b.p{background:#6C3BF5;color:#fff}.ri-b.f{background:#17B3A3;color:#fff}
 .ri-lock{opacity:.78}.ri-lock .bar{filter:grayscale(1)}
 .ri-lockx{background:color-mix(in srgb,#6C3BF5 10%,transparent);border-radius:10px;padding:8px 10px}
 .ri-casrap{margin:0 0 8px;border:1.5px solid #fdba74;background:#fff7ed;border-radius:12px;padding:0 10px}.ri-casrap>summary{cursor:pointer;list-style:none;padding:9px 0;font-weight:800;font-size:14px;color:#c2410c}.ri-casrap>summary::-webkit-details-marker{display:none}.ri-casrap>summary::after{content:' ▸'}.ri-casrap[open]>summary::after{content:' ▾'}.ri-casrap .scen{margin:0 0 10px}
 .ri-anns{display:grid;gap:8px;margin:4px 0 12px}.ri-anns-bas{margin:16px 0 8px}
 .ri-annbtn{display:flex;align-items:center;gap:6px;width:100%;background:var(--card,#fff);border:1.5px solid;border-radius:12px;padding:8px 12px;font:inherit;font-size:13.5px;text-align:left;cursor:pointer}.ri-annbtn b{flex:1;color:var(--ink,#1F1A3D)}
 .ri-annflash{animation:riAnnF 1.4s ease}@keyframes riAnnF{0%,100%{box-shadow:0 0 0 0 rgba(108,59,245,0)}30%{box-shadow:0 0 0 5px rgba(108,59,245,.45)}}
 .ri-ann{display:flex;gap:10px;align-items:flex-start;color:#fff;border-radius:14px;padding:10px 12px;font-size:14px;line-height:1.4}
 .ri-ann>div{flex:1}.ri-ann button{background:rgba(255,255,255,.22);border:0;color:#fff;border-radius:9px;width:28px;height:28px;flex:none;cursor:pointer}
 .ri-accw{margin-top:8px}.ri-planw{margin:6px 0 4px;display:flex;flex-wrap:wrap;align-items:center;gap:6px;line-height:1}.ri-plan{display:inline-flex;align-items:center;gap:6px;border-radius:99px;padding:7px 14px;cursor:pointer;position:relative;overflow:hidden;font-size:14px}.ri-plan i{font-style:normal;font-size:17px}.ri-plan b{font-weight:900;letter-spacing:.6px}.ri-plan b,.ri-up{white-space:nowrap}.ri-up{font-weight:800;font-size:13px;padding:8px 12px;border-radius:99px;background:#6C3BF5;color:#fff;cursor:pointer;box-shadow:0 3px 10px rgba(108,59,245,.35)}.ri-plan.p{background:linear-gradient(135deg,#FFE48A 0%,#F7C948 35%,#E8A317 70%,#FFD86B 100%);color:#3D2400;border:2px solid #FFF3C4;box-shadow:0 0 0 2px #E8A317,0 4px 14px rgba(232,163,23,.55);animation:riGlow 2.4s ease-in-out infinite}.ri-plan.p::after{content:'';position:absolute;top:0;left:-60%;width:40%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.75),transparent);transform:skewX(-20deg);animation:riShine 3s ease-in-out infinite}.ri-planf{font-size:12px;font-weight:700;opacity:.8}.ri-plan.g{background:#fff;color:#4B3A2A;border:2px dashed #C9B6FF;box-shadow:0 2px 8px rgba(108,59,245,.12)}.ri-prem .ava,.ri-prem .ou-ava{position:relative;box-shadow:0 0 0 3px #F7C948,0 0 16px rgba(247,201,72,.8)!important}.ri-prem .ava::before,.ri-prem .ou-ava::before{content:'👑';position:absolute;top:-14px;left:50%;transform:translateX(-50%) rotate(-8deg);font-size:20px;filter:drop-shadow(0 2px 2px rgba(0,0,0,.25))}.ri-prem.hello{background-image:linear-gradient(135deg,rgba(255,228,138,.35),rgba(255,255,255,0) 60%)}@keyframes riShine{0%,60%{left:-60%}100%{left:130%}}@keyframes riGlow{0%,100%{box-shadow:0 0 0 2px #E8A317,0 4px 14px rgba(232,163,23,.45)}50%{box-shadow:0 0 0 2px #E8A317,0 4px 22px rgba(232,163,23,.85)}}@media (prefers-reduced-motion:reduce){.ri-plan.p,.ri-plan.p::after{animation:none}}.ri-acc{border:0;border-radius:99px;padding:6px 12px;font:inherit;font-size:13px;font-weight:700;background:rgba(108,59,245,.12);color:#5B2BE0;cursor:pointer}.ri-acc.p{background:#6C3BF5;color:#fff}
 .ri-opt.on{outline:2px solid #6C3BF5;border-radius:12px}.ri-op{border:2px solid var(--c);background:transparent;color:inherit;border-radius:12px;padding:8px 12px;font:inherit;font-weight:700;cursor:pointer}.ri-op.on{background:var(--c);color:#fff}
 .ri-envoi{margin-top:12px;border-radius:14px;padding:12px;background:rgba(108,59,245,.08);font-size:15px}.ri-num{font-size:22px;font-weight:800;letter-spacing:.5px;margin:4px 0;display:flex;align-items:center;gap:10px;flex-wrap:wrap}.ri-copy{border:0;border-radius:9px;padding:4px 10px;background:#6C3BF5;color:#fff;font:inherit;font-size:13px;cursor:pointer}
 .ri-lien{display:block;border:0;background:none;padding:8px 0 0;color:#6C3BF5;font:inherit;font-size:14px;font-weight:600;cursor:pointer;text-align:left}
 .ri-rep{display:inline-flex;align-items:center;gap:6px;margin:12px 0 0;background:#fff1f1;border:1.5px solid #dc2626;color:#dc2626;border-radius:10px;font:inherit;font-size:15px;font-weight:700;cursor:pointer;padding:8px 14px}.ri-rep:active{background:#fee2e2}`;
 document.head.appendChild(st);

 /* ---------- démarrage ---------- */
 setTimeout(()=>{if(RIC.off())return;const t=today();if(LS.get('ri_cloud_open','')!==t){LS.set('ri_cloud_open',t);track('ouverture',{})}refresh(false);flushReports();if(RIC.erreurGoogle)RIC.info('Connexion Google impossible',RIC.erreurGoogle);if(RIC.session)RIC.syncCompte().then(()=>{if(RIC.retourGoogle)toast('Connecté avec Google ✅')})},1200);
 setInterval(()=>{if(RIC.off())return;refresh(false);flushReports();if(RIC.session)RIC.syncCompte()},10*60e3);
 /* paiement en attente : vérification légère toutes les 10 s (appli visible) et dès que l'élève revient dans l'appli */
 let payBusy=false;RIC.verifPaiement=async function(){if(payBusy||RIC.off()||!RIC.session||!navigator.onLine)return;const avant=(RIC.paiements||LS.get('ri_cloud_pay',[])).filter(x=>x.statut==='a_verifier').map(x=>x.id);if(!avant.length)return;payBusy=true;
  try{const L=await RIC.rpc('mes_paiements',{});if(!Array.isArray(L))return;const fini=L.filter(x=>avant.includes(x.id)&&x.statut!=='a_verifier');if(!fini.length)return;
   const premAvant=RIC.isPremium();await RIC.syncCompte();
   if(fini.some(x=>x.statut==='valide')&&RIC.isPremium()){const pw=$('#ripay');if(pw)pw.remove();RIC.info('⭐ Premium activé !','Ton paiement a été validé. Tout le contenu Premium est maintenant ouvert.')}
   else{const r=fini.find(x=>x.statut==='refuse');if(r)RIC.info('Paiement non validé',(r.motif?r.motif+'. ':'')+'Si tu as bien envoyé l’argent, écris à l’administrateur avec le numéro qui a payé.')}}
  catch(e){}finally{payBusy=false}};
 setInterval(()=>{if(!document.hidden)RIC.verifPaiement()},10e3);
 /* « En ce moment » : 29/11/2026 (egress Supabase) : un seul signal de présence (je_suis_la_tout = je_suis_la + je_suis_la_nom),
    toutes les 4 min tant que l'appli est ouverte et visible (le tableau de bord compte les 5 dernières minutes).
    Fonction pas encore créée dans Supabase (SQL supabase/egress/1_un_seul_signal.sql) : les deux anciens signaux, 24 h avant de réessayer. */
 let lastPres=0;
 RIC.presence=async function(force){if(RIC.off()||RIC.pause()||document.hidden||!navigator.onLine||!RICloud.uid())return;const now=Date.now();if(!force&&now-lastPres<220e3)return;
  try{const nom=String(S&&S.name||'').trim().slice(0,60),fil=S&&S.fil||'',niv=S&&S.niv||'',fb=fil?filBase(fil):'';
   const r=await RIC.rpc('je_suis_la_tout',{p_appareil:device(),p_nom:nom,p_fil:fil,p_filiere:fb,p_niv:niv});if(r?.ok)lastPres=now;}catch(e){}};
 window.addEventListener('ri-cloud-account-change',()=>{lastPres=0;});
 setTimeout(()=>RIC.presence(true),3000);setInterval(()=>RIC.presence(),240e3);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)RIC.presence()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)RIC.verifPaiement()});window.addEventListener('focus',()=>RIC.verifPaiement());
})();
/* ======================= COUVERTURE COMMUNE À PLUSIEURS SUJETS (éditeur) =======================
   Une seule image est gardée (clé « grp:<matière>:<n> ») ; chaque sujet choisi y renvoie par « @cv:<clé> ». */
(function(){
 const _cov=coverOf;coverOf=function(k){let v=_cov(k),n=0;while(v&&v.startsWith('@cv:')&&n++<3)v=_cov(v.slice(4));return v||''};
 function lireImage(f){return new Promise(ok=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const W=Math.min(900,im.width),c=document.createElement('canvas');c.width=W;c.height=Math.round(im.height*W/im.width);c.getContext('2d').drawImage(im,0,0,c.width,c.height);let u=c.toDataURL('image/webp',.72);if(!/^data:image\/webp/.test(u))u=c.toDataURL('image/jpeg',.72);ok(u)};im.onerror=()=>ok('');im.src=r.result};r.readAsDataURL(f)})}
 window.coverMulti=function(mid){const L=sujets(mid);if(!L.length)return;let o=$('#cvmulti');if(o)o.remove();o=document.createElement('div');o.id='cvmulti';o.className='pmod';document.body.appendChild(o);const sel=new Set();
  const draw=()=>{o.innerHTML=`<div class="pbox" style="max-width:520px"><h3>🖼️ ${esc(Tx('cvm.h','Une couverture pour plusieurs sujets'))}</h3>
   <div class="row2" style="align-items:center;gap:6px;flex-wrap:wrap"><button class="btn light" id="cvmAll">${sel.size===L.length?'☐ Tout décocher':'☑ Tout cocher'}</button>
    <span class="small">Du sujet <input class="tin" id="cvmA" type="number" min="1" max="${L.length}" value="1" style="width:64px;display:inline-block"> au <input class="tin" id="cvmB" type="number" min="1" max="${L.length}" value="${Math.min(10,L.length)}" style="width:64px;display:inline-block"></span><button class="btn light" id="cvmRange">Cocher</button></div>
   <div style="max-height:46vh;overflow:auto;margin:10px 0;border:1px solid var(--line);border-radius:12px;padding:6px 10px">${L.map((ids,k)=>`<label style="display:flex;gap:10px;align-items:center;padding:6px 0;border-bottom:1px solid var(--line)"><input type="checkbox" data-cvk="${k}" ${sel.has(k)?'checked':''}>${coverOf(sujCvKey(mid,k))?`<img loading="lazy" decoding="async" src="${coverOf(sujCvKey(mid,k))}" alt="" style="width:46px;height:30px;object-fit:cover;border-radius:6px">`:'<span style="width:46px;text-align:center">—</span>'}<span>${esc(sujTitre(mid,k))} <small class="muted">· ${ids.length} q.</small></span></label>`).join('')}</div>
   <div class="small muted">${sel.size} sujet${sel.size>1?'s':''} coché${sel.size>1?'s':''}</div>
   <button class="btn coral" style="width:100%;margin-top:8px" id="cvmPick" ${sel.size?'':'disabled'}>🖼️ Choisir l’image pour ces sujets</button>
   <button class="btn light" style="width:100%;margin-top:8px" id="cvmDel" ${sel.size?'':'disabled'}>✕ Retirer la couverture de ces sujets</button>
   <button class="btn light" style="width:100%;margin-top:8px" id="cvmX">Fermer</button></div>`;
   $$('[data-cvk]',o).forEach(c=>c.onchange=()=>{const k=+c.dataset.cvk;c.checked?sel.add(k):sel.delete(k);draw()});
   $('#cvmAll',o).onclick=()=>{if(sel.size===L.length)sel.clear();else L.forEach((x,k)=>sel.add(k));draw()};
   $('#cvmRange',o).onclick=()=>{let a=Math.max(1,+$('#cvmA',o).value||1),b=Math.min(L.length,+$('#cvmB',o).value||1);if(a>b)[a,b]=[b,a];for(let k=a-1;k<b;k++)sel.add(k);draw()};
   $('#cvmX',o).onclick=()=>o.remove();
   $('#cvmDel',o).onclick=()=>{E.covers=E.covers||{};sel.forEach(k=>{const key=sujCvKey(mid,k);delete E.covers[key];if(E.coverOpt)delete E.coverOpt[key]});try{window.PORTAIL_EDITOR.commit('Couvertures retirées')}catch(e){}toast(sel.size+' couverture(s) retirée(s)');o.remove();render()};
   $('#cvmPick',o).onclick=()=>{const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=async()=>{const f=i.files[0];if(!f)return;const u=await lireImage(f);if(!u){toast('Image illisible');return}
    E.covers=E.covers||{};const gk='grp:'+mid+':'+Date.now().toString(36);E.covers[gk]=u;sel.forEach(k=>{E.covers[sujCvKey(mid,k)]='@cv:'+gk});
    try{window.PORTAIL_EDITOR.commit('Couverture commune à '+sel.size+' sujets')}catch(e){}toast(`🖼️ Couverture ajoutée à ${sel.size} sujet${sel.size>1?'s':''} (${Math.round(u.length*.75/1024)} Ko, gardée une seule fois)`);o.remove();render()};i.click()}};
  draw()};
 const _liste=BLK['sujets.list'].html;BLK['sujets.list'].html=function(){const h=_liste.apply(this,arguments);if(RO||!EDITMODE||(S.sujMode||'suj')!=='suj'||!ctx||!ctx.id)return h;
  return `<div class="cved" style="margin-bottom:8px"><button onclick="coverMulti('${jsq(ctx.id)}')">🖼️ ${esc(Tx('cvm.btn','Une couverture pour plusieurs sujets'))}</button></div>`+h};
})();

/* ======================= ACTIVER / DÉSACTIVER CHAQUE ACTION D'UN COURS (éditeur) =======================
   E.content.matOff = { <matière>: ['sujets','resumes','flashcfg','appview','heures',…] } : boutons masqués et écrans fermés
   pour les élèves. Dans l'éditeur, un panneau « Ce que voient les élèves » liste les actions du cours avec une case chacune. */
const ACT_NOMS={sujets:'✍️ Faire les quiz',resumes:'📋 Résumés de cours',flashcfg:'🃏 Flashcards',appview:'📖 Cours / application complète',heures:'🕒 Heures de cours',formules:'🧮 Formules',dech:'📝 Exercices corrigés',prepplus:'🎓 Prépa examen D.E',prepmat:'🎓 Prépa examen D.E',lien:'🔗 Contenu lié'};
function actOff(mid){const o=E.content&&E.content.matOff;return(o&&o[mid])||[]}
function actKind(btn){const oc=btn.match(/onclick="([^"]*)"/);const c=oc?oc[1]:'';const g=c.match(/go\('([a-z]+)'/);if(g)return g[1];if(/openMat\(/.test(c))return'lien';return''}
(function(){
 const _acts=BLK['matiere.actions'].html;BLK['matiere.actions'].html=function(){const h=_acts.apply(this,arguments),mid=ctx&&ctx.id;if(!mid)return h;
  const parts=h.split(/(?=<button class="act)/),off=actOff(mid),kinds=[];
  const keep=parts.filter(p=>{if(!/^<button class="act/.test(p))return true;const k=actKind(p);if(k&&!kinds.includes(k))kinds.push(k);return!k||!off.includes(k)});
  let out=keep.join('');
  if(!RO&&EDITMODE&&kinds.length)out+=`<div class="card sf actoff"><h3>👁️ ${esc(Tx('ao.h','Ce que voient les élèves dans ce cours'))}</h3>${kinds.map(k=>`<label style="display:flex;gap:10px;align-items:center;padding:6px 0"><input type="checkbox" ${off.includes(k)?'':'checked'} onchange="actBascule('${jsq(mid)}','${k}',this.checked)"> <span>${esc(ACT_NOMS[k]||k)}</span></label>`).join('')}<div class="muted small">${esc(Tx('ao.s','Décoché : le bouton disparaît pour les élèves (le contenu reste dans l’appli).'))}</div></div>`;
  return out};
 window.actBascule=function(mid,k,on){const c=E.content=E.content||{};c.matOff=c.matOff||{};const L=new Set(c.matOff[mid]||[]);on?L.delete(k):L.add(k);if(L.size)c.matOff[mid]=[...L];else delete c.matOff[mid];
  try{window.PORTAIL_EDITOR.commit((on?'Affiché : ':'Masqué : ')+(ACT_NOMS[k]||k)+' · '+((MATI[mid]||{}).short||mid))}catch(e){}render()};
 /* écran fermé : un lien direct ou un ancien raccourci ne l'ouvre pas non plus (sauf dans l'éditeur) */
 const _go=go;go=function(v,c){const mid=c&&c.id;if(mid&&!EDITMODE&&actOff(mid).includes(v)){toast(Tx('ao.off','Cette partie n’est pas disponible pour ce cours.'));return}return _go.apply(this,arguments)};
})();

/* ======================= FILIÈRES ET ANNÉES DEPUIS LA FICHE DU COURS ET PAR GROUPE (éditeur) =======================
   Même réglage que Studio → 📚 Contenu → « Cours par licence » (E.content.mat[id].fil / nivs), accessible là où on en a besoin. */
(function(){
 const FB=()=>DATA.filieres.filter(f=>!f.like);
 window.matPut=function(id,patch,label){const c=E.content=E.content||{};c.mat=c.mat||{};c.mat[id]=Object.assign(c.mat[id]||{},patch);try{window.PORTAIL_EDITOR.commit(label)}catch(e){}applyContent();render()};
 window.matFilBascule=function(id,f,on){const m=MATI[id];if(!m)return;let L=(m.fil||[]).slice();on?L.includes(f)||L.push(f):L=L.filter(x=>x!==f);if(!L.length){toast('Garde au moins une filière');render();return}
  matPut(id,{fil:FB().map(x=>x.id).filter(x=>L.includes(x))},'Filières de « '+m.short+' » : '+L.join(' + '))};
 window.matNivBascule=function(id,n,on){const m=MATI[id];if(!m)return;let L=nivsOf(m).slice();on?L.includes(n)||L.push(n):L=L.filter(x=>x!==n);L=DATA.niveaux.filter(x=>L.includes(x));if(!L.length){toast('Garde au moins une année');render();return}
  matPut(id,{nivs:L,niv:L[0]},'Années de « '+m.short+' » : '+L.join(' · '))};
 window.grpFil=function(gid,L){const g=groups().find(x=>x.id===gid);if(!g)return;const ids=[...new Set(g.subs.flatMap(s=>s.mats))].filter(id=>MATI[id]);const c=E.content=E.content||{};c.mat=c.mat||{};
  ids.forEach(id=>{c.mat[id]=Object.assign(c.mat[id]||{},{fil:L.slice()})});try{window.PORTAIL_EDITOR.commit('Groupe « '+(g.n||gid)+' » : '+L.join(' + ')+' ('+ids.length+' cours)')}catch(e){}applyContent();render();toast(ids.length+' cours : '+L.join(' + '))};
 const _badge=BLK['matiere.badge'].html;BLK['matiere.badge'].html=function(){const h=_badge.apply(this,arguments);if(RO||!EDITMODE||!ctx||!ctx.id||!MATI[ctx.id])return h;const m=MATI[ctx.id],jm=jsq(m.id);
  return h+`<div class="card sf filniv"><h3>🎓 ${esc(Tx('fn.h','Filières et années de ce cours'))}</h3>
   <div class="small" style="font-weight:700;margin:6px 0">${esc(Tx('fn.f','Filières'))}</div><div style="display:flex;gap:14px;flex-wrap:wrap">${FB().map(f=>`<label><input type="checkbox" ${(m.fil||[]).includes(f.id)?'checked':''} onchange="matFilBascule('${jm}','${jsq(f.id)}',this.checked)"> ${esc((f.e||'')+' '+f.id)}</label>`).join('')}</div>
   <div class="small" style="font-weight:700;margin:10px 0 6px">${esc(Tx('fn.n','Années (une ou plusieurs)'))}</div><div style="display:flex;gap:14px;flex-wrap:wrap">${DATA.niveaux.map(n=>`<label><input type="checkbox" ${nivsOf(m).includes(n)?'checked':''} onchange="matNivBascule('${jm}','${jsq(n)}',this.checked)"> ${esc(n)}</label>`).join('')}</div>
   <div class="muted small" style="margin-top:8px">${esc(Tx('fn.s','Les élèves ne voient ce cours que dans les filières et années cochées.'))}</div></div>`};
 const _more=BLK['matieres.more'].html;BLK['matieres.more'].html=function(){const h=_more.apply(this,arguments);if(RO||!EDITMODE)return h;const F=FB().map(f=>f.id),G=groups().filter(g=>g.id!=='_autres');
  return h+`<div class="card sf"><h3>🎓 ${esc(Tx('fg.h','Filière par groupe de cours'))}</h3><div class="muted small" style="margin-bottom:8px">${esc(Tx('fg.s','Applique la filière à tous les cours d’un groupe (ex. Médecine, Chirurgie : infirmiers seulement). Les années se règlent sur la fiche de chaque cours.'))}</div>
   ${G.map(g=>{const ids=[...new Set(g.subs.flatMap(s=>s.mats))].filter(id=>MATI[id]);const cur=[...new Set(ids.flatMap(id=>MATI[id].fil||[]))];return `<div style="padding:8px 0;border-top:1px solid var(--line)"><b>${esc(g.n||g.id)}</b> <small class="muted">· ${ids.length} cours · ${esc(cur.join(' + ')||'—')}</small><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${F.map(f=>`<button class="btn light" style="padding:6px 10px" onclick="grpFil('${jsq(g.id)}',['${jsq(f)}'])">${esc(f)} seulement</button>`).join('')}<button class="btn light" style="padding:6px 10px" onclick="grpFil('${jsq(g.id)}',${esc(JSON.stringify(F))})">${esc(F.join(' + '))}</button></div></div>`}).join('')}</div>`};
})();

/* ======================= IMAGES DES CHAPITRES DANS « LIRE LE COURS » =======================
   Le texte du cours complet ne contient pas les figures : elles n'étaient que dans les résumés.
   On ajoute à la fin de chaque chapitre ses images et schémas (mêmes images que les résumés). */
(function(){if(typeof courseHTML!=='function')return;const _c=courseHTML;
 courseHTML=function(mid,c){let h=_c(mid,c);try{if(/<img\b/i.test(h))return h;const R=(DATA.res||{})[mid],ch=R&&R.ch&&R.ch[c],L=(ch&&ch.imgs||[]).filter(x=>imgSrc(x[0]));
  if(L.length)h+=`<h4>${esc(Tx('resumes.imgs','🖼️ Images & schémas'))}</h4><div class="rgal">${L.map(x=>`<figure onclick="zoomImg('${x[0]}','${jsq(x[1]||'')}')"><img loading="lazy" decoding="async" src="${imgSrc(x[0])}" alt="" loading="lazy"><figcaption>${esc(x[1]||'')}</figcaption></figure>`).join('')}</div>`}catch(e){}return h}})();

/* ======================= QUESTIONS GRATUITES DANS LES SUJETS PREMIUM =======================
   Réglé dans le tableau de bord (public.access → questions) par cours ou par groupe :
   {n, mode:'sujet'} = les n premières questions de CHAQUE sujet sont gratuites ;
   {n, mode:'cours'} = n questions au total pour tout le cours (celles déjà faites restent ouvertes). */
(function(){if(typeof RIC==='undefined'||!RIC.can)return;
 const canFull=RIC.can;RIC.canFull=canFull;
 function regleQ(mid,d){const Q=(RIC.cfg&&RIC.cfg.questions)||{};const r=Q['matiere:'+mid];if(r&&r.n!=null)return r;
  const su=(d||0)<4&&typeof ajSuit==='function'&&ajSuit(mid);if(su)return regleQ(su,(d||0)+1);const g=typeof grpOf==='function'&&grpOf(mid),rg=g&&Q['rubrique:'+g];return rg&&rg.n!=null?rg:null}
 function libres(mid,k){if(RIC.off()||RIC.isPremium())return null;const QS=(RIC.cfg&&RIC.cfg.questions)||{},rs=QS['matiere:'+mid+'/sujet:'+(k+1)];   /* réglage propre au sujet (tableau de bord) d'abord */
  const r=rs&&rs.n!=null?{n:rs.n,mode:'sujet'}:regleQ(mid);const n=r?Math.max(0,parseInt(r.n,10)||0):0;if(!n)return null;
  const SU=sujets(mid),L=SU[k];if(!L)return null;const key=s=>'matiere:'+mid+'/sujet:'+(s+1);
  if(canFull(key(k))||RIC.effective(key(k))==='masque')return null;
  if(r.mode==='cours'){const vus=new Set();SU.forEach((X,s)=>{if(!canFull(key(s)))X.forEach(id=>{if(S.qs&&S.qs[id])vus.add(id)})});
   let reste=Math.max(0,n-vus.size);return L.filter(id=>vus.has(id)||(reste>0&&reste--))}
  return L.slice(0,n)}
 RIC.libres=libres;RIC.regleQ=regleQ;
 const SIX={};function noSuj(qid){const q=QI[qid];if(!q)return -1;if(!SIX[q.m]){SIX[q.m]={};sujets(q.m).forEach((L,k)=>L.forEach(id=>SIX[q.m][id]=k))}const k=SIX[q.m][qid];return k==null?-1:k}
 /* un sujet avec des questions gratuites s'ouvre (seules ces questions passent le filtre) */
 RIC.can=function(key){if(canFull(key))return true;const m=String(key).match(/^matiere:([^/]+)\/sujet:(\d+)$/);if(m){const L=libres(m[1],+m[2]-1);if(L&&L.length)return true}return false};
 const _qOk=RIC.qOk;RIC.qOk=function(qid){const q=QI[qid];if(!q)return true;const k=noSuj(qid);if(k<0)return _qOk(qid);
  if(canFull('matiere:'+q.m+'/sujet:'+(k+1)))return true;const L=libres(q.m,k);return !!(L&&L.includes(qid))};
 if(typeof startSujet==='function'){const _s=startSujet;startSujet=function(mid,k){const L=libres(mid,k);
  if(L&&L.length){const tot=(sujets(mid)[k]||[]).length;setTimeout(()=>toast(Tx('qg.toast','🎁 {n} question(s) gratuite(s) sur {t} · Premium pour la suite',{n:L.length,t:tot})),60)}return _s.apply(this,arguments)};}
 /* étiquette sur la liste des sujets */
 if(typeof render==='function'){const _r=render;render=function(){const x=_r.apply(this,arguments);try{if(!RIC.off())$$('.suj[onclick^="startSujet"]').forEach(el=>{if(el.dataset.rq)return;el.dataset.rq=1;
  const m=String(el.getAttribute('onclick')).match(/startSujet\('(.*?)',(\d+)\)/);if(!m)return;const mid=m[1].replace(/\\'/g,"'"),k=+m[2];const L=libres(mid,k);if(!L||!L.length)return;
  const tx=$('.tx b',el)||el;tx.insertAdjacentHTML('beforeend',' <span class="ri-b f">'+esc(Tx('qg.badge','🎁 {n} gratuites',{n:L.length}))+'</span>')})}catch(e){}return x}}
})();

/* ======================= MÉLANGE QUI GARDE LES CAS CLINIQUES ENSEMBLE =======================
   « Ordre aléatoire » : les questions indépendantes sont mélangées, mais les questions d'un même cas clinique restent
   groupées et dans leur ordre. Une question rejoint la précédente si elles partagent l'énoncé du cas (q.s), ou si elle
   s'y rapporte : « cette femme », « la mère », « votre diagnostic », « Sachant que… », même nom (M. Sangaré)…
   « Dans l'ordre » : ordre du sujet. */
const RI_ANA=/(?<![\wÀ-ÿ])(?:cette|ce|cet|ces|sa|son|ses|la même|le même)\s+(?:femme|patiente?|enfant|bébé|nourrisson|nouveau-né|malade|mère|homme|dame|monsieur|madame|fille|garçon|parturiente|accouchée|gestante|cliente|affection|maladie|pathologie|cas|situation|infection|plaie|fracture|diagnostic|traitement|tableau|famille|mari|épouse|grossesse|accouchement|nouveau)(?![\wÀ-ÿ])|(?<![\wÀ-ÿ])(?:la mère|le mari|l[’']époux|l[’']enfant de|le nouveau-né|du nouveau-né|au nouveau-né|même patiente?|votre diagnostic|ce diagnostic|cette affection|votre patient(?:e)?)(?![\wÀ-ÿ])|^(?:sachant que|malheureusement|par ailleurs|toujours|ensuite|puis|chez (?:ce|cette|lui|elle)|dans ce (?:cas|contexte)|quelques (?:jours|heures|mois)|au bout de|après (?:ce|cette|son|sa)|à (?:son|sa) (?:arrivée|admission|sortie)|il |elle |ils |elles |lui |son |sa |ses )/i;
const RI_NOM=/\b(?:M\.|Mme|Mlle|Monsieur|Madame|Mademoiselle|le petit|la petite|bébé)\s+([A-ZÀ-Ý][\wÀ-ÿ-]{1,})/g;
function riNoms(t){const o=new Set();String(t||'').replace(RI_NOM,(x,n)=>{o.add(n.toLowerCase());return x});return o}
function riBlocsCas(ids){const B=[];let cur=null,noms=new Set();
 ids.forEach(id=>{const q=QI[id],t=q?String(q.q||''):'',sv=q&&q.s?String(q.s):'';let lie=false;
  if(cur&&q){const p=QI[cur[cur.length-1]];if(sv&&p&&p.s===q.s)lie=true;else if(!sv&&RI_ANA.test(t.trim()))lie=true;else{const n=riNoms(t);for(const x of n)if(noms.has(x)){lie=true;break}}}
  if(!lie){cur=[id];B.push(cur);noms=riNoms(t+' '+sv)}else{cur.push(id);riNoms(t).forEach(x=>noms.add(x))}});
 return B}
function riMelangeCas(ids){return shuffle(riBlocsCas(ids)).flat()}
function riOrdreNat(ids,mid){const L=(typeof sujets==='function'&&mid)?[].concat(...sujets(mid)):[],pos=new Map();L.forEach((id,i)=>{if(!pos.has(id))pos.set(id,i)});
 const Q=QBM[mid]||[];Q.forEach((q,i)=>{if(!pos.has(q.id))pos.set(q.id,1e6+i)});return ids.slice().sort((a,b)=>(pos.has(a)?pos.get(a):2e6)-(pos.has(b)?pos.get(b):2e6))}

/* ======================= SUJETS : TITRES « SUJET PREPA D.E n », ORDRE OU ALÉATOIRE AVANT DE COMPOSER =======================
   Placé après le module RI CLOUD : le contrôle Premium passe avant le choix de l'ordre. */
const SUJ_PREFIXE={xprepade:'SUJET PREPA D.E'};
function sujPrefixe(mid){const m=MATI[mid];return(m&&m.sujPrefixe)||SUJ_PREFIXE[mid]||''}
(function(){
 const _titre=sujTitre;sujTitre=function(mid,k){const p=sujPrefixe(mid);if(p&&!vueSuj(MATI[mid]))return p+' '+(k+1);return _titre.apply(this,arguments)};
 const _liste=BLK['sujets.list'].html;BLK['sujets.list'].html=function(){let h=_liste.apply(this,arguments);const p=ctx&&ctx.id&&sujPrefixe(ctx.id);if(p&&(S.sujMode||'suj')==='suj')h=h.replace(/Sujet (\d+) · /g,(x,n)=>esc(p)+' '+n+' · ');return h};
 const _st=startSujet;startSujet=function(mid,k){const a=arguments,L=sujets(mid)[k];if(!L)return;
  if(window.__riLienSuj||(!sujPrefixe(mid)&&!(MATI[mid]&&MATI[mid].accueil)))return _st.apply(this,a);   /* lien direct ?sujet= : le quiz s'ouvre tout de suite, sans la fenêtre ordre / aléatoire */   /* choix ordre / aléatoire : Prépa D.E et cours de la rubrique « DOCUMENT DE REVISION INFAS » */
  if(typeof RIC!=='undefined'&&RIC.can&&!RIC.off()&&!RIC.can('matiere:'+mid+'/sujet:'+(k+1)))return _st.apply(this,a);
  let o=$('#riordre');if(o)o.remove();o=document.createElement('div');o.id='riordre';o.className='pmod';const pref=S.ordre==='alea'?'alea':'ordre';
  o.innerHTML=`<div class="pbox"><h3>📝 ${esc(sujTitre(mid,k))}</h3><div class="muted small">${((typeof RIC!=='undefined'&&RIC.libres&&RIC.libres(mid,k))||L).length} ${esc(Tx('or.q','questions'))}${S.timed?' · '+esc(Tx('or.timed','mode chronométré')):''}</div>
   <div class="small" style="font-weight:700;margin:12px 0 6px">${T('or.h','Comment veux-tu composer ?')}</div>
   <button class="btn ${pref==='ordre'?'coral':'light'}" data-or="ordre" style="width:100%">${T('or.ordre','🔢 Dans l’ordre')}</button>
   <button class="btn ${pref==='alea'?'coral':'light'}" data-or="alea" style="width:100%;margin-top:8px">${T('or.alea','🔀 Ordre aléatoire')}</button>
   <button class="btn light" style="width:100%;margin-top:8px" id="riordreX">${T('ui.cancel','Annuler')}</button></div>`;
  document.body.appendChild(o);$('#riordreX',o).onclick=()=>o.remove();o.onclick=e=>{if(e.target===o)o.remove()};
  $$('[data-or]',o).forEach(b=>b.onclick=()=>{const v=b.dataset.or;S.ordre=v;save();o.remove();_st.apply(this,a);
   if(v==='alea'&&typeof FILS!=='undefined'&&FILS&&FILS.mid===mid&&FILS.k===k&&!FILS.alea){FILS.ids=riMelangeCas(FILS.ids.slice());FILS.alea=1;render()}
   if(v==='alea'&&typeof EX!=='undefined'&&EX&&EX.mid===mid&&EX.k===k&&!EX.cas){EX.ids=riMelangeCas(L.filter(id=>EX.ids.includes(id)));EX.cas=1;render()}
   if(v==='ordre'&&typeof EX!=='undefined'&&EX&&EX.mid===mid&&EX.k===k&&!EX.ordre){const ord=L.filter(id=>EX.ids.includes(id));EX.ids=ord;EX.ordre=1;render()}})};
})();

/* icône du bouton flottant : petite calculatrice blanche (écran, touches, AC rouge, = orange) */
(function(){const ci=document.querySelector('.calc-fab .ci');if(ci)ci.innerHTML='<svg viewBox="0 0 24 30" width="19" height="24" aria-hidden="true"><rect x=".75" y=".75" width="22.5" height="28.5" rx="4" fill="#fff" stroke="#2A2F38" stroke-width="1.5"/><rect x="3.5" y="3.5" width="17" height="6" rx="1.5" fill="#E3EADF" stroke="#9FAE98" stroke-width=".8"/><g fill="#D9DEE5"><rect x="3.5" y="12" width="4" height="3.4" rx="1"/><rect x="8.6" y="12" width="4" height="3.4" rx="1"/><rect x="3.5" y="17" width="4" height="3.4" rx="1"/><rect x="8.6" y="17" width="4" height="3.4" rx="1"/><rect x="13.7" y="17" width="4" height="3.4" rx="1"/><rect x="3.5" y="22" width="4" height="3.4" rx="1"/><rect x="8.6" y="22" width="4" height="3.4" rx="1"/><rect x="13.7" y="22" width="4" height="3.4" rx="1"/></g><rect x="13.7" y="12" width="4" height="3.4" rx="1" fill="#EF4444"/><rect x="18.8" y="12" width="2" height="13.4" rx="1" fill="#F7931E"/></svg>'})();
/* ======================= CALCULATRICE DANS LES APPLIS COMPLÈTES QUI N'EN ONT PAS =======================
   Les sujets (écran « toutes les questions ») l'ont via CALC_CONFIG ; ici : une appli complète ouverte
   sans sa propre calculatrice affiche le bouton 🧮 du portail. */
(function(){let mk=null;const marque=on=>{if(on&&!mk){mk=document.createElement('div');mk.className='calc-mark';mk.setAttribute('aria-hidden','true');mk.style.cssText='position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none';document.body.appendChild(mk)}else if(!on&&mk){mk.remove();mk=null}};
 setInterval(()=>{let on=false;try{if(typeof VIEW!=='undefined'&&VIEW==='appview'){const f=document.querySelector('#appKeep.on')||document.querySelector('#appFrame:not(.hide)');const d=f&&f.contentDocument;on=!!(d&&d.body&&!d.querySelector('.calc-fab,#calc-ov'))}}catch(e){on=false}marque(on)},700)})();

/* ======================= SUJETS AJOUTÉS AUX APPLIS COMPLÈTES (Correction nationale…) =======================
   Paquets source/master/plus-applis/<appli>/<paquet>.json (blocs app-src-<appli>--<paquet>, index XD.plusapp) :
   fusionnés dans QUIZ_DATA de l'appli à son ouverture (l'original dans apps/ reste intact).
   Tableau de bord : public.access → plusapp[appli][paquet] = '' (comme le cours) | 'premium' | 'masque'.
   Éditeur : E.content.plusOff[appli] = ['antenne', 'antenne/sujet'] = sujets supprimés de l'appli. */
(function(){if(typeof appSource!=='function')return;
 const IDX=()=>(typeof XD!=='undefined'&&XD.plusapp)||{};
 window.plusApp=src=>IDX()[src]||[];
 const etat=(mid,pid)=>{try{return((RIC.cfg&&RIC.cfg.plusapp||{})[mid]||{})[pid]||''}catch(e){return''}};
 const offDe=src=>((E.content&&E.content.plusOff)||{})[src]||[];
 function fusion(Q,P,OFF){(P||[]).forEach(p=>(p.antennes||[]).forEach(a=>{let A=Q.antennes.find(x=>x.slug===a.slug);
   if(!A){A={name:a.name,slug:a.slug,count:0,sujets:[]};Q.antennes.push(A)}
   a.sujets.forEach(s=>{if(A.sujets.some(x=>x.slug===s.slug))return;
    /* sujet « dans » un sujet existant : ses questions s'insèrent après la question « apres » (les anciennes gardent leurs identifiants) */
    const H=s.dans&&A.sujets.find(x=>x.slug===s.dans);if(H){const L=H.questions=(H.questions||[]).slice();
     s.questions.forEach(q=>{const i=L.findIndex(x=>x.id===q.apres);if(i<0)L.push(q);else L.splice(i+1,0,q)});H.count=L.length;A.count=(A.count||0)+s.questions.length;return}
    A.sujets.push(s);A.count=(A.count||0)+s.questions.length})}));
  const off=new Set(OFF||[]);Q.antennes=Q.antennes.filter(a=>!off.has(a.slug)).map(a=>{a.sujets=a.sujets.filter(s=>!off.has(a.slug+'/'+s.slug));return a}).filter(a=>a.sujets.length);
  Q.total=Q.antennes.reduce((t,a)=>t+a.sujets.reduce((u,s)=>u+(s.questions||[]).length,0),0)}
 const _src=appSource;window.appSourceBrut=_src;
 appSource=async function(m){const h=await _src.apply(this,arguments);try{if(!h||!m||!m.src||String(m.src).includes('--'))return h;
  const L=plusApp(m.src),off=offDe(m.src);if(!L.length&&!off.length)return h;const k=h.indexOf('const BASE_ANTENNES');if(k<0)return h;
  const P=[],bloques=[];for(const p of L){const e=etat(m.id||m.src,p.id);if(!EDITMODE&&e==='masque')continue;
   if(!EDITMODE&&e==='premium'&&typeof RIC!=='undefined'&&!RIC.off()&&!RIC.isPremium()){bloques.push(p.titre);continue}
   const t=await _src({src:m.src+'--'+p.id});if(t)try{P.push(JSON.parse(t))}catch(e){}}
  if(bloques.length)setTimeout(()=>toast('🔒 '+bloques.join(' · ')+' · '+Tx('pa.prem','réservé aux abonnés Premium')),900);
  return h.slice(0,k)+'('+fusion.toString()+')(QUIZ_DATA,'+JSON.stringify(P).replace(/</g,'\\u003c')+','+JSON.stringify(off)+');\n'+'('+corrAppli.toString()+')(QUIZ_DATA,'+JSON.stringify(m.id||'')+');\n'+h.slice(k)}catch(e){return h}};
 /* corrections publiées depuis le tableau de bord (page Questions) : appliquées AUSSI aux écrans de l'appli elle-même
    (énoncé, type QCM / QCD / ouverte, propositions, bonnes réponses, explication), par la même correspondance que les listes du portail */
 function corrAppli(Q,MID){try{const P=window.parent;if(!P||P===window||typeof P.cleQuestion!=='function')return;
  const QIp=P.eval('typeof QI!=="undefined"?QI:null'),PM=P.eval('typeof PROGMAP!=="undefined"?PROGMAP:null');if(!QIp||!PM)return;
  const a=Object.values(PM).find(x=>x&&x.m===MID);if(!a)return;const L='ABCDEFGHIJKL',XM=[];
  (Q.antennes||[]).forEach(A=>(A.sujets||[]).forEach(s=>(s.questions||[]).forEach(x=>{const i=P.cleQuestion(a,x.id);if(i==null)return;const q=QIp[a.m+'.'+i];if(!q||!q.__corr)return;
   if(q.q)x.text=q.q;if(q.x!=null)x.explanation=String(q.x).replace(/\[\/?(?:b|i|u|g|tg|p)\]/g,'');
   if(Array.isArray(q.xi)){const u=q.xi.filter(v=>typeof v==='string'&&/^https:\/\/[a-z0-9-]+\.supabase\.co\/storage\/v1\/object\/public\/explications\/[A-Za-z0-9._\/-]+$/.test(v));if(u.length){if(!x.explanation)x.explanation='📷 Image ci-dessous';XM.push([String(x.explanation).replace(/\s+/g,' ').trim(),u])}}
   if(q.t==='qcm'&&Array.isArray(q.o)){x.options=q.o.map((t,j)=>({letter:L[j],text:t}));const ls=(Array.isArray(q.am)&&q.am.length?q.am:[q.a]).map(j=>L[j]);
    x.mode='mcq';x.multi=ls.length>1;x.answerLetters=ls;x.answer=ls.map(l=>l+'. '+(x.options.find(o=>o.letter===l)||{}).text).join(' ; ');if(x.type==='AUTRE')x.type=x.typeLabel='QCM'}
   else if(q.t==='vf'){x.options=[{letter:'A',text:'Vrai'},{letter:'B',text:'Faux'}];x.mode='mcq';x.multi=false;x.answerLetters=[q.v?'A':'B'];x.answer=q.v?'A. Vrai':'B. Faux'}
   else if(q.t==='open'){x.mode='open';x.options=[];x.answerLetters=[];x.answer=q.r||x.answer}})));
  /* images ajoutées à l'explication depuis le tableau de bord : placées sous l'explication affichée */
  /* questions désactivées / mises de côté et sujets « en correction » : retirés des écrans de l'appli d'origine (pas dans l'éditeur) */
  try{const SO=new Set(typeof P.riSujOffIds==='function'?P.riSujOffIds(a.m):[]),cq=typeof P.riQuestionCachee==='function'?P.riQuestionCachee:null;
   if(SO.size||cq)(Q.antennes||[]).forEach(A=>{(A.sujets||[]).forEach(s=>{const Lq=s.questions||[];if(!Lq.length)return;let nOff=0;
     const garde=Lq.filter(x=>{const i=P.cleQuestion(a,x.id);if(i==null)return true;const id=a.m+'.'+i;if(SO.has(id)){nOff++;return true}return !(cq&&cq(id))});
     if(nOff&&nOff>=Math.ceil(Lq.length/2))s.questions=[];else s.questions=garde;if(typeof s.count==='number')s.count=s.questions.length});
    A.sujets=(A.sujets||[]).filter(s=>(s.questions||[]).length);if(typeof A.count==='number')A.count=A.sujets.reduce((t,s)=>t+(s.questions||[]).length,0)});
   Q.antennes=(Q.antennes||[]).filter(A=>(A.sujets||[]).length)}catch(e){}
  if(XM.length){const go=()=>{document.querySelectorAll('.fb-explain:not([data-xi])').forEach(el=>{el.setAttribute('data-xi','1');const t=el.textContent.replace(/\s+/g,' ').trim();const m=XM.find(z=>z[0]&&t.endsWith(z[0]));if(!m)return;
    el.insertAdjacentHTML('beforeend',m[1].map(u=>'<a class="ri-xi" href="'+u+'" target="_blank" rel="noopener" style="display:block;margin-top:8px"><img loading="lazy" decoding="async" src="'+u+'" alt="Image de l’explication" loading="lazy" style="max-width:100%;height:auto;border-radius:10px"></a>').join(''))})};
   new MutationObserver(go).observe(document.documentElement,{childList:true,subtree:true})}}catch(e){}}
 /* ---- les mêmes sujets en questions natives : liste des sujets du cours, écran « toutes les questions » (on coche en descendant) ----
    XD['plusnat-<cours>'] = {ch, k (antenne/sujet), p (paquet), q} ajoutés APRÈS les questions d'origine : identifiants stables. */
 const NATB={};
 function natCache(mid){const X=XD[mid],P=XD['plusnat-'+mid];if(!X||!P)return null;if(!NATB[mid])NATB[mid]={ch:(X.ch||[]).slice(),q:(X.q||[]).slice()};const B=NATB[mid];
  if(X.__pn!==P){X.ch=B.ch.concat(P.ch);X.q=B.q.concat(P.q.map(q=>Object.assign({},q,{c:q.c+B.ch.length})));X.__pn=P}return{X,P,n0:B.ch.length}}
 function natCaches(mid){const N=natCache(mid);if(!N)return new Set();const m=MATI[mid]||{},off=new Set(offDe(m.src||mid)),H=new Set();
  N.P.k.forEach((k,i)=>{const e=etat(mid,N.P.p[i]);if(off.has(k)||off.has(k.split('/')[0])||(!EDITMODE&&e==='masque'))H.add(N.n0+i)});return H}
 window.natPaquet=function(mid,c){const N=natCache(mid);if(!N||c<N.n0)return null;return N.P.p[c-N.n0]||null};
 const _ac=applyContent;applyContent=function(){try{Object.keys(XD).forEach(k=>{if(k.startsWith('plusnat-'))natCache(k.slice(8))})}catch(e){}
  const r=_ac.apply(this,arguments);
  try{Object.keys(XD).forEach(k=>{if(!k.startsWith('plusnat-'))return;const mid=k.slice(8),m=MATI[mid],N=natCache(mid);if(!m||!N)return;
   if((m.ch||[]).length===N.n0)m.ch=m.ch.concat(N.P.ch);const H=natCaches(mid);if(H.size&&QBM[mid])QBM[mid]=QBM[mid].filter(q=>!H.has(q.c))})}catch(e){}return r};
 /* chapitres ajoutés connus AVANT le filtrage par filière / année (visCh), qui lit m.ch */
 if(typeof visCh==='function'){const _vc=visCh;visCh=function(m){try{const N=m&&XD['plusnat-'+m.id]&&natCache(m.id);if(N&&(m.ch||[]).length===N.n0)m.ch=m.ch.concat(N.P.ch)}catch(e){}return _vc.apply(this,arguments)}}
 /* regroupement par antenne (contenus « plus » : groupes {t, ch}) : les sujets ajoutés rejoignent leur antenne, ou un nouveau groupe */
 if(typeof plusOf==='function'){const _po=plusOf,PC={};plusOf=function(mid){const X=_po.apply(this,arguments);try{const N=X&&Array.isArray(X.groupes)&&XD['plusnat-'+mid]&&natCache(mid);if(!N)return X;
  if(PC[mid]&&PC[mid].src===X&&PC[mid].p===N.P)return PC[mid].out;const G=X.groupes.map(g=>Object.assign({},g,{ch:(g.ch||[]).slice()}));
  N.P.ch.forEach((t,i)=>{const ant=String(t).split(' · ')[0];let g=G.find(x=>x.t===ant);if(!g){g={t:ant,ch:[]};G.push(g)}g.ch.push(N.n0+i)});
  const out=Object.assign({},X,{groupes:G});PC[mid]={src:X,p:N.P,out};return out}catch(e){return X}}}
 /* paquet réglé « Premium » au tableau de bord : ses sujets natifs sont verrouillés pour les élèves non Premium */
 if(typeof RIC!=='undefined'&&RIC.can){const _can=RIC.can;RIC.can=function(key){const m=String(key).match(/^matiere:([^/]+)\/sujet:(\d+)$/);
  if(m&&!RIC.off()&&!RIC.isPremium()&&!EDITMODE){try{const L=sujets(m[1])[+m[2]-1],pid=L&&natPaquet(m[1],L.c);if(pid&&etat(m[1],pid)==='premium')return false}catch(e){}}return _can.apply(this,arguments)}}
 /* ---- éditeur : supprimer / remettre des sujets de l'appli ---- */
 const sessionDe=slug=>/-3$/.test(slug)?'S3 : 2026':/-2$/.test(slug)?'S2 : 2025':slug==='j-preparation-de'?'Préparation D.E (J)':'S1 : 2024';
 async function liste(m){const h=await _src(m);if(!h)return[];const i=h.indexOf('QUIZ_DATA'),j=h.indexOf('=',i)+1,e=h.indexOf('\n',j);const line=h.slice(j,e);
  let Q={antennes:[]};try{Q=JSON.parse(line.slice(0,line.lastIndexOf('};')+1))}catch(x){}
  const A=Q.antennes.map(a=>({slug:a.slug,name:a.name,sujets:a.sujets.map(s=>[s.slug,s.name,(s.questions||[]).length,''])}));
  plusApp(m.src).forEach(p=>p.antennes.forEach(a=>{let X=A.find(x=>x.slug===a.slug);if(!X){X={slug:a.slug,name:a.name,sujets:[]};A.push(X)}a.sujets.forEach(s=>{if(!X.sujets.some(x=>x[0]===s[0]))X.sujets.push([s[0],s[1],s[2],p.titre])})}));return A}
 window.plusBascule=function(src,key,on){const c=E.content=E.content||{};c.plusOff=c.plusOff||{};const L=new Set(c.plusOff[src]||[]);on?L.delete(key):L.add(key);
  if(L.size)c.plusOff[src]=[...L];else delete c.plusOff[src];try{window.PORTAIL_EDITOR.commit((on?'Sujet remis : ':'Sujet supprimé : ')+key)}catch(e){}try{applyContent()}catch(e){}plusGerer(window.__plusMid,1)};
 window.plusGerer=async function(mid,garder){const m=MATI[mid];if(!m||!m.src)return;window.__plusMid=mid;let o=$('#riplus');
  if(!o){o=document.createElement('div');o.id='riplus';o.className='pmod';o.onclick=e=>{if(e.target===o)o.remove()};document.body.appendChild(o)}
  const sc=garder&&$('#riplus .pbox')?$('#riplus .pbox').scrollTop:0;
  if(!garder)o.innerHTML='<div class="pbox"><p class="muted">'+esc(Tx('pa.load','Chargement des sujets…'))+'</p></div>';
  const A=await liste(m),off=new Set(offDe(m.src)),G={};A.forEach(a=>(G[sessionDe(a.slug)]=G[sessionDe(a.slug)]||[]).push(a));
  const row=(key,lab,n,orig,on)=>`<div style="display:flex;align-items:center;gap:8px;padding:5px 0;border-top:1px solid var(--line,#eee)${on?'':';opacity:.55'}"><span style="flex:1;min-width:0">${lab}${orig?' <span class="ri-b f">'+esc(orig)+'</span>':''} <span class="muted small">· ${n} q.</span></span><button class="btn light" style="width:auto;min-width:0;margin:0;padding:4px 9px;white-space:nowrap;flex:none" title="${on?esc(Tx('pa.del','Supprimer')):esc(Tx('pa.back','Remettre'))}" onclick="plusBascule('${jsq(m.src)}','${jsq(key)}',${on?'false':'true'})">${on?'🗑️':'↩︎'}</button></div>`;
  o.innerHTML=`<div class="pbox" style="max-height:86vh;overflow:auto;max-width:560px"><h3>🗂️ ${esc(Tx('pa.h','Sujets de l’appli'))} · ${esc(m.short||m.title)}</h3><p class="muted small">${esc(Tx('pa.s','Un sujet supprimé disparaît de l’appli des élèves après publication. Rien n’est effacé : « Remettre » le fait revenir.'))}</p>`+
   Object.keys(G).sort((x,y)=>(x[0]==='S'?x:'Z'+x).localeCompare(y[0]==='S'?y:'Z'+y)).map(g=>`<h4 style="margin:14px 0 4px">${esc(g)}</h4>`+G[g].map(a=>{const aon=!off.has(a.slug);return `<div class="card sf" style="padding:10px 12px;margin:6px 0"><div style="display:flex;align-items:center;gap:8px"><b style="flex:1">${esc(a.name)}</b><button class="btn light" style="width:auto;min-width:0;margin:0;padding:4px 9px;white-space:nowrap;flex:none;font-size:13px" onclick="plusBascule('${jsq(m.src)}','${jsq(a.slug)}',${aon?'false':'true'})">${aon?'🗑️ '+esc(Tx('pa.delA','Antenne')):'↩︎ '+esc(Tx('pa.backA','Remettre'))}</button></div>${aon?a.sujets.map(s=>row(a.slug+'/'+s[0],esc(s[1]),s[2],s[3],!off.has(a.slug+'/'+s[0]))).join(''):''}</div>`}).join('')).join('')+
   `<button class="btn coral" style="width:100%;margin-top:12px" onclick="document.getElementById('riplus').remove()">${esc(Tx('ui.close','Fermer'))}</button></div>`;
  if(sc)$('#riplus .pbox').scrollTop=sc};
 const B0=BLK['matiere.actions'];if(B0){const _h=B0.html;B0.html=function(){const h=_h.apply(this,arguments),mid=ctx&&ctx.id,m=mid&&MATI[mid];
  if(RO||!EDITMODE||!m||!m.src||!(plusApp(m.src).length||(E.content.plusOff||{})[m.src]))return h;const n=plusApp(m.src).reduce((t,p)=>t+p.nq,0);
  return h+`<div class="card sf"><h3>🗂️ ${esc(Tx('pa.h','Sujets de l’appli'))}</h3><div class="muted small">${plusApp(m.src).map(p=>esc(p.titre)+' · '+p.nsuj+' sujets').join('<br>')}</div><button class="btn light" style="margin-top:10px" onclick="plusGerer('${jsq(mid)}')">${esc(Tx('pa.btn','Gérer / supprimer des sujets'))}</button></div>`}}
})();

/* ======================= ARRÊTER DE COMPOSER ET REPRENDRE LÀ OÙ ON S'EST ARRÊTÉ =======================
   Chaque sujet commencé (au moins une réponse) est gardé dans S.encours : questions dans l'ordre tiré,
   réponses, score et temps restant. « ✕ Quitter » le met de côté ; il se reprend depuis la liste des sujets
   ou l'accueil. Terminé ou recommencé : il est effacé. */
(function(){if(typeof startFil!=='function')return;
 const cle=F=>F.mid+'|'+(F.mode||'suj')+'|'+(F.mode==='suj'&&F.k!=null?F.k:F.label);
 const nRep=F=>Object.keys(F.ans||{}).filter(id=>F.ans[id]&&!F.ans[id].pending).length;
 function garder(){try{if(!FILS||!FILS.mid||FILS.mode==='diff'||FILS.mode==='compo')return;   /* compo par lien : jamais mise de côté */const E2=S.encours=S.encours||{},k=cle(FILS);
  if(FILS.fin||!nRep(FILS)){if(E2[k]){delete E2[k];save()}return}
  E2[k]={mid:FILS.mid,ids:FILS.ids.slice(),label:FILS.label,mode:FILS.mode,k:FILS.k,ans:FILS.ans,ms:FILS.ms,ok:FILS.ok,week:FILS.week,min:FILS.min||0,reste:FILS.end?Math.max(0,FILS.end-Date.now()):0,expire:!!FILS.expire,t:Date.now()};
  const L=Object.keys(E2).sort((a,b)=>E2[b].t-E2[a].t);L.slice(12).forEach(x=>delete E2[x]);save()}catch(e){}}
 window.filGarder=garder;
 const vraie=id=>QI[id]&&!(typeof isNC==='function'&&isNC(QI[id]));
 const compte=x=>{const L=(x.ids||[]).filter(vraie);return{i:L.filter(id=>x.ans&&x.ans[id]&&!x.ans[id].pending).length,n:L.length}};
 window.encoursDe=(mid,k)=>{const x=(S.encours||{})[mid+'|suj|'+k];return x&&!x.fin&&x.ids&&x.ids.length?x:null};
 window.reprendreFil=function(key){const x=(S.encours||{})[key];if(!x||!x.ids||!MATI[x.mid]){toast(Tx('rp.none','Rien à reprendre.'));return}
  if(x.mode==='suj'&&typeof RIC!=='undefined'&&RIC.can&&!RIC.off()&&!RIC.can('matiere:'+x.mid+'/sujet:'+(x.k+1))){RIC.paywall('matiere:'+x.mid+'/sujet:'+(x.k+1),sujTitre(x.mid,x.k)+' · Premium');return}
  const ids=x.ids.filter(id=>QI[id]);if(!ids.length){delete S.encours[key];save();return}
  FILS={mid:x.mid,ids,label:x.label,mode:x.mode,k:x.k,ans:x.ans||{},ms:x.ms||{},ok:x.ok||0,fin:false,week:x.week,min:x.min||0,end:x.min?Date.now()+(x.reste||0):0,expire:!!x.expire};
  S.lastMat=x.mid;go('fil',{id:x.mid});filChrono();
  setTimeout(()=>{const id=FILS&&FILS.ids.find(i=>!FILS.ans[i]||FILS.ans[i].pending);const el=id&&document.getElementById('fq-'+id);if(el)el.scrollIntoView({block:'start'});toast(Tx('rp.ok','▶ Reprise : {i}/{n} déjà répondues',compte(FILS)))},80)};
 if(typeof filMaj==='function'){const _m=filMaj;filMaj=function(){const r=_m.apply(this,arguments);garder();return r};}
 if(typeof filRecommencer==='function'){const _r=filRecommencer;filRecommencer=function(){const r=_r.apply(this,arguments);garder();return r};}
 if(typeof quitFil==='function'){const _q=quitFil;quitFil=function(){if(FILS&&!FILS.fin&&nRep(FILS)&&FILS.mode!=='diff'){garder();toast(Tx('rp.pause','⏸ Mis de côté : tu reprendras à la question {i}',{i:Math.min(compte(FILS).n,compte(FILS).i+1)}))}return _q.apply(this,arguments)};}
 addEventListener('pagehide',garder);document.addEventListener('visibilitychange',()=>{if(document.hidden)garder()});
 /* liste des sujets : « Reprendre » avant le choix ordre / aléatoire */
 if(typeof startSujet==='function'){const _s=startSujet;startSujet=function(mid,k){const a=arguments,x=encoursDe(mid,k);if(!x)return _s.apply(this,a);
  let o=$('#rireprise');if(o)o.remove();o=document.createElement('div');o.id='rireprise';o.className='pmod';const C=compte(x);
  o.innerHTML=`<div class="pbox"><h3>📝 ${esc(sujTitre(mid,k))}</h3><div class="muted small">${T('rp.etat','Commencé : {i}/{n} questions répondues',{i:C.i,n:C.n})}${x.min?' · ⏱ '+Math.ceil((x.reste||0)/60000)+' min':''}</div>
   <button class="btn coral" data-rp="go" style="width:100%;margin-top:12px">${T('rp.go','▶ Reprendre là où je me suis arrêté')}</button>
   <button class="btn light" data-rp="new" style="width:100%;margin-top:8px">${T('rp.new','🔄 Recommencer à zéro')}</button>
   <button class="btn light" data-rp="x" style="width:100%;margin-top:8px">${T('ui.cancel','Annuler')}</button></div>`;
  document.body.appendChild(o);o.onclick=e=>{if(e.target===o)o.remove()};
  $$('[data-rp]',o).forEach(b=>b.onclick=()=>{const v=b.dataset.rp;o.remove();if(v==='go')reprendreFil(mid+'|suj|'+k);else if(v==='new'){delete S.encours[mid+'|suj|'+k];save();_s.apply(this,a)}})};}
 /* étiquettes de la liste des sujets : « ✅ Terminé (2 fois…) » dès qu'un sujet a été terminé ; « ⏸ En cours » seulement
    pour un essai pas encore terminé (plus récent que la dernière fin). Un « en cours » plus ancien que la dernière fin est effacé. */
 function fins(mid,k){const N=(S.notes||[]).filter(e=>e.mid===mid&&e.k===k),D=(S.done||[]).filter(e=>e.mid===mid&&e.k===k);
  const L=N.length>=D.length?N:D;return{n:L.length,t:L.reduce((a,e)=>Math.max(a,e.t||0),0)}}
 function nettoyer(){const E2=S.encours||{};let ch=0;Object.keys(E2).forEach(c=>{const x=E2[c];if(!x||x.k==null||x.mode!=='suj')return;const f=fins(x.mid,x.k);if(f.n&&f.t>=(x.t||0)){delete E2[c];ch=1}});if(ch)save()}
 try{nettoyer()}catch(e){}
 if(typeof render==='function'){const _r=render;render=function(){try{nettoyer()}catch(e){}const x=_r.apply(this,arguments);try{$$('.suj[onclick^="startSujet"]').forEach(el=>{if(el.dataset.rp)return;el.dataset.rp=1;
  const m=String(el.getAttribute('onclick')).match(/startSujet\('(.*?)',(\d+)\)/);if(!m)return;const mid=m[1].replace(/\\'/g,"'"),k=+m[2],e=encoursDe(mid,k),f=fins(mid,k);
  const tx=$('.tx b',el)||el;let h='';
  if(f.n)h+=' <span class="ri-b ri-fini" style="background:#dcfce7;color:#166534">'+esc(f.n>1?Tx('rp.finiN','✅ Terminé {n} fois',{n:f.n}):Tx('rp.fini','✅ Terminé'))+'</span>';
  if(e&&(!f.n||(e.t||0)>f.t))h+=' <span class="ri-b f">'+esc(Tx('rp.badge','⏸ En cours {i}/{n}',compte(e)))+'</span>';
  if(h)tx.insertAdjacentHTML('beforeend',h)})}catch(e){}return x}}
 /* accueil : carte « Reprendre » */
 function dernier(){const E2=S.encours||{};const k=Object.keys(E2).filter(k=>E2[k]&&E2[k].ids&&MATI[E2[k].mid]).sort((a,b)=>E2[b].t-E2[a].t)[0];return k?{k,x:E2[k]}:null}
 const curOk=()=>{const c=S.cur;return !!(c&&c.ids&&c.idx<c.ids.length)};
 const B0=BLK['home.resume'];if(B0){const _h=B0.html;B0.html=function(){const h=_h.apply(this,arguments);if(h||curOk())return h;const d=dernier();if(!d)return h;const x=d.x;
  return `<div class="card sf resume" onclick="reprendreFil('${jsq(d.k)}')"><div class="ic">▶</div><div style="flex:1"><b>${T('rp.home','Reprendre : {label} · {i}/{n}',{label:esc(matOf(x.mid).short+' · '+x.label),i:compte(x).i,n:compte(x).n})}</b></div></div>`};
  if(B0.oneui){const _o=B0.oneui;B0.oneui=function(){const d=!curOk()&&dernier();if(!d||typeof ouPill!=='function')return _o.apply(this,arguments);const x=d.x,n=typeof dueAll==='function'?dueAll():0;
   return `<div class="ou-pills">${ouPill('▶',T('oui.resume','Reprendre'),esc(matOf(x.mid).short)+' · '+compte(x).i+'/'+compte(x).n,`reprendreFil('${jsq(d.k)}')`,1)}${ouPill('🗂️',T('oui.flash','Flashcards'),T('oui.flash.s','{n} à revoir',{n}),ouFlashAct(),n>0)}</div>`}}}
 /* accueil : « ▶ Reprendre » = liste compacte de TOUS les sujets commencés et pas terminés (S.encours, 12 au plus),
    du plus récent (en haut) au plus ancien (en bas) ; 3 visibles, « Voir les N autres ▾ » déplie la suite.
    Le quiz rapide en cours (S.cur) reste en tête de liste. Un sujet terminé ou recommencé disparaît (garder()). */
 const quand=t=>{if(!t)return'';const d=Date.now()-t,H=36e5,J=864e5;if(d<H)return Tx('rp.min','il y a {n} min',{n:Math.max(1,Math.round(d/6e4))});if(d<J)return new Date(t).toDateString()===new Date().toDateString()?Tx('rp.auj','aujourd’hui'):Tx('rp.hier','hier');if(d<2*J)return Tx('rp.hier','hier');return Tx('rp.jours','il y a {n} jours',{n:Math.round(d/J)})};
 const nomCourt=l=>String(l||'').replace(/^J DE PRÉPARATION AU D\.E\s*—\s*/i,'');
 function liste(){const E2=S.encours||{};return Object.keys(E2).filter(k=>E2[k]&&E2[k].ids&&E2[k].ids.length&&MATI[E2[k].mid]&&compte(E2[k]).n).sort((a,b)=>(E2[b].t||0)-(E2[a].t||0)).map(k=>({k,x:E2[k]}))}
 function ligne(titre,i,n,t,act,first){const p=n?Math.round(i/n*100):0;
  return `<div class="ri-rp-l" onclick="${act}" style="display:flex;align-items:center;gap:10px;padding:7px 0;${first?'':'border-top:1px solid var(--line)'};cursor:pointer">
   <span style="background:var(--coral);color:#fff;border-radius:9px;width:28px;height:28px;display:flex;align-items:center;justify-content:center;font-size:13px;flex:none">▶</span>
   <span style="flex:1;min-width:0"><span style="display:flex;gap:8px;align-items:baseline"><b style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:14px">${esc(titre)}</b><small style="font-weight:700;white-space:nowrap">${i}/${n}</small></span>
   <span style="display:flex;align-items:center;gap:8px;margin-top:4px"><span style="flex:1;height:4px;background:var(--line);border-radius:3px;overflow:hidden"><span style="display:block;height:100%;width:${p}%;background:var(--coral)"></span></span>${t?`<small class="muted" style="white-space:nowrap;font-size:11.5px">${esc(t)}</small>`:''}</span></span></div>`}
 window.riRpPlus=function(el){const c=el.closest('.ri-rp');if(!c)return;c.querySelectorAll('.ri-rp-cache').forEach(e=>e.style.display='flex');el.remove()};
 const B1=BLK['home.resume'];if(B1){const _h1=B1.html;B1.html=function(){const L=liste();if(!L.length)return _h1.apply(this,arguments);
  const R=[];if(curOk()){const c=S.cur;R.push(ligne(matOf(c.mid).short,c.idx,c.ids.length,'','resumeQuiz()',1))}
  L.forEach(d=>{const C=compte(d.x);R.push(ligne(nomCourt(d.x.label),C.i,C.n,quand(d.x.t),`reprendreFil('${jsq(d.k)}')`,!R.length))});
  const vis=R.slice(0,3).join('')+R.slice(3).map(h=>h.replace('class="ri-rp-l"','class="ri-rp-l ri-rp-cache" data-c="1"').replace('style="display:flex;','style="display:none;')).join('');
  const nb=R.length;
  return `<div class="card sf ri-rp" style="padding:12px 14px"><div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:2px"><b style="font-size:15.5px">▶ ${T('rp.titre','Reprendre')}</b><small class="muted">${T('rp.nb','{n} sujets en cours',{n:nb})}</small></div>${vis}${nb>3?`<div onclick="riRpPlus(this)" style="text-align:center;padding-top:6px;border-top:1px solid var(--line);font-weight:700;font-size:13px;color:var(--h1);cursor:pointer">${T('rp.plus','Voir les {n} autres ▾',{n:nb-3})}</div>`:''}</div>`}}
})();

/* ======================= SUJETS AJOUTÉS AUX APPLIS COMPLÈTES : LEURS SÉANCES S'OUVRENT AUSSI DANS LE PORTAIL =======================
   Les questions des paquets (identifiant « antenne__sujet__n ») retrouvent leur question native (XD['plusnat-<cours>'], même ordre que
   tools/plus_applis.py) : comme pour les sujets d'origine, la séance lancée par l'appli s'ouvre en liste (toutes les questions, on
   coche en descendant), y compris une séance qui mélange sujets d'origine et sujets ajoutés. Aucune correspondance sûre → rien ne change. */
(function(){if(typeof cleQuestion!=='function')return;const C={};
 function table(mid){const X=typeof XD!=='undefined'&&XD[mid],P=X&&XD['plusnat-'+mid];if(!P||X.__pn!==P||!Array.isArray(X.q))return null;
  if(C[mid]&&C[mid].P===P&&C[mid].n===X.q.length)return C[mid].t;const n0=X.q.length-P.q.length,first={},t={};if(n0<0)return null;
  P.q.forEach((q,j)=>{if(first[q.c]==null)first[q.c]=j});P.k.forEach((k,i)=>{if(first[i]!=null)t[k]={j:first[i],i}});C[mid]={P,n:X.q.length,t,n0};return t}
 const _cq=cleQuestion;cleQuestion=function(a,k){const r=_cq.apply(this,arguments);if(r!=null||!a||!a.m)return r;
  try{const m=String(k).match(/^(.+?)__(.+)__(\d+)$/);if(!m)return null;const t=table(a.m),e=t&&t[m[1]+'/'+m[2]];if(!e)return null;
   const j=e.j+(+m[3]),P=XD['plusnat-'+a.m];return P.q[j]&&P.q[j].c===e.i?C[a.m].n0+j:null}catch(x){return null}}})();

/* ======================= APPLIS « EXERCICES & CORRIGÉS » (Pédiatrie xpedexo et toute appli du même modèle : QCM_DATA / QCD_DATA / QROC_DATA) =======================
   1. la séance réglée dans l'appli (« Commencer la session ») s'ouvre dans le portail, en liste à faire défiler, avec les questions natives
      du cours (même ordre : QCM, puis QCD, puis QROC ; texte vérifié — au moindre écart, l'appli garde son propre quiz) ;
      chaque réponse tient aussi à jour la progression de l'appli (ses compteurs « Jamais traitées » / « Non maîtrisées »).
   2. interface « Révision INFAS » : décor du portail (fond, bandeau, cartes, boutons) à la place du décor violet d'origine. */
(function(){if(typeof appExtra!=='function'||typeof startFil!=='function')return;
 const estExo=src=>/const QCM_DATA\s*=/.test(src)&&/const QCD_DATA\s*=/.test(src)&&/const QROC_DATA\s*=/.test(src)&&/function poolFor\(/.test(src)&&/function startSession\(/.test(src);
 function exoPont(){var P=window.parent;function pose(){var o=window.startSession;if(typeof o!=='function'||o.__ri)return;
   var f=function(){var r=o.apply(this,arguments);try{if(state&&(state.screen==='quiz'||state.screen==='flash')&&state.queue&&state.queue.length){
     var n1=QCM_DATA.length,n2=n1+QCD_DATA.length;
     var L=state.queue.map(function(it){var k=it._k||state.sessionKind,A=k==='qcm'?QCM_DATA:k==='qcd'?QCD_DATA:QROC_DATA,j=-1;for(var i=0;i<A.length;i++)if(A[i].id===it.id){j=i;break}
      return{k:k,id:it.id,i:j<0?-1:(k==='qcm'?0:k==='qcd'?n1:n2)+j,t:it.stem||it.question_clean||''}});
     var lab={qcm:'QCM',qcd:'QCD — Vrai / Faux',mixed:'QCM + QCD',qroc:'QROC'}[state.sessionKind]||'';
     if(P&&P.riFilExo&&P.riFilExo(window,L,lab,typeof STORAGE_KEY==='string'?STORAGE_KEY:'')){state.screen='config';render()}}}catch(e){}return r};
   f.__ri=1;window.startSession=f}
  document.addEventListener('DOMContentLoaded',pose);setTimeout(pose,0);setInterval(pose,1500)}
 const nrm=s=>String(s||'').replace(/\s+/g,' ').trim().slice(0,40);
 window.riFilExo=function(win,L,lab,cle){const mid=VIEW==='appview'&&ctx&&ctx.id,m=mid&&MATI[mid];if(!m||!Array.isArray(L)||!L.length)return false;
  const X=(typeof XD!=='undefined'&&XD[m.id])||null,ids=[],map={};
  for(const x of L){if(!(x.i>=0))return false;const id=m.id+'.'+x.i,o=X&&X.q&&X.q[x.i]?X.q[x.i]:QI[id];if(!o||nrm(o.q)!==nrm(x.t))return false;if(QI[id]&&!map[id]){ids.push(id);map[id]={k:x.k,id:x.id}}}
  if(!ids.length)return false;startFil(m.id,ids,(m.short||m.title)+(lab?' · '+lab:''),'app',null);if(FILS)FILS.exo={win,map,cle};return true};
 /* progression de l'appli : par l'appli si son cadre est encore là, sinon directement dans sa clé (même calcul que son markResult) */
 function exoRec(cle,x,ok){if(!cle)return;let P={};try{P=JSON.parse(localStorage.getItem(cle)||'{}')||{}}catch(e){}['qcm','qcd','qroc'].forEach(k=>{if(!P[k]||typeof P[k]!=='object')P[k]={}});const T=P[x.k]=P[x.k]||{},c=T[x.id]||{streak:0,seen:0,correct:0};
  c.seen=(c.seen||0)+1;if(ok){c.streak=(c.streak||0)+1;c.correct=(c.correct||0)+1}else c.streak=0;c.status=c.streak>=2?'maitrise':(!ok?'difficile':'en_cours');T[x.id]=c;
  try{localStorage.setItem(cle,JSON.stringify(P))}catch(e){}}
 const _recExo=rec;rec=function(q,ok){const r=_recExo.apply(this,arguments);try{const A=FILS&&FILS.exo,x=A&&q&&A.map[q.id];if(x){const w=A.win,fe=w&&!w.closed&&w.frameElement;
  if(fe&&document.contains(fe)&&typeof w.markResult==='function'){w.markResult(x.k,x.id,!!ok);try{if(w.state&&w.state.screen!=='quiz')w.render()}catch(e){}}else exoRec(A.cle,x,!!ok)}}catch(e){}return r};
 function exoCss(){const t=palette(),cs=getComputedStyle(document.documentElement),v=n=>cs.getPropertyValue(n).trim();const card=v('--card')||'#fff',ink=v('--ink')||'#16231F',soft=v('--soft')||'#5E6E68',line=v('--line')||'#E1DDD2';
  return `body{background:${t.bg}!important;background-image:none!important;color:${ink}!important}.signature-bar{display:none!important}
  h1,h2,h3,.display,.config-title,.mode-card .body h3,.stat-card .num,.quiz-counter,.q-tag{font-family:"Outfit",system-ui,sans-serif!important}
  .hero{background:linear-gradient(135deg,${t.h1},${t.h2})!important;border-radius:24px!important;box-shadow:0 10px 26px rgba(0,0,0,.16)!important;text-align:left!important;padding:22px 20px 80px!important}
  .hero-blob{display:none!important}.hero h1{color:#fff!important;font-weight:900!important;letter-spacing:-.4px!important;text-align:left!important}.hero p{color:rgba(255,255,255,.9)!important;margin:0!important;text-align:left!important;max-width:none!important}
  .hero .eyebrow{background:rgba(255,255,255,.16)!important;color:#fff!important;box-shadow:none!important}
  .stat-card,.mode-card,.config-panel,.q-card,.search-bar,.search-result,.case-card,.flash-card,.results-card,.res-card{background:${card}!important;border:1px solid ${line}!important;border-radius:22px!important;box-shadow:0 6px 22px rgba(0,0,0,.06)!important}
  .mode-card:hover{transform:none!important}.mode-card .body h3,.config-title,.q-stem{color:${ink}!important;font-weight:800!important}.mode-card .body p,.config-sub,.field-group>label,.stat-card .lbl{color:${soft}!important}.mode-card .chev{color:${soft}!important}
  .mode-card .icon{background:${t.acc}!important;border-radius:16px!important;box-shadow:none!important}
  .stat-card .num{color:${t.h2}!important}.mode-card .progress-mini>div,.progress-bar>div{background:${t.acc}!important}
  .chip{border-color:${line}!important;color:${ink}!important;background:${card}!important}.chip.active{background:${t.h1}!important;border-color:${t.h1}!important;color:#fff!important;box-shadow:none!important}
  .btn-primary{background:${t.h1}!important;color:#fff!important;box-shadow:none!important;border-radius:18px!important;font-weight:800!important}.btn-primary:hover{transform:none!important}
  input:checked+.slider-tog{background:${t.h1}!important}
  .back-link,.quiz-counter{color:${ink}!important}.back-link:hover{color:${t.h1}!important}`}
 const _ax=appExtra;appExtra=function(m,src){const r=_ax.apply(this,arguments);try{if(m&&src&&estExo(src)){r.js+='<script>('+exoPont.toString()+')()<'+'/script>';if(appUiOf(m.id)==='ri')r.css+=exoCss()}}catch(e){}return r};
})();

/* ======================= RECUEILS DE SUJETS (Correction nationale) : organisés par MATIÈRE → ANTENNE → ANNÉE =======================
   Ce cours n'est pas une matière : c'est un ensemble de sujets d'examen. Chaque sujet d'origine (« ANTENNE (session) · MATIÈRE ») reste
   un sujet entier (pas de découpage en paquets de ~50) ; « FAIRE les quiz » les range comme l'appli : une carte par matière, une ligne par
   antenne, une colonne par année (2024 = S1, 2025 = S2, 2026 = S3, ou l'année écrite dans le nom). Les sujets J de préparation au D.E
   forment leur propre carte. Accès Premium, sujets offerts, reprise d'un sujet commencé : inchangés (mêmes sujets, startSujet). */
const RECUEIL={xmvkq4zed:1};
(function(){if(typeof VUE_DEF==='undefined'||typeof sujets!=='function')return;Object.keys(RECUEIL).forEach(id=>{if(VUE_DEF[id]==null)VUE_DEF[id]='sujets'});
 const estRec=m=>!!(m&&(RECUEIL[m.id]||m.recueil)&&vueSuj(m));
 const MATN={'CHIRURGIE':'Chirurgie','PÉDIATRIE':'Pédiatrie','MÉDECINE':'Médecine','SANTÉ PUBLIQUE':'Santé publique','GYNÉCO-OBSTÉTRIQUE':'Gynéco-obstétrique','SSR / PF':'SSR / PF'};
 const ORD=['Médecine','Chirurgie','Pédiatrie','Santé publique','Gynéco-obstétrique','SSR / PF'];
 const joli=s=>{s=String(s||'').trim();const u=s.toUpperCase();if(MATN[u])return MATN[u];return s===u?s.charAt(0)+s.slice(1).toLowerCase():s};
 const libJ=r=>{if(r!==r.toUpperCase())return r;let x=r.toLowerCase();x=x.charAt(0).toUpperCase()+x.slice(1);return x.replace(/\bd\.e\b/g,'D.E').replace(/\b(gynéco|pédiatrie|médecine|chirurgie)\b/g,m=>m.charAt(0).toUpperCase()+m.slice(1))};
 const ville=a=>{const c=String(a).replace(/\s*\([^)]*\)\s*/g,' ').trim();return c.split(/([\s-])/).map(w=>w.length>1?w.charAt(0)+w.slice(1).toLowerCase():w).join('')};
 const annee=a=>{a=String(a);let x=a.match(/\bS\d+\s*:\s*(20\d\d)\b/);if(x)return +x[1];x=a.match(/\b(20\d\d)\b/);if(x)return +x[1];x=a.match(/session\s*(\d+)/i)||a.match(/\bS(\d+)\b/);return 2023+(x?+x[1]:1)};
 /* un sujet → {j (préparation D.E), mat, ville, an} d'après son titre (chName : renommages de l'éditeur compris) */
 function lire(mid,c){const t=String(chName(mid,c)||''),p=t.split(' · ');if(/^J\b|PRÉPARATION AU D\.?E/i.test(p[0])){const sm=p[1]||'',jm=joli(sm.replace(/^J\d*\s+/i,'')),r=p.slice(2).join(' · ');return{j:1,t:p.slice(1).join(' · ')||t,sm,jm,lib:r?libJ(r):(p.slice(1).join(' · ')||t)}}
  if(p.length<2)return{autre:1,t};return{mat:joli(p.slice(1).join(' · ')),ville:ville(p[0]),an:annee(p[0])}}
 const _titre=sujTitre;sujTitre=function(mid,k){const m=MATI[mid];if(!estRec(m))return _titre.apply(this,arguments);const L=sujets(mid)[k];if(!L||L.c==null)return _titre.apply(this,arguments);
  const x=lire(mid,L.c);return x.mat?x.mat+' · '+x.ville+' · '+x.an:x.j?'J · '+x.jm+' · '+x.lib:x.t||_titre.apply(this,arguments)};
 const stat=ids=>{let seen=0,ok=0;ids.forEach(id=>{const s=S.qs[id];if(s){seen++;if(s.l)ok++}});return{seen,ok}};
 function arbreHTML(m){const L=sujets(m.id);if(!L.length)return `<div class="empty">${T('toast.noq','Aucune question ici')}</div>`;const jm=jsq(m.id);
  const M={},J=[],A=[];L.forEach((ids,k)=>{if(ids.c==null){A.push(k);return}const x=lire(m.id,ids.c);if(x.j){J.push([k,x]);return}if(x.autre){A.push(k);return}
   const G=M[x.mat]=M[x.mat]||{v:[],by:{},ans:new Set(),n:0,q:0};if(!G.by[x.ville]){G.by[x.ville]={};G.v.push(x.ville)}(G.by[x.ville][x.an]=G.by[x.ville][x.an]||[]).push(k);G.ans.add(x.an);G.n++;G.q+=ids.length});
  const done=k=>(S.done||[]).some(x=>x.mid===m.id&&x.k===k);
  const puce=k=>{const ids=L[k],s=stat(ids);return `<div class="suj sf rc-y ${done(k)?'done':''}" onclick="startSujet('${jm}',${k})"><div class="tx"><b></b><small>${s.seen?s.seen+'/':''}${ids.length} q${s.ok?' · ✅'+s.ok:''}</small><div class="bar"><i style="width:${Math.round(s.seen/ids.length*100)}%"></i></div></div></div>`};
  const mats=Object.keys(M).sort((a,b)=>{const i=ORD.indexOf(a),j=ORD.indexOf(b);return(i<0?99:i)-(j<0?99:j)});
  let h=mats.map((nm,mi)=>{const G=M[nm],Y=[...G.ans].sort((a,b)=>a-b),col=`minmax(0,1.05fr) repeat(${Y.length},minmax(0,1fr))`;
   return `<details class="card sf rc-mat" ${mi===0?'open':''}><summary><b>${esc(nm)}</b><small class="muted"> · ${G.n} ${esc(Tx('hsuj.n','sujets'))} · ${G.q} q</small></summary>`+
    G.v.map(v=>`<div class="rc-row" style="grid-template-columns:${col}"><span class="rc-v">${esc(v)}</span>${Y.map(y=>`<span class="rc-c">${(G.by[v][y]||[]).map(k=>puce(k).replace('<b></b>',`<b>${y}</b>`)).join('')}</span>`).join('')}</div>`).join('')+`</details>`}).join('');
  if(J.length){const sm=[];J.forEach(([k,x])=>{if(!sm.includes(x.jm))sm.push(x.jm)});sm.sort((a,b)=>{const i=ORD.indexOf(a),j=ORD.indexOf(b);return(i<0?99:i)-(j<0?99:j)});
   h+=`<details class="card sf rc-mat"><summary><b>${esc(Tx('rc.j','🎓 Préparation au D.E (J)'))}</b><small class="muted"> · ${J.length} ${esc(Tx('hsuj.n','sujets'))}</small></summary>`+
    sm.map(s=>`<div class="rc-sub">${esc('J · '+s)}</div>`+J.filter(([k,x])=>x.jm===s).map(([k,x])=>{const ids=L[k],st=stat(ids);
     return `<div class="suj sf ${done(k)?'done':''}" onclick="startSujet('${jm}',${k})"><div class="tx"><b>${esc(x.lib)}</b><small>${T('hsuj.s','{n} questions · {seen} faites · ✅ {ok}',{n:ids.length,seen:st.seen,ok:st.ok})}</small></div></div>`}).join('')).join('')+`</details>`}
  if(A.length)h+=A.map(k=>{const ids=L[k],st=stat(ids);return `<div class="suj sf ${done(k)?'done':''}" onclick="startSujet('${jm}',${k})"><div class="tx"><b>${esc(sujTitre(m.id,k))}</b><small>${T('hsuj.s','{n} questions · {seen} faites · ✅ {ok}',{n:ids.length,seen:st.seen,ok:st.ok})}</small></div></div>`}).join('');
  return h}
 window.recueilHTML=arbreHTML;
 /* page du cours : un recueil de sujets n'a ni résumés, ni flashcards, ni appli à ouvrir → seulement ses sujets ;
    en mode édition, les boutons d'origine restent accessibles dans un volet replié (masqués aux élèves) */
 const BA=BLK['matiere.actions'];if(BA){const _a=BA.html;BA.html=function(){const m=ctx&&ctx.id&&matOf(ctx.id);if(!estRec(m))return _a.apply(this,arguments);
  const t=`<div class="secT">${T('msuj.h','📝 Sujets')}<span class="ln"></span></div><div class="muted small" style="margin-bottom:10px">${T('rc.help','Choisis la matière, puis l’antenne et l’année : le sujet s’affiche en entier, avec la correction dès que tu réponds.')}</div>`+arbreHTML(m);
  if(!EDITMODE)return t;if(!garderOrig(m))return _a.apply(this,arguments);return t+`<details class="card sf" style="margin-top:12px"><summary style="cursor:pointer"><b>✏️ ${esc(Tx('rc.ed','Mode édition : boutons du cours (masqués aux élèves)'))}</b></summary><div style="margin-top:8px">${_a.apply(this,arguments)}</div></details>`}}
 const _sl=sujListeHTML;sujListeHTML=function(m){return estRec(m)?arbreHTML(m):_sl.apply(this,arguments)};
 const B0=BLK['sujets.list'];if(B0){const _h=B0.html;B0.html=function(){const m=ctx&&ctx.id&&matOf(ctx.id);if(!estRec(m))return _h.apply(this,arguments);
  return `<div class="muted small" style="margin-bottom:10px">${T('rc.help','Choisis la matière, puis l’antenne et l’année : le sujet s’affiche en entier, avec la correction dès que tu réponds.')}</div>`+arbreHTML(m)}}
 const st=document.createElement('style');st.textContent=`.rc-mat{padding:12px 12px 10px!important}.rc-mat>summary{cursor:pointer;font-size:16px;padding:2px 2px 6px;list-style-position:inside}
 .rc-row{display:grid;gap:6px;align-items:center;margin:5px 0}.rc-head span{font-size:12px;font-weight:800;color:var(--soft,#5E6E68);text-align:center}.rc-v{font-weight:800;font-size:13px;min-width:0;overflow-wrap:anywhere;hyphens:auto;line-height:1.15}
 .rc-c{min-width:0;display:flex;flex-direction:column;gap:4px}.rc-y{margin:0!important;padding:7px 6px!important;min-height:0!important;text-align:center;display:block!important;border-radius:14px!important}
 .rc-y .tx{display:block}.rc-y .tx b{display:block;font-size:13.5px}.rc-y .tx small{display:block;font-size:10.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rc-y .bar{margin-top:4px}
 .rc-y .ri-b,.rc-y .rib{display:block;margin:3px auto 0;font-size:9.5px}.rc-sub{font-weight:900;font-size:12.5px;text-transform:uppercase;letter-spacing:.4px;opacity:.8;margin:12px 4px 4px}`;
 document.head.appendChild(st)})();

/* ======================= DOCUMENTS DE RÉVISION AJOUTÉS À UN COURS (tools/revisions.py → XD['revisions-<cours>']) =======================
   Les questions s'ajoutent APRÈS celles du cours (identifiants <cours>.<n> stables), un chapitre par sujet de révision.
   Les sujets d'origine du cours sont calculés comme avant sur les seules questions d'origine (inchangés) ; chaque sujet de
   révision (~50 questions) vient ensuite, avec son titre (« Révision de gynécologie sujet 1 »…).
   Rubrique de l'accueil : « DOCUMENT DE REVISION INFAS », et « DOCUMENT DE REVISION <MATIÈRE> » pour chaque cours. */
function revTitre(m){if(!m)return'';if(m.revTitre)return m.revTitre;const b=String(m.title||m.short||'').split(/\s+[—–]\s+/)[0].trim();
 return 'DOCUMENT DE REVISION '+b.normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase()}
const DOCREV={};
(function(){if(typeof applyContent!=='function'||typeof DATA0==='undefined')return;
 function injecter(){Object.keys(XD).forEach(k=>{if(!k.startsWith('revisions-'))return;const mid=k.slice(10),R=XD[k];if(DOCREV[mid]||!R||!Array.isArray(R.sujets))return;
   const X=XD[mid];if(X&&Array.isArray(X.q)&&Array.isArray(X.ch)&&!(DATA0.q&&Array.isArray(DATA0.q[mid]))){   /* cours en données à part (ex. Tous les sujets prépa D.E) */
    if(X.__rev===R)return;const n0q=X.q.length,n0ch=X.ch.length,tit=R.sujets.map(x=>x.t);
    X.q=X.q.concat(...R.sujets.map((x,j)=>x.q.map(q=>Object.assign({},q,{c:n0ch+j}))));X.ch=X.ch.concat(tit);X.__rev=R;DOCREV[mid]={n0q,n0ch,tit};return}
   const m=(DATA0.mat||[]).find(x=>x.id===mid);if(!m||!DATA0.q||!Array.isArray(DATA0.q[mid])||!Array.isArray(m.ch))return;
   const n0q=DATA0.q[mid].length,n0ch=m.ch.length,tit=R.sujets.map(x=>x.t);
   DATA0.q[mid]=DATA0.q[mid].concat(...R.sujets.map((x,j)=>x.q.map(q=>Object.assign({},q,{c:n0ch+j}))));m.ch=m.ch.concat(tit);
   DOCREV[mid]={n0q,n0ch,tit}})}
 const _ac=applyContent;applyContent=function(){try{injecter()}catch(e){}const r=_ac.apply(this,arguments);
  /* titres des chapitres ajoutés gardés même si l'éditeur a renommé les chapitres d'origine */
  try{Object.keys(DOCREV).forEach(mid=>{const m=MATI[mid],R=DOCREV[mid];if(m&&Array.isArray(m.ch)&&m.ch.length<R.n0ch+R.tit.length)m.ch=m.ch.slice(0,R.n0ch).concat(R.tit)})}catch(e){}return r};
 const _sj=sujets;sujets=function(mid){const R=DOCREV[mid],m=MATI[mid];if(!R||vueSuj(m))return _sj.apply(this,arguments);
  const Q=QBM[mid]||[],plus=Q.filter(q=>q.c>=R.n0ch);let L;QBM[mid]=Q.filter(q=>q.c<R.n0ch);try{L=_sj.apply(this,arguments)}finally{QBM[mid]=Q}
  R.tit.forEach((t,j)=>{const ids=plus.filter(q=>q.c===R.n0ch+j).map(q=>q.id);if(ids.length){ids.c=R.n0ch+j;ids.rev=1;L.push(ids)}});return L};
 const _ti=sujTitre;sujTitre=function(mid,k){const R=DOCREV[mid];if(R){const L=sujets(mid)[k];if(L&&L.rev)return chName(mid,L.c)}return _ti.apply(this,arguments)};
 /* « Faire les quiz » : titre du sujet de révision à la place de « Sujet 19 » */
 const B0=BLK['sujets.list'];if(B0){const _h=B0.html;B0.html=function(){let h=_h.apply(this,arguments);const mid=ctx&&ctx.id;if(!mid||!DOCREV[mid]||(S.sujMode||'suj')!=='suj')return h;
  sujets(mid).forEach((L,k)=>{if(L.rev)h=h.replace(new RegExp('Sujet '+(k+1)+' · '),esc(sujTitre(mid,k))+' · ')});return h}}
})();

/* ======================= RUBRIQUE « RÉSUMÉS POUR LE D.E » (accueil) =======================
   Contenus ajoutés (ajouts/<id>.json) avec rubrique:'resumes-de' : résumés natifs (fiches par chapitre) ouverts directement
   (ouvrir:'resumes'). Accès : règle du tableau de bord sur le cours, sinon champ « acces » de la fiche (ex. 'premium'). */
function riOuvrirResume(id){const m=MATI[id];if(!m)return;const key='matiere:'+id+'/resumes';
 if(typeof RIC!=='undefined'&&RIC.hidden&&RIC.hidden('matiere:'+id)){toast(Tx('aj.off','Ce contenu n’est pas disponible.'));return}
 if(typeof RIC!=='undefined'&&RIC.can&&!RIC.can(key)){if(RIC.paywall)RIC.paywall(key,m.title+' · Premium');return}
 S.lastMat=id;save();go('resumes',{id})}
(function(){if(typeof ajouts!=='function'||typeof B!=='function')return;
 const liste=()=>{const mine=new Set(myMats().map(m=>m.id));return ajouts().filter(a=>a.rubrique==='resumes-de'&&MATI[a.mat.id]&&mine.has(a.mat.id)&&!(typeof RIC!=='undefined'&&RIC.hidden&&RIC.hidden('matiere:'+a.mat.id)))};
 B('home.resumes','Résumés pour le D.E (accueil)',()=>{const L=liste();if(!L.length)return'';
  return `<div class="secT">${T('hres.h','📋 RÉSUMÉS POUR LE D.E')}<span class="ln"></span></div>`+L.map(a=>{const m=MATI[a.mat.id],n=(m.ch||[]).length,
   lock=typeof RIC!=='undefined'&&RIC.can&&!RIC.can('matiere:'+m.id+'/resumes');
   return `<div class="card sf li hres" onclick="riOuvrirResume('${jsq(m.id)}')" style="cursor:pointer;display:flex;align-items:center;gap:12px"><span class="em" style="font-size:26px">${esc(m.emo||'📋')}</span><span class="tx" style="flex:1;min-width:0"><b>${esc(m.title)}</b>${lock?' <span class="ri-b p">🔒 Premium</span>':''}<small style="display:block">${esc(m.sub||Tx('hres.n','{n} fiches',{n}))}</small></span><span class="go">›</span></div>`}).join('')});
 const placer=L=>{if(L.includes('home.resumes'))return L;const i=L.indexOf('home.sujets'),j=L.indexOf('home.mat');L.splice(i>=0?i+1:(j<0?L.length:j),0,'home.resumes');return L};
 placer(SCREENS.home.blocks);
 const _lo=layoutOf;layoutOf=function(sc){const L=_lo(sc);if(sc!=='home'||!Array.isArray(L)||L.some(b=>b.id==='home.resumes'))return L;const C=L.slice(),i=C.findIndex(b=>b.id==='home.sujets'),j=C.findIndex(b=>b.id==='home.mat');
  C.splice(i>=0?i+1:(j<0?C.length:j),0,{id:'home.resumes',inst:'home.resumes'});return C};
 const _om=openMat;openMat=function(id){const a=typeof ajOf==='function'&&ajOf(id);if(a&&a.ouvrir==='resumes'){riOuvrirResume(id);return}return _om.apply(this,arguments)};
})();

/* ======================= COMPOSITIONS PAR LIEN (…/?compo=CODE) =======================
   Le tableau de bord crée une compo (un sujet + un mode + chrono / date limite) dans Supabase (supabase/compos).
   L'élève ouvre le lien : l'appli ouvre directement le sujet (même à la première visite, sans passer par l'accueil),
   il tape son nom (sans compte) et compose ; à la fin sa note part dans le tableau de bord (un envoi par appareil).
   Modes : « gratuit » (tout ouvert, explications comprises), « reponses » (réponses ouvertes, explications Premium),
   « normal » (règles Gratuit / Premium habituelles). La gratuité ne vaut que pour le sujet du lien.
   Chrono écoulé → copie remise ; après la date limite (ou compo close) → « Composition terminée ». */
(function(){
 if(typeof RIC==='undefined'||typeof startFil!=='function')return;
 const LS=RIC.LS,PK='ri_compo_lien',QK='ri_compo_envois',NK='ri_compo_nom';
 let C=null;                       // compo en cours : {code,titre,mid,k,mode,chrono_min,date_limite,nom,ids,t0,etat}
 const enFil=()=>!!(C&&C.lance&&FILS&&FILS.mode==='compo'&&FILS.compo===C.code);
 window.riCompo=()=>C;
 const rpc=(fn,args,owner)=>RIC.rpc(fn,args,owner);
 const fmtDate=d=>{try{return new Date(d).toLocaleString('fr-FR',{weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})}catch(e){return String(d)}};

 /* ---------- accès : la gratuité ne vaut que pour le sujet du lien, pendant la compo ---------- */
 const _can=RIC.can;RIC.can=function(key){if(C&&C.lance&&C.mode!=='normal'){
   if(key==='fonction:explications'&&enFil())return C.mode==='gratuit'||RIC.off()||RIC.isPremium();
   if(key==='matiere:'+C.mid+'/sujet:'+(C.k+1))return true}return _can.apply(this,arguments)};
 const _qOk=RIC.qOk;RIC.qOk=function(qid){if(C&&C.lance&&C.mode!=='normal'&&C.ids&&C.ids.includes(qid))return true;return _qOk.apply(this,arguments)};

 /* ---------- fenêtre (chargement, présentation, messages) ---------- */
 function boite(html){let o=$('#ricompo');if(!o){o=document.createElement('div');o.id='ricompo';o.className='pmod';document.body.appendChild(o)}
  o.innerHTML=`<div class="pbox" style="max-width:440px">${html}</div>`;return o}
 function fermer(){const o=$('#ricompo');if(o)o.remove()}
 /* fenêtre « Nouveautés » de l'appli : mise de côté pendant la compo, montrée ensuite (« Voir d'autres sujets ») */
 let NOTE=null;function cacherNote(){const n=document.getElementById('relNote');if(n&&C){NOTE=n;n.remove()}}
 const autresBtn=(cls)=>`<button class="btn ${cls||'light'}" data-cp="autres" style="width:100%;margin-top:8px">${T('cp.autres','📚 Voir d’autres sujets')}</button>`;
 function lier(o){$$('[data-cp="autres"]',o).forEach(b=>b.onclick=voirAutres)}
 function message(titre,texte,reessayer){const o=boite(`<h3>${titre}</h3><div class="muted" style="margin:6px 0 10px">${texte}</div>${reessayer?`<button class="btn coral" data-cp="re" style="width:100%">${T('cp.re','🔄 Réessayer')}</button>`:''}${autresBtn(reessayer?'light':'coral')}`);
  lier(o);const r=$('[data-cp="re"]',o);if(r)r.onclick=()=>ouvrir(reessayer)}

 /* ---------- « Tu peux retrouver ce sujet dans : … » (après l'envoi de la note) ---------- */
 function ouChemin(mid,k){const m=MATI[mid];if(!m)return'';const t=String(sujTitre(mid,k)||''),p=t.split(' · ');let parts;
  if(p[0]==='J'&&p.length>2)parts=[Tx('rc.j','🎓 Préparation au D.E (J)'),'J · '+p[1],p.slice(2).join(' · ')];
  else if(vueSuj(m)&&p.length>1)parts=p;else parts=[Tx('cp.ou.suj','Sujets'),t];
  return [Tx('cp.ou.acc','Accueil'),(m.emo?m.emo+' ':'')+(m.title||m.short)].concat(parts).join(' › ')}
 function ouHTML(mid,k){const c=ouChemin(mid,k);if(!c)return'';return `<div class="small" style="margin-top:10px;text-align:left;line-height:1.5">📍 ${T('cp.ou','Tu peux retrouver ce sujet dans l’appli :')} <b>${esc(c)}</b>${S.onb?`<br><button class="btn light" style="margin-top:6px" onclick="riCompoCours()">${T('cp.ou.go','📂 Aller à ce sujet')}</button>`:''}</div>`}
 window.riCompoCours=function(){const mid=C&&C.mid,ids=C&&C.ids&&C.ids.slice(),t=C&&sujTitre(mid,C.k);voirAutres();if(!(mid&&MATI[mid]&&S.onb))return;
  try{if(FIL_APPLI[MATI[mid].src]&&RIC.can('matiere:'+mid+'/appli')){window.__riVaSujet={mid,ids,t};VSTACK=[];go('appview',{id:mid});return}}catch(e){}
  try{openMat(mid)}catch(e){}};
 /* ---------- « Voir d'autres sujets » : fin de la compo, accueil de l'appli (ou premier accueil si première visite) ---------- */
 function voirAutres(){const nom=C&&C.nom;C=null;fermer();if(NOTE){document.body.appendChild(NOTE);NOTE=null}clearInterval(FILT);FILS=null;
  LS.set(PK,'');if(!S.onb&&nom&&!S.name)S.name=nom;tab('home');window.scrollTo(0,0)}
 window.riCompoAutres=voirAutres;

 /* ---------- ouvrir un lien ---------- */
 async function ouvrir(code){const owner=RICloud.uid();if(!owner){RIAuth.show();return}C=C||{code,owner};[0,800,1600,3000,5000].forEach(t=>setTimeout(cacherNote,t));boite(`<h3>${T('cp.load','⏳ Ouverture de la composition…')}</h3>`);let d;
  try{const P=PRE&&PRE.code===code?PRE.p:null;PRE=null;let er=null;const att=ms=>new Promise(r=>setTimeout(r,ms)),CK='ri_compo_lu_'+code;
   for(let i=0;i<4&&!d;i++){try{d=await (i===0&&P?P:rpc('compo_lire',{p_code:code,p_appareil:RIC.device()},owner));if(RICloud.uid()!==owner)return}catch(e){er=e;if(i<3)await att([1200,3000,6000][i])}}
   if(d&&d.ok){try{LS.set(CK,JSON.stringify(d))}catch(e){}}
   if(!d){let c=null;try{c=JSON.parse(LS.get(CK,'')||'null')}catch(e){}if(c&&c.ok)d=c;else throw er||new Error('compo')}}
  catch(e){if(/^402 /.test(e.message||''))message(T('cp.q.h','⏳ Composition momentanément indisponible'),T('cp.q','Le serveur des compositions est surchargé pour le moment. Réessaie un peu plus tard avec le même lien.'),code);
   else message(T('cp.err.h','📶 Composition indisponible'),T('cp.err','Impossible d’ouvrir la composition. Vérifie ta connexion Internet puis réessaie.'),code);return}
  if(!d||!d.ok){LS.set(PK,'');
   if(d&&d.raison==='terminee')message(T('cp.fin.h','⏰ Composition terminée'),(d.titre?'<b>'+esc(d.titre)+'</b><br>':'')+T('cp.fin','Cette composition est close : il n’est plus possible de composer.'));
   else message(T('cp.inv.h','🔗 Lien invalide'),T('cp.inv','Cette composition n’existe pas. Vérifie le lien reçu.'));return}
  if(/^xaux/i.test(d.mid||'')&&!(S&&S.fil==='AUX')){LS.set(PK,'');message(T('cp.aux.h','🩹 Composition des auxiliaires'),T('cp.aux','Cette composition est réservée aux élèves inscrits « Auxiliaire de santé ». Choisis cette filière dans ton profil pour la faire.'));return}
  if(d.protocole!=='serveur-v1'||!Array.isArray(d.qids)){message('Mise à jour du serveur requise','Cette composition ne fournit pas le protocole de notation attendu.');return}
  const m=MATI[d.mid];if(!m){message(T('cp.nos.h','📝 Sujet introuvable'),T('cp.nos','Le sujet de cette composition n’est plus dans l’appli.'));return}
  let L=[];for(let i=0;i<4;i++){try{const p=typeof plusPret==='function'&&plusPret(d.mid);if(p)await p;await ensureX(d.mid)}catch(e){}
   if(RICloud.uid()!==owner)return;
   L=sujets(d.mid);if(L.length&&(L[d.k]||d.sujet_titre))break;if(i<3)await new Promise(r=>setTimeout(r,[1200,3000,6000][i]))}
  if(!L.length||!(L[d.k]||d.sujet_titre)){message(T('cp.err.h','📶 Composition indisponible'),T('cp.err.q','Les questions de cette composition n’ont pas pu être chargées. Vérifie ta connexion Internet puis réessaie avec le même lien.'),code);return}
  let k=-1;
  if(d.sujet_titre){if(L[d.k]&&sujTitre(d.mid,d.k)===d.sujet_titre)k=d.k;else k=L.findIndex((x,i)=>sujTitre(d.mid,i)===d.sujet_titre)}else if(L[d.k])k=d.k;
  /* 01/12/2026 : sujet renommé depuis la création du lien (« · j1 et j7 identiques », titre changé au tableau de bord) : le lien suit son numéro */
  if(k<0&&L[d.k])k=d.k;
  if(k<0){message(T('cp.nos.h','📝 Sujet introuvable'),T('cp.nos','Le sujet de cette composition n’est plus dans l’appli.'));return}
  if(d.deja){LS.set(PK,'');C={code:d.code,mid:d.mid,k};message(T('cp.deja.h','✅ Compo déjà effectuée'),(d.titre?'<b>'+esc(d.titre)+'</b><br>':'')+T('cp.deja','Tu as atteint la limite de tentatives pour ce compte.')+ouHTML(d.mid,k));return}
  const ids=L[k].filter(id=>QI[id]&&!(typeof isNC==='function'&&isNC(QI[id]))&&!(window.riQuestionCachee&&riQuestionCachee(id)));
  if(!ids.length){message(T('cp.nos.h','📝 Sujet introuvable'),T('cp.off','Les questions de ce sujet sont en cours de correction : reviens un peu plus tard avec le même lien.'));return}
  const qref=(d.qids||[]).filter(id=>QI[id]&&!(typeof isNC==='function'&&isNC(QI[id]))&&!(window.riQuestionCachee&&riQuestionCachee(id)));
  if(JSON.stringify(ids)!==JSON.stringify(qref)||ids.some(id=>!['qcm','vf'].includes(QI[id].t))){message('Sujet différent de la composition','La liste des questions ne correspond pas au serveur. Actualise l’application ou contacte Fofana Mohamed.');return}
  const dec=Date.parse(d.maintenant)?Date.parse(d.maintenant)-Date.now():0;
  C={owner,code:d.code,titre:d.titre||'',mid:d.mid,k,mode:d.mode||'gratuit',chrono_min:d.chrono_min||0,fin:d.date_limite?Date.parse(d.date_limite)-dec:0,ids,sujet:sujTitre(d.mid,k),
   v2:'recompo' in d,recompo:!!d.recompo,essais:+d.essais||0,meilleure:d.meilleure!=null?+d.meilleure:null};
  presenter()}
 window.riCompoOuvrir=ouvrir;
 function presenter(){const m=MATI[C.mid],nom=String(LS.get(NK,'')||S.name||'').trim();
  const mode=C.mode==='gratuit'?T('cp.m.g','🎁 Composition gratuite : réponses et explications ouvertes'):C.mode==='reponses'?T('cp.m.r','🎁 Réponses gratuites · explications réservées aux élèves Premium'):'';
  const o=boite(`<div class="muted small" style="font-weight:700;letter-spacing:.04em">${T('cp.lbl','📝 COMPOSITION')}</div><h3 style="margin-top:4px">${esc(C.titre||C.sujet)}</h3>
   <div class="muted small">${esc(m.emo+' '+(m.short||m.title))}${C.titre?' · '+esc(C.sujet):''}</div>
   <div class="small" style="margin:10px 0;line-height:1.6">📋 ${T('cp.nq','{n} questions',{n:C.ids.length})}${C.chrono_min?'<br>⏱ '+T('cp.chr','{n} minutes : la compo se termine automatiquement à la fin du temps',{n:C.chrono_min}):''}${C.fin?'<br>📅 '+T('cp.dl','DATE LIMITE de la composition : {d}',{d:esc(fmtDate(C.fin))}):''}${mode?'<br>'+mode:''}</div>
   <label class="small" style="font-weight:700" for="cpNom">${T('cp.nom','Ton nom et prénom')}</label>
   <input class="tin" id="cpNom" maxlength="80" autocomplete="name" value="${esc(nom)}" placeholder="${esc(Tx('cp.nom.ph','Ex. Koné Awa'))}" style="width:100%;margin:6px 0 4px">
   ${C.recompo&&C.essais?`<div class="fb good" style="margin:0 0 8px;padding:8px 10px"><div class="small">${T('cp.deja.n','🔁 Tu as déjà composé {n} fois{m}.',{n:C.essais,m:C.meilleure!=null?Tx('cp.deja.m',' · meilleure note {x}/20',{x:String(C.meilleure).replace('.',',')}):''})}</div></div>`:''}
   <div class="muted small" style="margin-bottom:10px">${C.recompo?T('cp.info.re','Chaque tentative est enregistrée sur ton compte, dans la limite fixée par l’administrateur.'):T('cp.info','Ta note sera enregistrée avec ce nom. Une seule tentative par compte.')}</div>
   <button class="btn coral" data-cp="go" style="width:100%">${T('cp.go','▶ Commencer la composition')}</button>${autresBtn()}`);
  lier(o);const inp=$('#cpNom',o);$('[data-cp="go"]',o).onclick=()=>{const v=String(inp.value||'').replace(/\s+/g,' ').trim();if(v.length<2){toast(Tx('cp.nom.vide','Écris ton nom pour commencer'));inp.focus();return}lancer(v)}}
 async function lancer(nom){const active=C;if(!active||active.demarrage)return;active.demarrage=true;LS.set(NK,nom);
  try{const d=await rpc('compo_demarrer',{p_code:active.code,p_appareil:RIC.device(),p_nom:nom},active.owner);
   if(C!==active||RICloud.uid()!==active.owner)return;
   if(!d?.ok){message('Démarrage refusé',d?.raison==='essais'?'La limite de tentatives de ce compte est atteinte.':d?.raison==='appareils'?'Ce compte utilise déjà deux appareils.':'Cette composition est terminée ou indisponible.');return}
   if(JSON.stringify(d.qids)!==JSON.stringify(active.ids))throw new Error('Le sujet du serveur a changé. Contacte Fofana Mohamed.');
   const dec=Date.parse(d.maintenant)-Date.now(),fin=Date.parse(d.fin_autorisee)-dec;
   if(!Number.isFinite(fin)||fin<=Date.now())throw new Error('Le temps de cette tentative est écoulé.');
   const saved=LS.get('ri_compo_tentative:'+d.tentative,null);
   Object.assign(active,{nom,tentative:d.tentative,lance:true,fin,t0:Date.parse(d.debut_at)-dec});
   LS.set(PK,active.code);fermer();
   startFil(active.mid,active.ids.slice(),(active.titre?active.titre+' · ':'')+active.sujet,'compo',active.k,{min:active.chrono_min||0});
   if(!FILS||FILS.mode!=='compo')return;
   if(saved&&JSON.stringify(saved.ids)===JSON.stringify(active.ids)){FILS.ans=saved.ans||{};FILS.ok=Object.values(FILS.ans).filter(a=>a.ok&&!a.pending).length;}
   FILS.compo=active.code;FILS.end=fin-2000; // marge d'envoi, jamais une prolongation côté serveur
   filChrono();render();window.scrollTo(0,0);
  }catch(e){if(C===active)message('Composition non démarrée',esc(e.message),active.code)}finally{active.demarrage=false}}
 function sauvegarder(){if(!enFil()||!C.tentative||RICloud.uid()!==C.owner)return;
  LS.set('ri_compo_tentative:'+C.tentative,{ids:C.ids,ans:FILS.ans});}
 const _repCompo=filRep;filRep=function(){const r=_repCompo.apply(this,arguments);sauvegarder();return r};
 window.addEventListener('ri-cloud-account-change',()=>{C=null;fermer();});

 /* ---------- première visite : le sujet s'ouvre sans passer par l'écran d'accueil ---------- */
 const _render=render;render=function(){if(C&&C.lance&&VIEW==='fil'&&FILS&&FILS.mode==='compo'&&!S.onb&&SCREENS.fil){const o=SCREENS.fil.onb;SCREENS.fil.onb=1;try{return _render.apply(this,arguments)}finally{SCREENS.fil.onb=o}}return _render.apply(this,arguments)};

 /* ---------- fin : note envoyée, « Voir d'autres sujets » ---------- */
 function nb(){const ids=FILS.ids.filter(id=>QI[id]&&!(typeof isNC==='function'&&isNC(QI[id])));return{n:ids.length,ok:ids.filter(id=>FILS.ans[id]&&FILS.ans[id].ok&&!FILS.ans[id].pending).length}}
 function file(){return LS.get(QK,[])}
 let occupe=0,encore=0;
 async function vider(){const owner=RICloud.uid();if(!owner)return;if(occupe){encore=1;return}if(!file().length)return;occupe=1;
  try{do{encore=0;const L=RICloud.store.get(QK,[],owner),faits=new Set();
   for(const x of L){if(RICloud.uid()!==owner)break;const active=C,moi=active?.tentative===x.p_tentative;
    try{const r=await rpc('compo_remettre',x,owner);if(r?.ok||r?.raison==='terminee')faits.add(x.p_tentative);
     if(moi&&C===active){active.etat=r?.ok?'ok':r?.raison==='terminee'?'terminee':'refus';if(r?.ok){active.note=r.note;active.bonnes=r.bonnes;active.total=r.total;}}}
    catch(e){if(moi&&C===active){active.etat='err';active.erreur=e.message;}break}}
   if(faits.size)RICloud.store.set(QK,RICloud.store.get(QK,[],owner).filter(x=>!faits.has(x.p_tentative)),owner);
  }while(encore&&RICloud.uid()===owner&&file().length)}finally{occupe=0}maj()}
 function envoyer(){if(!C?.tentative||RICloud.uid()!==C.owner)return;
  try{sauvegarder();const x={p_tentative:C.tentative,p_reponses:RICloud.reponses(C.ids,QI,FILS.ans)};
   C.envoi=x;C.etat='envoi';LS.set(QK,file().filter(y=>y.p_tentative!==x.p_tentative).concat([x]));vider();
  }catch(e){C.etat='err';C.erreur=e.message;}}
 function maj(){const b=document.getElementById('filBilan');if(b&&enFil())b.innerHTML=filBilanHTML()}
 window.riCompoRenvoyer=()=>{if(C)C.etat='envoi';maj();vider()};
 window.riCompoRemettre=()=>{if(!enFil()||FILS.fin)return;const o=$('#riremise');if(o)o.remove();FILS.expire=true;clearInterval(FILT);render()};
 const _fin=filFin;filFin=function(){const avant=FILS&&FILS.fin;const r=_fin.apply(this,arguments);if(enFil()&&FILS.fin&&!avant&&!C.envoi)envoyer();return r};
 const _bil=filBilanHTML;filBilanHTML=function(){if(!enFil())return _bil.apply(this,arguments);const h=_bil.apply(this,arguments);
  if(!FILS.fin)return h+`<div class="center" style="margin-top:10px"><button class="btn light" onclick="riCompoDemanderRemise()">${T('cp.remettre','🏁 Terminer la compo maintenant')}</button></div>`;
  const s=nb(),sc=C.note??Math.round(s.ok/Math.max(1,s.n)*200)/10,e=C.etat;
  const st=e==='ok'||e==='deja'?`<div class="fb good" style="margin-top:10px"><div class="h">${T('cp.ok','✅ Compo effectuée avec succès avec la note de {n}/20',{n:String(sc).replace('.',',')})}</div>${ouHTML(C.mid,C.k)}</div>`
   :e==='err'?`<div class="fb bad" style="margin-top:10px"><div class="h">Copie conservée sur ce compte, mais non enregistrée au serveur. Une remise après l’échéance sera refusée. ${esc(C.erreur||'Réessaie avant la fin du temps.')}</div><button class="btn light" style="margin-top:8px" onclick="riCompoRenvoyer()">${T('cp.re','🔄 Réessayer')}</button></div>`
   :e==='terminee'?`<div class="fb bad" style="margin-top:10px"><div class="h">${T('cp.tard','⏰ Compo terminée après la clôture : la note n’a pas été enregistrée')}</div></div>`
   :e==='refus'?`<div class="fb bad" style="margin-top:10px"><div class="h">${T('cp.refus','⚠️ La note n’a pas pu être enregistrée')}</div></div>`
   :`<div class="muted small" style="margin-top:10px">${T('cp.envoi','⏳ Enregistrement de ta note…')}</div>`;
  return `<div class="card sf center"><h3>${T('cp.fini','🏁 Composition terminée')}</h3><div class="muted small">${esc(C.nom)}</div><div style="font-size:28px;font-weight:800">${sc}/20</div><div class="muted">${C.note!=null?'Note calculée par le serveur':'Estimation locale — non validée'} · ${T('fil.score','{ok} bonne(s) réponse(s) sur {n}',{ok:C.bonnes??s.ok,n:C.total??s.n})}</div>${st}
   ${C.recompo&&!(C.fin&&C.fin<Date.now())?`<button class="btn" style="margin-top:12px;width:100%" onclick="riCompoRecomposer()">${T('cp.recomp','🔄 Recomposer ce sujet')}</button>`
    :`<button class="btn" id="riReprendre" style="margin-top:12px;width:100%" onclick="riCompoReprendre()">${T('cp.reprendre','🔁 Reprendre ce sujet')}</button><div class="muted small" style="margin-top:4px">${T('cp.reprendre.s','Pour t’entraîner : ta note de compo reste celle-ci.')}</div>`}
   <button class="btn coral" style="margin-top:8px;width:100%" onclick="riCompoAutres()">${T('cp.autres','📚 Voir d’autres sujets')}</button></div>`};
 /* compo « recomposer plusieurs fois » : nouvelle copie, même nom, même chrono ; la copie précédente reste enregistrée (ou en file d'envoi) */
 window.riCompoRecomposer=function(){if(!C||!C.recompo||!enFil()||!FILS.fin||C.etat!=='ok')return;const nom=C.nom;
  if(C.envoi&&C.note!=null&&(C.meilleure==null||C.note>C.meilleure))C.meilleure=C.note;C.essais=(C.essais||0)+1;
  C.envoi=null;C.etat=null;C.note=null;C.tentative=null;C.lance=false;clearInterval(FILT);FILS=null;lancer(nom)};
 /* « Reprendre ce sujet » (compo sans recomposition) : les mêmes questions en entraînement, sur la même page, en haut ; rien n'est envoyé */
 window.riCompoReprendre=function(){if(!C||!enFil()||!FILS.fin)return;const mid=C.mid,ids=C.ids.slice(),k=C.k,lab=(C.titre?C.titre+' · ':'')+C.sujet;
  C=null;fermer();if(NOTE){document.body.appendChild(NOTE);NOTE=null}clearInterval(FILT);FILS=null;LS.set(PK,'');
  startFil(mid,ids,lab,'suj',k);window.scrollTo(0,0)};
 window.riCompoDemanderRemise=function(){let o=$('#riremise');if(o)o.remove();o=document.createElement('div');o.id='riremise';o.className='pmod';const s=FILS?nb():{n:0};
  const r=FILS?Object.keys(FILS.ans).filter(id=>!FILS.ans[id].pending).length:0;
  o.innerHTML=`<div class="pbox"><h3>${T('cp.rq.h','🏁 Terminer la compo ?')}</h3><div class="muted small">${T('cp.rq','Tu as répondu à {r} question(s) sur {n}. Ensuite, tu ne pourras plus répondre.',{r,n:s.n})}</div>
   <button class="btn coral" data-rm="ok" style="width:100%;margin-top:12px">${T('cp.rq.ok','🏁 Terminer la compo')}</button><button class="btn light" data-rm="x" style="width:100%;margin-top:8px">${T('cp.rq.x','✍️ Continuer à composer')}</button></div>`;
  document.body.appendChild(o);$('[data-rm="ok"]',o).onclick=()=>riCompoRemettre();$('[data-rm="x"]',o).onclick=()=>o.remove();o.onclick=e=>{if(e.target===o)o.remove()}};
 /* « ✕ Quitter » pendant la compo : proposer de remettre la copie ; après la remise : « Voir d'autres sujets » */
 const _quit=quitFil;quitFil=function(){if(enFil()){if(FILS.fin){voirAutres();return}riCompoDemanderRemise();return}return _quit.apply(this,arguments)};
 const _rec=filRecommencer;filRecommencer=function(){if(enFil())return;return _rec.apply(this,arguments)};

 /* ---------- au démarrage : lien ?compo=CODE (gardé si la page se recharge avant de commencer) ---------- */
 let PRE=null;
 function lien(){let code=String(new URLSearchParams(location.search).get('compo')||LS.get(PK,'')||'').trim().toUpperCase();
  if(/^[A-F0-9]{12}$/.test(code)){LS.set(PK,code);ouvrir(code)}}
 (function w(){if(!window.PORTAIL_READY){setTimeout(w,100);return}
  if((typeof EDITMODE!=='undefined'&&EDITMODE)||window.PORTAIL_EDITOR)return;
  vider();addEventListener('online',vider);lien();})();
 let compteCompo=RICloud.uid();
 window.addEventListener('ri-auth-session',()=>{const next=RICloud.uid(),change=next!==compteCompo;compteCompo=next;if(window.PORTAIL_READY&&next&&change){vider();lien();}});
})();

/* ======================= APPLI INSTALLÉE OU NON (supabase/installations) =======================
   À l'ouverture, l'appli signale si elle est ouverte depuis l'icône de l'écran d'accueil ou dans le navigateur, et si
   elle sait qu'elle est installée (Android / Chrome : navigator.getInstalledRelatedApps + related_applications du
   manifeste). Le tableau de bord en tire le nombre de téléphones équipés. Tant que l'appli n'est pas installée, la
   proposition d'installation revient toutes les 10 minutes (jamais pendant une compo). */
(function(){
 if(typeof RIC==='undefined'||typeof isStandalone!=='function')return;
 let RELATED=null;                              // true : installée · false : pas installée · null : on ne sait pas
 window.riInstallee=()=>({icone:isStandalone(),related:RELATED,installed:!!S.installed,bip:!!BIP});
 async function verifier(){try{if(isStandalone()){RELATED=true;return}
  if(navigator.getInstalledRelatedApps){const L=await navigator.getInstalledRelatedApps();RELATED=!!(L&&L.some(a=>a.platform==='webapp'));
   if(RELATED){if(!S.installed){S.installed=1;save()}const d=$('#instAsk');if(d)d.remove()}}}catch(e){}}
 const etat=()=>isStandalone()?true:RELATED!==null?RELATED:BIP?false:(S.installed?true:null);
 async function signaler(force){if(RIC.off()||!navigator.onLine)return;const mode=isStandalone()?'icone':'navigateur',inst=etat(),k=mode+'|'+inst,L=RIC.LS.get('ri_inst_sig',{})||{};
  if(!force&&L.k===k&&Date.now()-(L.t||0)<6*36e5)return;
  const args={p_appareil:RIC.device(),p_mode:mode,p_installe:inst,p_plateforme:isIOS()?'ios':/android/i.test(navigator.userAgent)?'android':'autre'};
  try{const r=await RIC.rpc('app_installee',args);if(r?.ok)RIC.LS.set('ri_inst_sig',{k,t:Date.now()})}catch(e){}}
 addEventListener('beforeinstallprompt',()=>{RELATED=false;if(S.installed){S.installed=0;save()}setTimeout(()=>signaler(),3000)});   /* Chrome propose l'installation : l'appli n'est pas (plus) installée */
 addEventListener('appinstalled',()=>{RELATED=true;setTimeout(()=>signaler(true),500)});
 setInterval(()=>{if(!document.hidden)instAsk()},6e5);
 (function w(){if(!window.PORTAIL_READY){setTimeout(w,200);return}if(window.PORTAIL_EDITOR||(typeof EDITMODE!=='undefined'&&EDITMODE))return;
  verifier().then(()=>{setTimeout(()=>signaler(),4000);if(RELATED===false&&!BIP&&!isIOS()&&/android/i.test(navigator.userAgent))setTimeout(()=>instAsk(),3000)})})();
})();

/* ======================= DOCUMENT DE RÉVISION : séries de la Prépa examen D.E par chapitre =======================
   Dans la rubrique d'accueil « DOCUMENT DE REVISION INFAS », chaque matière qui a une Prépa examen D.E
   (Santé publique, Santé infantile) montre aussi ses séries par chapitre, sous ses sujets. */
(function(){const b=BLK['home.sujets'];if(!b||typeof prepChs!=='function')return;
 function prepDe(mid){const l=FICHE_LINKS.find(x=>x.mid===mid&&x.k==='prep');return l?{l,L:prepChs(l.pre)}:{L:[]}}
 window.riPrepDocHTML=function(mid){const P=prepDe(mid);if(!P.L.length)return'';const Q=QBM.xprepade||[];
  return `<div class="rc-sub">${T('hsuj.prep','🎓 Prépa examen D.E · par chapitre')}</div><div class="sf">${P.L.map(x=>{const n=Q.filter(q=>q.c===x.i),d=n.filter(q=>S.qs[q.id]).length;
   return `<div class="li" onclick="go('dech',{id:'xprepade',c:${x.i}})"><span class="em">🎓</span><span class="tx"><b>${esc(x.c.slice(P.l.pre.length))}</b><small>${T('sx.n','{n} questions · {d} déjà faites',{n:n.length,d})}</small></span><span class="go">›</span></div>`}).join('')}</div>`};
 /* Prépa examen D.E en « épreuves corrigées » (Chirurgie : recueil des travaux pratiques) */
 const ATT={};
 function epreuves(mid){const P=plusOf(mid);if(P&&P.prep&&(P.prep.sujets||[]).length)return P.prep.sujets;
  if(!ATT[mid]&&typeof needX==='function'&&needX('plus-'+mid)){ATT[mid]=1;const pr=plusPret(mid);if(pr&&pr.then)pr.then(()=>{if(VIEW==='home')render()}).catch(()=>{})}return[]}
 window.riPrepEpreuvesHTML=function(mid){const L=epreuves(mid);if(!L.length)return'';const jm=jsq(mid);
  return `<div class="rc-sub" style="margin-top:12px">${T('hsuj.prep2','🎓 Prépa examen D.E · épreuves corrigées')}</div>`+L.map((x,k)=>{let seen=0,ok=0;(x.ids||[]).forEach(id=>{const r=S.qs[id];if(r){seen++;if(r.l)ok++}});
   return `<div class="suj sf" onclick="startFil('${jm}',plusOf('${jm}').prep.sujets[${k}].ids,'${jsq(x.t)}','prep')"><div class="no"><small>${esc(Tx('pp.no','ÉPREUVE'))}</small>${k+1}</div><div class="tx"><b>${esc(x.t)}</b><small>${T('hsuj.s','{n} questions · {seen} faites · ✅ {ok}',{n:(x.q||x.ids||[]).length,seen,ok})}</small></div></div>`}).join('')};
 /* En tête de chaque document : Prépa examen D.E (chapitres / épreuves) et sujets de révision ajoutés ; puis « 📝 Sujets » */
 const _h=b.html;b.html=function(){let h=_h.apply(this,arguments);if(!h)return h;
  const W=document.createElement('div');W.innerHTML=h;let ch=false;
  myMats().filter(m=>m.accueil&&(QBM[m.id]||[]).length).forEach(m=>{const D=[...W.querySelectorAll('details.hsuj')].find(d=>{const x=d.querySelector('summary b');return x&&x.textContent===m.emo+' '+revTitre(m)});if(!D)return;
   const box=D.querySelector(':scope>div');if(!box)return;const L=sujets(m.id),rx=new RegExp("startSujet\\('"+m.id.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+"',(\\d+)\\)");
   const revRows=[...box.querySelectorAll('.suj')].filter(r=>{const k=(String(r.getAttribute('onclick')||'').match(rx)||[])[1];return k!=null&&L[+k]&&L[+k].rev});
   const prep=riPrepDocHTML(m.id)+riPrepEpreuvesHTML(m.id);if(!prep&&!revRows.length)return;ch=true;
   const top=document.createElement('div');top.innerHTML=prep;
   if(revRows.length){const t0=String(sujTitre(m.id,L.findIndex(x=>x.rev))||'').replace(/\s+sujet\s+\d+\s*$/i,'').replace(/\s+·\s+.*$/,'');const hd=document.createElement('div');   /* « Chirurgie 2 · Brûlures » → en-tête « Chirurgie 2 » */hd.className='rc-sub';if(prep)hd.style.marginTop='12px';hd.textContent='📘 '+(t0||Tx('hsuj.rev','Sujets de révision'));top.appendChild(hd);revRows.forEach((r,n)=>{const no=r.querySelector('.no');if(no)no.innerHTML=`<small>${esc(Tx('sujets.no','SUJET'))}</small>${n+1}`;top.appendChild(r)})}   /* numérotés 1, 2, 3… comme leur titre */
   const hs=document.createElement('div');hs.className='rc-sub';hs.style.marginTop='12px';hs.innerHTML=T('hsuj.sujets','📝 Sujets');
   if(box.querySelector('.suj'))box.insertBefore(hs,box.firstChild);while(top.lastChild)box.insertBefore(top.lastChild,box.firstChild);   /* insérés à l'envers en tête : l'ordre est gardé */
   const sm=D.querySelector('summary small'),nc=prepDe(m.id).L.length,ne=epreuves(m.id).length;
   if(sm&&revRows.length)sm.innerHTML=sm.innerHTML.replace(L.length+' ',(L.length-revRows.length)+' ');
   if(sm)sm.innerHTML+=(nc?' · '+nc+' '+esc(Tx('hsuj.ch','chapitres Prépa D.E')):'')+(ne?' · '+ne+' '+esc(Tx('hsuj.ep','épreuves Prépa D.E')):'')+(revRows.length?' · '+revRows.length+' '+esc(Tx('hsuj.nr','de révision')):'')});
  return ch?W.innerHTML:h}})();

/* ======================= RÉSUMÉ DE PÉDIATRIE POUR LE D.E : la fiche du PDF à l'identique =======================
   Pour les fiches tirées d'un PDF (ajout « xresped »), chaque chapitre montre d'abord la ou les pages du PDF
   (découpées à l'identique, surlignages compris), puis le texte de la fiche. */
(function(){const PDF={xresped:1};if(typeof resChapHTML0!=='function')return;const _r=resChapHTML0;
 /* images en data: (fichier de données chargé à la demande) : enregistrées une fois comme les autres images */
 const VU=new WeakSet();
 function reg(mid){const R=resOf(mid).R;if(!R||VU.has(R))return;VU.add(R);R.ch.forEach((c,i)=>{c.imgs=(c.imgs||[]).map((x,j)=>{if(String(x[0]).startsWith('data:')){const k='xr'+mid+'_'+i+'_'+j;IMGR[k]=x[0];return[k,x[1]]}return x})})}
 const B0=BLK['resumes.main'];if(B0){const _m=B0.html;B0.html=function(){try{if(ctx&&PDF[ctx.id])reg(ctx.id)}catch(e){}return _m.apply(this,arguments)}}
 resChapHTML0=function(mid,i){if(!PDF[mid])return _r.apply(this,arguments);reg(mid);const ov=((E.content.res||{})[mid]||{})[i];if(ov!=null)return ov;
  const c=(resOf(mid).R.ch[i])||{pts:[],tabs:[],imgs:[]};let h='';
  if(c.imgs.length)h+=`<h4>${esc(Tx('resumes.pdf','📄 La fiche du PDF'))}</h4>`+c.imgs.map(x=>`<figure class="rpdf" style="margin:0 0 10px"><img loading="lazy" decoding="async" src="${imgSrc(x[0])}" alt="${esc(x[1])}" loading="lazy" style="width:100%;height:auto;border:1px solid var(--line,#ddd);border-radius:10px;background:#fff" onclick="zoomImg('${x[0]}','${jsq(x[1])}')"><figcaption class="muted small">${esc(x[1])} · ${esc(Tx('resumes.zoom','touche pour agrandir'))}</figcaption></figure>`).join('');
  if(c.pts.length)h+=`<details style="margin-top:6px"><summary><b>${esc(Tx('resumes.txt','📝 Texte de la fiche'))}</b></summary><ul class="rpts">${c.pts.map(p=>`<li>${p[0]?`<b>${esc(p[0])}</b><br>`:''}${esc(p[1])}</li>`).join('')}</ul>${c.tabs.map(t=>tableHTML(t)).join('')}</details>`;
  return h||_r.apply(this,arguments)}})();

/* ======================= CORRECTION NATIONALE : ORDRE OU ALÉATOIRE AVANT DE COMPOSER =======================
   Sujets des examens blancs (arbre matière › antenne › année, sujets J, et lancement depuis l'appli complète) :
   le sujet s'ouvre, puis une fenêtre demande « Dans l'ordre » ou « Ordre aléatoire » avant la première réponse. */
(function(){const CN={xmvkq4zed:1};
 function choisir(){if(typeof FILS==='undefined'||!FILS||FILS.mode==='compo'||FILS.alea||window.__riLienSuj)return;   /* lien direct ?sujet= : pas de fenêtre */const n=FILS.ids.length;if(n<2)return;
  let o=$('#riordre');if(o)o.remove();o=document.createElement('div');o.id='riordre';o.className='pmod';const pref=S.ordre==='alea'?'alea':'ordre';
  o.innerHTML=`<div class="pbox"><h3>📝 ${esc(FILS.label||'')}</h3><div class="muted small">${n} ${esc(Tx('or.q','questions'))}</div>
   <div class="small" style="font-weight:700;margin:12px 0 6px">${T('or.h','Comment veux-tu composer ?')}</div>
   <button class="btn ${pref==='ordre'?'coral':'light'}" data-or="ordre" style="width:100%">${T('or.ordre','🔢 Dans l’ordre')}</button>
   <button class="btn ${pref==='alea'?'coral':'light'}" data-or="alea" style="width:100%;margin-top:8px">${T('or.alea','🔀 Ordre aléatoire')}</button>
   <button class="btn light" style="width:100%;margin-top:8px" id="riordreX">${T('ui.cancel','Annuler')}</button></div>`;
  document.body.appendChild(o);const F=FILS;
  $('#riordreX',o).onclick=()=>{o.remove();if(FILS===F)quitFil()};
  $$('[data-or]',o).forEach(b=>b.onclick=()=>{const v=b.dataset.or;S.ordre=v;save();o.remove();
   if(FILS!==F||Object.keys(F.ans||{}).length)return;const nat=riOrdreNat(F.ids,F.mid);
   if(v==='alea'){F.ids=riMelangeCas(nat);F.alea=1}else F.ids=nat;render();window.scrollTo(0,0)})}
 const _st=startSujet;startSujet=function(mid,k){const r=_st.apply(this,arguments);if(CN[mid]&&VIEW==='fil'&&FILS&&FILS.mid===mid)choisir();return r};
 if(typeof window.riFilAppli==='function'){const _fa=window.riFilAppli;window.riFilAppli=function(){const cn=!!(ctx&&CN[ctx.id]);const r=_fa.apply(this,arguments);try{if(r&&cn&&FILS&&FILS.mode==='app')setTimeout(choisir,50)}catch(e){}return r}}
})();

/* ======================= SEMAINE GRATUITE (tableau de bord › Cours gratuits / Premium) =======================
   Pendant la période choisie par l'administrateur, tout est ouvert à tous : sujets, questions, réponses et
   explications. Un bandeau l'annonce sur l'accueil. Réglage : app_settings « public.access » → promo {actif, du, au, titre}. */
(function(){if(typeof RIC==='undefined')return;
 RIC.promo=function(){const p=RIC.cfg&&RIC.cfg.promo;if(!p||!p.actif)return null;const t=Date.now(),du=p.du?Date.parse(p.du):0,au=p.au?Date.parse(p.au):0;if((du&&t<du)||!au||t>au)return null;return p};
 const _can=RIC.can;RIC.can=function(key){if(RIC.promo()&&!/^fonction:(?:admin|studio)/.test(String(key||'')))return true;return _can.apply(this,arguments)};
 const _qOk=RIC.qOk;RIC.qOk=function(){if(RIC.promo())return true;return _qOk.apply(this,arguments)};
 const _prem=RIC.isPremium;RIC.isPremium=function(){if(RIC.promo())return true;return _prem.apply(this,arguments)};
 const fmt=d=>{try{return new Date(d).toLocaleString('fr-FR',{weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})}catch(e){return''}};
 B('home.promo','Semaine gratuite (accueil)',()=>{const p=RIC.promo();if(!p)return'';return `<div class="card sf" style="background:linear-gradient(135deg,#16a34a,#0d9488);color:#fff;border:0"><div style="font-size:18px;font-weight:800">${esc(p.titre||Tx('promo.t','🎁 Semaine gratuite'))}</div>
   <div style="margin-top:4px;opacity:.95;white-space:pre-line;overflow-wrap:anywhere">${p.texte?esc(String(p.texte).slice(0,1500)).replace(/\{date\}/g,esc(fmt(p.au))):T('promo.s','Tous les sujets, toutes les questions, les réponses et les corrections sont gratuits jusqu’au {d}. Profites-en !',{d:esc(fmt(p.au))})}</div></div>`});
 const H=SCREENS.home&&SCREENS.home.blocks;if(H&&!H.includes('home.promo')){H.splice(Math.min(1,H.length),0,'home.promo')}
 const _lo=layoutOf;layoutOf=function(sc){const L=_lo.apply(this,arguments);if(sc!=='home'||!Array.isArray(L)||L.some(b=>b.id==='home.promo'))return L;const C=L.slice();C.splice(Math.min(1,C.length),0,{id:'home.promo',inst:'home.promo'});return C};
 setInterval(()=>{const on=!!RIC.promo();if(on!==RIC.__promo){RIC.__promo=on;if(typeof render==='function'&&!EDITMODE)render()}},6e4);RIC.__promo=!!RIC.promo();
})();

/* ======================= FIN DE MA COMPOSITION · CORRECTION À LA FIN · MES NOTES =======================
   Tous les sujets (sauf les compos par lien, qui ont leur propre fin) : le résultat ne s'affiche plus tout seul ;
   l'élève touche « 🏁 Fin de ma composition » et voit sa note finale, avec « Reprendre le sujet » et
   « Refaire mes questions ratées ». Sujets réglés « correction à la fin » dans le tableau de bord (public.access →
   fincorr) : pendant la composition, ni bonne réponse ni explication ; tout apparaît à la fin.
   Chaque fin de sujet est gardée dans S.notes : écran « 📊 Mes notes » (accueil, statistiques) avec l'évolution. */
(function(){
 const actif=()=>typeof FILS!=='undefined'&&FILS&&FILS.mode!=='compo';
 function fcOn(){if(!FILS)return false;if(FILS.fc===undefined){const F=(typeof RIC!=='undefined'&&RIC.cfg&&RIC.cfg.fincorr)||{};FILS.fc=!!(FILS.k!=null&&(F['matiere:'+FILS.mid+'/sujet:'+(FILS.k+1)]||F['matiere:'+FILS.mid]))}return FILS.fc}
 window.riFinCorr=()=>!!(FILS&&fcOn());
 /* le sujet ne se termine que par « Fin de ma composition » (ou la fin du temps) */
 const _ft=filTermine;filTermine=function(){if(actif()&&!FILS.fin)return !!FILS.expire;return _ft.apply(this,arguments)};
 const vr=()=>FILS.ids.filter(id=>!(typeof isNC==='function'&&isNC(QI[id])));
 window.riFinCompo=function(force){if(!FILS||FILS.fin)return;const V=vr(),n=V.length,r=V.filter(id=>FILS.ans[id]&&!FILS.ans[id].pending).length;
  const go=()=>{const o=$('#rifin');if(o)o.remove();FILS.expire=true;FILS.finM=1;clearInterval(FILT);filFin();render();setTimeout(()=>{const b=document.getElementById('filBilan');if(b)b.scrollIntoView({behavior:'smooth',block:'start'})},80)};
  if(force||r>=n){go();return}
  let o=$('#rifin');if(o)o.remove();o=document.createElement('div');o.id='rifin';o.className='pmod';
  o.innerHTML=`<div class="pbox"><h3>${T('fc.q.h','🏁 Terminer la composition ?')}</h3><div class="muted small">${T('fc.q','Tu as répondu à {r} question(s) sur {n}. Les questions sans réponse compteront comme fausses.',{r,n})}</div>
   <button class="btn coral" data-f="ok" style="width:100%;margin-top:12px">${T('fc.q.ok','🏁 Fin de ma composition')}</button><button class="btn light" data-f="x" style="width:100%;margin-top:8px">${T('fc.q.x','✍️ Continuer')}</button></div>`;
  document.body.appendChild(o);$('[data-f="ok"]',o).onclick=go;$('[data-f="x"]',o).onclick=()=>o.remove();o.onclick=e=>{if(e.target===o)o.remove()}};
 /* correction à la fin : la réponse est enregistrée, sans dire si elle est juste */
 const _fc=filCarte;filCarte=function(q,i){let h=_fc.apply(this,arguments);if(!FILS)return h;
  if(FILS.fin&&FILS.finM&&!FILS.end)h=h.split(Tx('fil.exp','⏰ Pas répondu à temps')).join(Tx('fc.none','⚪ Pas de réponse'));
  if(!FILS.fin&&FILS.expire){filFin();if(FILS.fin)return _fc.apply(this,arguments)}   /* fin du temps : corrections tout de suite */
  if(FILS.fin||!fcOn())return h;const a=FILS.ans[q.id];if(!a)return h;
  const W=document.createElement('div');W.innerHTML=h;const card=W.firstElementChild;if(!card)return h;
  [...card.querySelectorAll('button.opt')].forEach((b,oi)=>{b.classList.remove('ok','ko');let pris;if(q.t==='vf')pris=(oi===0?1:0)===a.sel;else pris=isM(q)?(a.ms||[]).includes(oi):oi===a.sel;if(pris)b.classList.add('sel')});
  const kids=[...card.children],j=kids.findIndex(e=>e.classList&&e.classList.contains('fb'));if(j>=0)kids.slice(j).forEach(e=>{if(!e.classList.contains('ri-rep'))e.remove()});
  card.insertAdjacentHTML('beforeend',`<div class="fb neu"><div class="h">${T('fc.saved','📝 Réponse enregistrée · la correction s’affichera à la fin')}</div></div>`);return W.innerHTML};
 const _top=filTopHTML;filTopHTML=function(){const h=_top.apply(this,arguments);if(!FILS||FILS.fin||!fcOn())return h;return h.replace(/ · ✅ \d+/,'')};
 /* note de fin gardée dans « Mes notes » */
 /* questions ratées d'une compo, avec ma réponse : [id, sel | [cases] | texte | null (sans réponse)] */
 function koNote(){return vr().filter(id=>!(FILS.ans[id]&&FILS.ans[id].ok&&!FILS.ans[id].pending)).slice(0,300).map(id=>{const a=FILS.ans[id];
  return [id,!a?null:a.ms?a.ms.slice():a.txt!=null?String(a.txt).slice(0,200):a.sel!=null?a.sel:null]})}
 function noter(){try{const n=vr().length;if(!n)return;const sc=Math.round(FILS.ok/n*200)/10,m=matOf(FILS.mid)||{};S.notes=S.notes||[];
  const e={t:Date.now(),mid:FILS.mid,k:FILS.k,lab:String(FILS.label||'').slice(0,120),mat:String(m.short||m.title||'').slice(0,60),ok:FILS.ok,n,sc,mode:FILS.mode,ko:koNote()};
  if(FILS.k==null&&FILS.ids.length<=300)e.ids=FILS.ids.slice();FILS.__note=e;S.notes.push(e);
  /* compo terminée : elle n'est plus « en cours » (sinon « Reprendre » proposait de continuer une compo finie) */
  const EC=S.encours||{};Object.keys(EC).forEach(c=>{const x=EC[c];if(x&&x.mid===FILS.mid&&x.mode===FILS.mode&&(FILS.k!=null?x.k===FILS.k:x.label===FILS.label))delete EC[c]});if(S.notes.length>400)S.notes=S.notes.slice(-400);save()}catch(e){}}
 const _fin=filFin;filFin=function(){const avant=FILS&&FILS.fin;const r=_fin.apply(this,arguments);if(FILS&&FILS.fin&&!avant)noter();return r};
 /* résultat final */
 const _bil=filBilanHTML;filBilanHTML=function(){if(!actif())return _bil.apply(this,arguments);return typeof sansNC==='function'?sansNC(bilan,this,arguments):bilan()};
 function bilan(){const n=FILS.ids.length;filFin();
  if(!FILS.fin){const r=FILS.ids.filter(id=>FILS.ans[id]&&!FILS.ans[id].pending).length;
   return `<div class="card sf center"><div class="muted small">${r<n?T('fil.reste','Encore {k} question(s) à faire dans ce sujet.',{k:n-r}):T('fc.all','✅ Tu as répondu à toutes les questions.')}</div>
    <button class="btn coral" style="width:100%;margin-top:10px;font-size:16px" onclick="riFinCompo()">${T('fc.btn','🏁 Fin de ma composition')}</button></div>`}
  if(FILS.__note){FILS.__note.ok=FILS.ok;FILS.__note.sc=Math.round(FILS.ok/n*200)/10;FILS.__note.ko=koNote();save()}
  const sc=Math.round(FILS.ok/n*200)/10,rep=FILS.ids.filter(id=>FILS.ans[id]&&!FILS.ans[id].pending).length,faux=FILS.ids.filter(id=>!(FILS.ans[id]&&FILS.ans[id].ok&&!FILS.ans[id].pending)),col=sc>=14?'#16a34a':sc>=10?'#d97706':'#dc2626';
  return `<div class="card sf center"><h3>${T('fc.res','🏁 Résultat final')}</h3><div style="font-size:40px;font-weight:800;color:${col}">${String(sc).replace('.',',')}/20</div>
   <div class="muted">${T('fil.score','{ok} bonne(s) réponse(s) sur {n}',{ok:FILS.ok,n})}${n-rep?' · '+T('fc.sans','{k} sans réponse',{k:n-rep}):''}</div>
   <div style="display:grid;gap:8px;margin-top:14px">
    ${faux.length?`<button class="btn coral" onclick="riRefaireRates()">${T('fc.rates','❌ Refaire mes questions ratées ({n})',{n:faux.length})}</button>`:''}
    <button class="btn light" onclick="riReprendre()">${T('fc.again','🔁 Reprendre le sujet')}</button>
    <button class="btn light" onclick="go('notes')">${T('fc.notes','📊 Mes notes')}</button>
    <button class="btn light" onclick="quitFil()">${T('fil.retour','← Retour')}</button></div></div>`};
 window.riReprendre=function(){if(!FILS)return;const k=FILS.k,mid=FILS.mid;if(FILS.mode==='suj'&&k!=null&&typeof startSujet==='function'){startSujet(mid,k);return}FILS.finM=0;filRecommencer()};
 window.riRefaireRates=function(){if(!FILS)return;const ids=vr().filter(id=>!(FILS.ans[id]&&FILS.ans[id].ok&&!FILS.ans[id].pending));if(!ids.length)return;
  startFil(FILS.mid,ids,(FILS.label||'')+' · '+Tx('fc.rates.l','questions ratées'),'diff',null)};
 const _rec=filRecommencer;filRecommencer=function(){if(FILS){FILS.finM=0;delete FILS.__note}return _rec.apply(this,arguments)};

 /* ---------- 📊 Mes notes ---------- */
 function notes(){const N=(S.notes||[]).slice(),t0=N.length?N[0].t:Infinity;
  (S.done||[]).forEach(d=>{if(d.t&&d.t<t0&&d.k!=null){const m=matOf(d.mid)||{};let lab='';try{lab=sujTitre(d.mid,d.k)}catch(e){}N.push({t:d.t,mid:d.mid,k:d.k,lab,mat:m.short||m.title||'',sc:d.sc,mode:'suj'})}});
  return N.filter(x=>x.sc!=null&&isFinite(x.sc)).sort((a,b)=>a.t-b.t)}
 window.riNotes=notes;
 function courbe(L){if(L.length<2)return'';const W=320,H=130,P=22,n=L.length,x=i=>P+i*(W-2*P)/(n-1),y=v=>H-P-(v/20)*(H-2*P);
  const pts=L.map((e,i)=>x(i).toFixed(1)+','+y(e.sc).toFixed(1)).join(' ');
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto" role="img" aria-label="${esc(Tx('nt.evo','Évolution de mes notes'))}">
   ${[0,10,20].map(v=>`<line x1="${P}" x2="${W-P}" y1="${y(v)}" y2="${y(v)}" stroke="currentColor" stroke-opacity=".15"/><text x="2" y="${y(v)+4}" font-size="10" fill="currentColor" fill-opacity=".6">${v}</text>`).join('')}
   <polyline points="${pts}" fill="none" stroke="#6C3BF5" stroke-width="2.5" stroke-linejoin="round"/>${L.map((e,i)=>`<circle cx="${x(i)}" cy="${y(e.sc)}" r="3.5" fill="${e.sc>=10?'#16a34a':'#dc2626'}"/>`).join('')}</svg>`}
 SCREENS.notes={n:'Mes notes',hdr:()=>miniHeader(T('nt.small','📊 Mes notes'),T('nt.title','Mes compos et mes sujets terminés')),blocks:['notes.main']};
 /* une compo = même cours + même sujet (ou même titre) : ses essais successifs */
 const cle=e=>e.mid+'|'+(e.k!=null?'k'+e.k:'l'+(e.lab||''));
 function compos(){const L=notes(),G={};L.forEach(e=>{const c=cle(e);(G[c]=G[c]||{cle:c,L:[]}).L.push(e)});return Object.values(G).sort((a,b)=>b.L[b.L.length-1].t-a.L[a.L.length-1].t)}
 window.riCompos=compos;
 const fN=v=>String(v).replace('.',','),colN=v=>v>=10?'#16a34a':'#dc2626',jour=t=>new Date(t).toLocaleDateString('fr-FR',{day:'numeric',month:'short'});
 function rateesParMat(){const G={};diffIds().forEach(id=>{const m=QI[id].m;(G[m]=G[m]||[]).push(id)});return Object.entries(G).map(([mid,ids])=>({mid,ids,m:matOf(mid)||{}})).sort((a,b)=>b.ids.length-a.ids.length)}
 function carteRatees(){const n=diffIds().length,M=rateesParMat();
  return `<div class="card sf ri-ratees" style="border:2px solid #fca5a5;background:#fff7f7"><h3 style="margin:0 0 4px">${T('nt.rat','❌ Mes questions ratées')}</h3>
   ${n?`<div style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap"><span style="font-size:34px;font-weight:900;color:#dc2626">${n}</span><span class="muted">${T('nt.rat.s','à revoir, dans {m} matière(s)',{m:M.length})}</span></div>
   <button class="btn coral" style="width:100%;margin-top:10px" onclick="riRateesTout()">${T('nt.rat.b','🔁 Refaire mes questions ratées')}</button>
   <button class="btn light" style="width:100%;margin-top:8px" onclick="go('ratees')">${T('nt.rat.v','📋 Voir par matière ›')}</button>`
   :`<div class="muted">${T('nt.rat.0','Aucune question ratée à revoir pour l’instant. 💪')}</div>`}</div>`}
 B('notes.main','Mes notes',()=>{const L=notes(),C=compos();const tete=carteRatees();
  if(!L.length)return tete+`<div class="card sf center"><div class="muted">${T('nt.vide','Pas encore de note : termine un sujet avec « 🏁 Fin de ma composition » et ta note apparaîtra ici.')}</div></div>`;
  const moy=Math.round(L.reduce((a,e)=>a+e.sc,0)/L.length*10)/10,best=Math.max(...L.map(e=>e.sc)),der=L.slice(-20),c=L.filter(e=>e.mode==='compo').length;
  return tete+`<div class="card sf"><div class="row2" style="text-align:center"><div><div style="font-size:26px;font-weight:800">${fN(moy)}/20</div><div class="muted small">${T('nt.moy','moyenne')}</div></div><div><div style="font-size:26px;font-weight:800">${fN(best)}/20</div><div class="muted small">${T('nt.best','meilleure note')}</div></div></div>
    <div class="muted small center" style="margin-top:6px">${T('nt.nb','{n} note(s) · dont {c} compo(s)',{n:L.length,c})}</div></div>
   ${der.length>1?`<div class="card sf"><h3>${T('nt.evo','📈 Mon évolution')}</h3>${courbe(der)}<div class="muted small">${T('nt.evo.s','Mes {n} dernières notes, de la plus ancienne à la plus récente',{n:der.length})}</div></div>`:''}
   <div class="card sf"><h3>${T('nt.hist2','🗂️ Toutes mes compos')}</h3><div class="muted small" style="margin:-4px 0 8px">${T('nt.hist2.s','Touche une compo pour la reprendre et comparer tes notes')}</div>
    ${C.slice(0,150).map(g=>{const e=g.L[g.L.length-1],n=g.L.length;
     return `<div class="li ri-compo" role="button" tabindex="0" style="cursor:pointer" onclick="riCompoOuv(${esc(JSON.stringify(g.cle))})"><span class="em">${e.mode==='compo'?'📝':'🎯'}</span><span class="tx"><b>${esc(e.lab||e.mat||'')}</b><small>${esc(e.mat||'')} · ${n>1?T('nt.ess','{n} essais',{n}):T('nt.ess1','1 essai')} · ${jour(e.t)}</small>
      ${n>1?`<span style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">${g.L.slice(-6).map(x=>`<span style="border-radius:999px;padding:2px 9px;font-weight:800;font-size:12.5px;background:${x.sc>=10?'#dcfce7':'#fee2e2'};color:${colN(x.sc)}">${fN(x.sc)}</span>`).join('')}</span>`:''}</span>
      <span style="font-weight:800;color:${colN(e.sc)};white-space:nowrap">${fN(e.sc)}/20</span><span style="color:#6C3BF5;font-weight:900;font-size:22px;margin-left:6px" aria-hidden="true">›</span></div>`}).join('')}</div>`});
 /* ---------- 📝 une compo : reprendre, comparer mes notes, mes réponses ratées ---------- */
 window.riCompoOuv=function(c){go('notecompo',{cle:c})};
 function laCompo(){const c=(typeof ctx!=='undefined'&&ctx&&ctx.cle)||window.__riCompo;window.__riCompo=c;return compos().find(g=>g.cle===c)}
 function txtRep(q,v){if(v==null)return Tx('nt.sansrep','(sans réponse)');if(q.t==='vf')return(v===true||v===1)?'Vrai':'Faux';
  if(Array.isArray(v))return v.map(i=>(q.o||[])[i]).filter(x=>x!=null).join(' ; ')||'—';if(typeof v==='number')return(q.o||[])[v]!=null?q.o[v]:'—';return String(v)}
 function bonne(q){if(q.t==='vf')return q.v?'Vrai':'Faux';if(q.am&&q.am.length)return q.am.map(i=>(q.o||[])[i]).join(' ; ');if(q.a!=null&&q.o)return q.o[q.a];return q.r||''}
 SCREENS.notecompo={n:'Ma compo',hdr:()=>miniHeader(T('cp.small','📝 Ma compo'),T('cp.title','Reprendre et comparer mes notes')),blocks:['compo.main']};
 B('compo.main','Ma compo',()=>{const g=laCompo();if(!g)return `<div class="card sf center"><div class="muted">${T('cp.vide','Compo introuvable.')}</div><button class="btn light" onclick="go('notes')">${T('fc.notes','📊 Mes notes')}</button></div>`;
  const L=g.L,e=L[L.length-1],d=Math.round((e.sc-L[0].sc)*10)/10,ko=(e.ko||[]).filter(x=>QI[x[0]]),ord=i=>i===0?'1er':(i+1)+'e';
  return `<div class="card sf"><div class="muted small">${e.mode==='compo'?'📝':'🎯'} ${esc(e.mat||'')}</div><h3 style="margin:2px 0 10px">${esc(e.lab||e.mat||'')}</h3>
   <div style="display:grid;gap:8px">${L.slice(-10).map((x,i,A)=>{const j=L.length-A.length+i;return `<div style="display:grid;grid-template-columns:6em minmax(0,1fr) 3.2em;gap:8px;align-items:center"><span class="muted small">${ord(j)} · ${jour(x.t)}</span><span style="height:12px;border-radius:9px;background:#eef"><span style="display:block;height:12px;border-radius:9px;width:${Math.max(2,x.sc*5)}%;background:${colN(x.sc)}"></span></span><b style="color:${colN(x.sc)};text-align:right">${fN(x.sc)}</b></div>`}).join('')}</div>
   ${L.length>1?`<div style="margin-top:10px;padding:10px;border-radius:12px;background:${d>=0?'#dcfce7':'#fee2e2'};color:${d>=0?'#14532d':'#7f1d1d'};font-weight:800;text-align:center">${d>=0?'📈 +':'📉 '}${fN(d)} ${T('cp.pts','point(s) depuis ton 1er essai')}</div>`:''}
   <button class="btn coral" style="width:100%;margin-top:12px" onclick="riNoteReprendre()">${T('cp.rep','🔁 Reprendre cette compo')}</button>
   ${ko.length?`<button class="btn" style="width:100%;margin-top:8px;background:#fff1f1;color:#dc2626;border:1.5px solid #fca5a5;font-weight:800" onclick="riNoteRatees()">${T('cp.rat','❌ Refaire mes {n} questions ratées',{n:ko.length})}</button>`:''}</div>
   <div class="card sf"><h3>${T('cp.repr','❌ Mes réponses ratées')}${L.length>1?' ('+ord(L.length-1)+' essai)':''}</h3>
   ${!e.ko?`<div class="muted">${T('cp.ancien','Cette note date d’avant le suivi des réponses : refais la compo pour voir tes questions ratées ici.')}</div>`
    :!ko.length?`<div class="muted">${T('cp.parfait','Aucune question ratée à ce dernier essai. 🎉')}</div>`
    :ko.map(([id,v])=>{const q=QI[id];return `<details class="li" style="display:block;cursor:pointer"><summary style="list-style:none"><b>${esc(String(q.q||'').slice(0,220))}</b>
      <div style="margin-top:6px;color:#dc2626">✗ ${T('cp.ma','Ma réponse')} : ${esc(txtRep(q,v))}</div><div style="color:#16a34a">✓ ${T('cp.bonne','Bonne réponse')} : ${esc(bonne(q))}</div></summary>
      ${q.x?`<div class="muted" style="margin-top:8px;white-space:pre-line">${esc(q.x)}</div>`:''}</details>`}).join('')}</div>`});
 window.riNoteReprendre=function(){const g=laCompo();if(!g)return;const e=g.L[g.L.length-1];
  if(e.k!=null&&typeof startSujet==='function'){startSujet(e.mid,e.k);return}
  if(e.ids&&e.ids.length){startFil(e.mid,e.ids,e.lab||'',e.mode==='compo'?'suj':(e.mode||'suj'));return}
  toast(Tx('cp.norep','Cette ancienne compo ne peut pas être reprise telle quelle : refais-la depuis sa matière.'))};
 window.riNoteRatees=function(){const g=laCompo();if(!g)return;const e=g.L[g.L.length-1],ids=(e.ko||[]).map(x=>x[0]).filter(id=>QI[id]);if(!ids.length)return;
  startFil(e.mid,ids,(e.lab||'')+' · '+Tx('fc.rates.l','questions ratées'),'diff',null)};
 /* ---------- ❌ toutes mes questions ratées (S.diff : une question sort dès qu'elle est réussie) ---------- */
 window.riRateesTout=function(mid){const ids=shuffle(diffIds(mid)).slice(0,20);if(!ids.length){toast(Tx('nt.rat.0','Aucune question ratée à revoir pour l’instant. 💪'));return}
  const m=mid?matOf(mid)||{}:null;startFil(mid||(QI[ids[0]]||{}).m,ids,Tx('nt.rat.l','Mes questions ratées')+(m?' · '+(m.short||m.title||''):''),'diff',null)};
 SCREENS.ratees={n:'Mes questions ratées',hdr:()=>miniHeader(T('rt.small','❌ Mes questions ratées'),T('rt.title','Toutes mes erreurs, par matière')),blocks:['ratees.main']};
 B('ratees.main','Mes questions ratées',()=>{const n=diffIds().length,M=rateesParMat();
  if(!n)return `<div class="card sf center"><div class="muted">${T('nt.rat.0','Aucune question ratée à revoir pour l’instant. 💪')}</div></div>`;
  return `<div class="card sf" style="text-align:center"><div style="font-size:40px;font-weight:900;color:#dc2626">${n}</div><div class="muted">${T('rt.s','questions ratées à revoir')}</div>
    <div class="muted small" style="margin-top:4px">${T('rt.aide','Une question sort de la liste dès que tu la réussis.')}</div>
    <button class="btn coral" style="width:100%;margin-top:10px" onclick="riRateesTout()">${T('rt.tout','🔁 Tout refaire (par séries de 20)')}</button></div>
   <div class="card sf"><h3>${T('rt.pm','Par matière')}</h3>${M.map(x=>`<div class="li"><span class="em">${esc(x.m.emo||'📘')}</span><span class="tx"><b>${esc(x.m.short||x.m.title||x.mid)}</b><small>${T('rt.n','{n} question(s) ratée(s)',{n:x.ids.length})}</small></span>
    <button class="btn coral" style="flex:none;width:auto;padding:7px 14px;font-size:13px" onclick="riRateesTout(${esc(JSON.stringify(x.mid))})">${T('rt.ref','Refaire')}</button></div>`).join('')}</div>`});
 /* accès : accueil (carte « Bonjour ») et statistiques */
 /* sous le nom, sur la carte « Bonjour » de l'accueil (nouvelle et ancienne interface) */
 const _rn=render;render=function(){const r=_rn.apply(this,arguments);try{if(VIEW==='home'){const z=$('#app .ou-hi')||$('#app .hello .lv');if(z&&!$('.ri-notes',z.parentElement)){
   z.insertAdjacentHTML('beforeend',`<button class="ri-notes" onclick="go('notes')" style="display:inline-flex;align-items:center;gap:6px;margin-top:8px;border:1.5px solid #6C3BF5;background:#f3efff;color:#5B21B6;border-radius:999px;padding:6px 14px;font:inherit;font-weight:700;font-size:14px;cursor:pointer">${T('nt.btn','📊 Mes notes et mon évolution')}</button>`)}}}catch(e){}return r};
 B('stats.notes','Mes notes (statistiques)',()=>{const L=notes(),f=v=>String(v).replace('.',',');const moy=L.length?Math.round(L.reduce((a,e)=>a+e.sc,0)/L.length*10)/10:null;
  return `<div class="card sf"><h3>${T('nt.small','📊 Mes notes')}</h3><div class="muted small">${L.length?T('nt.st','{n} note(s) · moyenne {m}/20 · dernière {d}/20',{n:L.length,m:f(moy),d:f(L[L.length-1].sc)}):T('nt.vide2','Tes notes de compos et de sujets apparaîtront ici.')}</div>
   <button class="btn coral" style="margin-top:10px;width:100%" onclick="go('notes')">${T('nt.open','Voir mes notes et mon évolution')}</button></div>`});
 if(SCREENS.stats&&!SCREENS.stats.blocks.includes('stats.notes'))SCREENS.stats.blocks.unshift('stats.notes');
 const _lo=layoutOf;layoutOf=function(sc){const L=_lo.apply(this,arguments);if(sc!=='stats'||!Array.isArray(L)||L.some(b=>b.id==='stats.notes'))return L;return [{id:'stats.notes',inst:'stats.notes'}].concat(L)};
})();

/* =========================================================
   HEURES DE CONNEXION · une trace « connexion » (avec le nom tapé à l'accueil) à l'ouverture, au retour après 30 min et quand le nom, la filière ou la licence changent
   ========================================================= */
(function(){
 function cpt(){try{const t=RIC.session&&RIC.session.access_token;if(!t)return '';const b=t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');return String(JSON.parse(atob(b)).sub||'').slice(0,64)}catch(e){return ''}}
 function nomTape(){try{return String(S&&S.name||'').trim().slice(0,60)}catch(e){return ''}}
 function cx(){try{if(typeof RIC==='undefined'||!RIC.track||(RIC.off&&RIC.off()))return;const t=Date.now(),l=+(localStorage.getItem('ri_cx')||0),nm=nomTape(),dj=localStorage.getItem('ri_cxnom')||'';
  if(t-l<30*60000&&nm===dj)return;localStorage.setItem('ri_cx',String(t));localStorage.setItem('ri_cxnom',nm);
  const c=cpt(),p={};if(c)p.cpt=c;if(nm)p.nom=nm;RIC.track('connexion',p)}catch(e){}}
 window.riConnexion=cx;
 setTimeout(cx,5000);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')setTimeout(cx,1500)});
 /* nom, filière ou licence changés à l'accueil : envoyés tout de suite au tableau de bord */
 let vu=null;setInterval(()=>{try{const k=nomTape()+'|'+(S.fil||'')+'|'+(S.niv||'');if(vu===null){vu=k;return}if(k!==vu){vu=k;localStorage.removeItem('ri_cx');cx()}}catch(e){}},4000);
})();

/* =========================================================
   NOM OBLIGATOIRE · un élève qui a fini l'accueil sans nom doit le taper (il est envoyé au tableau de bord)
   ========================================================= */
(function(){
 let AUCOMPO=false;try{const n=(performance.getEntriesByType('navigation')[0]||{}).name||location.href;AUCOMPO=/[?&]compo=/.test(n)}catch(e){}
 function besoin(){try{return !!(window.PORTAIL_READY&&S&&S.onb&&!String(S.name||'').trim()&&!(typeof EDITMODE!=='undefined'&&EDITMODE)&&!AUCOMPO&&!/[?&]compo=/.test(location.search)&&!document.getElementById('rinom'))}catch(e){return false}}
 function demander(){if(!besoin())return;const o=document.createElement('div');o.id='rinom';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
  o.style.cssText='position:fixed;inset:0;z-index:9990;background:rgba(10,20,18,.6);display:flex;align-items:center;justify-content:center;padding:18px';
  o.innerHTML=`<div style="background:var(--card,#fff);color:var(--ink,#16231F);width:100%;max-width:420px;border-radius:24px;box-shadow:0 18px 50px rgba(0,0,0,.3);padding:24px 20px 18px">
   <div style="font-size:40px;text-align:center;line-height:1">👋</div><div style="font-size:21px;font-weight:900;text-align:center;margin-top:8px">${esc(Tx('nomob.t','Comment t’appelles-tu ?'))}</div>
   <div style="font-size:14.5px;opacity:.8;text-align:center;margin-top:4px">${esc(Tx('nomob.s','Écris ton prénom et ton nom pour continuer.'))}</div>
   <input id="rinomI" type="text" autocomplete="name" maxlength="60" placeholder="${esc(Tx('nomob.ph','Prénom et nom'))}" style="width:100%;margin-top:16px;min-height:50px;border-radius:14px;border:2px solid var(--line,#d9dfe7);padding:0 14px;font:inherit;font-size:17px;background:var(--card,#fff);color:inherit">
   <button id="rinomOk" style="width:100%;margin-top:12px;min-height:52px;border-radius:16px;background:var(--coral,#E8772E);color:#fff;font-weight:800;font-size:17px">${esc(Tx('nomob.ok','Continuer'))}</button></div>`;
  document.body.appendChild(o);const i=document.getElementById('rinomI');setTimeout(()=>{try{i.focus()}catch(e){}},200);
  const ok=()=>{const v=i.value.replace(/\s+/g,' ').trim();if(v.length<2){toast(Tx('toast.name','Écris ton nom pour continuer'));i.focus();return}
   S.name=v.slice(0,60);save();o.remove();try{render()}catch(e){}try{localStorage.removeItem('ri_cx');window.riConnexion&&window.riConnexion()}catch(e){}toast(Tx('toast.welcome','Bienvenue {name} 🎉',{name:S.name}))};
  document.getElementById('rinomOk').onclick=ok;i.onkeydown=e=>{if(e.key==='Enter')ok()}}
 window.riNomObligatoire=demander;
 setInterval(demander,3000);
})();

/* =========================================================
   TEMPS PASSÉ · trace « temps » (secondes passées appli ouverte et visible), envoyée par paquets pour le tableau de bord
   RÉPONSES AUX SIGNALEMENTS · l'administrateur répond depuis le tableau de bord ; l'élève qui a signalé la voit à l'accueil
   ========================================================= */
(function(){
 const LK='ri_tps';let vu=Date.now();window.addEventListener('ri-cloud-account-change',()=>{vu=Date.now();});
 const lire=()=>RIC.LS.get(LK,0),ecrire=v=>RIC.LS.set(LK,Math.max(0,Math.round(v)));
 function compter(){if(document.hidden){vu=Date.now();return}const t=Date.now(),d=Math.min(60,(t-vu)/1000);vu=t;if(d>0)ecrire(lire()+d)}
 function envoyer(min){try{compter();const v=lire();if(v<(min||300)||typeof RIC==='undefined'||!RIC.track||(RIC.off&&RIC.off()))return;ecrire(0);RIC.track('temps',{s:Math.min(3600,Math.round(v))})}catch(e){}}
 setInterval(()=>{compter();if(lire()>=300)envoyer(300)},30e3);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){compter();envoyer(30)}else vu=Date.now()});
 window.riTemps={compter,envoyer,lire};

 const VK='ri_rep_vus';
 const vus=()=>RIC.LS.get(VK,[]);
 let dern=0,enCours=false;window.addEventListener('ri-cloud-account-change',()=>{dern=0;});
 async function verifier(force){try{
  if(enCours||typeof RIC==='undefined'||!RIC.url||!RIC.key||(RIC.off&&RIC.off())||!navigator.onLine)return;const t=Date.now();if(!force&&t-dern<10*60e3)return;dern=t;enCours=true;
  const L=await RIC.rpc('mes_reponses_signalements',{p_appareil:RIC.device()});if(!Array.isArray(L))return;const V=vus();window.__riReps=L;const n=L.filter(x=>x&&x.id&&!V.includes(x.id));if(n.length)montrer(n)}catch(e){}finally{enCours=false}}
 function montrer(L,owner=RICloud.uid()){if(!owner||RICloud.uid()!==owner)return;const x=L[0];if(!x||document.getElementById('rirepo'))return;
  if(/[?&]compo=/.test(location.search)||document.getElementById('rinom')||!(S&&S.onb)){setTimeout(()=>montrer(L,owner),8000);return}
  const m=(typeof matOf==='function'&&matOf(x.mat))||{},cor=x.type==='corrigee';
  const o=document.createElement('div');o.id='rirepo';o.className='pmod';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
  o.innerHTML=`<div class="pbox"><div style="font-size:38px;text-align:center;line-height:1">📩</div>
   <h3 style="text-align:center;margin:8px 0 4px">${esc(Tx('rep.t','Réponse à ton signalement'))}</h3>
   <div style="text-align:center;margin-bottom:10px"><span style="display:inline-block;padding:4px 12px;border-radius:999px;font-weight:800;font-size:13.5px;${cor?'background:#e7f8ee;color:#166534':'background:#eef2ff;color:#3730a3'}">${cor?esc(Tx('rep.cor','✅ Réponse corrigée')):esc(Tx('rep.ecl','💡 Éclaircissement sur la réponse'))}</span></div>
   <div class="muted small" style="margin-bottom:6px"><b>${esc(m.short||m.title||x.mat||'')}</b> · ${esc(String(x.question||'')).slice(0,220)}</div>
   ${x.message?`<div class="small" style="opacity:.75;margin-bottom:10px">${esc(Tx('rep.toi','Ton message :'))} « ${esc(String(x.message).slice(0,200))} »</div>`:''}
   <div style="background:var(--tint,#f3f6f5);border-radius:14px;padding:12px 14px;font-size:15.5px;line-height:1.45;white-space:pre-wrap">${esc(x.reponse||'')}</div>
   <div class="row2" style="margin-top:14px"><button class="btn coral" id="rirepoOk">${esc(Tx('rep.ok','J’ai compris'))}</button>${x.qid&&QI[x.qid]?`<button class="btn light" id="rirepoQ">${esc(Tx('rep.voir','Voir la question'))}</button>`:''}</div></div>`;
  document.body.appendChild(o);
  const fini=()=>{if(RICloud.uid()!==owner){o.remove();return}const V=vus();if(!V.includes(x.id))V.push(x.id);RIC.LS.set(VK,V.slice(-200));o.remove();try{RIC.track&&RIC.track('reponse_lue',{type:x.type||''})}catch(e){}const reste=L.slice(1);if(reste.length)setTimeout(()=>montrer(reste,owner),600)};
  document.getElementById('rirepoOk').onclick=fini;
  const bq=document.getElementById('rirepoQ');if(bq)bq.onclick=()=>{fini();try{const q=QI[x.qid];if(typeof startFil==='function'&&q)startFil(q.m,[x.qid],Tx('rep.q','Question signalée'))}catch(e){}};
 }
 window.riReponses=verifier;
 setTimeout(()=>verifier(true),7000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(()=>verifier(false),2000)});
})();

/* =========================================================
   « EN CE MOMENT » AVEC LE NOM · toutes les 90 s, appli ouverte et visible : téléphone, nom, filière, licence (et compte s'il y en a un)
   ========================================================= */
/* 29/11/2026 : le signal avec le nom est fusionné dans RIC.presence (un seul envoi) */
window.riPresenceNom=f=>{try{return RIC.presence(f)}catch(e){}};

/* =========================================================
   LECTURE (tableau de bord) · ?lecture=1 : l'appli sert seulement à lire les questions, aucune statistique envoyée
   CORRECTIONS DU TABLEAU DE BORD · appliquées sur les questions à l'ouverture et toutes les 10 min (sans nouvelle publication)
   RÉPONSES CHOISIES · 1re réponse de chaque téléphone à chaque question, envoyée par lots (détection des erreurs de corrigé)
   ========================================================= */
(function(){
 const LECTURE=/[?&]lecture=1\b/.test(location.search);window.__RI_LECTURE=LECTURE;
 if(LECTURE&&typeof RIC!=='undefined'){RIC.off=()=>true;RIC.track=()=>{}}
 const CK='ri_corr';let CORR=null,derC=0;
 const lireC=()=>{try{return JSON.parse(localStorage.getItem(CK)||'null')}catch(e){return null}};
 function integree(c){try{const I=(E&&E.content&&E.content.corrInt)||{};return I[c.id]&&String(I[c.id])===String(c.t)}catch(e){return false}}
 /* ---- la même question ailleurs (autre sujet, autre antenne, appli complète) : corrigée en même temps ----
    identique = même situation + même énoncé + même type + mêmes propositions (dans n'importe quel ordre), signature prise AVANT correction */
 const nz=s=>String(s==null?'':s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 const sigQ=q=>[nz(q.s),nz(q.q),q.t||'',(q.o||[]).map(nz).filter(Boolean).sort().join('|')].join('#');
 let SIGI=null,SIGN=-1,SIGT=0,TOK=null,TOKN=0;
 function indexSig(tout){if(!tout&&SIGI&&Date.now()-SIGT<3000)return SIGI;const ks=Object.keys(QI);SIGT=Date.now();if(!tout&&SIGI&&SIGN===ks.length)return SIGI;let neuf=!SIGI||SIGN!==ks.length;
  for(const id of ks){const q=QI[id];if(q&&q.__sig0==null){q.__sig0=q.q?sigQ(q):'';neuf=true}}
  if(neuf){SIGI={};for(const id of ks){const q=QI[id];if(!q||!q.__sig0||nz(q.q).length<12)continue;(SIGI[q.__sig0]=SIGI[q.__sig0]||[]).push(id)}}SIGN=ks.length;return SIGI}
 window.riDoublons=qid=>{const q=QI[qid];if(!q)return[];const I=indexSig();if(q.__sig0==null)q.__sig0=q.q?sigQ(q):'';return(I[q.__sig0]||[]).filter(x=>x!==qid&&QI[x]&&QI[x].__sig0===q.__sig0)};
 window.riPropager=(src,dst,c)=>{const o={};Object.keys(c).forEach(k=>{if(!['id','m','c'].includes(k))o[k]=c[k]});
  if(!('o' in c)&&('a' in c||'am' in c)){if(!Array.isArray(src.o)||!Array.isArray(dst.o))return null;const mp=i=>{if(i==null||i<0)return i;const t=nz(src.o[i]);return dst.o.findIndex(x=>nz(x)===t)};
   if('a' in c)o.a=mp(c.a);if('am' in c)o.am=Array.isArray(c.am)?c.am.map(mp).sort((x,y)=>x-y):c.am;if((o.a!=null&&o.a<0)||(Array.isArray(o.am)&&o.am.some(i=>i<0)))return null}
  return o};
 /* questions qui se ressemblent (pas identiques) : mots en commun, pour les vérifier dans l'éditeur */
 window.riSimilaires=(qid,max,seuil)=>{max=max||10;seuil=seuil||.5;const q=QI[qid];if(!q)return[];const ks=Object.keys(QI);
  const tok=x=>new Set(nz((x.s||'')+' '+(x.q||'')+' '+(x.o||[]).join(' ')).split(' ').filter(w=>w.length>2));
  if(!TOK||TOKN!==ks.length){TOK={};ks.forEach(id=>{const x=QI[id];if(x&&x.q)TOK[id]=tok(x)});TOKN=ks.length}
  const A=tok(q);if(A.size<3)return[];const D=new Set(riDoublons(qid)),R=[];
  for(const id in TOK){if(id===qid||D.has(id))continue;const B=TOK[id];if(B.size<3)continue;let i=0;const p=A.size<B.size?A:B,g=p===A?B:A;p.forEach(w=>{if(g.has(w))i++});const j=i/(A.size+B.size-i);if(j>=seuil)R.push([id,j])}
  return R.sort((x,y)=>y[1]-x[1]).slice(0,max).map(([id,j])=>({id,score:Math.round(j*100)}))};
 /* 30/11/2026 : la phrase « Correction validée par l'équipe au tableau de bord. » n'apparaît jamais dans les explications (demande de Daniel) */
 const SANS_EQ=/\s*Correction valid[ée]e par l['’]équipe(?: au tableau de bord)?\.?/gi,netX=(k,v)=>k==='x'&&typeof v==='string'?v.replace(SANS_EQ,'').trim():v;
 window.riNetX=v=>netX('x',v);
 function appliquer(){const L=CORR||lireC();if(!Array.isArray(L))return 0;let n=0;try{indexSig(true)}catch(e){}const own={};L.forEach(c=>{if(c&&c.qid)own[c.qid]=1});
  L.forEach(c=>{if(!c||!c.qid||!c.c||typeof c.c!=='object'||integree(c))return;const q=QI[c.qid];if(!q)return;
   let P=[];try{P=riDoublons(c.qid).filter(id=>!own[id]).map(id=>[id,riPropager(q,QI[id],c.c)])}catch(e){}
   Object.keys(c.c).forEach(k=>{if(['id','m'].includes(k))return;const v=netX(k,c.c[k]);if(v===null)delete q[k];else q[k]=v});q.__corr=c.id;n++;
   P.forEach(([id,o])=>{if(!o)return;const d=QI[id];Object.keys(o).forEach(k=>{const v=netX(k,o[k]);if(v===null)delete d[k];else d[k]=JSON.parse(JSON.stringify(v))});d.__corr=c.id;d.__corrDe=c.qid;n++})});return n}
 window.riCorrections={appliquer,liste:()=>CORR||lireC()||[]};
 const _ac=applyContent;applyContent=function(){const r=_ac.apply(this,arguments);try{appliquer()}catch(e){}return r};
 async function charger(force){try{
  if(typeof RIC==='undefined'||!RIC.url||!RIC.key||!navigator.onLine||(typeof EDITMODE!=='undefined'&&EDITMODE)||(!LECTURE&&RIC.off&&RIC.off()))return;const t=Date.now();if(!force&&t-derC<10*60e3)return;derC=t;
  /* seulement ce qui a changé depuis la dernière liste (corrections_depuis, supabase/outils/3_corrections_delta.sql) ;
     liste complète si aucune liste gardée, si elle a plus de 7 jours, si le nombre ne correspond pas, ou si la fonction manque */
  const owner=RICloud.uid();if(!owner)return;let cur=lireC(),meta=null;try{meta=JSON.parse(localStorage.getItem(CK+'_t')||'null')}catch(e){}
  /* socle livré avec l'appli (corrections.json, tools/corrections_socle.py) : pas de liste complète depuis Supabase (données Supabase),
     seulement les corrections publiées ou annulées depuis sa date */
  if(!Array.isArray(cur)||!meta||!meta.t||t-(meta.at||0)>7*864e5){try{const rs=await fetch('corrections.json');if(rs.ok){const so=await rs.json();
   if(so&&so.t&&Array.isArray(so.a)&&so.a.length===so.n){cur=so.a;meta={t:so.t,at:t,socle:1}}}}catch(e){}}
  const dep=p=>RIC.rpc('corrections_depuis',{p_t:p},owner).then(j=>({ok:true,json:async()=>j})).catch(()=>({ok:false}));   /* erreur réseau ou fonction absente : liste complète comme avant */
  let L=null,nt=null;const neuf=!Array.isArray(cur)||!meta||!meta.t||t-(meta.at||0)>7*864e5;
  let r=await dep(neuf?null:meta.t);
  if(r.ok){let j=await r.json();
   if(j&&Array.isArray(j.a)&&!neuf){const M=new Map(cur.map(x=>[x.qid,x]));(j.r||[]).forEach(q=>M.delete(q));j.a.forEach(x=>M.set(x.qid,x));L=[...M.values()].sort((a,b)=>a.id-b.id);
    if(L.length!==j.n){L=null;r=await dep(null);j=r.ok?await r.json():null;if(j&&Array.isArray(j.a)){L=j.a;nt={t:j.t,at:t}}}else nt={t:j.t,at:meta.at}}
   else if(j&&Array.isArray(j.a)){L=j.a;nt={t:j.t,at:t}}}
  if(!L){r=await RIC.rpc('corrections_actives',{},owner).then(j=>({ok:true,json:async()=>j})).catch(()=>({ok:false}));
   if(r.ok){L=await r.json().catch(()=>null);if(!Array.isArray(L))L=null;nt=null}
   /* Supabase injoignable ou bloqué : le socle seul (les corrections publiées jusqu'à la dernière version de l'appli) */
   if(!L&&meta&&meta.socle&&Array.isArray(cur)){L=cur;nt={t:meta.t,at:0,socle:1}}
   if(!L)return}
  const avant=JSON.stringify(lireC()||[]);CORR=L;try{localStorage.setItem(CK,JSON.stringify(L));if(nt)localStorage.setItem(CK+'_t',JSON.stringify(nt));else localStorage.removeItem(CK+'_t')}catch(e){}
  if(JSON.stringify(L)!==avant){try{applyContent();render()}catch(e){}}}catch(e){}}
 window.riChargerCorrections=charger;
 try{appliquer()}catch(e){}
 setTimeout(()=>charger(true),1500);document.addEventListener('visibilitychange',()=>{if(!document.hidden)charger(false)});

 const LT='ABCDEFGH',VK='ri_chv',QK='ri_chq';
 const lire=(k,d)=>RIC.LS.get(k,d),ecr=(k,v)=>RIC.LS.set(k,v);
 function cle(q){if(q.t==='vf')return q.v?'V':'F';if(q.t!=='qcm')return'';const a=Array.isArray(q.am)&&q.am.length?q.am:[q.a];return a.filter(i=>i!=null&&i>=0).map(i=>LT[i]).sort().join('')}
 function choix(q,x){if(!x)return'';if(q.t==='vf')return x.sel===1||x.sel===true?'V':x.sel===0||x.sel===false?'F':'';if(q.t!=='qcm')return'';
  if(Array.isArray(x.ms))return x.ms.map(i=>LT[i]).filter(Boolean).sort().join('');return typeof x.sel==='number'&&x.sel>=0?LT[x.sel]||'':''}
 const _fr=filRep;filRep=function(q,ok,x){try{if(!LECTURE&&q&&q.id&&!(typeof EDITMODE!=='undefined'&&EDITMODE)){const V=lire(VK,{});if(!V[q.id]&&Object.keys(V).length<12000){const c=choix(q,x),k=cle(q);
   if(c&&k){V[q.id]=1;ecr(VK,V);const L=lire(QK,[]);L.push({q:q.id,c,k});ecr(QK,L.slice(-400));if(L.length>=20)envoyer()}}}}catch(e){}return _fr.apply(this,arguments)};
 let enC=false;
 async function envoyer(){try{if(enC||LECTURE||typeof RIC==='undefined'||!RIC.url||!RIC.key||!navigator.onLine||(RIC.off&&RIC.off()))return;const L=lire(QK,[]);if(!L.length)return;enC=true;const lot=L.slice(0,200);
  const owner=RICloud.uid();await RIC.rpc('noter_choix',{p_lot:lot},owner);
  if(RICloud.uid()===owner){const R=lire(QK,[]);ecr(QK,R.slice(lot.length))}}catch(e){}finally{enC=false}}
 window.riChoix={envoyer,cle,choix};
 setInterval(envoyer,180e3);document.addEventListener('visibilitychange',()=>{if(document.hidden)envoyer()});
})();

/* ======================= OFFRES PREMIUM (tableau de bord › Offres) =======================
   Tout se règle dans le tableau de bord (app_settings « public.access » → offres). Sans réglage, rien ne change.
   Mode « lancement » : tout est gratuit. Modes « standard », « concours », « perso » : verrous par fonctionnalité
   (suivi / Mes notes, refaire mes erreurs, examens blancs, calculatrice, explications avec un quota par jour),
   bouton « Débloquer » au bon moment, essai gratuit unique, formules mises en valeur (prix par jour, prix barré,
   étiquette, ordre, formule jusqu'au concours), rappel avant la fin, « Faire payer un parent », compte à rebours
   du concours et promotion limitée (vraie date de fin). Statistiques : debloquer_clic, essai_debut, parent_lien… */
(function(){if(typeof RIC==='undefined')return;
 const OF={};RIC.offres=OF;const LS=RIC.LS;
 const cfg=()=>(RIC.cfg&&RIC.cfg.offres&&typeof RIC.cfg.offres==='object')?RIC.cfg.offres:null;
 OF.cfg=cfg;
 OF.mode=()=>{const c=cfg();return c&&['lancement','standard','concours','perso'].includes(c.mode)?c.mode:''};
 OF.lancement=()=>OF.mode()==='lancement'&&!RIC.off();
 const actif=()=>!RIC.off()&&RIC.paieVisible()&&['standard','concours','perso'].includes(OF.mode());
 OF.actif=actif;
 const F=()=>Object.assign({suivi:'premium',erreurs:'premium',examens:'premium',examens_gratuits:1,calc:'sujet',explications:'quota',expl_jour:2},(cfg()||{}).f||{});
 const vraiPrem=()=>RIC.isPremium();
 const fcfa=n=>new Intl.NumberFormat('fr-FR').format(n)+' F';
 const jour=d=>{try{return new Date(d).toLocaleDateString('fr-FR',{day:'numeric',month:'long'})}catch(e){return''}};

 /* ---------- mode lancement : tout ouvert (comme la semaine gratuite) ---------- */
 const _can=RIC.can;RIC.can=function(key){const k=String(key||'');if(OF.lancement()&&!/^fonction:(?:admin|studio)/.test(k))return true;
  if(actif()&&k==='fonction:explications'){const e=F().explications;if(e==='gratuit'||e==='quota')return true;if(e==='premium')return vraiPrem()}
  return _can.apply(this,arguments)};
 const _qOk=RIC.qOk;RIC.qOk=function(){if(OF.lancement())return true;return _qOk.apply(this,arguments)};

 /* ---------- promotion limitée (même calcul que le serveur : arrondi à 50 F) ---------- */
 OF.promo=function(){const c=cfg();const p=c&&c.promo;if(!actif()&&!OF.lancement())return null;if(!p||!p.actif)return null;const t=Date.now(),du=p.du?Date.parse(p.du):0,au=p.au?Date.parse(p.au):0;
  if(!au||t>=au||(du&&t<du))return null;const pct=Math.max(1,Math.min(90,+p.pct||0));return Object.assign({},p,{pct,au})};
 const promoSur=(p,id)=>!Array.isArray(p.formules)||!p.formules.length||p.formules.includes(id);
 OF.prix=function(pl){const base=+pl.__base||+pl.prix_xof||0,p=OF.promo();if(p&&promoSur(p,pl.id))return Math.max(100,Math.round(base*(100-p.pct)/100/50)*50);return base};
 const FM=id=>(((cfg()||{}).formules)||{})[id]||{};
 OF.jours=function(pl){const j=FM(pl.id).jusqu;if(j){const n=Math.ceil((Date.parse(j+'T23:59:59')-Date.now())/864e5);if(n>0)return n}return +pl.__jours||+pl.jours||30};
 OF.plans=function(){const L=(RIC.cfg.plans||[]).slice();L.forEach(p=>{if(p.__base==null){p.__base=p.prix_xof;p.__jours=p.jours}});
  const o=p=>{const v=FM(p.id).ordre;return v==null||v===''?99:+v};L.sort((a,b)=>o(a)-o(b));return L};
 /* l'écran de paiement existant affiche le prix promo, la durée réelle et l'ordre choisi */
 const _payer=RIC.payer;RIC.payer=function(){if(actif()||OF.lancement()){const L=OF.plans();L.forEach(p=>{p.prix_xof=OF.prix(p);p.jours=OF.jours(p)});RIC.cfg.plans.sort((a,b)=>L.indexOf(a)-L.indexOf(b))}return _payer.apply(this,arguments)};

 /* ---------- essai gratuit (une fois, au premier blocage) ---------- */
 const essaiCfg=()=>Object.assign({actif:false,jours:3},(cfg()||{}).essai||{});
 OF.essaiPossible=async function(){if(!actif()||!essaiCfg().actif||vraiPrem()||LS.get('ri_essai_fait',0))return false;
  if(RIC.statut&&RIC.statut.premium_fin)return false;   /* déjà eu un accès : pas d'essai */
  try{const r=await fetch(RIC.url+'/rest/v1/rpc/essai_possible',{method:'POST',headers:{apikey:RIC.key,Authorization:'Bearer '+RIC.key,'Content-Type':'application/json'},body:JSON.stringify({p_appareil:RIC.device()})});if(!r.ok)return false;return (await r.json())===true}catch(e){return false}};
 OF.essai=async function(apres){const m=$('#riofE');if(m)m.textContent='Activation…';
  try{if(!RIC.session)await RIC.anonyme((S&&S.name)||'');const r=await RIC.rpc('essai_demarrer',{p_appareil:RIC.device()});
   if(!r||!r.ok){LS.set('ri_essai_fait',1);const t={deja:'Tu as déjà utilisé ton essai gratuit.',premium:'Tu as déjà un accès Premium.',ferme:'L’essai gratuit n’est pas disponible pour le moment.'}[r&&r.raison]||'Essai impossible pour le moment, réessaie.';if(m)m.textContent=t;return false}
   LS.set('ri_essai_fait',1);RIC.track('essai_debut',{jours:r.jours});await RIC.syncCompte();const o=$('#riof');if(o)o.remove();
   RIC.info('🎁 Essai Premium activé','Tout est ouvert pendant '+r.jours+' jours, jusqu’au '+jour(r.fin)+'. Profites-en !');if(typeof render==='function')render();if(apres)setTimeout(apres,300);return true}
  catch(e){if(m)m.textContent=/fetch|network|Load failed/i.test(e.message)?'Pas de connexion internet.':'Essai impossible pour le moment, réessaie.';return false}};

 /* ---------- « Faire payer un parent » ---------- */
 OF.parent=function(pl){const c=RIC.cfg.paiement||{},prix=OF.prix(pl),nom=(S&&S.name)||'',num=((c.numeros||{}).wave||(c.numeros||{}).orange||(c.numeros||{}).mtn||(c.numeros||{}).moov||'');
  const lien=(c.wave_lien||'https://pay.wave.com/m/M_ci_kAcBVdk53ehz/c/ci/')+'?amount='+prix;
  const txt=`Bonjour, peux-tu m’aider à payer mon accès Premium Révision INFAS pour bien préparer le concours ?\n\n${pl.nom} : ${fcfa(prix)} (${OF.jours(pl)} jours).\n\nPaiement Wave : ${lien}${num?`\nOu par Mobile Money au ${num}${c.nom?' ('+c.nom+')':''}`:''}\n\nDis-moi quand c’est fait et quel numéro a payé, je l’indiquerai dans l’appli.${nom?'\n\n'+nom:''} Merci !`;
  RIC.track('parent_lien',{plan:pl.id});window.open('https://wa.me/?text='+encodeURIComponent(txt),'_blank')};

 /* ---------- écran « Débloquer » ---------- */
 const QUOI={explication:'les explications',erreur:'les explications',calculatrice:'la calculatrice',notes:'le suivi et Mes notes',erreurs:'« Refaire mes erreurs »',examen:'les examens blancs',fin_examen:'tout Premium',contenu:'ce contenu',rappel:'ton Premium'};
 let attente=null;   /* action à reprendre dès que le Premium est actif (ex. ouvrir la calculatrice sans arrêter le chrono) */
 OF.debloquer=async function(endroit,titre,apres){RIC.track('debloquer_clic',{endroit});attente=apres?{f:apres,t:Date.now()}:null;
  if(await OF.essaiPossible()){essaiModal(endroit,titre,apres);return}offreModal(endroit,titre)};
 function essaiModal(endroit,titre,apres){let o=$('#riof');if(o)o.remove();o=document.createElement('div');o.id='riof';o.className='pmod';const j=Math.max(1,Math.min(14,+essaiCfg().jours||3));
  o.innerHTML=`<div class="pbox"><h3>🎁 Essaie Premium gratuitement ${j} jours</h3><div class="muted small">${esc(titre||'Débloque '+(QUOI[endroit]||'tout Premium'))} : pendant ${j} jours, tout est ouvert (explications, calculatrice, examens blancs, suivi, refaire mes erreurs). Sans payer, sans engagement : une seule fois par élève.</div>
   <button class="btn coral" style="width:100%;margin-top:12px" id="riofEo">Commencer mon essai gratuit</button><div id="riofE" class="small" style="margin-top:6px;color:#c0392b"></div>
   <button class="btn light" style="width:100%;margin-top:8px" id="riofVo">Voir les formules</button><button class="btn light" style="width:100%;margin-top:8px" id="riofX">Plus tard</button></div>`;
  document.body.appendChild(o);$('#riofX',o).onclick=()=>o.remove();o.onclick=e=>{if(e.target===o)o.remove()};$('#riofVo',o).onclick=()=>offreModal(endroit,titre);
  $('#riofEo',o).onclick=async()=>{$('#riofEo',o).disabled=true;if(!(await OF.essai(apres)))$('#riofEo',o).disabled=false}}
 function reste(au){const s=Math.max(0,au-Date.now()),j=Math.floor(s/864e5),h=Math.floor(s%864e5/36e5),m=Math.floor(s%36e5/6e4);return j?j+' j '+h+' h':h?h+' h '+m+' min':m+' min'}
 function offreModal(endroit,titre){let o=$('#riof');if(o)o.remove();o=document.createElement('div');o.id='riof';o.className='pmod';document.body.appendChild(o);
  const c=cfg()||{},L=OF.plans(),pr=OF.promo(),payOk=RIC.payOuvert(),par=(c.parent||{}).actif!==false&&payOk,admin=((E.content&&E.content.commu)||{}).admin;
  let sel=(L.find(p=>FM(p.id).etiquette)||L[0]||{}).id;
  const draw=()=>{const D=(c.debloquer||{}).texte;
   o.innerHTML=`<div class="pbox"><h3>⭐ ${esc(titre||'Débloque '+(QUOI[endroit]||'tout Premium'))}</h3>
    <div class="muted small">${esc(D||'Premium ouvre tous les sujets, les explications complètes, la calculatrice, les examens blancs illimités, ton suivi et « Refaire mes erreurs ».')}</div>
    ${pr?`<div class="riof-promo">🔥 <b>-${pr.pct} %</b>${pr.titre?' · '+esc(pr.titre):''} · jusqu’au ${esc(jour(pr.au))} <span id="riofR">(encore ${reste(pr.au)})</span></div>`:''}
    <div style="margin:10px 0">${L.map(p=>{const m=FM(p.id),px=OF.prix(p),j=OF.jours(p),base=+p.__base,barre=px<base?base:(+m.barre>px?+m.barre:0);
      return `<div class="li ri-opt riof-f ${p.id===sel?'on':''}" data-of="${esc(p.id)}"><span class="em">${p.id===sel?'🔘':'⚪'}</span><span class="tx"><b>${esc(p.nom)}${m.etiquette?` <span class="riof-tag">${esc(m.etiquette)}</span>`:''}</b>
       <small>${m.jusqu?'Jusqu’au concours ('+esc(jour(m.jusqu+'T12:00:00'))+')':j+' jours'} · soit ${fcfa(Math.max(1,Math.round(px/Math.max(1,j))))} par jour</small></span>
       <span style="text-align:right;white-space:nowrap">${barre?`<s class="muted small">${fcfa(barre)}</s><br>`:''}<b>${fcfa(px)}</b></span></div>`}).join('')}</div>
    ${payOk&&L.length?`<button class="btn coral" style="width:100%" id="riofP">💳 Payer ${(()=>{const p=L.find(x=>x.id===sel);return p?fcfa(OF.prix(p)):''})()}</button>`:`<div class="muted small">Pour obtenir ton accès, écris à l’administrateur.</div>`}
    <div id="riofE" class="small" style="margin-top:6px;color:#c0392b"></div>
    ${par?`<button class="btn light" style="width:100%;margin-top:8px" id="riofPa">👪 Faire payer un parent (WhatsApp)</button>`:''}
    <button class="btn light" style="width:100%;margin-top:8px" id="riofC">🎟️ J’ai un code d’activation</button>
    <div class="row2" style="margin-top:8px">${admin&&linkOk(admin)?`<a class="btn light" href="${esc(admin)}" target="_blank" rel="noopener" style="text-align:center;text-decoration:none">✉️ Administrateur</a>`:''}<button class="btn light" id="riofX">Plus tard</button></div></div>`;
   $$('[data-of]',o).forEach(e=>e.onclick=()=>{sel=e.dataset.of;draw()});$('#riofX',o).onclick=()=>o.remove();
   $('#riofC',o).onclick=()=>{o.remove();RIC.code(sel)};
   if($('#riofPa',o))$('#riofPa',o).onclick=()=>{const p=L.find(x=>x.id===sel);if(p)OF.parent(p)};
   if($('#riofP',o))$('#riofP',o).onclick=async()=>{const b=$('#riofP',o);b.disabled=true;
    try{if(!RIC.session)await RIC.anonyme((S&&S.name)||'')}catch(e){$('#riofE',o).textContent=/fetch|network|Load failed/i.test(e.message)?'Pas de connexion internet.':'Réessaie dans un instant.';b.disabled=false;return}
    o.remove();RIC.__nouvelOnglet=!!(typeof FILS!=='undefined'&&FILS&&!FILS.fin&&VIEW==='fil');try{RIC.payer(sel)}finally{setTimeout(()=>{RIC.__nouvelOnglet=false},60e3)}}};
  draw();o.onclick=e=>{if(e.target===o)o.remove()};
  if(pr){const it=setInterval(()=>{const r=$('#riofR',o);if(!document.body.contains(o)){clearInterval(it);return}if(r)r.textContent='(encore '+reste(pr.au)+')'},3e4)}}
 OF.offre=offreModal;
 /* l'ancien écran « contenu Premium » passe par le nouvel écran quand les offres sont réglées */
 const _pw=RIC.paywall;RIC.paywall=function(key,what){if(actif())return OF.debloquer('contenu',what);return _pw.apply(this,arguments)};
 /* reprise de l'action en attente dès que le Premium est actif (paiement, code ou essai) */
 let nSync=0;setInterval(()=>{if(!attente)return;if(Date.now()-attente.t>45*60e3){attente=null;return}
  if(vraiPrem()){const f=attente.f;attente=null;try{f()}catch(e){}return}if(++nSync%3===0&&RIC.session&&RIC.syncCompte)RIC.syncCompte()},5e3);

 /* ---------- verrous ---------- */
 const libre=k=>!actif()||vraiPrem()||F()[k]==='gratuit';
 OF.libre=libre;
 if(typeof startFil==='function'){const _sf=startFil;startFil=function(mid,ids,label,mode,k,o){
  if(mode==='diff'&&!libre('erreurs')){OF.debloquer('erreurs','Refaire mes erreurs · Premium');return}
  if(o&&o.min&&mode!=='compo'&&!libre('examens')&&((S.exams||[]).length>=Math.max(0,+F().examens_gratuits||0))){OF.debloquer('examen','Examens blancs illimités · Premium');return}
  return _sf.apply(this,arguments)}}
 if(typeof startDiff==='function'){const _sd=startDiff;startDiff=function(){if(!libre('erreurs')){OF.debloquer('erreurs','Refaire mes erreurs · Premium');return}return _sd.apply(this,arguments)}}
 const flou=(t,endroit,titre)=>`<div class="card sf riof-lock"><div class="riof-flou" aria-hidden="true">${'<div class="sbar"><span class="nmx">Sujet · 12/20</span><span class="tr"><i style="width:60%"></i></span></div>'.repeat(4)}</div>
   <div class="riof-sur"><b>🔒 ${esc(t)}</b><button class="btn coral" onclick="RIC.offres.debloquer('${endroit}','${jsq(titre)}')">⭐ Débloquer</button></div></div>`;
 ['notes.main','stats.notes','compo.main','ratees.main'].forEach(id=>{const b=BLK[id];if(!b)return;const h=b.html;b.html=function(){if(!libre('suivi'))return flou('Ton suivi et tes notes sont réservés à Premium','notes','Mes notes et mon suivi · Premium');return h.apply(this,arguments)}});
 /* calculatrice : « sujet » = gratuite dans un sujet gratuit, Premium dans un sujet Premium */
 window.RI_CALC_GUARD=function(){if(!actif()||vraiPrem())return true;const m=F().calc;if(m==='gratuit')return true;let ok=m!=='premium';
  if(m==='sujet'){let mid='',k=null;if(VIEW==='fil'&&typeof FILS!=='undefined'&&FILS){mid=FILS.mid;k=FILS.k}else if(typeof EX!=='undefined'&&EX&&VIEW==='exam'){mid=EX.mid;k=EX.k}
   ok=!mid||(k!=null?RIC.can('matiere:'+mid+'/sujet:'+(k+1)):RIC.effective('matiere:'+mid)==='gratuit')}
  if(ok)return true;RIC.track('calc_bloquee',{});OF.debloquer('calculatrice','Calculatrice · Premium',()=>{if(window.__calcOuvrir)window.__calcOuvrir();toast('🧮 Calculatrice débloquée : ton chrono continue')});return false};

 /* ---------- explications : quota par jour, puis aperçu flouté ---------- */
 const FAUX='La bonne réponse s’explique par le mécanisme décrit dans le cours : on retient la notion clé, le piège classique et la règle à appliquer le jour du concours.';
 function quota(){const e=F().explications;if(!actif()||vraiPrem()||e!=='quota')return null;return Math.max(0,+F().expl_jour||0)}
 function explications(){if(VIEW!=='fil'||typeof FILS==='undefined'||!FILS)return;const q=quota();if(q==null)return;const app=$('#app');if(!app)return;
  let L=LS.get('ri_of_expl',null);if(!L||L.d!==today())L={d:today(),ids:[]};let ch=false;
  $$('.filq',app).forEach(card=>{if(!$('.fb',card))return;const qid=card.id.replace(/^fq-/,'');const X=$$('.ex,.xbox',card).filter(x=>!x.classList.contains('ri-lockx'));if(!X.length)return;
   if(L.ids.includes(qid))return;if(L.ids.length<q){L.ids.push(qid);ch=true;return}
   const a=FILS.ans&&FILS.ans[qid],end=a&&a.ok===false?'erreur':'explication';
   X.forEach(x=>{x.classList.add('ri-lockx');x.innerHTML=`<div class="riof-flou" aria-hidden="true">${FAUX}</div><div class="riof-sur"><b>🔒 ${q?'Tes '+q+' explications gratuites du jour sont utilisées.':'Explication réservée à Premium.'}</b><button class="btn coral" onclick="RIC.offres.debloquer('${end}','Toutes les explications · Premium')">⭐ Débloquer</button></div>`})});
  if(ch)LS.set('ri_of_expl',L)}
 /* fin d'un examen blanc : proposer Premium au moment où l'élève voit sa note */
 function finExamen(){if(!actif()||vraiPrem()||VIEW!=='fil'||typeof FILS==='undefined'||!FILS||!FILS.fin||!FILS.end)return;const m=$('#main');if(!m||$('.riof-fin',m))return;
  const d=document.createElement('div');d.className='card sf riof-fin';d.innerHTML=`<b>🎯 Continue sur ta lancée</b><div class="muted small" style="margin:4px 0 8px">Avec Premium : examens blancs illimités, toutes les explications, « Refaire mes erreurs » et ton suivi.</div><button class="btn coral" style="width:100%" onclick="RIC.offres.debloquer('fin_examen','Passe Premium')">⭐ Débloquer</button>`;m.appendChild(d)}
 const go1=()=>{try{explications();finExamen()}catch(e){console.warn('RI offres',e)}};let tA=0;
 const apres=()=>{go1();clearTimeout(tA);tA=setTimeout(go1,60);setTimeout(go1,350)};   /* l'écran peut se dessiner juste après : on repasse */
 if(typeof render==='function'){const _r=render;render=function(){const r=_r.apply(this,arguments);apres();return r}}
 if(typeof filMaj==='function'){const _f=filMaj;filMaj=function(){const r=_f.apply(this,arguments);apres();return r}}

 /* ---------- accueil : rappel avant la fin du Premium et compte à rebours du concours ---------- */
 B('home.offres','Offres : rappel et compte à rebours (accueil)',()=>{if(RIC.off()||!RIC.paieVisible()||!(actif()||OF.lancement()))return'';const c=cfg()||{};let h='';
  const r=Object.assign({actif:false,jours:3},c.rappel||{}),st=RIC.statut||{};
  if(r.actif&&st.premium_fin&&RIC.session){const n=Math.ceil((Date.parse(st.premium_fin)-Date.now())/864e5);if(n>=0&&n<=Math.max(1,+r.jours||3)){
   if(LS.get('ri_rappel_vu','')!==today()){LS.set('ri_rappel_vu',today());RIC.track('rappel_vu',{jours:n})}
   h+=`<div class="card sf riof-rap"><b>⏳ Ton Premium se termine ${n<=0?'aujourd’hui':n===1?'demain':'dans '+n+' jours'}</b><div class="muted small" style="margin:4px 0 8px">Renouvelle maintenant : la nouvelle durée s’ajoute à la fin de ton accès, tu ne perds aucun jour.</div><button class="btn coral" style="width:100%" onclick="RIC.track('debloquer_clic',{endroit:'rappel'});RIC.payer()">🔄 Renouveler mon Premium</button></div>`}}
  const k=Object.assign({actif:false,date:'',seuil:60,texte:''},c.concours||{});
  if(k.actif&&k.date&&(OF.mode()==='concours'||OF.mode()==='perso'||OF.mode()==='lancement')){const n=Math.round((Date.parse(k.date+'T00:00:00')-Date.parse(today()+'T00:00:00'))/864e5);
   if(n>=0&&(!+k.seuil||n<=+k.seuil))h+=`<div class="card sf riof-cc"><div class="riof-j">${n===0?'Jour J':'J-'+n}</div><div><b>${esc(k.texte||'avant le concours')}</b><div class="small" style="opacity:.9">Concours le ${esc(jour(k.date+'T12:00:00'))}${!vraiPrem()&&actif()?' · chaque jour compte':''}</div></div></div>`}
  return h});
 const H=SCREENS.home&&SCREENS.home.blocks;if(H&&!H.includes('home.offres'))H.splice(Math.min(1,H.length),0,'home.offres');
 const _lo=layoutOf;layoutOf=function(sc){const L=_lo.apply(this,arguments);if(sc!=='home'||!Array.isArray(L)||L.some(b=>b.id==='home.offres'))return L;const C=L.slice();C.splice(Math.min(1,C.length),0,{id:'home.offres',inst:'home.offres'});return C};

 const st=document.createElement('style');st.textContent=`.riof-tag{display:inline-block;background:#f59e0b;color:#fff;border-radius:999px;padding:1px 8px;font-size:11px;font-weight:800;vertical-align:middle}
 .riof-promo{margin:10px 0 0;padding:8px 10px;border-radius:10px;background:#fff1e6;color:#9a3412;font-size:14px}
 .riof-lock,.ri-lockx{position:relative}.riof-flou{filter:blur(5px);user-select:none;pointer-events:none;opacity:.8}
 .riof-sur{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;padding:10px 6px}.riof-lock .riof-sur{position:absolute;inset:0;justify-content:center;background:rgba(255,255,255,.55)}
 .riof-cc{display:flex;gap:12px;align-items:center;background:linear-gradient(135deg,#6C3BF5,#2563eb);color:#fff;border:0}.riof-j{font-size:26px;font-weight:900;white-space:nowrap}
 .riof-rap{border:2px solid #f59e0b}`;document.head.appendChild(st);
})();

/* ======================= SUJETS PAR GROUPES (cours ajouté avec mat.groupesSujets = [{t:'Partie 1', k:[0]}, …]) =======================
   Annales de médecine : un en-tête par partie de l'annale au-dessus de ses sujets, dans l'ordre du fichier
   (page du cours et rubrique d'accueil « DOCUMENT DE REVISION INFAS »). Sans ce champ, rien ne change. */
(function(){if(typeof sujListeHTML!=='function')return;const _sl=sujListeHTML;
 sujListeHTML=function(m){const h=_sl.apply(this,arguments);const G=m&&MATI[m.id]&&MATI[m.id].groupesSujets;if(!Array.isArray(G)||!G.length)return h;
  const rows=h.split(/(?=<div class="suj sf)/);if(!rows.length||!/^<div class="suj sf/.test(rows[0]))return h;const avant={};G.forEach(g=>{const k=Math.min(...(g.k||[]));if(isFinite(k))avant[k]=g.t});
  return rows.map((r,k)=>(avant[k]?`<div class="rc-sub ri-gsuj"${k?' style="margin-top:12px"':''}>📘 ${esc(avant[k])}</div>`:'')+r).join('')}})();
/* ======================= « TOUS LES SUJETS PRÉPA D.E » : CHOIX DE LA MATIÈRE EN HAUT DE LA PAGE =======================
   Boutons « Toutes · Santé infantile · Santé publique · Médecine… » (matières = début des titres des séries, « Matière · … ») ;
   le choix est gardé (S.paMat). Les sections, séries et examens blancs restent ceux de la page. */
(function(){const b=BLK['prepall.main'];if(!b)return;const _h=b.html;
 window.riPaMat=function(k){S.paMat=k;save();render();window.scrollTo(0,0);setTimeout(()=>{const c=document.querySelector('.ri-chip.on'),r=c&&c.parentNode;if(r)r.scrollLeft=Math.max(0,c.offsetLeft-r.offsetLeft-16)},30)};
 b.html=function(){const h=_h.apply(this,arguments);if(!h||h.indexOf('<div class="secT">')<0)return h;
  const parts=h.split(/(?=<div class="secT">)/),tete=parts[0].indexOf('<div class="secT">')===0?'':parts.shift();
  const nom=p=>{const m=p.match(/^<div class="secT">🎓 ([^<]*)<span/);return m?m[1].replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&quot;/g,'"'):''};
  const M=parts.map(nom).filter(Boolean);if(M.length<2)return h;let k=S.paMat&&M.includes(S.paMat)?S.paMat:'';
  const chip=(v,t)=>`<button class="ri-chip${v===k?' on':''}" onclick="riPaMat('${jsq(v)}')">${esc(t)}</button>`;
  if(!document.getElementById('ri-chip-css')){const c=document.createElement('style');c.id='ri-chip-css';c.textContent='.ri-pamat{display:flex;gap:8px;overflow-x:auto;padding:2px 0 10px;margin:4px 0 6px;-webkit-overflow-scrolling:touch}.ri-chip{flex:0 0 auto;width:auto;border:1.5px solid var(--line,#d8dee9);background:var(--card,#fff);color:inherit;border-radius:999px;padding:7px 14px;font:inherit;font-size:14px;font-weight:700;cursor:pointer;white-space:nowrap}.ri-chip.on{background:var(--pri,#2563eb);border-color:var(--pri,#2563eb);color:#fff}';document.head.appendChild(c)}
  return (tete+`<div class="ri-pamat">${chip('',Tx('pa.all','Toutes'))}${M.map(m=>chip(m,m)).join('')}</div>`+parts.filter(p=>!k||nom(p)===k).join(''))
   .replace(/onclick="go\('dech',\{id:'xprepade',c:(\d+)\}\)"/g,'onclick="riPaLancer($1)"')}
 /* une série : « Dans l'ordre » ou « Ordre aléatoire » (énoncés de cas gardés ensemble), ou les autres choix (20 au hasard, chronométré…) */
 window.riPaLancer=function(c){const mid='xprepade',ids=(QBM[mid]||[]).filter(q=>q.c===c).map(q=>q.id),lb=chName(mid,c);if(!ids.length)return;
  if(typeof RIC!=='undefined'&&RIC.can&&!RIC.off()&&!RIC.can('matiere:'+mid)){go('dech',{id:mid,c});return}
  let o=$('#riordre');if(o)o.remove();o=document.createElement('div');o.id='riordre';o.className='pmod';const pref=S.ordre==='alea'?'alea':'ordre';
  o.innerHTML=`<div class="pbox"><h3>📝 ${esc(lb)}</h3><div class="muted small">${ids.length} ${esc(Tx('or.q','questions'))}</div>
   <div class="small" style="font-weight:700;margin:12px 0 6px">${T('or.h','Comment veux-tu composer ?')}</div>
   <button class="btn ${pref==='ordre'?'coral':'light'}" data-or="ordre" style="width:100%">${T('or.ordre','🔢 Dans l’ordre')}</button>
   <button class="btn ${pref==='alea'?'coral':'light'}" data-or="alea" style="width:100%;margin-top:8px">${T('or.alea','🔀 Ordre aléatoire')}</button>
   <button class="btn light" data-or="autre" style="width:100%;margin-top:8px">${T('or.autre','⚙️ Autres choix (20 au hasard, chronométré…)')}</button>
   <button class="btn light" style="width:100%;margin-top:8px" id="riordreX">${T('ui.cancel','Annuler')}</button></div>`;
  document.body.appendChild(o);$('#riordreX',o).onclick=()=>o.remove();o.onclick=e=>{if(e.target===o)o.remove()};
  $$('[data-or]',o).forEach(x=>x.onclick=()=>{const v=x.dataset.or;o.remove();if(v==='autre'){go('dech',{id:mid,c});return}S.ordre=v;save();
   const L=v==='alea'?(typeof riMelangeCas==='function'?riMelangeCas(ids.slice()):shuffle(ids.slice())):ids;startQuiz(mid,L,lb,'chap')})}})();
/* ======================= TOUT LE MONDE PREMIUM TANT QUE LE PAIEMENT EST MASQUÉ =======================
   Tant que Daniel n'a pas rendu le paiement visible (tableau de bord › Offres), chaque élève a tout l'accès
   et voit « MEMBRE PREMIUM ». Le contenu « masqué » reste masqué ; admin et studio restent réservés.
   Quand le paiement redevient visible, les règles normales reviennent. */
(function(){if(typeof RIC==='undefined'||!RIC.can)return;
 RIC.tousPremium=()=>{try{return!RIC.off()&&!RIC.paieVisible()}catch(e){return false}};
 const _prem=RIC.isPremium;RIC.isPremium=function(){if(RIC.tousPremium())return true;return _prem.apply(this,arguments)};
 const _can=RIC.can;RIC.can=function(key){const k=String(key||'');if(RIC.tousPremium()&&!/^fonction:(?:admin|studio)/.test(k)){let e='';try{e=RIC.effective(k)}catch(x){}if(e!=='masque')return true}return _can.apply(this,arguments)};
 const _qOk=RIC.qOk;RIC.qOk=function(){if(RIC.tousPremium())return true;return _qOk.apply(this,arguments)};
 RIC.__tp=RIC.tousPremium();setInterval(()=>{const on=RIC.tousPremium();if(on!==RIC.__tp){RIC.__tp=on;if(typeof render==='function'&&!EDITMODE)render()}},3e3)})();
/* ======================= IMAGES DE L'EXPLICATION (ajoutées depuis le tableau de bord) =======================
   Une correction peut porter « xi » : liste d'images (stockage public « explications » de Supabase).
   Elles s'affichent sous l'explication, partout où l'explication est montrée (quiz, révision, fil, correction). */
(function(){const OKX=/^https:\/\/[a-z0-9-]+\.supabase\.co\/storage\/v1\/object\/public\/explications\/[A-Za-z0-9._\/-]+$/;
 window.riXiOk=u=>typeof u==='string'&&OKX.test(u);
 window.riZoomXi=function(u){if(!riXiOk(u))return;let o=document.getElementById('lb');if(!o){o=document.createElement('div');o.id='lb';o.className='lb';o.onclick=()=>o.classList.remove('on');document.body.appendChild(o)}
  o.innerHTML=`<img loading="lazy" decoding="async" src="${esc(u)}" alt=""><button class="btn coral" style="width:auto;margin:10px auto 0">${esc(Tx('lb.close','✕ Fermer'))}</button>`;o.classList.add('on')};
 const _x=extrasHTML;extrasHTML=function(q){const h=_x.apply(this,arguments);const U=q&&Array.isArray(q.xi)?q.xi.filter(riXiOk):[];if(!U.length)return h;
  const f=U.map(u=>`<figure class="xfig ri-xi"><img loading="lazy" decoding="async" src="${esc(u)}" alt="${esc(Tx('x.img','Image de l’explication'))}" loading="lazy" onclick="riZoomXi('${jsq(u)}')"><figcaption>🖼️ ${esc(Tx('x.img','Image de l’explication'))}</figcaption></figure>`).join('');
  return h?h.replace('<div class="xbox">','<div class="xbox">'+f):`<div class="xbox">${f}</div>`}})();
/* ======================= CONTACTER L'ADMINISTRATEUR (accueil, réglé au tableau de bord › Annonces) =======================
   Carte en haut de l'accueil : chaque bouton ouvre WhatsApp avec un message prêt (et le nom de l'élève si demandé). */
(function(){if(typeof RIC==='undefined')return;
 const C=()=>{
  const c={actif:true,nom:true,position:'haut',
   titre:'📞 Contacter '+ADMIN_CONTACT.name,
   texte:'Une question, un souci ? Écris-moi sur WhatsApp au '+ADMIN_CONTACT.display+'.'};
  const M=[{b:'💬 Contacter '+ADMIN_CONTACT.name,m:'Bonjour Fofana Mohamed, je souhaite vous contacter.'},
   {b:'👥 Je veux être dans un groupe WhatsApp',m:'Bonjour Fofana Mohamed, je souhaite rejoindre un groupe WhatsApp de Révision INFAS.'},
   {b:'❓ J’ai une question sur l’appli',m:'Bonjour Fofana Mohamed, j’ai une question sur Révision INFAS.'}];
  return {c,n:ADMIN_CONTACT.number,M}};
 window.riContact=function(i){const k=C();if(!k||!k.M[i])return;let m=String(k.M[i].m);const nom=(typeof S!=='undefined'&&S&&S.name)?String(S.name).trim():'';if(k.c.nom!==false&&nom)m+='\n— '+nom;
  try{if(RIC.track)RIC.track('contact_whatsapp',{i})}catch(e){}window.open('https://wa.me/'+k.n+'?text='+encodeURIComponent(m),'_blank','noopener')};
 B('home.contact','Contacter l’administrateur (accueil)',()=>{const k=C();if(!k)return'';const c=k.c;
  return `<div class="card sf ri-contact" style="border:2px solid #25d366"><div style="font-size:17px;font-weight:800">${esc(c.titre||'📞 Contacter l’administrateur')}</div>${c.texte?`<div class="muted" style="margin:4px 0 8px;white-space:pre-line;overflow-wrap:anywhere">${esc(c.texte)}</div>`:''}
   ${k.M.map((x,i)=>`<button class="btn" style="display:block;width:100%;margin:6px 0 0;text-align:left;background:#25d366;color:#fff;border:0;font-weight:700" onclick="riContact(${i})">${esc(x.b)}</button>`).join('')}</div>`});
 /* position réglée au tableau de bord : haut (défaut), bas, bas_bouton (en bas + petit bouton en haut qui y descend) */
 const pos=()=>{const k=C();const p=k&&k.c.position;return p==='bas'||p==='bas_bouton'?p:'haut'};
 B('home.contactbtn','Bouton vers « Contacter l’administrateur » (accueil)',()=>{const k=C();if(!k||pos()!=='bas_bouton')return'';
  return `<button class="ri-annbtn ri-ctbtn" style="border-color:#25d366;color:#128C7E;margin:0 0 12px" onclick="riContactVoir()">${esc(k.c.titre||'📞 Contacter l’administrateur')} <span aria-hidden="true" style="margin-left:auto">⬇</span></button>`});
 window.riContactVoir=function(){const el=document.querySelector('.ri-contact');if(!el)return;el.scrollIntoView({behavior:'smooth',block:'center'});el.classList.remove('ri-annflash');void el.offsetWidth;el.classList.add('ri-annflash')};
 const H=SCREENS.home&&SCREENS.home.blocks;if(H&&!H.includes('home.contact'))H.splice(Math.min(1,H.length),0,'home.contact');
 const _lo=layoutOf;layoutOf=function(sc){let L=_lo.apply(this,arguments);if(sc!=='home'||!Array.isArray(L))return L;
  if(!L.some(b=>b.id==='home.contact')){L=L.slice();L.splice(Math.min(1,L.length),0,{id:'home.contact',inst:'home.contact'})}
  const p=pos();if(p==='haut')return L;
  const X=L.filter(b=>b.id!=='home.contact'&&b.id!=='home.contactbtn'),ct=L.find(b=>b.id==='home.contact');
  if(p==='bas_bouton')X.splice(Math.min(1,X.length),0,{id:'home.contactbtn',inst:'home.contactbtn'});X.push(ct);return X};
})();
/* ======================= DOCUMENT DE RÉVISION : une tuile de couleur par matière =======================
   L'accueil montre les matières en petites tuiles colorées (2 par ligne) ; un toucher ouvre les sujets de la matière en dessous. */
(function(){const b=BLK['home.sujets'];if(!b)return;
 const COUL=['#4361ee','#f77f00','#2a9d8f','#e63973','#7b2cbf','#0096c7','#d4a017','#e63946','#2b9348','#6d597a'];
 const court=t=>String(t||'').replace(/^\s*(document|doc\.?)\s+de\s+r[ée]vision\s*/i,'').trim()||String(t||'');
 window.riDocOuv=function(i){const W=document.querySelector('.ri-doc');if(!W)return;const d=W.querySelectorAll('details.hsuj')[i];if(!d)return;const on=!d.open;d.open=on;if(on)setTimeout(()=>d.scrollIntoView({behavior:'smooth',block:'start'}),30)};
 window.riDocT=function(d){const W=d.closest('.ri-doc');if(!W)return;const D=[...W.querySelectorAll('details.hsuj')],i=D.indexOf(d),T=W.querySelectorAll('.ri-doct');
  if(d.open){D.forEach(x=>{if(x!==d&&x.open)x.open=false});window.__riDocO=d.dataset.k}else if(window.__riDocO===d.dataset.k)window.__riDocO=null;
  T.forEach((t,j)=>t.classList.toggle('on',!!(D[j]&&D[j].open)))};
 const _h=b.html;b.html=function(){const h=_h.apply(this,arguments);if(!h||EDITMODE&&!/details/.test(h))return h;const W=document.createElement('div');W.innerHTML=h;
  const D=[...W.querySelectorAll(':scope>details.hsuj')];if(!D.length)return h;const tete=W.querySelector(':scope>.secT');
  const tu=D.map((d,i)=>{const bb=d.querySelector('summary b'),sm=d.querySelector('summary small'),t=bb?bb.textContent:'',m=t.match(/^(\S+)\s+(.*)$/)||['',' ',t],emo=m[1],nom=court(m[2]);
   const n=sm?(sm.textContent.match(/(\d+)\s*\S*/)||[])[0]||'':'';d.removeAttribute('open');d.dataset.k=t;d.setAttribute('ontoggle','riDocT(this)');d.style.setProperty('--rc',COUL[i%COUL.length]);
   if(window.__riDocO===t)d.setAttribute('open','');
   return `<button type="button" class="ri-doct${window.__riDocO===t?' on':''}" style="--rc:${COUL[i%COUL.length]}" onclick="riDocOuv(${i})" aria-label="${esc(t)}"><span class="e">${esc(emo)}</span><b>${esc(nom)}</b><small>${esc(n)}</small></button>`}).join('');
  const g=document.createElement('div');g.className='ri-docg';g.innerHTML=tu;
  const box=document.createElement('div');box.className='ri-doc';if(tete)box.appendChild(tete);box.appendChild(g);D.forEach(d=>box.appendChild(d));
  return box.outerHTML};
 const st=document.createElement('style');st.textContent=`.ri-docg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:0 0 12px}
 .ri-doct{all:unset;box-sizing:border-box;cursor:pointer;background:var(--rc);color:#fff;border-radius:16px;padding:9px 9px 8px;min-height:84px;max-height:112px;display:flex;flex-direction:column;justify-content:flex-start;gap:4px;box-shadow:0 6px 16px -8px var(--rc);transition:transform .15s,box-shadow .15s;overflow:hidden;position:relative}
 .ri-doct:active{transform:scale(.97)}.ri-doct.on{outline:3px solid #fff;box-shadow:0 0 0 3px var(--rc),0 8px 20px -8px var(--rc)}
 .ri-doct .e{width:28px;height:28px;border-radius:50%;background:rgba(255,255,255,.92);display:flex;align-items:center;justify-content:center;font-size:16px;flex:none}
 .ri-doct b{font-size:12px;line-height:1.15;hyphens:auto;font-weight:800;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-transform:uppercase}
 .ri-doct small{font-size:11px;opacity:.92;font-weight:600}
 .ri-doc details.hsuj:not([open]){display:none}.ri-doc details.hsuj{border:2px solid var(--rc);scroll-margin-top:80px}
 .ri-doc details.hsuj>summary{list-style:none;display:flex;align-items:center;gap:6px;flex-wrap:wrap}.ri-doc details.hsuj>summary::-webkit-details-marker{display:none}
 .ri-doc details.hsuj>summary::after{content:'✕';margin-left:auto;width:30px;height:30px;border-radius:50%;background:var(--rc);color:#fff;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:800}
 @media(max-width:340px){.ri-docg{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(min-width:640px){.ri-docg{grid-template-columns:repeat(4,minmax(0,1fr))}.ri-doct b{font-size:13.5px}}@media(min-width:960px){.ri-docg{grid-template-columns:repeat(5,minmax(0,1fr))}}`;
 document.head.appendChild(st)})();
/* ======================= LIEN VERS UNE QUESTION (partagé depuis le tableau de bord, sur WhatsApp…) =======================
   …/?q=<identifiant> : l'appli s'ouvre directement sur la question, prête à être cochée. */
(function(){let P=null;try{const u=new URL(location.href);P=u.searchParams.get('q')||(location.hash.match(/[#&]q=([^&]+)/)||[])[1]||null;if(P){P=decodeURIComponent(P);u.searchParams.delete('q');history.replaceState(null,'',u.pathname+u.search+(location.hash.replace(/[#&]q=[^&]+/,'')||''));sessionStorage.setItem('ri_lienq',P)}else P=sessionStorage.getItem('ri_lienq')}catch(e){}
 if(!P||(typeof EDITMODE!=='undefined'&&EDITMODE)||window.PORTAIL_EDITOR)return;let n=0;
 (function w(){if(++n>600)return;if(window.PORTAIL_EDITOR||(typeof EDITMODE!=='undefined'&&EDITMODE))return;/* éditeur : c'est lui qui ouvre la question (formulaire de correction) */if(!window.PORTAIL_READY||typeof S==='undefined'||!S.onb||document.getElementById('relNote')||document.getElementById('updBar')){setTimeout(w,500);return}
  if(!QI[P]&&!w.ch&&typeof ensureX==='function'){w.ch=1;const mid=P.slice(0,P.lastIndexOf('.')),L=[mid,'plus-'+mid,'plusnat-'+mid].filter(k=>typeof needX==='function'&&needX(k)).map(k=>ensureX(k));
   if(L.length){Promise.all(L).catch(()=>{}).then(()=>setTimeout(w,400));return}}
  const q=QI[P];try{sessionStorage.removeItem('ri_lienq')}catch(e){}
  if(!q){if(typeof toast==='function')toast(Tx('lienq.x','Cette question n’existe plus dans cette version de l’appli.'));return}
  try{if(RIC.track)RIC.track('lien_question',{qid:P})}catch(e){}
  startFil(q.m,[P],Tx('lienq.t','📌 Question partagée'),'chap')})()})();
/* ======================= PARTAGER UN SUJET (élève → amis, WhatsApp) : lien …/?sujet=… =======================
   Bouton « 📤 Partager » dans l'en-tête de chaque sujet ouvert (tous les cours, sujets J, applis gardées, examens…)
   et à la fin du sujet. Le lien contient le cours, le titre et les questions du sujet (numéros groupés) ;
   l'ami qui le touche arrive directement sur ce sujet, avec les règles d'accès habituelles (Gratuit / Premium). */
(function(){
 if(typeof startFil!=='function')return;
 const b64=t=>btoa(unescape(encodeURIComponent(t))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 const unb64=t=>decodeURIComponent(escape(atob(String(t).replace(/-/g,'+').replace(/_/g,'/'))));
 /* questions → [[préfixe, "12-40,45"], …] (identifiants « préfixe + numéro » groupés par plages) */
 function coder(ids){const G=[];let cur=null;
  ids.forEach(id=>{const m=String(id).match(/^(.*?)(\d+)$/),p=m?m[1]:String(id),n=m?+m[2]:null;
   if(!cur||cur.p!==p||n==null||cur.n==null){cur={p,r:[],n:null};G.push(cur)}
   if(n==null){cur.r.push('');cur.n=null;return}
   const L=cur.r[cur.r.length-1];if(L&&cur.n!=null&&n===cur.n+1&&/^\d+(-\d+)?$/.test(L)){cur.r[cur.r.length-1]=L.split('-')[0]+'-'+n}else cur.r.push(String(n));cur.n=n});
  return G.map(g=>[g.p,g.r.join(',')])}
 function decoder(G){const out=[];(G||[]).forEach(([p,r])=>String(r).split(',').forEach(x=>{if(x===''){out.push(p);return}const [a,b]=x.split('-').map(Number);
   if(!isFinite(a))return;const z=isFinite(b)&&b>=a&&b-a<2000?b:a;for(let i=a;i<=z;i++)out.push(p+i)}));return out}
 function lienSujet(F){const base=location.origin+location.pathname;return base+'?sujet='+b64(JSON.stringify({m:F.mid,t:String(F.label||'').slice(0,140),i:coder(F.ids)}))}
 window.riSujetLien=lienSujet;window.riSujetDecoder=t=>{const o=JSON.parse(unb64(t));return{m:o.m,t:o.t,ids:decoder(o.i)}};
 const peut=()=>!!(FILS&&FILS.ids&&FILS.ids.length>1&&!(typeof EDITMODE!=='undefined'&&EDITMODE)&&!window.PORTAIL_EDITOR);
 function texte(F){const m=MATI[F.mid]||{};return Tx('psj.msg','📚 Révision INFAS · je te partage un sujet à faire :\n{t}\n{c} · 📋 {n} questions\n👉 Touche ce lien pour le faire : {l}',
   {t:String(F.label||''),c:(m.emo?m.emo+' ':'')+(m.short||m.title||''),n:F.ids.length,l:lienSujet(F)})}
 window.riPartagerSujet=function(){if(!peut())return;const F=FILS,t=texte(F);let o=$('#ripsj');if(o)o.remove();o=document.createElement('div');o.id='ripsj';o.className='pmod';
  o.innerHTML=`<div class="pbox" style="max-width:420px"><h3>${T('psj.h','📤 Partager ce sujet')}</h3><div class="muted small" style="margin:4px 0 10px">${T('psj.s','Tes amis qui touchent le lien arrivent directement sur ce sujet dans l’appli.')}</div>
   <div class="small" style="background:var(--soft,#f4f2fb);border-radius:12px;padding:10px;white-space:pre-wrap;word-break:break-word;max-height:180px;overflow:auto">${esc(t)}</div>
   <button class="btn coral" data-ps="wa" style="width:100%;margin-top:12px;background:#25d366;border-color:#25d366">${T('psj.wa','💬 Partager sur WhatsApp')}</button>
   ${navigator.share?`<button class="btn light" data-ps="sh" style="width:100%;margin-top:8px">${T('psj.sh','📤 Autres applis')}</button>`:''}
   <button class="btn light" data-ps="cp" style="width:100%;margin-top:8px">${T('psj.cp','📋 Copier le message')}</button>
   <button class="btn light" data-ps="x" style="width:100%;margin-top:8px">${T('psj.x','Fermer')}</button></div>`;
  document.body.appendChild(o);const trk=c=>{try{if(RIC&&RIC.track)RIC.track('sujet_partage',{mat:F.mid,n:F.ids.length,par:c})}catch(e){}};
  $('[data-ps="wa"]',o).onclick=()=>{trk('wa');window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank','noopener')};
  const sh=$('[data-ps="sh"]',o);if(sh)sh.onclick=()=>{trk('share');navigator.share({title:String(F.label||'Révision INFAS'),text:t}).catch(()=>{})};
  $('[data-ps="cp"]',o).onclick=async()=>{try{await navigator.clipboard.writeText(t);toast(Tx('psj.ok','Message copié : colle-le dans WhatsApp'));trk('copie')}catch(e){toast(Tx('psj.ko','Copie impossible'))}};
  $('[data-ps="x"]',o).onclick=()=>o.remove();o.onclick=e=>{if(e.target===o)o.remove()}};
 /* bouton dans l'en-tête du sujet et à la fin du sujet */
 if(SCREENS&&SCREENS.fil&&typeof SCREENS.fil.hdr==='function'){const _h=SCREENS.fil.hdr;SCREENS.fil.hdr=function(){const h=_h.apply(this,arguments);if(!peut()||typeof h!=='string')return h;
   return h+`<div class="ri-psjw"><button class="ri-psj" onclick="riPartagerSujet()">${Tx('psj.b','📤 Partager le sujet')}</button></div>`}}
 if(typeof filBilanHTML==='function'){const _b=filBilanHTML;filBilanHTML=function(){const h=_b.apply(this,arguments);try{if(peut()&&FILS.fin)return h+`<div class="center" style="margin-top:10px"><button class="btn light" onclick="riPartagerSujet()">${T('psj.fin','📤 Partager ce sujet à tes amis')}</button></div>`}catch(e){}return h}}
 const st=document.createElement('style');st.textContent='.ri-psjw{padding:10px 16px 0}.ri-psj{display:block;width:100%;padding:12px;border:0;border-radius:14px;background:#25d366;color:#fff;font:inherit;font-size:16px;font-weight:800;cursor:pointer;box-shadow:0 4px 14px rgba(37,211,102,.45);animation:riPsj 2.4s ease-in-out 3}@keyframes riPsj{50%{transform:scale(1.03)}}';document.head.appendChild(st);

 /* ---------- ouverture d'un lien ?sujet= (gardé si l'appli se recharge, ex. premier accueil) ---------- */
 let P=null;try{const u=new URL(location.href);P=u.searchParams.get('sujet');if(P){u.searchParams.delete('sujet');history.replaceState(null,'',u.pathname+u.search+location.hash);sessionStorage.setItem('ri_liensuj',P)}else P=sessionStorage.getItem('ri_liensuj')}catch(e){}
 if(!P||window.PORTAIL_EDITOR)return;let D=null;try{D=window.riSujetDecoder(P)}catch(e){try{sessionStorage.removeItem('ri_liensuj')}catch(x){}return}
 let n=0;(function w(){if(++n>600)return;if(typeof EDITMODE!=='undefined'&&EDITMODE)return;
  if(!window.PORTAIL_READY||typeof S==='undefined'||!S.onb||/[?&]compo=/.test(location.search)||document.getElementById('rinom')||document.getElementById('relNote')||document.getElementById('updBar')){setTimeout(w,500);return}
  const mid=D.m;if(!w.ch&&typeof ensureX==='function'&&D.ids.some(id=>!QI[id])){w.ch=1;const L=[mid,'plus-'+mid,'plusnat-'+mid].filter(k=>typeof needX==='function'&&needX(k)).map(k=>ensureX(k));
   if(L.length){Promise.all(L).catch(()=>{}).then(()=>setTimeout(w,400));return}}
  try{sessionStorage.removeItem('ri_liensuj')}catch(e){}
  /* sujet de l'autre groupe (auxiliaires ↔ IDE / SF / IADE) : caché pour cet élève → le dire clairement */
  if(MATI[mid]&&MATI[mid].cloison){const aux=window.riFiliere&&riFiliere.estAuxMat(MATI[mid]);
   toast(aux?Tx('psj.aux','🔒 Ce J est réservé aux auxiliaires de santé. Ton profil est « {f} ».',{f:S.fil||'—'}):Tx('psj.std','🔒 Ce J est réservé aux infirmiers et sages-femmes. Ton profil est « Auxiliaire de santé ».'),6000);return}
  const ids=D.ids.filter(id=>QI[id]);if(!ids.length||!MATI[mid]){toast(Tx('psj.nos','Ce sujet n’est plus dans cette version de l’appli.'));return}
  try{if(RIC.track)RIC.track('lien_sujet',{mat:mid,n:ids.length})}catch(e){}
  try{if(typeof FIL_APPLI!=='undefined'&&FIL_APPLI[MATI[mid].src]&&!RIC.off()&&!RIC.can('matiere:'+mid+'/appli')){RIC.paywall('matiere:'+mid+'/appli','Application complète · Premium');return}}catch(e){}
  /* même sujet que dans la liste du cours : il s'ouvre comme d'habitude (progression du sujet) */
  const set=new Set(ids),k=sujets(mid).findIndex(L=>L.length===ids.length&&L.every(id=>set.has(id)));
  if(k>=0&&typeof startSujet==='function'){window.__riLienSuj=1;try{startSujet(mid,k)}finally{window.__riLienSuj=0}return}
  startFil(mid,ids,D.t||Tx('psj.t','📤 Sujet partagé'),'prep')})()})();
/* ======================= TEXTE MIS EN FORME (explications) · TITRES DES SUJETS (tableau de bord) =======================
   Le tableau de bord écrit [b]gras[/b] [i]italique[/i] [u]souligné[/u] [p]petit[/p] [g]grand[/g] [tg]très grand[/tg] :
   riX() échappe tout le texte puis remet seulement ces balises (aucun autre HTML possible).
   Titre d'un sujet : correction « suj:<1re question du sujet> » avec {titre}, publiée depuis le tableau de bord › Questions › Modifier un sujet. */
const RIXT={b:['<b>','</b>'],i:['<i>','</i>'],u:['<u>','</u>'],p:['<span class="rix-p">','</span>'],g:['<span class="rix-g">','</span>'],tg:['<span class="rix-tg">','</span>']};
function riX(s){let h=esc(s==null?'':String(s));for(let n=0;n<8;n++){const h2=h.replace(/\[(b|i|u|g|tg|p)\]([\s\S]*?)\[\/\1\]/g,(m,t,x)=>RIXT[t][0]+x+RIXT[t][1]);if(h2===h)break;h=h2}return h.replace(/\[\/?(?:b|i|u|g|tg|p)\]/g,'')}
function riXtxt(s){return String(s==null?'':s).replace(/\[\/?(?:b|i|u|g|tg|p)\]/g,'')}
(function(){let C=null,CT=0;
 window.riTitres=function(){if(C&&Date.now()-CT<1500)return C;const T={};
  const add=L=>{(Array.isArray(L)?L:[]).forEach(c=>{if(c&&typeof c.qid==='string'&&c.qid.slice(0,4)==='suj:'&&c.c&&typeof c.c.titre==='string'&&c.c.titre.trim())T[c.qid.slice(4)]=riXtxt(c.c.titre).trim().slice(0,160)})};
  try{if(window.riCorrections)add(riCorrections.liste())}catch(e){}try{add(window.__riEdCorr)}catch(e){}C=T;CT=Date.now();return T};
 const _t=sujTitre;sujTitre=function(mid,k){try{const L=sujets(mid)[k];const t=L&&L[0]&&riTitres()[L[0]];if(t)return t}catch(e){}return _t.apply(this,arguments)};
})();
/* ======================= CONTRIBUTEURS : accord de l'élève, médailles, « Sources photos fournies par … » =======================
   Réglé au tableau de bord › Contributeurs (Supabase : supabase/contributeurs/1_contributeurs.sql).
   Un nom n'est montré aux autres élèves que si l'élève a répondu « Oui » à la demande envoyée par l'administrateur. */
(function(){if(typeof RIC==='undefined')return;
 const CK='ri_contrib',RK='ri_contrib_rep';let CR=null,der=0,derM=0;
 const lire=()=>{try{return JSON.parse(localStorage.getItem(CK)||'null')}catch(e){return null}};
 const D=()=>CR||(CR=lire())||{};
 const MED={or:['🥇','Médaille d’or'],argent:['🥈','Médaille d’argent'],bronze:['🥉','Médaille de bronze'],merci:['🎖️','Médaille du mérite']};
 window.riMedaille=m=>MED[m]||MED.merci;
 const ok=()=>RIC.url&&RIC.key&&navigator.onLine&&!(typeof EDITMODE!=='undefined'&&EDITMODE)&&!window.__RI_LECTURE;
 const rpc=(f,b)=>fetch(RIC.url+'/rest/v1/rpc/'+f,{method:'POST',headers:{apikey:RIC.key,'Content-Type':'application/json'},body:JSON.stringify(b||{})});
 async function charger(force){try{if(!RIC.url||!RIC.key||!navigator.onLine||(RIC.off&&RIC.off()))return;const t=Date.now();if(!force&&t-der<30*60e3)return;der=t;
  const r=await rpc('contrib_public');if(!r.ok)return;const j=await r.json();if(!j||typeof j!=='object')return;const avant=JSON.stringify(D());CR=j;try{localStorage.setItem(CK,JSON.stringify(j))}catch(e){}
  if(JSON.stringify(j)!==avant&&typeof render==='function'&&!(typeof EDITMODE!=='undefined'&&EDITMODE))try{render()}catch(e){}}catch(e){}}
 window.riContrib={charger,donnees:D};
 const cnt=x=>[[x.nb_questions,'question','questions'],[x.nb_sources,'source','sources'],[x.nb_corrections,'correction','corrections']].filter(a=>+a[0]>0).map(a=>a[0]+' '+(+a[0]>1?a[2]:a[1])).join(' · ');
 /* « 📷 Sources photos fournies par … » sous l'explication */
 const _x=extrasHTML;extrasHTML=function(q){const h=_x.apply(this,arguments);try{const C=D().credits||{};const n=q&&(C[q.id]||(q.__corrDe&&C[q.__corrDe]));if(!Array.isArray(n)||!n.length)return h;
  return h+`<div class="ri-credit">📷 ${esc(Tx('ct.src','Sources photos fournies par'))} <b>${esc(n.join(', '))}</b> 🙏</div>`}catch(e){return h}};
 /* tableau d'honneur sur l'accueil */
 B('home.honneur','Tableau d’honneur (accueil)',()=>{const L=Array.isArray(D().tableau)?D().tableau:[];if(!L.length)return '';
  const ligne=x=>{const m=x.medaille?riMedaille(x.medaille):['🙌',Tx('ct.contrib','Contributeur')],c=cnt(x);return `<div class="ri-hon-l"><span class="ri-hon-m" title="${esc(m[1])}">${m[0]}</span><div style="flex:1;min-width:0"><b>${esc(x.nom||'')}</b> <span class="muted small">${esc(m[1])}</span>${x.medaille_texte?`<div class="small" style="overflow-wrap:anywhere">${esc(x.medaille_texte)}</div>`:''}${c?`<div class="muted small">${esc(Tx('ct.apport','A apporté :'))} ${esc(c)}</div>`:''}</div></div>`};
  return `<div class="card sf ri-hon"><div style="font-size:17px;font-weight:800">${esc(Tx('ct.h','🏅 Tableau d’honneur'))}</div><div class="muted small" style="margin:2px 0 6px">${esc(Tx('ct.help','Merci à ces étudiants qui améliorent Révision INFAS pour tous.'))}</div>${L.slice(0,5).map(ligne).join('')}${L.length>5?`<details><summary class="small" style="cursor:pointer;font-weight:700;margin-top:6px">${esc(Tx('ct.tout','Voir tous ({n})').replace('{n}',L.length))}</summary>${L.slice(5).map(ligne).join('')}</details>`:''}</div>`});
 const H=SCREENS.home&&SCREENS.home.blocks;if(H&&!H.includes('home.honneur'))H.splice(Math.min(2,H.length),0,'home.honneur');
 const _lo=layoutOf;layoutOf=function(sc){const L=_lo.apply(this,arguments);if(sc!=='home'||!Array.isArray(L)||L.some(b=>b.id==='home.honneur'))return L;const X=L.slice();X.splice(Math.min(2,X.length),0,{id:'home.honneur',inst:'home.honneur'});return X};
 /* demande d'accord et félicitations, envoyées du tableau de bord à CE téléphone */
 const rep=()=>{try{return JSON.parse(localStorage.getItem(RK)||'{}')}catch(e){return{}}};
 function boite(html,id){const o=document.createElement('div');o.id=id;o.className='pmod';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.innerHTML=`<div class="pbox">${html}</div>`;document.body.appendChild(o);return o}
 function attendre(){return /[?&]compo=/.test(location.search)||document.getElementById('rinom')||document.getElementById('rirepo')||document.querySelector('.pmod')||!(S&&S.onb)}
 async function moi(force){try{if(!ok()||(RIC.off&&RIC.off()))return;const t=Date.now();if(!force&&t-derM<10*60e3)return;derM=t;
  const r=await rpc('contrib_moi',{p_appareil:RIC.device()});if(!r.ok)return;const x=await r.json();if(!x||typeof x!=='object')return;montrer(x)}catch(e){}}
 function montrer(x){if(attendre()){setTimeout(()=>montrer(x),8000);return}
  const R=rep();
  if(x.statut==='demande'&&R.d!==x.message+'|'+x.nom){
   const o=boite(`<div style="font-size:40px;text-align:center;line-height:1">🤝</div><h3 style="text-align:center;margin:8px 0 6px">${esc(Tx('ct.dem.t','Un message de l’administrateur'))}</h3>
    <div style="background:var(--tint,#f3f6f5);border-radius:14px;padding:12px 14px;font-size:15.5px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere">${esc(x.message||Tx('ct.dem.m','Merci pour ton aide ! Acceptes-tu que ton nom apparaisse dans l’appli quand tu apportes une source ou une correction ?'))}</div>
    <div class="muted small" style="margin:8px 0 0">${esc(Tx('ct.dem.n','Nom affiché :'))} <b>${esc(x.nom||'')}</b></div>
    <div class="row2" style="margin-top:14px"><button class="btn coral" id="rictOui">${esc(Tx('ct.oui','✅ Oui, j’accepte'))}</button><button class="btn light" id="rictNon">${esc(Tx('ct.non','Non merci'))}</button></div>`,'rict');
   const fin=async oui=>{const R2=rep();R2.d=x.message+'|'+x.nom;try{localStorage.setItem(RK,JSON.stringify(R2))}catch(e){}o.remove();
    try{await rpc('contrib_repondre',{p_appareil:RIC.device(),p_oui:!!oui})}catch(e){}try{RIC.track&&RIC.track('contrib_reponse',{oui:!!oui})}catch(e){}
    toast(oui?Tx('ct.merci','🙏 Merci ! Ton nom apparaîtra avec tes contributions.'):Tx('ct.ok','C’est noté : ton nom ne sera pas affiché.'),3500);charger(true);if(x.felicitation&&!x.felicitation_vue)setTimeout(()=>montrer(Object.assign({},x,{statut:oui?'accepte':'refuse'})),900)};
   document.getElementById('rictOui').onclick=()=>fin(true);document.getElementById('rictNon').onclick=()=>fin(false);return}
  if(x.felicitation&&!x.felicitation_vue&&R.f!==x.felicitation){const m=x.medaille?riMedaille(x.medaille):null,c=cnt(x);
   const o=boite(`<div style="font-size:54px;text-align:center;line-height:1">${m?m[0]:'🎉'}</div><h3 style="text-align:center;margin:8px 0 2px">${esc(Tx('ct.fel.t','Félicitations {n} !').replace('{n}',x.nom||''))}</h3>
    ${m?`<div style="text-align:center;font-weight:800;margin-bottom:8px">${esc(m[1])}${x.medaille_texte?' · '+esc(x.medaille_texte):''}</div>`:''}
    <div style="background:var(--tint,#f3f6f5);border-radius:14px;padding:12px 14px;font-size:15.5px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere">${esc(x.felicitation)}</div>
    ${c?`<div class="muted small" style="text-align:center;margin-top:8px">${esc(Tx('ct.apport','A apporté :'))} ${esc(c)}</div>`:''}
    <button class="btn coral" id="rictF" style="width:100%;margin-top:14px">${esc(Tx('ct.fel.ok','Merci !'))}</button>`,'rict');
   document.getElementById('rictF').onclick=async()=>{const R2=rep();R2.f=x.felicitation;try{localStorage.setItem(RK,JSON.stringify(R2))}catch(e){}o.remove();try{await rpc('contrib_felicitation_vue',{p_appareil:RIC.device()})}catch(e){}}}}
 window.riContribMoi=moi;
 setTimeout(()=>charger(true),2500);setTimeout(()=>moi(true),9000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){charger(false);setTimeout(()=>moi(false),2500)}});
})();
/* ======================= QUESTION DÉSACTIVÉE (tableau de bord) =======================
   Une correction peut porter « off: 1 » : la question disparaît des listes, sujets et quiz des élèves (site élèves et test),
   sans nouvelle publication. Elle reste visible dans l'éditeur et dans le tableau de bord (?lecture=1) pour être réactivée.
   La désactivation ne passe pas aux questions identiques des autres sujets. */
(function(){
 if(typeof window.riPropager==='function'){const _p=window.riPropager;window.riPropager=function(){const o=_p.apply(this,arguments);if(o&&typeof o==='object'){delete o.off;delete o.sup}return o}}
 const cache=()=>!(typeof EDITMODE!=='undefined'&&EDITMODE)&&!window.__RI_LECTURE;
 /* désactivation de secours : questions signalées par au moins N élèves différents (supabase/signalements/2_mise_de_cote.sql) */
 const MK='ri_mise';let MISE=new Set();try{MISE=new Set(JSON.parse(localStorage.getItem(MK)||'[]'))}catch(e){}
 const cachee=q=>!!(q&&(q.off||MISE.has(q.id)));
 /* 02/12/2026 : question supprimée par l'administrateur (« sup: 1 ») : absente aussi du tableau de bord et de la page des correcteurs (?lecture=1) ; l'éditeur la garde */
 const supprimee=q=>!!(q&&q.sup);
 const _ac0=applyContent;applyContent=function(){const r=_ac0.apply(this,arguments);try{if(!(typeof EDITMODE!=='undefined'&&EDITMODE))Object.keys(QBM).forEach(m=>{const L=QBM[m];if(L&&L.some(supprimee))QBM[m]=L.filter(q=>!supprimee(q))})}catch(e){}return r};
 const _ac=applyContent;applyContent=function(){const r=_ac.apply(this,arguments);try{if(cache())Object.keys(QBM).forEach(m=>{const L=QBM[m];if(L&&L.some(cachee))QBM[m]=L.filter(q=>!cachee(q))})}catch(e){}return r};
 window.riQuestionOff=id=>!!(QI[id]&&QI[id].off);
 window.riQuestionCachee=id=>cache()&&cachee(QI[id]||{id});
 /* 01/12/2026 : une question désactivée ne s'ouvre jamais chez l'élève, même quand une appli complète (Correction nationale…) envoie sa propre liste */
 if(typeof startFil==='function'){const _sf=startFil;startFil=function(mid,ids){const a=[].slice.call(arguments);
   if(cache()&&Array.isArray(ids)&&ids.some(id=>typeof id==='string'&&cachee(QI[id]||{id}))){a[1]=ids.filter(id=>!(typeof id==='string'&&cachee(QI[id]||{id})));
    if(!a[1].length){try{toast(Tx('off.vide','Ces questions sont en cours de correction : reviens un peu plus tard.'),3500)}catch(e){}return}}
   return _sf.apply(this,a)}}
 let derM=0;async function mises(force){try{if(typeof RIC==='undefined'||!RIC.url||!RIC.key||!navigator.onLine||!cache()||(RIC.off&&RIC.off()))return;const t=Date.now();if(!force&&t-derM<10*60e3)return;derM=t;
  const r=await fetch(RIC.url+'/rest/v1/rpc/questions_mises_de_cote',{method:'POST',headers:{apikey:RIC.key,'Content-Type':'application/json'},body:'{}'});if(!r.ok)return;const j=await r.json();
  const L=j&&Array.isArray(j.qids)?j.qids.filter(x=>typeof x==='string'):null;if(!L)return;const avant=[...MISE].sort().join('|');MISE=new Set(L);try{localStorage.setItem(MK,JSON.stringify(L))}catch(e){}
  if([...MISE].sort().join('|')!==avant){try{applyContent()}catch(e){}if(typeof render==='function')try{render()}catch(e){}}}catch(e){}}
 window.riMises={charger:mises,liste:()=>[...MISE]};
 setTimeout(()=>mises(true),3000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(()=>mises(false),2000)});
})();
/* ======================= SUIVI DE L'ACTIVITÉ (tableau de bord › Élèves) =======================
   Temps passé par rubrique (« vue|matière » : cours, sujets, flashcards, applis…) et questions répondues par matière,
   même quand l'élève ne termine pas un sujet. Envoyé en une statistique « activite » toutes les 3 minutes et quand
   l'appli passe en arrière-plan (supabase/suivi/1_activite_suggestions.sql). Rien dans l'éditeur ni le tableau de bord. */
(function(){if(typeof RIC==='undefined')return;
 const AK='ri_activite',off=()=>(typeof EDITMODE!=='undefined'&&EDITMODE)||!!window.__RI_LECTURE||!!(RIC.off&&RIC.off());
 let A=null;try{A=JSON.parse(localStorage.getItem(AK)||'null')}catch(e){}if(!A||typeof A!=='object'||!A.d||!A.r)A={d:{},r:{}};
 const sv=()=>{try{localStorage.setItem(AK,JSON.stringify(A))}catch(e){}};
 function midNow(){try{if(ctx&&ctx.id&&MATI[ctx.id])return ctx.id;if(VIEW==='fil'&&typeof FILS!=='undefined'&&FILS&&FILS.mid)return FILS.mid;if(VIEW==='quiz'&&typeof QZ!=='undefined'&&QZ&&QZ.mid)return QZ.mid;if(VIEW==='exam'&&typeof EX!=='undefined'&&EX&&EX.mid)return EX.mid;if(VIEW==='flash'&&typeof FL!=='undefined'&&FL&&FL.mid)return FL.mid}catch(e){}return''}
 let cur=null,deb=Date.now();
 function tick(){if(off())return;const n=Date.now();if(cur){const s=Math.min(300,(n-deb)/1000);if(s>=0.5)A.d[cur]=Math.round(((A.d[cur]||0)+s)*10)/10}deb=n;
  cur=document.hidden?null:(String(VIEW||'home').slice(0,20)+'|'+String(midNow()).slice(0,40));sv()}
 function envoyer(){try{tick();if(off()||!RIC.track)return;const D=Object.entries(A.d).filter(x=>x[1]>=1).sort((a,b)=>b[1]-a[1]).slice(0,40),tot=D.reduce((n,x)=>n+x[1],0),R=A.r;
  if(tot<15&&!Object.keys(R).length)return;const d={};D.forEach(([k,s])=>d[k]=Math.round(s));RIC.track('activite',{d,r:R});A={d:{},r:{}};sv()}catch(e){}}
 const _r=render;render=function(){try{tick()}catch(e){}return _r.apply(this,arguments)};
 const _rec=rec;rec=function(q,ok){try{if(!off()&&q&&q.m){const r=A.r[q.m]||[0,0];r[0]++;if(ok)r[1]++;A.r[q.m]=r;sv()}}catch(e){}return _rec.apply(this,arguments)};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)envoyer();else{deb=Date.now();tick()}});
 window.addEventListener('pagehide',envoyer);
 setInterval(tick,30e3);setInterval(envoyer,3*60e3);
 window.riActivite={tick,envoyer,donnees:()=>A};
})();
/* ======================= SUJETS PROPOSÉS PAR L'ADMINISTRATEUR (tableau de bord › Sujets proposés) =======================
   Le téléphone demande ses sujets (filière, licence, ou choisi nommément) : carte sur l'accueil, fenêtre à la première
   vue, notification si l'élève a autorisé les notifications (et dans les rappels de l'appli installée). « Commencer »
   ouvre directement le sujet (ou la liste des sujets du cours). Lien direct : …/?sug=<numéro>. */
(function(){if(typeof RIC==='undefined')return;
 const CK='ri_sug',VK='ri_sug_etat',off=()=>(typeof EDITMODE!=='undefined'&&EDITMODE)||!!window.__RI_LECTURE||!!(RIC.off&&RIC.off());
 const lire=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||'null')||d}catch(e){return d}};const ecr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
 let L=lire(CK,[]),der=0;const E=()=>lire(VK,{});  /* {id:{v:vue, f:fermée, o:ouverte, n:notifiée}} */
 const marque=(id,c)=>{const X=E();X[id]=Object.assign(X[id]||{},{[c]:Date.now()});ecr(VK,X)};
 const actives=()=>(Array.isArray(L)?L:[]).filter(s=>s&&s.id!=null&&!((E()[s.id]||{}).f)&&!((E()[s.id]||{}).o));
 const nomSujet=s=>{try{if(s.mat&&s.k!=null&&MATI[s.mat]&&typeof sujTitre==='function'){const t=sujTitre(s.mat,+s.k);if(t)return t}}catch(e){}return s.sujet||''};
 const nomCours=s=>{try{return s.mat&&MATI[s.mat]?MATI[s.mat].title||MATI[s.mat].name||'':''}catch(e){return''}};
 async function lancer(s){if(!s)return;marque(s.id,'o');try{RIC.track&&RIC.track('suggestion_ouverte',{id:String(s.id)})}catch(e){}
  const mid=s.mat;if(!mid||!MATI[mid]){toast(Tx('sug.x','Ce cours n’est pas dans ta version de l’appli : mets-la à jour.'),4000);render();return}
  try{const P=[mid,'plus-'+mid,'plusnat-'+mid].filter(k=>typeof needX==='function'&&needX(k)).map(k=>ensureX(k));if(P.length)await Promise.all(P)}catch(e){}
  S.lastMat=mid;try{save()}catch(e){}
  const k=s.k==null||s.k===''?null:+s.k,L2=k!=null&&typeof sujets==='function'?sujets(mid):[];
  if(k!=null&&L2[k]&&(!RIC.can||RIC.can('matiere:'+mid+'/sujet:'+(k+1)))){go('sujets',{id:mid});setTimeout(()=>startSujet(mid,k),60)}else go('sujets',{id:mid})}
 window.riSuggestionLancer=id=>lancer((L||[]).find(s=>String(s.id)===String(id)));
 window.riSuggestionFermer=id=>{marque(id,'f');render()};
 B('home.sugg','Sujets proposés par l’administrateur (accueil)',()=>{const A=actives();if(!A.length)return'';
  return A.slice(0,3).map(s=>{const t=nomSujet(s),c=nomCours(s);return`<div class="card sf ri-sug"><div class="row" style="gap:10px;align-items:flex-start"><div style="font-size:30px;line-height:1">📣</div><div style="flex:1;min-width:0">
   <div class="muted small" style="font-weight:800;text-transform:uppercase;letter-spacing:.3px">${esc(Tx('sug.k','Sujet proposé pour toi'))}</div><div style="font-size:17px;font-weight:800;margin-top:2px;overflow-wrap:anywhere">${esc(s.titre||t)}</div>
   ${c||t?`<div class="muted small" style="margin-top:2px">${esc([c,t&&t!==s.titre?t:''].filter(Boolean).join(' · '))}</div>`:''}${s.message?`<div style="margin-top:6px;white-space:pre-wrap;overflow-wrap:anywhere">${esc(s.message)}</div>`:''}</div></div>
   <div class="row2" style="margin-top:10px"><button class="btn coral" onclick="riSuggestionLancer('${jsq(String(s.id))}')">${esc(Tx('sug.go','▶️ Commencer'))}</button><button class="btn light" onclick="riSuggestionFermer('${jsq(String(s.id))}')">${esc(Tx('sug.no','Plus tard'))}</button></div></div>`}).join('')});
 const H=SCREENS.home&&SCREENS.home.blocks;if(H&&!H.includes('home.sugg'))H.splice(Math.min(1,H.length),0,'home.sugg');
 const _lo=layoutOf;layoutOf=function(sc){const X=_lo.apply(this,arguments);if(sc!=='home'||!Array.isArray(X)||X.some(b=>b.id==='home.sugg'))return X;const Y=X.slice();Y.splice(Math.min(1,Y.length),0,{id:'home.sugg',inst:'home.sugg'});return Y};
 /* notification : tout de suite si l'appli est ouverte, et dans les rappels programmés (appli installée) */
 async function notifier(s){try{if(!s.notif||(E()[s.id]||{}).n||!('Notification' in window)||Notification.permission!=='granted'||!('serviceWorker' in navigator))return;
  const reg=await navigator.serviceWorker.ready;await reg.showNotification('📣 '+(s.titre||Tx('sug.k','Sujet proposé pour toi')),{body:s.message||[nomCours(s),nomSujet(s)].filter(Boolean).join(' · ')||Tx('sug.b','Touche pour commencer.'),icon:'icons/infirmiere-192-v2.png',badge:'icons/infirmiere-192-v2.png',tag:'ri-sug-'+s.id,data:{url:'./?sug='+encodeURIComponent(s.id)}});marque(s.id,'n')}catch(e){}}
 if(typeof notifPlan==='function'){const _np=notifPlan;notifPlan=function(){const I=_np.apply(this,arguments);try{actives().filter(s=>s.notif&&!(E()[s.id]||{}).n).slice(0,2).forEach((s,i)=>I.push({t:Date.now()+(2+i)*36e5,tag:'ri-sug-'+s.id,title:'📣 '+(s.titre||Tx('sug.k','Sujet proposé pour toi')),body:s.message||nomCours(s)||Tx('sug.b','Touche pour commencer.'),url:'./?sug='+encodeURIComponent(s.id)}))}catch(e){}return I}}
 function attendre(){return!window.PORTAIL_READY||typeof S==='undefined'||!S.onb||/[?&]compo=/.test(location.search)||document.getElementById('rinom')||document.getElementById('rirepo')||document.getElementById('relNote')||document.getElementById('updBar')||document.querySelector('.pmod')||document.getElementById('nfAsk')||(VIEW!=='home')}
 function fenetre(){const s=actives().find(x=>!(E()[x.id]||{}).v);if(!s)return;if(attendre()){setTimeout(fenetre,6000);return}
  marque(s.id,'v');try{RIC.track&&RIC.track('suggestion_vue',{id:String(s.id)})}catch(e){}
  const t=nomSujet(s),c=nomCours(s),o=document.createElement('div');o.className='pmod';o.id='risug';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
  o.innerHTML=`<div class="pbox"><div style="font-size:42px;text-align:center;line-height:1">📣</div><h3 style="text-align:center;margin:8px 0 4px">${esc(s.titre||Tx('sug.k','Sujet proposé pour toi'))}</h3>${c||t?`<div class="muted small" style="text-align:center">${esc([c,t&&t!==s.titre?t:''].filter(Boolean).join(' · '))}</div>`:''}
   ${s.message?`<div style="background:var(--tint,#f3f6f5);border-radius:14px;padding:12px 14px;margin-top:10px;white-space:pre-wrap;overflow-wrap:anywhere">${esc(s.message)}</div>`:''}
   <div class="row2" style="margin-top:14px"><button class="btn coral" id="risugGo">${esc(Tx('sug.go','▶️ Commencer'))}</button><button class="btn light" id="risugNo">${esc(Tx('sug.no','Plus tard'))}</button></div></div>`;
  document.body.appendChild(o);document.getElementById('risugGo').onclick=()=>{o.remove();lancer(s)};document.getElementById('risugNo').onclick=()=>{o.remove();render()}}
 async function charger(force){try{if(off()||!RIC.url||!RIC.key||!navigator.onLine||typeof S==='undefined'||!S.onb)return;const t=Date.now();if(!force&&t-der<10*60e3)return;der=t;
  const r=await fetch(RIC.url+'/rest/v1/rpc/mes_suggestions',{method:'POST',headers:{apikey:RIC.key,'Content-Type':'application/json'},body:JSON.stringify({p_appareil:RIC.device(),p_fil:S.fil||'',p_niv:S.niv||''})});
  if(!r.ok)return;const j=await r.json();if(!Array.isArray(j))return;const avant=JSON.stringify(L);L=j;ecr(CK,j);
  if(JSON.stringify(j)!==avant&&VIEW==='home')render();actives().forEach(notifier);fenetre()}catch(e){}}
 window.riSuggestions={charger,actives,lancer};
 /* lien …/?sug=<numéro> (notification touchée) */
 let P=null;try{const u=new URL(location.href);P=u.searchParams.get('sug');if(P){u.searchParams.delete('sug');history.replaceState(null,'',u.pathname+u.search+location.hash)}}catch(e){}
 if(P&&!off()){let n=0;(function w(){if(++n>120)return;if(!window.PORTAIL_READY||typeof S==='undefined'||!S.onb||document.getElementById('relNote')||document.getElementById('updBar')){setTimeout(w,500);return}
  const s=(L||[]).find(x=>String(x.id)===String(P));if(s)lancer(s);else if(n<4)charger(true).then(()=>setTimeout(w,800));})()}
 setTimeout(()=>charger(true),5000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(()=>charger(false),1500)});
})();
/* ======================= SUJET DÉSACTIVÉ « EN CORRECTION » (tableau de bord › Signalements / Questions) =======================
   Correction « suj:<1re question du sujet> » avec {off:1} : le sujet reste à sa place (numéros inchangés) mais il est grisé
   « 🛠️ En correction » et ne se lance plus, sur le site élèves et le site test. L'éditeur et le tableau de bord le voient normalement. */
(function(){let C=null,CT=0;
 const offs=()=>{if(C&&Date.now()-CT<1500)return C;const T={};const add=L=>{(Array.isArray(L)?L:[]).forEach(c=>{if(c&&typeof c.qid==='string'&&c.qid.slice(0,4)==='suj:'&&c.c&&c.c.off)T[c.qid.slice(4)]=1})};
  try{if(window.riCorrections)add(riCorrections.liste())}catch(e){}try{add(window.__riEdCorr)}catch(e){}C=T;CT=Date.now();return T};
 const libre=()=>(typeof EDITMODE!=='undefined'&&EDITMODE)||!!window.__RI_LECTURE;
 window.riSujOff=function(mid,k){try{const L=sujets(mid)[k],f=L&&L[0];return !!(f&&offs()[f])}catch(e){return false}};
 /* toutes les questions des sujets désactivés d'un cours (pour l'écran de l'appli d'origine) */
 window.riSujOffIds=function(mid){if(libre())return[];const O=offs(),R=[];try{if(Object.keys(O).length)sujets(mid).forEach(L=>{if(L&&L[0]&&O[L[0]])R.push(...L)})}catch(e){}return R};
 const _s=startSujet;startSujet=function(mid,k){if(!libre()&&riSujOff(mid,k)){toast(Tx('suj.off','🛠️ Ce sujet est en cours de correction : il revient très bientôt.'),4000);return}return _s.apply(this,arguments)};
 function marquer(){if(libre())return;const O=offs();if(!Object.keys(O).length)return;const vus={};
  document.querySelectorAll('[onclick^="startSujet("]').forEach(el=>{const m=/^startSujet\('([^']*)',\s*(\d+)\)/.exec(el.getAttribute('onclick')||'');if(!m)return;const mid=m[1].replace(/\\'/g,"'"),k=+m[2];
   if(!riSujOff(mid,k))return;el.classList.add('ri-sujoff');const key=mid+'|'+k;if(vus[key]||el.querySelector('.ri-sujoff-b'))return;vus[key]=1;
   const b=document.createElement('span');b.className='ri-sujoff-b';b.textContent=Tx('suj.offb','🛠️ En correction');el.appendChild(b)})}
 const _r=render;render=function(){const x=_r.apply(this,arguments);try{marquer()}catch(e){}return x};
})();
/* ---------- TÉLÉCHARGER ET PARTAGER L'APPLICATION (bas de l'accueil, juste avant « Rejoins la communauté ») ----------
   « Télécharger » : Android/ordinateur avec Chrome → fenêtre d'installation du navigateur ; iPhone → mode d'emploi Safari
   (« Sur l'écran d'accueil ») ; sinon → mode d'emploi. « Partager » : message WhatsApp avec le lien de l'appli. */
(function(){
 const lienApp=()=>location.origin+location.pathname.replace(/index\.html$/,'')+'?partage=infirmiere-v2';
 function guide(){if($('#instAsk'))$('#instAsk').remove();const and=/android/i.test(navigator.userAgent);const d=document.createElement('div');d.id='instAsk';d.className='nfask instask';
  d.innerHTML=`<div class="nfab"><img loading="lazy" decoding="async" src="icons/infirmiere-192-v2.png" alt="" class="instic" onerror="this.style.display='none'"><div><b>${esc(Tx('tl.gt','📲 Installer Révision INFAS'))}</b></div></div><div class="insios">${and
   ?esc(Tx('tl.and','Dans Chrome : touche les trois points ⋮ en haut à droite, puis « Installer l’application » ou « Ajouter à l’écran d’accueil ». Si ce choix n’apparaît pas, l’application est déjà installée : cherche l’icône Révision INFAS sur ton écran d’accueil.'))
   :esc(Tx('tl.pc','Sur ordinateur : dans Chrome ou Edge, clique sur l’icône d’installation à droite de la barre d’adresse. Sur téléphone : ouvre ce lien dans Chrome (Android) ou Safari (iPhone), puis touche « Télécharger l’application ».'))}</div><div class="nfab2"><button class="btn light" id="inN" style="width:100%">${esc(Tx('in.okios','J’ai compris'))}</button></div>`;
  document.body.appendChild(d);$('#inN',d).onclick=()=>d.remove()}
 window.riTelecharger=function(){if(isStandalone())return toast(Tx('tl.deja','✅ L’application est déjà installée : tu l’utilises en ce moment'),3500);
  if(BIP)return instDo();if(isIOS()){if($('#instAsk'))$('#instAsk').remove();return instAsk(true)}guide()};
 window.riPartagerApp=function(){const t=Tx('tl.msg','📚 Révision INFAS : cours, quiz, flashcards et sujets corrigés du D.E pour les étudiants infirmiers et sages-femmes. L’application est gratuite, installe-la ici 👉');
  window.open('https://wa.me/?text='+encodeURIComponent(t+' '+lienApp()),'_blank','noopener')};
 window.riTelechHTML=function(ou){const H=Tx('tl.h','📲 TÉLÉCHARGE L’APPLICATION');const inst=isStandalone();
  const b=(e,n,s,col,fn)=>`<button class="cmb" style="--cc:${col};width:100%;text-align:left;font:inherit;cursor:pointer" onclick="${fn}()"><span class="ce">${e}</span><span class="ct"><b>${esc(n)}</b><small>${esc(s)}</small></span><span class="go">›</span></button>`;
  const btns=(inst?b('✅',Tx('tl.b1d','Application déjà installée'),Tx('tl.s1d','Tu l’utilises en ce moment sur ce téléphone'),'#16A34A','riTelecharger'):b('📲',Tx('tl.b1','Télécharger l’application'),isIOS()?Tx('tl.s1i','Sur ton iPhone : on te montre comment faire'):Tx('tl.s1','Sur ton écran d’accueil, connexion Gmail requise'),'#6C3BF5','riTelecharger'))
   +b('📤',Tx('tl.b2','Partager l’application'),Tx('tl.s2','Envoie-la à tes amis sur WhatsApp'),'#25D366','riPartagerApp');
  return ou?`<div class="ou-card cmcard rital">${ouHead(H)}${btns}</div>`:`<div class="card sf cmcard cmbig rital"><h3>${H}</h3>${btns}</div>`};
/* raccourci en haut de l'accueil, juste sous « Contacter l'administrateur » : descend jusqu'à la carte « Télécharge l'application » */
 window.riVersTelech=function(){const c=document.querySelector('.rital');if(!c)return;c.scrollIntoView({behavior:'smooth',block:'center'});
  c.classList.remove('ri-flash');void c.offsetWidth;c.classList.add('ri-flash')};
 const raccourci=()=>{const inst=isStandalone();return `<button class="card sf ri-telraccourci" onclick="riVersTelech()"><span class="ce">${inst?'📤':'📲'}</span><span class="ct"><b>${esc(inst?Tx('tl.r2','Tu veux partager l’appli à tes amis ?'):Tx('tl.r1','Tu veux télécharger l’appli ou la partager ?'))}</b><small>${esc(Tx('tl.r3','Touche ici'))}</small></span><span class="go">›</span></button>`};
 const K=BLK['home.contact'];if(K){const h=K.html;K.html=function(){return h.apply(this,arguments)+raccourci()}}
 if(!document.getElementById('ri-telcss')){const st=document.createElement('style');st.id='ri-telcss';st.textContent=`.ri-telraccourci{display:flex;align-items:center;gap:12px;width:100%;text-align:left;font:inherit;color:inherit;cursor:pointer;border:2px solid #6C3BF5;background:linear-gradient(135deg,#f3efff,#fff)}
 .ri-telraccourci .ce{font-size:26px;width:46px;height:46px;border-radius:50%;background:#6C3BF5;display:grid;place-items:center;flex:none}
 .ri-telraccourci .ct{flex:1;display:flex;flex-direction:column}.ri-telraccourci .ct small{color:var(--muted,#6b7280);font-weight:600}.ri-telraccourci .go{font-size:22px;color:#6C3BF5;font-weight:800}
 @keyframes riFlash{0%,100%{box-shadow:0 0 0 0 rgba(108,59,245,0)}30%{box-shadow:0 0 0 8px rgba(108,59,245,.45)}60%{box-shadow:0 0 0 3px rgba(108,59,245,.25)}}
 .ri-flash{animation:riFlash 1.6s ease 2}`;document.head.appendChild(st)}
 const C=BLK['home.commu'];if(C){const h=C.html,o=C.oneui;C.html=function(){return riTelechHTML(0)+h.apply(this,arguments)};if(o)C.oneui=function(){return riTelechHTML(1)+o.apply(this,arguments)}}
})();
/* ---------- NOTES VOCALES SOUS LES QUESTIONS (après la réponse, élèves Premium) ----------
   Une question peut avoir une note enregistrée : champ « au » de sa correction (adresse publique du stockage Supabase
   « notes-vocales », publiée depuis le tableau de bord, ou proposée par un correcteur puis validée par l'administrateur).
   Sinon, la voix du téléphone lit l'explication écrite (speechSynthesis, en français, sans données ni connexion).
   Gratuit par défaut ; tableau de bord › Contenu et accès › « Écoute des explications » : Premium (les autres voient le
   bouton avec 🔒, qui ouvre l'offre Premium) ou Masqué (pas de bouton). Studio / éditeur : toujours visible. */
(function(){
 const PFX=()=>String(RIC.url||'')+'/storage/v1/object/public/notes-vocales/';
 const auOk=u=>typeof u==='string'&&!!RIC.url&&u.startsWith(PFX())&&!u.includes('..')&&/^[A-Za-z0-9._\/@%+-]+$/.test(u.slice(PFX().length));
 const ttsOk=()=>typeof window.speechSynthesis!=='undefined'&&typeof window.SpeechSynthesisUtterance!=='undefined';
 /* accès : GRATUIT tant que le tableau de bord n'a pas de règle « fonction:notes-vocales » ; Premium ou Masqué si Daniel le choisit */
 const regle=()=>{const R=(RIC.cfg&&RIC.cfg.regles)||{};return R['fonction:notes-vocales']?RIC.effective('fonction:notes-vocales'):'gratuit'};
 const droit=()=>{if(RIC.off())return true;const e=regle();if(e==='gratuit')return true;if(e==='masque')return false;return RIC.isPremium()};
 const cache=()=>!RIC.off()&&regle()==='masque';
 function texte(q){let x=typeof riXtxt==='function'?riXtxt(q.x||''):String(q.x||'');
  x=x.split('\n').filter(l=>!/^\s*(Sources?|Source externe[^:]*)\s*:/i.test(l)).join('\n');
  return x.replace(/‰/g,' pour mille').replace(/\s+/g,' ').trim()}
 let cur=null,txt='',pos=0;
 const VIT=[1,1.25,1.5,2];
 const vit=()=>{let v=1;try{v=+localStorage.getItem('ri_vox_rate')||1}catch(e){}return VIT.includes(v)?v:1};
 const vitTxt=v=>String(v).replace('.',',')+'×';
 function parler(qid,depuis){const u=new SpeechSynthesisUtterance(txt.slice(depuis));pos=depuis;u.lang='fr-FR';const v=voix();if(v)u.voice=v;u.rate=.95*vit();
  u.onboundary=e=>{if(cur===qid&&e.charIndex!=null)pos=depuis+e.charIndex};
  u.onend=u.onerror=()=>{if(cur===qid&&u.__fin!==1){cur=null;maj()}};cur=qid;maj();speechSynthesis.speak(u);return u}
 let U=null;
 function voix(){let V=[];try{V=speechSynthesis.getVoices()||[]}catch(e){}
  return V.find(v=>/^fr[-_]FR/i.test(v.lang)&&/google|natural|neural|premium|enhanced/i.test(v.name))||V.find(v=>/^fr[-_]FR/i.test(v.lang))||V.find(v=>/^fr/i.test(v.lang))||null}
 function maj(){const v=vit();document.querySelectorAll('.ri-vox-r').forEach(b=>{const on=+b.dataset.v===v;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  document.querySelectorAll('audio.ri-vox-au').forEach(a=>{try{a.playbackRate=v}catch(e){}});
  document.querySelectorAll('.ri-vox-tts').forEach(b=>{const on=b.dataset.q===cur;b.classList.toggle('on',on);
  b.innerHTML=on?'⏹️ '+esc(Tx('vox.stop','Arrêter la lecture')):'🔊 '+esc(Tx('vox.lire','Écouter l’explication'))})}
 window.riVox={
  lire(qid){if(!ttsOk()||!droit())return;if(cur===qid){this.stop();return}const q=QI[qid];if(!q)return;const t=texte(q);if(!t)return;
   try{speechSynthesis.cancel()}catch(e){}document.querySelectorAll('audio.ri-vox-au').forEach(a=>{try{a.pause()}catch(e){}});
   txt=t;U=parler(qid,0)},
  stop(){if(U)U.__fin=1;try{if(ttsOk())speechSynthesis.cancel()}catch(e){}cur=null;maj()},
  /* vitesse 1× 1,25× 1,5× 2× : mémorisée ; la voix du téléphone reprend au mot en cours avec la nouvelle vitesse */
  vitesse(v){if(!VIT.includes(+v))return;try{localStorage.setItem('ri_vox_rate',String(+v))}catch(e){}
   if(cur&&ttsOk()){const q=cur;if(U)U.__fin=1;try{speechSynthesis.cancel()}catch(e){}const d=Math.max(0,txt.lastIndexOf(' ',pos)+1);U=parler(q,d>=txt.length?0:d)}maj()},
  vit,
  verrou(){RIC.paywall('fonction:notes-vocales',Tx('vox.prem','Notes vocales · Premium'))},
  bloc,auOk};
 function bloc(qid){const q=QI[qid];if(!q||cache())return'';const rec=auOk(q.au),tts=ttsOk()&&!!texte(q);if(!rec&&!tts)return'';
  if(!droit())return`<div class="ri-vox lock"><button type="button" class="ri-vox-b" onclick="riVox.verrou()">🔊 ${esc(Tx('vox.lire','Écouter l’explication'))} <span class="ri-vox-p">🔒 Premium</span></button></div>`;
  const V=`<div class="ri-vox-v" role="group" aria-label="${esc(Tx('vox.vit','Vitesse'))}"><span>${esc(Tx('vox.vit','Vitesse'))}</span>${VIT.map(v=>`<button type="button" class="ri-vox-r" data-v="${v}" onclick="riVox.vitesse(${v})">${vitTxt(v)}</button>`).join('')}</div>`;
  if(rec)return`<div class="ri-vox"><div class="ri-vox-h">🎙️ ${esc(Tx('vox.note','Note vocale de l’enseignant'))}</div><audio class="ri-vox-au" controls preload="none" src="${esc(q.au)}" onplay="riVox.stop();this.playbackRate=riVox.vit()" onloadedmetadata="this.playbackRate=riVox.vit()"></audio>${V}</div>`;
  return`<div class="ri-vox"><button type="button" class="ri-vox-b ri-vox-tts" data-q="${esc(qid)}" onclick="riVox.lire('${jsq(qid)}')">🔊 ${esc(Tx('vox.lire','Écouter l’explication'))}</button>${V}</div>`}
 function poser(){if(typeof VIEW==='undefined'||VIEW!=='fil'){if(cur)riVox.stop();return}
  document.querySelectorAll('#app .filq').forEach(card=>{const fb=card.querySelector('.fb');if(!fb)return;const qid=card.id.replace(/^fq-/,'');
   const h=bloc(qid),sig=h.length+'|'+((QI[qid]||{}).au||''),ex=fb.querySelector('.ri-vox');
   if(ex){if(ex.dataset.sig===sig)return;ex.remove()}if(!h)return;
   const d=document.createElement('div');d.innerHTML=h;const el=d.firstElementChild;el.dataset.sig=sig;fb.appendChild(el)});maj()}
 const _r=render;render=function(){const x=_r.apply(this,arguments);try{poser()}catch(e){console.warn('notes vocales',e)}return x};
 if(typeof filMaj==='function'){const _fm=filMaj;filMaj=function(){const x=_fm.apply(this,arguments);try{poser()}catch(e){}return x}}
 if(!document.getElementById('ri-voxcss')){const st=document.createElement('style');st.id='ri-voxcss';st.textContent=`.ri-vox{margin-top:12px;padding:10px 12px;border-radius:14px;background:#EEF6FF;border:1px solid #CFE3FB}
 .ri-vox-h{font-weight:800;font-size:calc(14px*var(--ts,1));margin-bottom:6px;color:#1D4E89}.ri-vox audio{width:100%;height:40px;display:block}
 .ri-vox-b{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:8px 16px;border-radius:999px;border:2px solid #2B7BD8;background:#fff;color:#1D4E89;font:inherit;font-weight:800;font-size:calc(15px*var(--ts,1));cursor:pointer}
 .ri-vox-b.on{background:#2B7BD8;color:#fff}.ri-vox.lock{background:#F7F5FB;border-color:#E4DDF5}.ri-vox.lock .ri-vox-b{border-color:#B9A6EE;color:#5B3FB8}
 .ri-vox-v{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:8px;font-size:calc(13px*var(--ts,1));font-weight:700;color:#1D4E89}
 .ri-vox-r{min-width:52px;min-height:36px;padding:4px 10px;border-radius:999px;border:1.5px solid #9DC3EE;background:#fff;color:#1D4E89;font:inherit;font-weight:800;cursor:pointer}
 .ri-vox-r.on{background:#2B7BD8;border-color:#2B7BD8;color:#fff}
 [data-theme="dark"] .ri-vox-v{color:#9cc5f5}[data-theme="dark"] .ri-vox-r{background:#0f1b2b;color:#cfe3fb;border-color:#24426a}[data-theme="dark"] .ri-vox-r.on{background:#2B7BD8;color:#fff}
 .ri-vox-p{font-size:12px;font-weight:800;background:#F3EEFF;border-radius:999px;padding:2px 8px}
 [data-theme="dark"] .ri-vox{background:#16263c;border-color:#24426a}[data-theme="dark"] .ri-vox-h{color:#9cc5f5}[data-theme="dark"] .ri-vox-b{background:#0f1b2b;color:#cfe3fb}
 [data-theme="dark"] .ri-vox-b.on{background:#2B7BD8;color:#fff}[data-theme="dark"] .ri-vox.lock{background:#1f1a33;border-color:#3a2f63}`;document.head.appendChild(st)}
})();
/* ---------- « SIGNALER UNE ERREUR » DÉSACTIVÉ POUR UN SUJET ENTIER ----------
   Correction « suj:<1re question du sujet> » avec {nosig:1} (tableau de bord › Signalements par sujet ou Modifier le sujet) :
   le bouton « ⚑ Signaler une erreur » disparaît pour toutes les questions de ce sujet. Question par question : réglage
   public.access.nosig (inchangé). riNosig(qid) répond pour les deux. */
(function(){let C=null,CT=0,CE=null,PM={},PT=0;
 const drap=()=>{if(C&&Date.now()-CT<1500&&CE===window.__riEdCorr)return C;CE=window.__riEdCorr;const T={};const add=L=>{(Array.isArray(L)?L:[]).forEach(c=>{if(c&&typeof c.qid==='string'&&c.qid.slice(0,4)==='suj:'&&c.c&&c.c.nosig)T[c.qid.slice(4)]=1})};
  try{if(window.riCorrections)add(riCorrections.liste())}catch(e){}try{add(window.__riEdCorr)}catch(e){}C=T;CT=Date.now();return T};
 function premiere(mid,qid){if(Date.now()-PT>5000){PM={};PT=Date.now()}let M=PM[mid];
  if(!M){M=PM[mid]={};try{sujets(mid).forEach(L=>{if(L&&L[0])L.forEach(id=>{if(!(id in M))M[id]=L[0]})})}catch(e){}}return M[qid]}
 window.riNosig=function(qid){const N=(typeof RIC!=='undefined'&&RIC.cfg&&RIC.cfg.nosig)||{};if(N[qid])return true;const D=drap();if(!Object.keys(D).length)return false;
  const q=QI[qid];if(!q)return false;const f=premiere(q.m,qid);return !!(f&&D[f])};
})();
/* ---------- IMAGES MASQUÉES (demande de Daniel, 20/11/2026) ----------
   Images retirées de l'appli SANS les effacer des données (blocs protégés intacts) : pour annuler, retirer la clé
   de RI_IMG_MASQUEES. Portail : galeries « Images & schémas » (resOf) et images des questions. Appli d'origine :
   avant affichage, les planches correspondantes sont retirées de sa galerie et des listes d'images de ses chapitres
   (le texte des chapitres reste). SANTE INFANTILE : les 73 pages du livre « L'essentiel en Pédiatrie tropicale »
   (choisies dans sante_infantile_images_retirees_73.html). */
const RI_IMG_MASQUEES={xmvkq5cba:["xxmvkq5cba_0", "xxmvkq5cba_1", "xxmvkq5cba_2", "xxmvkq5cba_3", "xxmvkq5cba_4", "xxmvkq5cba_5", "xxmvkq5cba_6", "xxmvkq5cba_7", "xxmvkq5cba_8", "xxmvkq5cba_9", "xxmvkq5cba_10", "xxmvkq5cba_11", "xxmvkq5cba_12", "xxmvkq5cba_13", "xxmvkq5cba_14", "xxmvkq5cba_15", "xxmvkq5cba_16", "xxmvkq5cba_17", "xxmvkq5cba_18", "xxmvkq5cba_19", "xxmvkq5cba_20", "xxmvkq5cba_21", "xxmvkq5cba_22", "xxmvkq5cba_23", "xxmvkq5cba_24", "xxmvkq5cba_25", "xxmvkq5cba_26", "xxmvkq5cba_27", "xxmvkq5cba_28", "xxmvkq5cba_29", "xxmvkq5cba_30", "xxmvkq5cba_31", "xxmvkq5cba_32", "xxmvkq5cba_33", "xxmvkq5cba_34", "xxmvkq5cba_35", "xxmvkq5cba_36", "xxmvkq5cba_37", "xxmvkq5cba_38", "xxmvkq5cba_39", "xxmvkq5cba_40", "xxmvkq5cba_41", "xxmvkq5cba_42", "xxmvkq5cba_43", "xxmvkq5cba_44", "xxmvkq5cba_45", "xxmvkq5cba_46", "xxmvkq5cba_47", "xxmvkq5cba_48", "xxmvkq5cba_49", "xxmvkq5cba_50", "xxmvkq5cba_51", "xxmvkq5cba_52", "xxmvkq5cba_53", "xxmvkq5cba_54", "xxmvkq5cba_55", "xxmvkq5cba_56", "xxmvkq5cba_57", "xxmvkq5cba_58", "xxmvkq5cba_59", "xxmvkq5cba_60", "xxmvkq5cba_61", "xxmvkq5cba_62", "xxmvkq5cba_63", "xxmvkq5cba_64", "xxmvkq5cba_65", "xxmvkq5cba_66", "xxmvkq5cba_67", "xxmvkq5cba_68", "xxmvkq5cba_69", "xxmvkq5cba_70", "xxmvkq5cba_71", "xxmvkq5cba_72"]};
(function(){const M=new Set([].concat(...Object.values(RI_IMG_MASQUEES)));if(!M.size)return;
 /* Studio / éditeur : rien n'est masqué (il ne doit jamais enregistrer des données amputées) */
 const libre=()=>(typeof EDITMODE!=='undefined'&&EDITMODE)||!!window.PORTAIL_EDITOR;
 /* données du cours chargées dans le téléphone (pas les fichiers sources) : entrées retirées une fois, à chaque rendu si besoin */
 function masquer(){if(libre())return;Object.keys(RI_IMG_MASQUEES).forEach(mid=>{const R=DATA.res&&DATA.res[mid];
   if(R&&!R.__riMasq&&Array.isArray(R.ch)&&R.ch.length){R.ch.forEach(c=>{if(c&&Array.isArray(c.imgs))c.imgs=c.imgs.filter(x=>!M.has(String(x&&x[0])))});R.__riMasq=1;try{const k=CAPS&&CAPS[mid];if(k)delete CAPS[mid]}catch(e){}}
   (QBM[mid]||[]).forEach(q=>{if(q.img!=null&&M.has(String(q.img)))delete q.img})})}
 const _ac=applyContent;applyContent=function(){const x=_ac.apply(this,arguments);try{masquer()}catch(e){}return x};
 const _rd=render;render=function(){try{masquer()}catch(e){}return _rd.apply(this,arguments)};
 /* appli d'origine : le source contient encore « @@XIMG:<clé>@@ » avant unesc() */
 window.riMasqueApp=function(t){if(typeof t!=='string'||t.indexOf('@@XIMG:')<0)return t;const ids=[];
  t.replace(/"([A-Za-z0-9_]+)":"@@XIMG:(\w+)@@"/g,(x,id,k)=>{if(M.has(k))ids.push(id);return x});if(!ids.length)return t;
  const alt=ids.map(s=>s.replace(/[^A-Za-z0-9_]/g,'')).join('|');
  t=t.replace(new RegExp('(,?)\\{"id":"(?:'+alt+')"[^{}]*\\}(,?)','g'),(x,a,b)=>a&&b?',':'');
  const S=new Set(ids);t=t.replace(/"imgs":\[([^\]]*)\]/g,(x,L)=>{if(!L)return x;const it=L.split(',');const k=it.filter(s=>!S.has(s.trim().replace(/^"|"$/g,'')));return k.length===it.length?x:'"imgs":['+k.join(',')+']'});
  return t};
 const _un=unesc;unesc=function(t){return _un.call(this,libre()?t:riMasqueApp(t))};
})();
/* ======================= FILIÈRE « AUXILIAIRE DE SANTÉ » CLOISONNÉE (décision de Fofana Mohamed, 23/11/2026) =======================
   · nouvelle filière AUX, choisie à l'inscription comme IDE / Sage-femme ;
   · un élève AUX ne voit QUE les cours marqués fil:['AUX'] ; un élève des autres filières ne les voit jamais
     (les cours de l'autre groupe sont retirés des listes, des sujets, des quiz, de la recherche et des questions) ;
   · une fois inscrit, l'élève ne peut pas passer seul d'un groupe à l'autre (IDE / SF / IADE ↔ AUX) ;
   · « deux filières » : l'éditeur (Studio) et les comptes autorisés au tableau de bord voient tout.
     Autorisation : app_settings « public.access » → deuxFilieres = liste d'empreintes SHA-256 des e-mails (minuscules),
     jamais les e-mails en clair. Ces comptes peuvent aussi changer librement de filière pour voir l'appli comme l'élève. */
(function(){
 const AUX='AUX',LK='ri_deux_fil';
 try{if(typeof DATA0!=='undefined'&&Array.isArray(DATA0.filieres)&&!DATA0.filieres.some(f=>f.id===AUX))DATA0.filieres.push({id:AUX,n:'Auxiliaire de santé',e:'🩹'})}catch(e){}
 const estAuxMat=m=>!!(m&&Array.isArray(m.fil)&&m.fil.includes(AUX));
 const groupeFil=f=>f===AUX?'aux':(f?'std':'');
 let DEUX=false;try{DEUX=localStorage.getItem(LK)==='1'}catch(e){}
 function deux(){try{if(typeof EDITMODE!=='undefined'&&EDITMODE)return true;if(/[?&]lecture=1\b/.test(location.search))return true;if(typeof RO!=='undefined'&&RO===false)return true}catch(e){}return DEUX}
 window.riFiliere={AUX,estAuxMat,deux:()=>deux(),groupe:()=>groupeFil(S&&S.fil)};
 /* cloisonnement : après chaque calcul du contenu */
 const _ac=applyContent;applyContent=function(){const r=_ac.apply(this,arguments);try{cloison()}catch(e){console.warn('RI filière',e)}return r};
 function cloison(){
  /* les sujets auxiliaires ne sont pas des cours : jamais dans « Matières » (sauf dans l'éditeur) ; leurs questions restent pour les sujets */
  if(!(typeof EDITMODE!=='undefined'&&EDITMODE))MAT.forEach(m=>{if(estAuxMat(m)){m.off=true;m.auxSuj=1}});
  if(deux()||!S)return;const aux=S.fil===AUX,K=new Set();
  MAT.forEach(m=>{const cache=aux?!estAuxMat(m):estAuxMat(m);if(!cache)return;m.off=true;m.cloison=1;K.add(m.id);QBM[m.id]=[]});
  if(!K.size)return;
  Object.keys(QI).forEach(id=>{const q=QI[id];if(K.has(q&&q.m)||K.has(String(id).split('.')[0]))delete QI[id]});
  /* fenêtre « Nouvelle version » : pas d'annonce des cours de l'autre groupe */
  try{const R=window.__REL;if(R&&Array.isArray(R.hist))R.hist.forEach(h=>{if(Array.isArray(h.notes))h.notes=h.notes.filter(n=>!(n&&n.m&&K.has(n.m)))})}catch(e){}}
 /* rubrique d'accueil des cours auxiliaires */
 const _gr=groups;groups=function(){let G=_gr.apply(this,arguments);const ids=MAT.filter(m=>estAuxMat(m)&&!m.cloison&&!m.off).map(m=>m.id);
  /* les cours de l'autre groupe disparaissent des rubriques ; rubriques vides retirées */
  const D=deux();G.forEach(g=>{g.subs.forEach(s=>{s.mats=s.mats.filter(id=>!ids.includes(id)&&!(MATI[id]&&(MATI[id].cloison||MATI[id].auxSuj)))});if(!D)g.subs=g.subs.filter(s=>s.mats.length)});
  if(!D)G=G.filter(g=>g.subs.length);else G=G.filter(g=>g.id!=='_autres'||g.subs.some(s=>s.mats.length));
  if(ids.length){let g=G.find(x=>x.id==='aux');if(!g){g={id:'aux',n:Tx('aux.grp','AUXILIAIRES DE SANTÉ'),e:'🩹',col:'#0E7490',subs:[]};if(D)G.push(g);else G.unshift(g)}   /* Studio (deux filières) : à la fin, les autres rubriques gardent leur place */
   const jj=ids.filter(id=>MATI[id]&&MATI[id].auxJ),an=ids.filter(id=>!jj.includes(id));
   g.subs=[{id:'aux-annales',n:Tx('aux.sub','Diplôme d’État blanc 2024-2025'),mats:an}].concat(jj.length?[{id:'aux-j',n:Tx('aux.jsub','Préparation D.E (J)'),mats:jj}]:[])}
  return G};
 /* changement de filière : pas de passage seul d'un groupe à l'autre */
 const _pf=pickFil;pickFil=function(f){
  /* 23/11/2026 : l'élève peut changer de filière (IDE / SF ↔ Auxiliaire) ; le contenu suit toujours sa filière (cloisonnement) */
  const r=_pf.apply(this,arguments);try{recalc()}catch(e){}return r};
 window.pickFil=pickFil;
 /* comptes « deux filières » (tableau de bord / SQL : public.access → deuxFilieres) */
 async function sha(t){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
 async function verifier(){try{if(typeof RIC==='undefined'||!RIC.url||!navigator.onLine)return;const em=String((RIC.session&&RIC.session.email)||'').trim().toLowerCase();
   let ok=false;if(em){const r=await fetch(RIC.url+'/rest/v1/app_settings?select=valeur&cle=eq.public.access',{headers:{apikey:RIC.key},cache:'no-store'});if(!r.ok)return;
    const j=await r.json();const L=((j[0]&&j[0].valeur&&j[0].valeur.deuxFilieres)||[]).map(x=>String(x).toLowerCase());ok=L.includes(await sha(em))}
   if(ok!==DEUX){DEUX=ok;try{ok?localStorage.setItem(LK,'1'):localStorage.removeItem(LK)}catch(e){}try{recalc();render()}catch(e){}}}catch(e){}}
 window.riFiliere.verifier=verifier;
 setTimeout(verifier,2500);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')verifier()});

 /* ---------- ACCUEIL DE L'ÉLÈVE AUXILIAIRE : les sujets d'examen blanc rangés par matière, puis par ville ---------- */
 const estAux=()=>!!(S&&S.fil===AUX)&&!(typeof EDITMODE!=='undefined'&&EDITMODE);
 const auxMats=(j)=>MAT.filter(m=>estAuxMat(m)&&(QBM[m.id]||[]).length&&!!m.auxJ===!!j).sort((a,b)=>(a.ordre||99)-(b.ordre||99));
 const COUL=['#0F6B5C','#C2410C','#2C3E8F','#9D174D','#8A6A3D','#0E7490','#4D7C0F','#6D28D9'];
 const villes=m=>(m.ch||[]).map((c,i)=>({i,nom:String(c).split(' · ')[0],n:(QBM[m.id]||[]).filter(q=>q.c===i).length})).filter(v=>v.n);
 function types(mid,i){const L=(QBM[mid]||[]).filter(q=>q.c===i);const vf=L.filter(q=>q.t==='vf').length,qc=L.length-vf;return[vf?vf+' QCD':'',qc?qc+' QCM':''].filter(Boolean).join(' · ')}
 function carte(o){return `<button class="auxc" style="--auxc:${esc(o.col)}" onclick="${o.click}"><span class="auxpill">${esc(o.titre)}</span><span class="auxd">${esc(o.desc)}</span><span class="auxfig" aria-hidden="true">${esc(o.emo)}</span></button>`}
 function cartesMatieres(j){const L=auxMats(j);if(!L.length)return j?'':`<div class="empty">${T('de.none2','Bientôt disponibles.')}</div>`;
  return `<div class="auxst">${L.map((m,k)=>{const V=villes(m);return carte({col:m.col||COUL[k%COUL.length],titre:String(m.title||'').split(' — ')[0],desc:j?Tx('aux.jdesc','{v} sujets J ({l}) · {n} questions corrigées',{v:V.length,l:V.map(v=>v.nom).join(', '),n:(QBM[m.id]||[]).length}):Tx('aux.mdesc','{v} villes · {n} questions corrigées',{v:V.length,n:(QBM[m.id]||[]).length}),emo:m.emo||'📝',click:`go('auxsuj',{id:'${jsq(m.id)}'})`})}).join('')}</div>`}
 const partieJ=()=>{const h=cartesMatieres(1);return h?`<div class="auxjt">${T('aux.jtitre','🎯 PRÉPARATION D.E (LES J)')}</div>${h}`:''};
 function cartesVilles(mid){const m=MATI[mid];if(!m)return'';const V=villes(m),k0=Math.max(0,COUL.indexOf(m.col));
  return `<div class="auxst">${V.map((v,k)=>carte({col:COUL[(k0+k)%COUL.length],titre:v.nom,desc:Tx('aux.vdesc','{n} questions · {t}',{n:v.n,t:types(mid,v.i)}),emo:m.auxJ?'🎯':'📍',click:`riAuxSujet('${jsq(mid)}',${v.i})`})).join('')}</div>`}
 window.riAuxSujet=function(mid,i){const m=MATI[mid];if(!m)return;const ids=(QBM[mid]||[]).filter(q=>q.c===i).map(q=>q.id);
  if(RIC&&RIC.can&&!RIC.can('matiere:'+mid+'/sujet:'+(i+1))){try{RIC.paywall('matiere:'+mid+'/sujet:'+(i+1),'Sujet Premium')}catch(e){}return}
  startFil(mid,ids,String(m.ch[i]||'').replace(' · ',' · '))};
 SCREENS.auxsuj={n:'Sujets auxiliaires (villes)',ctx:1,hdr:()=>{const m=matOf(ctx.id);return miniHeader(m.auxJ?T('aux.jsmall','🎯 Préparation D.E (J)'):T('aux.small','📝 Sujets d’examen blanc'),esc(String(m.title||'').split(' — ')[0]))},blocks:['auxsuj.main']};
 B('auxsuj.main','Sujets d’une matière auxiliaire, par ville',()=>`<div class="muted small" style="margin:2px 2px 12px">${(MATI[ctx.id]||{}).auxJ?T('aux.jchoisir','Choisis le sujet J : il s’affiche en entier, dans l’ordre du document, avec la correction.'):T('aux.choisir','Choisis la ville : le sujet s’affiche en entier, dans l’ordre du document, avec la correction.')}</div>`+cartesVilles(ctx.id));
 const remplace=(id,f)=>{const b=BLK[id];if(!b)return;const h=b.html,o=b.oneui;b.html=function(){return estAux()?f():h.apply(this,arguments)};if(o)b.oneui=function(){return estAux()?f():o.apply(this,arguments)}};
 const deAux=()=>`<div class="card sf dec"><h3>${T('de.h','🎓 Sujets préparation D.E')}</h3><div class="muted small">${T('de.sub','Sujets d’examen blanc et d’examen, pour t’entraîner dans les conditions du D.E.')}</div>
  <div class="lbl3">${T('de.ex','🏛️ Sujets d’examen (D.E)')}</div>${cartesMatieres(0)}${partieJ()}</div>`;
 const bientot=()=>`<div class="secT">${T('home.mat','Matières')}<span class="ln"></span></div><div class="card sf auxsoon"><div class="auxsoonh">🩹 ${T('aux.grp','AUXILIAIRES DE SANTÉ')}</div><div class="empty">${T('aux.soon','Bientôt disponible.')}</div></div>`;
 remplace('home.de',deAux);
 ['home.sujexam','home.sujets','home.formules','matieres.more'].forEach(id=>remplace(id,()=>''));
 remplace('home.mat',bientot);remplace('matieres.list',()=>bientot().replace(/^<div class="secT">[\s\S]*?<\/div>/,''));
 const st=document.createElement('style');st.textContent=`
 .auxst{display:flex;flex-direction:column;margin-top:10px}
 .auxc{position:relative;display:block;width:100%;text-align:left;border:0;font:inherit;color:#fff;background:var(--auxc);border-radius:22px;padding:16px 18px 34px;min-height:118px;overflow:hidden;cursor:pointer;margin-top:-26px;box-shadow:0 -6px 14px rgba(0,0,0,.13);border-top:2px solid color-mix(in srgb,var(--auxc) 70%,#fff)}
 .auxc:first-child{margin-top:0}.auxc:last-child{padding-bottom:18px}
 .auxc:active{filter:brightness(1.06)}
 .auxpill{display:inline-block;background:color-mix(in srgb,var(--auxc) 62%,#fff);color:#fff;font-weight:900;font-size:18.5px;line-height:1.2;padding:7px 14px;border-radius:13px;max-width:64%;text-transform:uppercase;letter-spacing:.4px;text-shadow:0 1px 2px rgba(0,0,0,.28)}   /* noms des matières en majuscules, bien visibles */
 .auxd{display:block;margin-top:10px;font-size:13.5px;line-height:1.35;opacity:.95;max-width:60%}
 .auxfig{position:absolute;right:14px;top:14px;width:96px;height:96px;display:flex;align-items:center;justify-content:center;font-size:50px;background:color-mix(in srgb,var(--auxc) 55%,#fff);border-radius:46% 54% 40% 60%/58% 42% 58% 42%;transform:rotate(-8deg)}
 .auxjt{margin:26px 2px 4px;font-weight:900;font-size:26px;line-height:1.15;letter-spacing:.4px;color:var(--h2,#17594C)}   /* titre « PRÉPARATION D.E (LES J) » bien grand */
 .auxsoon{text-align:center}.auxsoonh{font-weight:800;font-size:17px;color:var(--h2,#17594C);letter-spacing:.3px}`;
 document.head.appendChild(st);
})();

/* ---------- CORRECTION NATIONALE : DEUX ENTRÉES (EXAMENS BLANCS / LES J) ; « identique(s) » EN ROUGE ----------
   · accueil, « Sujets d'examen (D.E) » : la carte Correction nationale ouvre l'appli sur les Examens blancs seulement ;
     une carte « LES J · CORRECTION NATIONALE » juste dessous ouvre la même appli sur la Préparation D.E (J) seulement ;
   · ouverte autrement (recherche, « Aller à ce sujet »…), l'appli montre tout, comme avant ;
   · le mot « identique(s) » des noms de sujets (« J2, J5 et J10 identiques ») est écrit en rouge, dans le portail et dans l'appli. */
const CN_ID='xmvkq4zed';
function cnEstJ(q){const m=MATI[CN_ID];return !!(m&&m.ch&&/^J DE PRÉPARATION/i.test(String(m.ch[q.c]||'')))}
function cnStat(j){const Q=(QBM[CN_ID]||[]).filter(q=>cnEstJ(q)===j);let ok=0;Q.forEach(q=>{const s=S.qs[q.id];if(s&&s.l)ok++});return{n:Q.length,pct:Q.length?Math.round(ok/Q.length*100):0}}
function openDEVue(id,vue){window.__riVueNext=vue;window.__riVueGen=(window.__riVueGen||0)+1;openDE(id)}
{const _goVue=go;go=function(v,c){if(v==='appview'){window.__riVue=window.__riVueNext||'';window.__riVueNext=null}return _goVue.apply(this,arguments)}}
function cnCartes(h){if(!MATI[CN_ID])return h;const m=MATI[CN_ID],re=new RegExp('<div class="li" onclick="openDE\\(\''+CN_ID+'\'\\)">([\\s\\S]*?)<span class="go">›</span></div>');
 return String(h).replace(re,(tout,corps)=>{const eb=cnStat(false),j=cnStat(true);if(!j.n)return tout;const q=esc(Tx('de.q','questions'));
  const a=`<div class="li" onclick="openDEVue('${CN_ID}','eb')">`+corps.replace(/<small>[\s\S]*?<\/small>/,`<small>${eb.pct} % · ${eb.n} ${q}</small>`)+'<span class="go">›</span></div>';
  const b=`<div class="li ri-cnj" onclick="openDEVue('${CN_ID}','j')"><span class="em">🎯</span><span class="tx"><b>${T('de.cnj','LES J · CORRECTION NATIONALE')}</b><small>${j.pct} % · ${j.n} ${q}</small></span><span class="go">›</span></div>`;
  return a+b})}
['html','oneui'].forEach(k=>{const f=BLK['home.de']&&BLK['home.de'][k];if(!f)return;BLK['home.de'][k]=function(){return cnCartes(f.apply(this,arguments))}});
function riRougeIdentique(){var RX=/\bidentiques?\b/i;function fait(n){for(var e=n.parentNode;e;e=e.parentNode){if(e.nodeType!==1)continue;if(e.classList&&e.classList.contains('ri-ident'))return 1;var t=e.tagName;if(t==='SCRIPT'||t==='STYLE'||t==='TEXTAREA'||t==='INPUT'||e.isContentEditable)return 1}return 0}
 function passe(root){if(!root||!document.createTreeWalker)return;var w=document.createTreeWalker(root,4),L=[],n;while((n=w.nextNode()))if(RX.test(n.nodeValue)&&!fait(n))L.push(n);
  L.forEach(function(n){var f=document.createDocumentFragment(),s=n.nodeValue,m,r=/\bidentiques?\b/gi,i=0;while((m=r.exec(s))){f.appendChild(document.createTextNode(s.slice(i,m.index)));var sp=document.createElement('span');sp.className='ri-ident';sp.style.color='#D62828';sp.style.fontWeight='800';sp.textContent=m[0];f.appendChild(sp);i=m.index+m[0].length}f.appendChild(document.createTextNode(s.slice(i)));n.parentNode.replaceChild(f,n)})}
 var t=0;function plus(){clearTimeout(t);t=setTimeout(function(){passe(document.body)},120)}
 if(document.body){passe(document.body);new MutationObserver(plus).observe(document.body,{childList:true,subtree:true,characterData:true})}}
document.addEventListener('DOMContentLoaded',riRougeIdentique);
function cnVuePatch(){var P=window.parent,vu=null,gen=-1;
 var st=document.createElement('style');st.textContent='body.ri-vue-eb .lq-sec.j,body.ri-vue-j .lq-sec:not(.j){display:none!important}body.ri-vue-eb #cfg-mode,body.ri-vue-j #cfg-mode{display:none!important}';(document.head||document.documentElement).appendChild(st);
 function ap(){var v=(P&&P.__riVue)||'',g=(P&&P.__riVueGen)||0;if(!document.body)return;if(v===vu&&g===gen)return;var neuf=g!==gen&&v;vu=v;gen=g;
  document.body.classList.toggle('ri-vue-eb',v==='eb');document.body.classList.toggle('ri-vue-j',v==='j');
  if(neuf&&typeof goHome==='function'){try{var h=document.getElementById('screen-home');if(!h||h.classList.contains('hidden'))goHome()}catch(e){}}}
 ap();setInterval(ap,300)}
{const _appExtraV=appExtra;appExtra=function(m,src){const r=_appExtraV(m,src);if(/id="antennes-list"/.test(src)&&/function renderConfig/.test(src))r.js+='<script>document.addEventListener("DOMContentLoaded",function(){setTimeout(function(){('+cnVuePatch.toString()+')();('+riRougeIdentique.toString()+')()},0)})<'+'/script>';return r}}
/* ---------- SUJETS PAR LICENCE : « SUJET L1 » ET « SUJET L2 » (accueil, sous le bloc Sujets d'examen D.E) ----------
   · raccourcis vers des sujets déjà dans l'appli (rien n'est recopié : mêmes identifiants, même progression) ;
   · classement : niveau écrit dans le cours ou le titre (ok:1, badge « L1 ✓ / L2 ✓ ») ; sinon niveau habituel du cours (ok:0, sans badge) ;
   · chapitres : liste ch (index), lvl (niveau par chapitre m.chLvl) ou rx (titre du chapitre) ;
   · dans le bloc D.E, « Réviser les formules », « Tous les sujets prépa D.E » et « Pédiatrie — Exercices & Corrigés » passent en grand et en majuscules. */
const LIC_RANGE=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const LIC={
 L1:[{g:'Pédiatrie',mid:'xmvkq5cba',ch:LIC_RANGE(0,11),lab:'Santé infantile — partie L1',sub:'Cours Santé infantile L1',ok:1},
  {g:'Chirurgie',mid:'chir',lvl:'L1',lab:'Chirurgie — chapitres L1',sub:'Chapitres classés L1 dans le cours',ok:1},
  {g:'Anatomie & physiologie',mid:'xmvkq5pc5',ok:0},{g:'Anatomie & physiologie',mid:'xmvkq5tml',ok:0},
  {g:'Anatomie & physiologie',mid:'xmvkq5y0h',ok:0},{g:'Anatomie & physiologie',mid:'xmvkq62d4',ok:0},
  {g:'Médecine',mid:'pathotrop',ok:0}],
 L2:[{g:'Contrôles & examens L2',mid:'xmedann',rx:/contr[ôo]le de connaissance l2/i,ok:1},
  {g:'Médecine',mid:'xmvkq5l1e',ok:1},{g:'Médecine',mid:'vih',ok:1},
  {g:'Gynéco · SONU (SF)',mid:'gyneco',ok:1},{g:'Gynéco · SONU (SF)',mid:'xmvkq580o',ok:1},{g:'Gynéco · SONU (SF)',mid:'sonu',ok:1},
  {g:'Pédiatrie',mid:'xmvkq5cba',ch:LIC_RANGE(12,29),lab:'Santé infantile — partie L2',sub:'Livret Santé infantile L2 (2025)',ok:1},
  {g:'Chirurgie',mid:'chir',lvl:'L2',lab:'Chirurgie — chapitres L2',sub:'Chapitres classés L2 dans le cours',ok:1},
  {g:'Santé publique',mid:'xmvkq66ok',ok:0},{g:'Pharmacologie',mid:'xmvkq53re',ok:0}]};
function licChs(x){const m=MATI[x.mid];if(!m)return null;if(x.ch)return x.ch;if(x.lvl)return(m.ch||[]).map((c,i)=>i).filter(i=>(m.chLvl||{})[i]===x.lvl);if(x.rx)return(m.ch||[]).map((c,i)=>i).filter(i=>x.rx.test(String(m.ch[i])));return null}
function licIds(x){const L=licChs(x),Q=QBM[x.mid]||[];return(L?Q.filter(q=>L.includes(q.c)):Q).map(q=>q.id)}
function licItems(L,f){return(LIC[L]||[]).filter(x=>{const m=MATI[x.mid];if(!m||m.off||!licIds(x).length)return false;if(f==='ok')return!!x.ok;if(f==='IDE'||f==='SF')return(m.fil||[]).includes(f);return true})}
function licTot(L){const it=licItems(L,'all'),ms=new Set(it.map(x=>x.mid));return{m:ms.size,q:it.reduce((a,x)=>a+licIds(x).length,0)}}
function licOpen(L,i){const x=(LIC[L]||[])[i];if(!x)return;const c=licChs(x);S.lastMat=x.mid;save();
 if(c&&c.length===1){go('dech',{id:x.mid,c:c[0]});return}if(c){go('licch',{L,i});return}go('sujets',{id:x.mid})}
B('home.lic','Sujets par licence (L1 / L2)',()=>{const a=licTot('L1'),b=licTot('L2');if(!a.q&&!b.q)return'';
 const t=(L,e,cl,n)=>`<button class="lict ${cl}" onclick="go('lic',{L:'${L}'})">${S.niv===L?`<span class="licyou">${T('lic.you','TON ANNÉE')}</span>`:''}<span class="lice">${e}</span><b>${T('lic.'+L,'SUJET '+L)}</b><span class="licl">${T('lic.'+L+'.l',L==='L1'?'Licence 1':'Licence 2')}</span><small>${T('lic.n','{m} matières<br>{q} questions',{m:n.m,q:n.q})}</small><span class="licsoon">${T('lic.soon','✨ D’autres matières très bientôt disponibles')}</span></button>`;
 return `<div class="card sf licbox"><h3>${T('lic.h','📘 SUJETS PAR LICENCE')} <span class="licnew">${T('lic.new','NOUVEAU')}</span></h3><div class="muted small">${T('lic.sub','Les sujets de ton année, rassemblés au même endroit.')}</div>
 <div class="licgrid">${t('L1','🌱','l1',a)}${t('L2','📗','l2',b)}</div></div>`});
SCREENS.lic={n:'Sujets par licence',ctx:1,hdr:()=>miniHeader(T('lic.small','📘 Sujets par licence'),ctx.L==='L1'?T('lic.L1t','🌱 SUJET L1'):T('lic.L2t','📗 SUJET L2')).replace('class="hdr mini"','class="hdr mini lichd '+(ctx.L==='L1'?'l1':'l2')+'"'),blocks:['lic.main']};
B('lic.main','Liste des sujets L1 ou L2',()=>{const L=ctx.L==='L1'?'L1':'L2',f=ctx.f||'all',it=licItems(L,f);
 const chip=(k,l)=>`<button class="${f===k?'on':''}" onclick="ctx.f='${k}';render()">${l}</button>`;
 const by={};it.forEach(x=>{(by[x.g]=by[x.g]||[]).push(x)});
 const row=x=>{const m=MATI[x.mid],i=LIC[L].indexOf(x),ids=licIds(x),c=licChs(x),ns=c?(x.rx?1:c.length):sujets(x.mid).length,dn=ids.filter(id=>S.qs[id]).length;
  const nom=x.lab||(x.rx&&c&&c.length===1?chName(x.mid,c[0]):m.title),sub=x.sub?esc(x.sub)+' · ':'';
  return `<div class="li" onclick="licOpen('${L}',${i})"><span class="em">${esc(m.emo||'📘')}</span><span class="tx"><b>${esc(nom)} ${x.ok?`<span class="licb ok">${L} ✓</span>`:''}</b><small>${sub}${c?T('lic.nch','{s} chapitre(s) · {q} questions · {d} déjà faites',{s:ns,q:ids.length,d:dn}):T('lic.ns','{s} sujets · {q} questions · {d} déjà faites',{s:ns,q:ids.length,d:dn})}</small></span><span class="go">›</span></div>`};
 return `<div class="glchips licf">${chip('all',Tx('lic.all','Tout'))}${chip('IDE','IDE')}${chip('SF','SF')}</div>`+
  (it.length?Object.keys(by).map(g=>`<div class="secT">${esc(g)}<span class="ln"></span></div><div class="card sf">${by[g].map(row).join('')}</div>`).join(''):`<div class="empty">${T('lic.none','Aucun sujet ici pour le moment.')}</div>`)+
  `<div class="muted small licnote">${T('lic.note','Ces sujets restent aussi à leur place habituelle : ici ce sont des raccourcis, ta progression est la même.')}</div>`});
SCREENS.licch={n:'Sujets par licence (chapitres)',ctx:1,hdr:()=>{const x=(LIC[ctx.L]||[])[ctx.i]||{};return miniHeader(T('lic.small','📘 Sujets par licence')+' · '+esc(ctx.L||''),esc(x.lab||((MATI[x.mid]||{}).title)||''))},blocks:['licch.main']};
B('licch.main','Chapitres d’un sujet L1/L2',()=>{const x=(LIC[ctx.L]||[])[ctx.i];if(!x)return'';const c=licChs(x)||[];
 return `<div class="card sf">${c.filter(i=>(QBM[x.mid]||[]).some(q=>q.c===i)).map(i=>{const n=(QBM[x.mid]||[]).filter(q=>q.c===i),d=n.filter(q=>S.qs[q.id]).length;return `<div class="li" onclick="go('dech',{id:'${jsq(x.mid)}',c:${i}})"><span class="em">${esc((MATI[x.mid]||{}).emo||'📘')}</span><span class="tx"><b>${esc(chName(x.mid,i))}</b><small>${T('sx.n','{n} questions · {d} déjà faites',{n:n.length,d})}</small></span><span class="go">›</span></div>`}).join('')}</div>`});
/* place : juste après le bloc « Sujets d'examen (D.E) », donc avant « Sujets type examen » */
(function(){const H=SCREENS.home.blocks;if(!H.includes('home.lic')){const i=H.indexOf('home.de');H.splice(i<0?H.length:i+1,0,'home.lic')}
 const _lo=layoutOf;layoutOf=function(sc){const L=_lo(sc);if(sc!=='home'||!Array.isArray(L)||L.some(b=>b.id==='home.lic'))return L;const C=L.slice(),i=C.findIndex(b=>b.id==='home.de'),j=C.findIndex(b=>b.id==='home.sujexam');
  C.splice(i>=0?i+1:(j<0?C.length:j),0,{id:'home.lic',inst:'home.lic'});return C}})();
/* bloc D.E : trois cartes en grand et en majuscules */
const LIC_BIG=['xformules','xprepade','xpedexo'];
['html','oneui'].forEach(k=>{const f=BLK['home.de']&&BLK['home.de'][k];if(!f)return;BLK['home.de'][k]=function(){return String(f.apply(this,arguments)).replace(/<div class="li" onclick="openDE\('([^']+)'\)">([\s\S]*?)<b>/g,(t,id,mid)=>LIC_BIG.includes(id)?`<div class="li debig" onclick="openDE('${id}')">${mid}<b style="font-size:calc(21px*var(--gts,1))!important">`:t)}});   /* taille en ligne : passe devant les tailles réglées carte par carte dans le Studio */
{const st=document.createElement('style');st.textContent=`
.li.debig{padding:16px 14px}.li.debig .em{width:52px;height:52px;font-size:calc(28px*var(--gts,1))}
.li.debig .tx small{font-size:calc(14px*var(--gts,1))}.li.debig .tx b{text-transform:uppercase;font-weight:900;font-size:calc(20px*var(--gts,1))!important;letter-spacing:.2px;line-height:1.15}
.licbox h3{display:flex;align-items:center;flex-wrap:wrap;gap:8px}.licnew{background:var(--coral,#E8772E);color:#fff;font-size:11px;font-weight:800;border-radius:20px;padding:3px 10px;letter-spacing:.3px}
.licgrid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}
.lict{position:relative;border:0;font:inherit;text-align:left;color:#fff;border-radius:18px;padding:14px 12px;min-height:150px;cursor:pointer;display:flex;flex-direction:column;gap:2px}
.lict.l1{background:linear-gradient(150deg,#2BB39A,#17594C)}.lict.l2{background:linear-gradient(150deg,#E8772E,#B5521A)}
.lict:active{filter:brightness(1.07)}.lice{font-size:26px}.lict b{font-size:28px;font-weight:900;line-height:1.02;letter-spacing:.4px}
.licl{font-size:12px;font-weight:700;opacity:.92}.lict small{font-size:12px;margin-top:8px;opacity:.95;line-height:1.35;color:#fff}
.licsoon{display:block;margin-top:8px;font-size:11.5px;font-weight:800;line-height:1.25;background:rgba(255,255,255,.2);border-radius:10px;padding:5px 7px}
.licyou{position:absolute;top:9px;right:9px;background:#fff;color:var(--h1,#0E3B33);font-size:10px;font-weight:800;border-radius:12px;padding:2px 7px}
.lichd.l1{background:linear-gradient(150deg,#2BB39A,#17594C)!important}.lichd.l2{background:linear-gradient(150deg,#E8772E,#B5521A)!important}
.licb{display:inline-block;font-size:10px;font-weight:800;border-radius:10px;padding:2px 7px;vertical-align:2px;text-transform:none;letter-spacing:0}
.licb.ok{background:#D9F5E6;color:#0f7a47}.licb.chk{background:#FFF0CF;color:#8a5a00}
.licf{margin:2px 0 6px}.licnote{margin:14px 4px;padding:10px;border:1px dashed var(--line,#E1DDD2);border-radius:14px;background:#fff}`;document.head.appendChild(st)}

/* ---------- CORRECTION NATIONALE : « Configurer la session » descend tout seul vers les antennes ----------
   Dès qu'on touche une matière, la page défile en douceur jusqu'au choix de l'antenne (dates des sujets) ;
   si l'antenne n'est pas proposée (Préparation D.E « J »), jusqu'au bloc suivant visible. Ajouté depuis le portail : l'appli
   (bloc protégé apps/) n'est pas modifiée. */
function riCfgDefile(){var g=document.getElementById('cfg-mat');if(!g||g.dataset.riDef)return;g.dataset.riDef=1;
 g.addEventListener('click',function(e){if(!e.target.closest('#cfg-mat > *'))return;
  setTimeout(function(){var L=['cfg-ant-card','cfg-j-card'],c=null;for(var i=0;i<L.length;i++){var x=document.getElementById(L[i]);if(x&&x.offsetParent!==null&&getComputedStyle(x).display!=='none'){c=x;break}}
   if(!c){var m=document.getElementById('cfg-mat-card');c=m&&m.nextElementSibling;while(c&&(c.offsetParent===null||c.classList.contains('hidden')))c=c.nextElementSibling}
   if(!c)return;var h=document.querySelector('#screen-config .quiz-header'),dh=h&&getComputedStyle(h).position.indexOf('sticky')>-1?h.offsetHeight:0;
   var y=c.getBoundingClientRect().top+window.pageYOffset-dh-12,lent=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
   window.scrollTo({top:Math.max(0,y),behavior:lent?'auto':'smooth'})},60)},false)}
{const _appExtraD=appExtra;appExtra=function(m,src){const r=_appExtraD(m,src);if(/id="cfg-mat"/.test(src)&&/function renderConfig/.test(src))r.js+='<script>document.addEventListener("DOMContentLoaded",function(){setTimeout(function(){('+riCfgDefile.toString()+')()},0)})<'+'/script>';return r}}

/* ---------- VOLET ⋮ « MON ESPACE » : Notions difficiles, Favoris, Glossaire ----------
   · bouton ⋮ fixé en haut à gauche de l'accueil (même style que 🔍) ; étiquette « NOUVEAU » jusqu'à la 1re ouverture ;
   · le volet glisse depuis la gauche, 3 onglets (une partie à la fois), contenu = les blocs habituels (home.diff, home.fav, home.gloss) ;
   · sur l'accueil, ces 3 sections sont remplacées par la petite carte « 🧰 Mes outils de révision » (3 cases qui ouvrent le volet). */
let RI_VOLET_IN=false,RI_VOLET_TAB='diff';
['home.fav','home.diff','home.gloss'].forEach(id=>['html','oneui'].forEach(k=>{const b=BLK[id];const f=b&&b[k];if(!f)return;b[k]=function(){return RI_VOLET_IN?f.apply(this,arguments):''}}));
function riVoletBloc(id){const b=BLK[id];if(!b||!b.html)return'';RI_VOLET_IN=true;try{return String(b.html())}catch(e){return''}finally{RI_VOLET_IN=false}}
function riVoletN(){const diff=myMats().reduce((a,m)=>a+diffIds(m.id).length,0),fav=myMats().filter(m=>S.fav&&S.fav[m.id]).length;
 let gl=0;try{const n=glossN();gl=glossMats(false).reduce((a,m)=>a+(n[m.id]||0),0)}catch(e){}return{diff,fav,gl}}
B('home.outils','Mes outils de révision (ouvre le volet ⋮)',()=>{const n=riVoletN();
 const c=(k,e,l,s)=>`<button class="rivo-c" onclick="riVoletOuvrir('${k}')"><span class="rivo-e">${e}</span><b>${l}</b><small>${s}</small></button>`;
 return `<div class="card sf"><h3>${T('vo.h','🧰 Mes outils de révision')}</h3><div class="rivo-g">${c('diff','📌',T('vo.diff','Notions à revoir'),n.diff)}${c('fav','⭐',T('vo.fav','Favoris'),T('vo.favn','{n} cours',{n:n.fav}))}${c('gloss','🔤',T('vo.gl','Glossaire'),T('vo.gln','{n} termes',{n:n.gl}))}</div>
 <div class="muted small" style="margin-top:10px">${T('vo.aussi','Aussi dans le volet ⋮ en haut à gauche.')}</div></div>`});
(function(){const H=SCREENS.home.blocks;if(!H.includes('home.outils')){const i=H.indexOf('home.fav');H.splice(i<0?H.length:i,0,'home.outils')}
 const _lo=layoutOf;layoutOf=function(sc){const L=_lo(sc);if(sc!=='home'||!Array.isArray(L)||L.some(b=>b.id==='home.outils'))return L;const C=L.slice(),i=C.findIndex(b=>b.id==='home.fav'),j=C.findIndex(b=>b.id==='home.commu');
  C.splice(i>=0?i:(j<0?C.length:j),0,{id:'home.outils',inst:'home.outils'});return C}})();
function riVoletDOM(){let v=document.getElementById('riVolet');if(v)return v;
 const st=document.createElement('style');st.textContent=`
.rivo-btn{position:fixed;top:12px;left:14px;z-index:96;width:44px;height:44px;border-radius:50%;display:none;align-items:center;justify-content:center;background:var(--card,#fff);color:var(--h1);border:2px solid var(--line);box-shadow:0 4px 14px rgba(0,0,0,.15);font-size:24px;font-weight:900;line-height:1;cursor:pointer}
.rivo-btn.on{display:flex}
.rivo-new{position:fixed;top:22px;left:66px;z-index:96;background:#E8772E;color:#fff;font-size:11px;font-weight:800;border-radius:10px;padding:4px 8px;display:none;pointer-events:none;animation:rivoP 1.6s ease-in-out infinite}
.rivo-new.on{display:block}@keyframes rivoP{50%{transform:translateX(4px)}}
.rivo-veil{position:fixed;inset:0;background:rgba(11,30,60,.45);opacity:0;pointer-events:none;transition:opacity .25s;z-index:300}
.rivo-pan{position:fixed;top:0;bottom:0;left:0;width:min(86vw,420px);background:var(--bg,#fff);border-radius:0 24px 24px 0;box-shadow:6px 0 30px rgba(0,0,0,.25);transform:translateX(-105%);transition:transform .28s ease;z-index:301;display:flex;flex-direction:column}
#riVolet.open .rivo-veil{opacity:1;pointer-events:auto}#riVolet.open .rivo-pan{transform:none}
@media(prefers-reduced-motion:reduce){.rivo-pan,.rivo-veil{transition:none}.rivo-new{animation:none}}
.rivo-hd{display:flex;align-items:center;justify-content:space-between;padding:16px 14px 0}.rivo-hd b{font-size:20px;font-weight:900;color:var(--h1)}
.rivo-x{width:38px;height:38px;border-radius:50%;border:0;background:var(--tint2,#eef3f8);color:var(--h1);font-weight:900;cursor:pointer}
.rivo-tabs{display:flex;gap:6px;margin:12px 14px 4px}.rivo-tabs button{flex:1;font:inherit;font-size:12.5px;font-weight:800;border-radius:14px;padding:10px 4px;border:0;background:var(--tint2,#eef3f8);color:var(--h1);cursor:pointer}
.rivo-tabs button.on{background:var(--coral);color:#fff}
.rivo-body{flex:1;overflow-y:auto;padding:4px 10px 24px;-webkit-overflow-scrolling:touch}.rivo-body .card{margin:8px 0}
.rivo-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px}
.rivo-c{border:0;font:inherit;color:inherit;background:var(--tint2,#eef3f8);border-radius:16px;padding:12px 4px;text-align:center;cursor:pointer}
.rivo-c:active{filter:brightness(.95)}.rivo-e{display:block;font-size:24px}.rivo-c b{display:block;font-size:13px;margin-top:4px;line-height:1.15}.rivo-c small{font-size:11.5px;color:var(--soft)}`;document.head.appendChild(st);
 v=document.createElement('div');v.id='riVolet';
 v.innerHTML=`<button class="rivo-btn" id="riVoBtn" aria-label="${esc(Tx('vo.aria','Ouvrir mon espace'))}" onclick="riVoletOuvrir()">⋮</button><span class="rivo-new" id="riVoNew">${esc(Tx('vo.new','NOUVEAU : ouvre ton volet'))}</span>
 <div class="rivo-veil" onclick="riVoletFermer()"></div><aside class="rivo-pan" aria-label="${esc(Tx('vo.t','Mon espace'))}"><div class="rivo-hd"><b>${esc(Tx('vo.t','Mon espace'))}</b><button class="rivo-x" onclick="riVoletFermer()" aria-label="${esc(Tx('vo.close','Fermer'))}">✕</button></div>
 <div class="rivo-tabs" id="riVoTabs"></div><div class="rivo-body" id="riVoBody"></div></aside>`;
 document.body.appendChild(v);
 /* un choix dans le volet (cours, notion, glossaire) ferme le volet avant d'ouvrir l'écran */
 v.querySelector('#riVoBody').addEventListener('click',e=>{const t=e.target.closest('[onclick]');if(t)setTimeout(riVoletFermer,0)});
 return v}
function riVoletDessin(){const v=riVoletDOM(),T3=[['diff',Tx('vo.t1','📌 Notions')],['fav',Tx('vo.t2','⭐ Favoris')],['gloss',Tx('vo.t3','🔤 Glossaire')]];
 v.querySelector('#riVoTabs').innerHTML=T3.map(([k,l])=>`<button class="${RI_VOLET_TAB===k?'on':''}" onclick="RI_VOLET_TAB='${k}';riVoletDessin()">${esc(l)}</button>`).join('');
 const h=riVoletBloc('home.'+RI_VOLET_TAB);v.querySelector('#riVoBody').innerHTML=h||`<div class="empty">${esc(Tx('vo.vide','Rien à afficher pour le moment.'))}</div>`}
function riVoletOuvrir(k){if(k)RI_VOLET_TAB=k;if(!S.voletVu){S.voletVu=1;save()}riVoletDessin();riVoletBouton();riVoletDOM().classList.add('open')}
function riVoletFermer(){const v=document.getElementById('riVolet');if(v)v.classList.remove('open')}
function riVoletBouton(){const v=riVoletDOM(),on=VIEW==='home'&&!!S.onb;v.querySelector('#riVoBtn').classList.toggle('on',on);v.querySelector('#riVoNew').classList.toggle('on',on&&!S.voletVu)}
{const _rV=render;render=function(){const r=_rV.apply(this,arguments);try{riVoletBouton();const v=document.getElementById('riVolet');if(v&&v.classList.contains('open')&&VIEW!=='home')riVoletFermer()}catch(e){}return r}}
document.addEventListener('keydown',e=>{if(e.key==='Escape')riVoletFermer()});

/* ---------- ÉNONCÉS COMMUNS DES ANCIENS CAS (Correction nationale 2024/2025) ----------
   Anciens sujets dont l'énoncé du cas n'est écrit que dans une des questions : les autres questions du même patient reçoivent
   « 📋 Relire le cas clinique » (aussi pour les sujets lancés depuis l'appli complète, qui s'ouvrent dans le portail). L'énoncé vient du texte déjà présent ;
   le texte des questions, leurs réponses et leur situation (q.s) ne changent pas : la signature des questions identiques
   (corrections du tableau de bord) reste la même. */
const RI_CAS_COMMUNS=[
 {t:'M. Koné (Daloa · Médecine 2024)',s:"M. Koné, 40 ans : anémie sévère, fièvre à 39 °C, pas de soins d'hygiène ; poids 50 kg, taille 1,65 m.",
  rap:['xmvkq4zed.465','xmvkq4zed.466','xmvkq4zed.467'],ouv:['xmvkq4zed.461'],
  q:["Selon l'indice de masse corporelle, M. Koné est-il","M. Koné (40 ans, anémie sévère, fièvre 39°C","Parmi les pathologies suivantes, deux sont à la base de l'anémie de M. Koné","Le médecin décide une transfusion sanguine de 360 ml à passer en 3 heures à M. Koné","Le médecin a prescrit de l'artéméther 80 mg/ml injectable"]},
 {t:'M. Koné (Daloa · Médecine, session 2)',s:"Vous recevez M. Koné, planteur âgé de 40 ans. Il présente ce jour une anémie sévère, une fièvre de 39°C et n'a reçu aucun soin d'hygiène depuis la veille. M. Koné pèse 50 kg pour une taille de 1,65 m.",
  rap:['xmvkq4zed.2816','xmvkq4zed.2817','xmvkq4zed.2818'],ouv:['xmvkq4zed.2812'],
  q:["Vous recevez M. Koné, planteur âgé de 40 ans","Le médecin décide une transfusion sanguine de 360 ml à passer en 3h de temps à M. Koné","Dans le protocole, le médecin a prescrit de l'arthemeter 80mg/ml"]},
 {t:'Nouveau-né BK',s:"BK, né à terme, est à J2 de vie et présente une infection bactérienne néonatale.",
  rap:['xmvkq4zed.823','xmvkq4zed.824','xmvkq4zed.825','xmvkq4zed.1256','xmvkq4zed.1257','xmvkq4zed.1258','xmvkq4zed.3078','xmvkq4zed.3079','xmvkq4zed.3080'],ouv:[],
  q:["BK né à terme est à J2 de vie","BK né à terme est à j2 de vie","Le nouveau-né BK a une température","Le nouveau-né BK à une température","Pour traiter l'hypothermie du nouveau-né BK","Pendant l'hospitalisation, le nouveau-né BK","BK, né à terme, à J2 de vie","BK a une température à 35°C","Pour traiter l'hypothermie de BK","BK présente une détresse respiratoire"]}];
const RI_CASC={};RI_CAS_COMMUNS.forEach(g=>{g.rap.forEach(id=>RI_CASC[id]={s:g.s,o:0});g.ouv.forEach(id=>RI_CASC[id]={s:g.s,o:1})});
{const _rcr=riCasRappel;riCasRappel=function(q,i,meme){const c=q&&RI_CASC[q.id];if(!c||q.s)return _rcr.apply(this,arguments);
 if(c.o)return `<div class="scen">${riCasHTML(c.s,q.m)}</div>`;
 return `<details class="ri-casrap" ${RI_CASOUV.has(q.id)?'open':''} ontoggle="riCasOuv('${jsq(q.id)}',this.open)"><summary>📋 ${T('fil.casrap','Relire le cas clinique')}</summary><div class="scen">${riCasHTML(c.s,q.m)}</div></details>`}}
/* question « hors des cours fournis » (non notée) : sa carte affiche aussi l'énoncé commun */
{const _fcC=filCarte;filCarte=function(q,i){if(q&&RI_CASC[q.id]&&!q.s&&!q._casRap&&typeof isNC==='function'&&isNC(q))return _fcC.call(this,Object.assign({},q,{_casRap:riCasRappel(q,i,false)}),i);return _fcC.apply(this,arguments)}}
/* les sujets lancés depuis l'appli complète s'ouvrent dans cet affichage du portail : le rappel y apparaît aussi */

/* ---------- PHOTOS PENDANT UNE COMPOSITION : l'appli ne se ferme plus, on reprend où on en était ----------
   · « 📷 Prendre une photo » (Signaler une erreur) ouvre l'appareil photo DANS l'appli (pas d'autre appli : Android ne ferme
     plus la page) ; si l'appareil n'est pas disponible ou refusé, on revient à l'appareil photo du téléphone ;
   · avant d'ouvrir la galerie (ou l'appareil du téléphone), le sujet en cours et le texte du signalement sont gardés : si le
     téléphone ferme l'appli pendant le choix de la photo, elle rouvre le sujet à la même question, avec le signalement et son
     texte ; il ne reste qu'à choisir la photo à nouveau. */
const RI_BROU='ri_brouillon_photo';
function riBrouGarder(qid,o){try{const t=(o&&o.querySelector('#rirepT')||{}).value||'';let f=null;
 if(FILS&&FILS.mid&&!FILS.fin)f={mid:FILS.mid,ids:FILS.ids.slice(),label:FILS.label,mode:FILS.mode,k:FILS.k,ans:FILS.ans||{},ms:FILS.ms||{},ok:FILS.ok||0,week:FILS.week,min:FILS.min||0,end:FILS.end||0,expire:!!FILS.expire};
 localStorage.setItem(RI_BROU,JSON.stringify({qid,t,f,at:Date.now()}))}catch(e){}}
function riBrouEffacer(){try{localStorage.removeItem(RI_BROU)}catch(e){}}
function riBrouSurvie(){/* la page a survécu au choix de la photo : le brouillon ne sert plus */const f=()=>{if(!document.hidden){document.removeEventListener('visibilitychange',f);setTimeout(riBrouEffacer,1500)}};document.addEventListener('visibilitychange',f)}
function riBrouReprendre(){let d=null;try{d=JSON.parse(localStorage.getItem(RI_BROU)||'null')}catch(e){}if(!d)return;riBrouEffacer();
 if(Date.now()-(d.at||0)>30*60000||!d.qid||!QI[d.qid])return;
 const x=d.f;if(x&&x.ids&&MATI[x.mid]){const ids=x.ids.filter(id=>QI[id]);if(ids.length){FILS={mid:x.mid,ids,label:x.label,mode:x.mode,k:x.k,ans:x.ans||{},ms:x.ms||{},ok:x.ok||0,fin:false,week:x.week,min:x.min||0,end:x.end||0,expire:!!x.expire};
  S.lastMat=x.mid;go('fil',{id:x.mid});if(typeof filChrono==='function')filChrono()}}
 setTimeout(()=>{const el=document.getElementById('fq-'+d.qid);if(el)el.scrollIntoView({block:'start'});
  if(typeof RIC!=='undefined'&&RIC.report){RIC.report(d.qid);const ta=document.getElementById('rirepT');if(ta&&d.t)ta.value=d.t}
  toast(Tx('ph.rep','📷 Ton sujet et ton signalement sont gardés : choisis à nouveau ta photo.'))},250)}
function riCamera(fini,repli){if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)){repli();return}
 let o=document.createElement('div');o.id='riCam';o.style.cssText='position:fixed;inset:0;z-index:10050;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center';
 o.innerHTML=`<video playsinline autoplay muted style="max-width:100%;max-height:78vh;background:#000"></video><div style="display:flex;gap:12px;margin-top:14px">
 <button class="btn coral" id="riCamOk" style="min-width:150px">📸 ${esc(Tx('ph.prendre','Prendre la photo'))}</button><button class="btn light" id="riCamX">${esc(Tx('ph.annuler','Annuler'))}</button></div>
 <div id="riCamM" class="small" style="color:#fff;margin-top:10px;text-align:center;padding:0 16px">${esc(Tx('ph.att','Ouverture de l’appareil photo…'))}</div>`;
 document.body.appendChild(o);const v=o.querySelector('video');let flux=null;const fermer=()=>{try{flux&&flux.getTracks().forEach(t=>t.stop())}catch(e){}o.remove()};
 o.querySelector('#riCamX').onclick=fermer;
 navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}},audio:false}).then(s=>{flux=s;v.srcObject=s;o.querySelector('#riCamM').textContent=''})
  .catch(()=>{fermer();repli()});
 o.querySelector('#riCamOk').onclick=()=>{if(!v.videoWidth)return;const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;c.getContext('2d').drawImage(v,0,0);
  c.toBlob(b=>{fermer();if(b)fini(new File([b],'photo.jpg',{type:'image/jpeg'}))},'image/jpeg',.9)}}
(function(){if(typeof RIC==='undefined'||!RIC.report)return;const natif=HTMLInputElement.prototype.click;
 const _rep=RIC.report;RIC.report=function(qid){const r=_rep.apply(this,arguments);const o=document.getElementById('rirep');if(!o)return r;
  const fc=o.querySelector('#rirepFc'),fg=o.querySelector('#rirepFg');
  if(fc)fc.click=function(){const inp=this;riCamera(f=>{try{const dt=new DataTransfer();dt.items.add(f);inp.files=dt.files}catch(e){}if(inp.onchange)inp.onchange()},()=>{riBrouGarder(qid,o);riBrouSurvie();natif.call(inp)})};
  if(fg)fg.click=function(){riBrouGarder(qid,o);riBrouSurvie();natif.call(this)};
  const fin=()=>riBrouEffacer();['#rirepX','#rirepOk'].forEach(s=>{const b=o.querySelector(s);if(b)b.addEventListener('click',fin)});
  return r}})();
{const w=()=>{if(window.PORTAIL_READY){riBrouReprendre();return}setTimeout(w,200)};setTimeout(w,300)}

/* ---------- « pas encore vues » : questions jamais répondues (porté du site test, 01/12/2026) ---------- */
/* 01/12/2026 : « pas encore vues » (jamais répondues) — sujets d'un cours (case à cocher) et sujet corrigé (bouton à part) */
(function(){const nonVue=id=>!S.qs[id];
 const B1=BLK['sujets.list'];if(B1){const _h=B1.html;B1.html=function(){let h=_h.apply(this,arguments);if((S.sujMode||'suj')!=='suj'||!/class="timed"/.test(h))return h;
   const i=h.indexOf('</label>',h.indexOf('class="timed"'));if(i<0)return h;
   const cb=`<label class="timed ri-nouv"><input type="checkbox" ${S.sujNew?'checked':''} onchange="S.sujNew=this.checked;save();render()"> ${T('sujets.new','🆕 Seulement les questions pas encore vues')}</label>`;
   h=h.slice(0,i+8)+cb+h.slice(i+8);if(S.sujNew)setTimeout(riNouvCompter,0);return h}}
 window.riNouvCompter=function(){document.querySelectorAll('.suj[onclick*="startSujet("]').forEach(el=>{const m=/startSujet\('([^']*)',(\d+)\)/.exec(el.getAttribute('onclick')||'');if(!m||el.querySelector('.ri-nv'))return;
   const L=sujets(m[1])[+m[2]]||[],n=L.filter(nonVue).length,sm=el.querySelector('.tx small');if(!sm)return;const sp=document.createElement('span');sp.className='ri-nv';
   sp.textContent=' · 🆕 '+(n?Tx('sujets.nv','{n} pas encore vue'+(n>1?'s':''),{n}):Tx('sujets.nv0','tout vu'));sm.appendChild(sp)})};
 if(typeof startSujet==='function'){const _s=startSujet;startSujet=function(mid,k){if(!S.sujNew||VIEW!=='sujets')return _s.apply(this,arguments);
   const L=(sujets(mid)||[])[k]||[];if(L.length&&!L.some(nonVue)){toast(Tx('sujets.toutvu','✅ Tu as déjà vu toutes les questions de ce sujet.'),3500);return}
   window.__riNouv={mid,k,t:Date.now()};return _s.apply(this,arguments)}}   /* la fenêtre « ordre / aléatoire » peut s'ouvrir avant : le filtre attend le lancement du même sujet (2 min) */
 if(typeof startFil==='function'){const _f=startFil;startFil=function(mid,ids,label,mode,k){const a=[].slice.call(arguments),N=window.__riNouv;
   if(N&&S.sujNew&&Array.isArray(ids)&&N.mid===mid&&N.k===k&&Date.now()-N.t<120000){window.__riNouv=null;a[1]=ids.filter(nonVue)}return _f.apply(this,a)}}
 const B2=BLK['dech.main'];if(B2){const _h=B2.html;B2.html=function(){let h=_h.apply(this,arguments);const mid=ctx.id,c=ctx.c,nv=(QBM[mid]||[]).filter(q=>q.c===c&&nonVue(q.id));
   const j=h.indexOf('onclick="startQuiz('),i=j<0?-1:h.indexOf('</button>',j);if(!nv.length||i<0)return h;
   const b=`<button class="btn ri-nouvb" onclick="startQuiz('${jsq(mid)}',QBM['${jsq(mid)}'].filter(q=>q.c===${c}&&!S.qs[q.id]).map(q=>q.id),'${jsq(chName(mid,c))}','chap')">${T('dech.new','🆕 Pas encore vues ({n})',{n:nv.length})}</button>`;
   return h.slice(0,i+9)+b+h.slice(i+9)}}
 const st=document.createElement('style');st.textContent='.ri-nouv{background:#E6FAF8;border:2px solid #0EA5A4;border-radius:14px;padding:9px 11px}.ri-nouv input{accent-color:#0EA5A4}.ri-nv{color:#0B8A89;font-weight:800}.btn.ri-nouvb{background:#0EA5A4;color:#fff}[data-theme="dark"] .ri-nouv,.dark .ri-nouv{background:#0E2E30}';document.head.appendChild(st)})();

if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();

window.addEventListener('ri-access-change',()=>{if(window.PORTAIL_READY&&window.RIAccess?.allowed())render();});
/* 02/12/2026 : Correction nationale › « Préparation D.E (J) » : cases des matières plus grandes et « J1 à J10 » en bas
   (de J… à J… d'après les sujets J de la matière). Ajouté par-dessus l'appli (bloc apps/ intact). */
(function(){const J=(function(d,w){ if(!d||!d.querySelector('.lq-sec.j .lq-c'))return 0;
 if(!d.getElementById('ri-jbig')){const st=d.createElement('style');st.id='ri-jbig';st.textContent=
 '.lq-sec.j .lq-grid{gap:12px}.lq-sec.j .lq-c{flex-direction:column;align-items:flex-start;justify-content:flex-start;min-height:132px;padding:14px 14px 13px;border-radius:18px}'+
 '.lq-sec.j .lq-c .tx{min-width:0;width:100%}.lq-sec.j .lq-c .nm{display:flex;flex-direction:column;align-items:flex-start;gap:4px;font-size:19px;line-height:1.18;white-space:normal;overflow:visible;text-overflow:clip;word-break:normal;overflow-wrap:normal;hyphens:manual}'+
 '.lq-sec.j .lq-c .nm .ic{font-size:30px;line-height:1}.lq-sec.j .lq-c .mt{font-size:14.5px;margin-top:5px;white-space:normal}'+
 '.lq-sec.j .lq-c .ri-jr{margin-top:9px;display:inline-block;font-weight:900;font-size:15px;letter-spacing:.3px;color:var(--orange);background:rgba(var(--o-rgb),0.13);border-radius:999px;padding:4px 11px}';
 d.head.appendChild(st)}
 let R={};try{R=w.eval("(()=>{const R={};QUIZ_DATA.antennes.forEach(a=>(a.sujets||[]).forEach(s=>{if(!s.count)return;let m;try{m=matiereOf(a,s)}catch(e){return}if(!/^J /.test(m))return;const re=/\\bJ\\s*(\\d{1,2})\\b/g;let x;while((x=re.exec(s.name||''))){const n=+x[1];if(n<1||n>30)continue;const r=R[m]=R[m]||[99,0];r[0]=Math.min(r[0],n);r[1]=Math.max(r[1],n)}}));return R})()")}catch(e){}
 d.querySelectorAll('.lq-sec.j .lq-c').forEach(c=>{if(c.querySelector('.ri-jr'))return;const r=R[c.dataset.go];if(!r||r[1]<1)return;const t=c.querySelector('.tx')||c;const e=d.createElement('div');e.className='ri-jr';e.textContent=r[0]===r[1]?'J'+r[0]:'J'+r[0]+' à J'+r[1];t.appendChild(e)});
 return 1});
 setInterval(function(){try{if(typeof VIEW==='undefined'||VIEW!=='appview')return;const f=document.querySelector('#appKeep.on')||document.querySelector('#appFrame:not(.hide)');const d=f&&f.contentDocument;if(d)J(d,f.contentWindow)}catch(e){}},900)})();
