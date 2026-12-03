/* Générateur du sujet : Partiel L1 IDE/SFM 2025 · KORHOGO · Techniques de laboratoire (VERSION D)
   Transcription depuis les 4 photos WhatsApp (IMG-20261202-WA0484..0487). Exécuté une fois puis supprimé. */
const fs=require('fs'),crypto=require('crypto');
const ID='zzz-partiel-l1-2025-korhogo-techlab';
const SD='Partiel 2e semestre L1 IDE/SFM · KORHOGO 2025 · Techniques de laboratoire (VERSION D)';
const VF=['VRAI','FAUX'];
const Q=[];let n=0;
function q(num,text,opts,ans,exp,part){const multi=Array.isArray(ans)?ans.length>1:false;const letters=Array.isArray(ans)?ans:[ans];
 const L='ABCDEF';Q.push({id:'korhogo-partl1__techlab__'+(n++),num:String(num),type:part||'QCM',typeLabel:part||'QCM',
  partieTitle:null,caseTitle:null,caseData:null,text,
  options:opts.map((t,i)=>({letter:L[i],text:t})),mode:'mcq',multi,
  answer:letters.map(i=>L[i]+'. '+opts[i]).join(' ; '),answerLetters:letters.map(i=>L[i]),explanation:exp,
  sourceDoc:SD,sourceFile:'IMG-20261202-WA0484..0487.jpg (photos WhatsApp)',sourcePage:num<=7?'Page 1':num<=18?'Page 2':num<=29?'Page 3':'Page 4'})}
function vf(num,text,ok,exp){q(num,text,VF,ok?0:1,exp,'QCD')}

/* ---- Page 1 : questions 1 à 7 ---- */
q(1,`Cochez l'affirmation qui est fausse\nPour réaliser le prélèvement sanguin, il faut`,
 ['Remplir totalement et entièrement les tubes dans l\'ordre','Homogénéiser les tubes par 3 retournements après la ponction','Étiqueter les tubes auprès du patient'],[1],
 `Fausse : la règle du cours est d\'homogénéiser les tubes par 5 à 10 retournements LENTS dès la fin de la ponction, jamais 3. Remplir chaque tube au niveau requis dans l\'ordre de prélèvement et étiqueter les tubes auprès du patient sont corrects.`);
q(2,`Cochez l'affirmation qui est fausse\nPour réaliser le prélèvement sanguin, il faut`,
 ['Que le bras du patient doit être incliné vers le bas','Choisir les veines les plus saillantes de la fosse cubitale','Les veines dorsales sont les meilleurs choix'],[2],
 `Fausse : on privilégie les veines les plus saillantes de la fosse cubitale ; le bras incliné vers le bas facilite le remplissage des tubes. Les veines dorsales (main, poignet) ne sont pas le meilleur choix : risque de piqûre nerveuse et d\'hémolyse.`);
q(3,`Cochez l'affirmation qui est fausse\nL'échantillon de sang dans un tube non adéquat est une non-conformité`,
 ['Échantillon de sang dans un tube non conforme','Échantillon de sang hémolysé','Échantillon de sang non coagulé dans un tube avec anticoagulant est une non-conformité'],[2],
 `Fausse : le rôle de l\'anticoagulant est justement d\'empêcher la coagulation — dans un tube additivé, le sang doit rester liquide. Un tube non adéquat et un sang hémolysé sont, eux, de vraies non-conformités.`);
q(4,`Cochez la réponse juste\nLa conservation du sérum et du plasma avant l'analyse peut durer :`,
 ['Cinq (5) heures à température ambiante','Huit (8) heures à température ambiante','Cinq (5) jours au frigo (2-8°C)'],[0],
 `Le sérum et le plasma se conservent 5 heures à température ambiante et 48 heures au frigo (2–8 °C) : valeurs du cours. Huit heures à température ambiante et cinq jours au frigo sont incorrects.`);
q(5,`Cochez la réponse juste\nLe transport des échantillons`,
 ['Peut se faire dans un triple emballage','Peut se faire dans un double emballage','Doit se faire dans un triple emballage'],[2],
 `Le transport des échantillons suit la règle du TRIPLE emballage (norme OMS) : contenant primaire étanche, emballage secondaire absorbant, emballage extérieur rigide. C\'est une obligation, pas une option.`);
q(6,`Ces situations sont des non-conformités sauf une : laquelle ?`,
 ['Tube non adéquat','Sang hémolysé','Sang coagulé dans le tube'],[2],
 `Dans un tube SEC (sans anticoagulant), le sang doit coaguler : ce n\'est pas une non-conformité. En revanche, un tube non adéquat et un sang hémolysé sont des non-conformités.`);
q(7,`Cochez la bonne réponse\nL'échantillon de sang pour la NFS se prélève sur`,
 ['Tube à bouchon vert','Tube à bouchon violet','Tube à bouchon gris'],[1],
 `La NFS se prélève sur tube EDTA à bouchon VIOLET. Vert = héparine (biochimie), gris = fluorure de sodium (glycémie).`);

/* ---- Page 2 : questions 8 à 18 ---- */
q(8,`Cochez les trois examens qui peuvent être prélevés sur le même tube`,
 ['La NFS','Le groupage sanguin','Le TP/TCK','La glycémie','La VS'],[0,1,4],
 `La NFS, le groupage sanguin et la VS se prélèvent tous sur le même tube EDTA à bouchon violet. Le TP/TCK exige du citrate de sodium (tube bleu) et la glycémie du fluorure (tube gris).`);
q(9,`Pour ces examens, le sang peut être prélevé sur le même tube sauf un, lequel ?`,
 ['Urée','Acide urique','Créatinine','Groupage sanguin'],[3],
 `Urée, acide urique et créatinine sont des examens de biochimie qui peuvent partager le même tube (sec rouge ou hépariné vert). Le groupage sanguin exige l\'EDTA : tube violet distinct.`);
q(10,`Le tube à bouchon rouge contient`,
 ['Du citrate de sodium','De l\'héparine','De l\'EDTA','Rien'],[3],
 `Le tube à bouchon rouge est un tube SEC : sans aucun additif, il sert à obtenir du sérum après coagulation naturelle.`);
q(11,`Les tubes à bouchon vert sont utilisés pour les examens`,
 ['De biochimie','De groupage sanguin','De plaquettes'],[0],
 `Tube vert = héparine de lithium : examens de biochimie (surtout en urgence). Le groupage et les plaquettes se font sur EDTA (violet).`);
q(12,`Les tubes violets sont utilisés pour les examens`,
 ['NFS','Les ions','Glycémie'],[0],
 `Tube violet = EDTA : examen principal = NFS (numération formule sanguine). Les ions (ionogramme) sont dosés en biochimie et la glycémie sur tube gris (fluorure).`);
q(13,`La NFS signifie`,
 ['Nombre de fistules dans le sang','Numération des formes sanguines','Numération Formules Sanguine'],[2],
 `NFS = Numération Formule Sanguine (les autres formulations sont des pièges de forme).`);
q(14,`L'hémoglobine glyquée sert à`,
 ['Doser l\'hémoglobine dans le sang','Suivre le diabète','Compter les globules blancs dans le sang'],[1],
 `L\'hémoglobine glyquée (HbA1c) reflète la glycémie moyenne des 2 à 3 derniers mois : elle sert à SUIVRE le diabète, pas à doser l\'hémoglobine totale ni compter les globules blancs (ce sont la NFS et l\'hémoglobinémie).`);
q(15,`Le tube à bouchon gris est utilisé pour :`,
 ['Le dosage du lactate','Le dosage de l\'urée','Le dosage de la glycémie'],[2],
 `Tube gris = fluorure de sodium, inhibiteur de la glycolyse : l\'examen principal enseigné est la GLYCÉMIE. L\'urée se dose sur tube sec ou hépariné.`);
q(16,`Ces missions sont celles de l'infirmier et de la sage-femme au laboratoire sauf une. Laquelle ?`,
 ['Accueil et installation du patient','Réalisation des prélèvements au laboratoire et/ou à l\'extérieur','Réalisation des examens de laboratoire'],[2],
 `Les IDE/SFM accueillent, installent le patient et réalisent les PRÉLÈVEMENTS. La RÉALISATION des examens (les analyses proprement dites) appartient au laboratoire, pas à l\'infirmier.`);
q(17,`Ces examens sont réalisés sur tube violet sauf un. Lequel ?`,
 ['L\'hémoglobine glyquée','Les groupes sanguins','Les RAI (recherche d\'agglutinines irrégulières)','L\'ionogramme'],[3],
 `HbA1c, groupes sanguins et RAI se réalisent sur EDTA (violet). L\'ionogramme (Na+, K+, Cl-, HCO3-) est un examen de biochimie : tube sec rouge ou hépariné vert.`);
q(18,`Le tube violet peut être appelé`,
 ['Tube fluoré','Tube EDTA','Tube héparine'],[1],
 `Le tube violet contient l\'EDTA (acide éthylène-diamine-tétracétique) : on l\'appelle tube EDTA. Fluoré = gris, héparine = vert.`);

/* ---- Page 3 : questions 19 à 29 ---- */
q(19,`La VS est un examen prélevé sur`,
 ['Tube à citrate','Tube EDTA','Tube à héparine'],[1],
 `La VS (vitesse de sédimentation) se prélève sur tube EDTA : c\'est le même tube violet que la NFS et le groupage (voir question 8).`);
q(20,`Cochez l'affirmation qui est fausse\nPour réaliser le prélèvement sanguin, il faut`,
 ['Désinfecter et réaliser le prélèvement','Poser obligatoirement le garrot et repérer le site de ponction rapidement car risque d\'hémolyse ou d\'activation plaquettaire','Ponctionner la veine en évitant de faire « pomper » car risque d\'augmenter le potassium'],[0],
 `Fausse : on désinfecte puis on LAISSE SÉCHER l\'antiseptique avant de ponctionner (ponctionner sur antiseptique frais = brûlure et contamination). Le garrot se pose et se libère en ≤ 1 minute (hémolyse, activation plaquettaire), et on ne « pompe » pas le poing car cela augmente le potassium.`);
q(21,`Les examens de laboratoire se réalisent en`,
 ['Une phase','Deux phases','Trois phases'],[2],
 `Trois phases : pré-analytique, analytique et post-analytique (voir question 25).`);
q(22,`Cochez les missions des IDE/SFM au laboratoire parmi ces missions`,
 ['Accueil et installation','Réalisation des prélèvements','Réalisation des examens','Saisie des résultats'],[0,1],
 `Les missions des IDE/SFM au laboratoire : accueil et installation du patient, réalisation des prélèvements (et le tri/préparation des échantillons avant envoi). La réalisation des examens et la saisie des résultats relèvent du laboratoire.`);
q(23,`Cochez celle qui n'est pas une étape de l'examen de laboratoire\nLes phases des examens de laboratoire comprennent :`,
 ['La phase prélèvement','La phase analytique','La phase post-analytique'],[0],
 `Les trois phases officielles sont pré-analytique, analytique et post-analytique : « phase prélèvement » n\'est pas le nom d\'une étape (le prélèvement fait partie de la phase pré-analytique).`);
q(24,`Cochez les missions de l'infirmière au laboratoire`,
 ['Réaliser les examens de laboratoire','Interpréter les résultats','Réalisation des prélèvements au laboratoire et/ou à l\'extérieur'],[2],
 `L\'infirmière réalise les prélèvements au laboratoire et/ou à l\'extérieur. La réalisation des examens et l\'interprétation des résultats relèvent du biologiste et du laboratoire.`);
q(25,`Cochez la réponse juste\nLes examens de laboratoire sont réalisés en trois phases :`,
 ['La phase prélèvement - La phase analytique - La phase post-analytique','La phase pré-analytique - La phase analytique - La phase post-analytique','La phase pré-analytique - La phase analytique - La phase d\'interprétation'],[1],
 `Les trois phases : PRÉ-analytique (tout ce qui précède l\'analyse : prescription, prélèvement, transport, tri), ANALYTIQUE (l\'analyse elle-même) et POST-analytique (validation, rendu des résultats).`);
q(26,`Cochez les deux réponses qui sont des recommandations générales pour le prélèvement`,
 ['Ne jamais ouvrir les tubes jamais','Transvaser le sang d\'un tube à un autre si nécessaire','Si possible ne pas dépasser 1 minute de garrot','Homogénéiser les tubes secs ou rouges par 5/10 retournements lents'],[2,3],
 `Les deux recommandations générales du cours : garrot si possible ≤ 1 minute et homogénéisation par 5 à 10 retournements LENTS. On ne transvase jamais le sang d\'un tube à un autre (B fausse) ; l\'ouverture des tubes est interdite, mais la formulation de A n\'est pas la recommandation du cours.`);
q(27,`Le tube purge est un tube`,
 ['Sec à bouchon noir','Sec à bouchon jaune','Sec à bouchon blanc'],[2],
 `Le tube de purge est un tube SEC à bouchon BLANC : il sert à purger l\'air de la tubulure (aiguille à ailettes) et à écarter le premier tirage. Noir = citrate (VS), jaune = séparateur de sérum.`);
q(28,`Cochez la bonne réponse\nLe tube citrate contient du citrate de sodium qui est un anticoagulant.`,
 ['Il possède un bouchon bleu','Il possède un bouchon vert','Il possède un bouchon violet'],[0],
 `Le citrate de sodium est l\'anticoagulant du tube à bouchon BLEU (hémostase : TP, TCK). Vert = héparine, violet = EDTA.`);
q(29,`Le tube bleu est utilisé pour`,
 ['Les bilans de coagulation','Les bilans biologiques','La NFS'],[0],
 `Tube bleu = citrate de sodium : examens d\'hémostase, donc bilans de COAGULATION (TP, TCK, fibrinogène). La NFS = violet.`);

/* ---- Page 4 : questions 30 à 50 (Q30 QCM puis VRAI/FAUX) ---- */
q(30,`Les tubes rouges peuvent être utilisés pour les examens`,
 ['De l\'hémoglobine glyquée','De groupage sanguin','De sérologie'],[2],
 `Les tubes secs rouges servent à la SÉROLOGIE (et à la biochimie sur sérum). HbA1c et groupage sanguin se prélèvent sur EDTA (violet).`);
vf(31,`Le sérum et le plasma peuvent être conservés avant l'analyse à température ambiante pendant 5 heures et au frigo (2-8°C) pendant 48 heures`,true,
 `VRAI : ce sont les valeurs du cours — 5 heures à température ambiante, 48 heures au frigo (2–8 °C).`);
vf(32,`Le tube gris est utilisé pour l'examen de créatinine`,false,
 `FAUX : le tube gris (fluorure de sodium) sert à la GLYCÉMIE. La créatinine se prélève sur tube sec rouge ou hépariné vert (biochimie).`);
vf(33,`Le tube à bouchon violet est utilisé pour l'examen du groupage sanguin`,true,
 `VRAI : le groupage sanguin (ABO/Rh) se réalise sur EDTA, tube violet — même tube que la NFS et la VS.`);
vf(34,`Le tube à bouchon blanc ou tube purge est utilisé pour l'examen de VS`,false,
 `FAUX : le tube blanc est le tube de PURGE (purger l\'air et la tubulure). La VS se prélève sur tube EDTA violet (ou tube de sédimentation à citrate).`);
vf(35,`L'examen de glycémie peut se faire sur tube à bouchon rouge dans certaines conditions`,true,
 `VRAI : si le dosage est fait rapidement après le prélèvement (conditions du cours), la glycémie peut être réalisée sur tube sec rouge ; sinon utiliser le tube gris (fluorure) qui bloque la glycolyse.`);
vf(36,`Le tube contenant de l'héparine est aussi appelé tube violet`,false,
 `FAUX : l\'héparine = tube VERT. Le tube violet contient l\'EDTA.`);
vf(37,`Le tube gris vient toujours après le tube violet lors des prélèvements sanguins`,true,
 `VRAI : ordre de prélèvement — bleu (citrate) → rouge (sec) → vert (héparine) → violet (EDTA) → gris (fluorure). Le gris vient donc bien après le violet.`);
vf(38,`Le tube de purge est un tube sec séparateur avec un bouchon blanc`,false,
 `FAUX : le tube de purge est un tube SEC simple (non séparateur) à bouchon blanc. Le tube séparateur de sérum avec gel est à bouchon JAUNE.`);
vf(39,`Le tube de purge permet notamment de purger l'air de la tubulure présent dans le dispositif de prélèvement avec aiguille à ailettes`,true,
 `VRAI : avec l\'aiguille à ailettes (papillon), le tube de purge remplit l\'espace-mort de la tubulure d\'air pour que le premier tube utile se remplisse correctement.`);
vf(40,`Le tube héparine ne contient aucun anticoagulant`,false,
 `FAUX : l\'héparine EST un anticoagulant — c\'est justement l\'additif du tube vert.`);
vf(41,`Le prélèvement sanguin dans les veines du poignet est la meilleure alternative`,false,
 `FAUX : le poignet n\'est pas la meilleure alternative (risque de lésion nerveuse, hémolyse). On préfère la fosse cubitale, puis les veines dorsales de l\'avant-bras ou de la main.`);
vf(42,`Le sang coagulé dans un tube avec ou sans anticoagulant est une non-conformité`,false,
 `FAUX : dans un tube SANS anticoagulant (sec), le sang doit coaguler — ce n\'est pas une non-conformité. Un caillot dans un tube AVEC anticoagulant est, lui, une non-conformité.`);
vf(43,`Un échantillon peut être accepté malgré l'existence d'une non-conformité`,true,
 `VRAI : l\'acceptation critique existe — selon l\'examen demandé et l\'importance de la non-conformité, le laboratoire peut accepter l\'échantillon et informer le prescripteur.`);
vf(44,`Les examens de laboratoire se réalisent en deux phases`,false,
 `FAUX : trois phases — pré-analytique, analytique et post-analytique.`);
vf(45,`Le tri et la préparation des échantillons avant leur envoi aux plateaux techniques est une mission des IDE/SFM au laboratoire`,true,
 `VRAI : le tri, la préparation et l\'acheminement des échantillons vers les plateaux techniques font partie de la phase pré-analytique, mission des IDE/SFM.`);
vf(46,`Respecter l'ordre de prélèvement des tubes est une des recommandations pour le prélèvement`,true,
 `VRAI : l\'ordre (bleu → rouge → vert → violet → gris) évite les contaminations croisées par les additifs.`);
vf(47,`Prélever sur le bras lié à la perfusion est une des recommandations pour le prélèvement`,false,
 `FAUX : on ne prélève JAMAIS sur le bras qui porte la perfusion (dilution par le soluté, contamination, fausse élévation de certains dosages).`);
vf(48,`Lors du prélèvement, on peut ouvrir les tubes en cas de nécessité`,false,
 `FAUX : les tubes ne s\'ouvrent jamais — risque de contamination, d\'évaporation des additifs et d\'erreur d\'identification.`);
vf(49,`Tous les tubes doivent être homogénéisés par 5/10 retournements lents`,false,
 `FAUX : le « tous » est un piège. L\'homogénéisation par 5 à 10 retournements lents concerne les tubes à ADDITIF ; les tubes secs sans anticoagulant ne se retournent pas (le sang doit coaguler).`);
vf(50,`Le tube bleu est toujours le tube à prélever en premier même avec une hémoculture`,false,
 `FAUX : en cas d\'hémoculture, celle-ci se prélève EN PREMIER (asepsie stricte, avant tous les autres tubes) pour éviter toute contamination du citrate.`);

/* ---- Assemblage du paquet au format des sujets ---- */
const json={app:'xmvkq4zed',id:ID,
 titre:'Partiel L1 : 2025 · KORHOGO · Techniques de laboratoire',
 session:'PARTL1',annee:2025,nq:Q.length,nsuj:1,
 origines:[{fichier:'PARTIEL 2e SEMESTRE LICENCE 1 IDE/SFM 2025 · ANTENNE DE KORHOGO · EPREUVE DE TECHNIQUES DE LABORATOIRE · VERSION D (photos WhatsApp IMG-20261202-WA0484..0487)',
  sha256:crypto.createHash('sha256').update(Q.map(x=>x.num+' '+x.text).join('\n')).digest('hex')}],
 antennes:[{name:'KORHOGO (PARTIEL L1 : 2025)',slug:'korhogo-partl1',session:'PARTL1',annee:2025,existe:false,
  sujets:[{name:'TECHNIQUES DE LABORATOIRE',slug:'techlab',pages:'',count:Q.length,session:'PARTL1',annee:2025,
   matiere:'Techniques de laboratoire',source:'Partiel du 2e semestre Licence 1 IDE/SFM 2025 — Épreuve de Techniques de laboratoire (VERSION D)',questions:Q}]}]};

/* 1. fichier paquet */
const fp='apps/xmvkq4zed--'+ID+'.js';
fs.writeFileSync(fp,'(window.__APPSRC=window.__APPSRC||{})["'+ID+'"]='+JSON.stringify(JSON.stringify(json,null,1))+';\n');
const h8=crypto.createHash('sha1').update(fs.readFileSync(fp)).digest('hex').slice(0,8);
console.log('paquet:',fp,(fs.statSync(fp).size)+' octets, questions:',Q.length,'empreinte:',h8);

/* 2. index plusapp */
const xp='data/x-plusapp.js';
let s=fs.readFileSync(xp,'utf8');
const pre='(window.__XDATA=window.__XDATA||{})';
const j=JSON.parse(s.slice(pre.length).replace(/^\[\"plusapp\"\]=\"/,'').replace(/\"\;\s*$/,'').replace(/\\([\s\S])/g,(m,c)=>c==='"'?'"':c=='\\'?'\\':c));
if(j.xmvkq4zed.some(p=>p.id===ID)){console.log('déjà dans l\'index');}else{
 j.xmvkq4zed.push({id:ID,titre:json.titre,session:'PARTL1',annee:2025,nq:Q.length,nsuj:1,
  antennes:[{slug:'korhogo-partl1',name:'KORHOGO (PARTIEL L1 : 2025)',existe:false,sujets:[['techlab','TECHNIQUES DE LABORATOIRE',Q.length]]}]});
 fs.writeFileSync(xp,pre+'["plusapp"]='+JSON.stringify(JSON.stringify(j))+';\n');
 console.log('index plusapp mis à jour :',j.xmvkq4zed.length,'paquets');}

/* 3. resource-map __APPF */
const rm='resource-map.js';let r=fs.readFileSync(rm,'utf8');
if(!r.includes(ID)){
 const ancre='"zzw-deb2-2026-agboville-med":"apps/xmvkq4zed--zzw-deb2-2026-agboville-med.js?v=';
 const i=r.indexOf(ancre);
 if(i<0)throw new Error('ancre zzw introuvable dans resource-map');
 const j2=r.indexOf('",',i+ancre.length);
 r=r.slice(0,j2+1)+',"xmvkq4zed--'+ID+'":"apps/xmvkq4zed--'+ID+'.js?v='+h8+'"'+r.slice(j2+1);
 fs.writeFileSync(rm,r);console.log('__APPF mis à jour (nouvelle entrée v='+h8+')');}

/* 4. catalogue.json */
const cat=JSON.parse(fs.readFileSync('catalogue.json','utf8'));
const m=cat.rubriques.find(x=>x.id==='de').matieres.find(x=>x.id==='xmvkq4zed');
if(!m.sujets.some(x=>x[0].includes('Korhogo · 2025')&&x[0].includes('Techniques'))){
 m.sujets.push(['Techniques de laboratoire · Korhogo · 2025',Q.length]);
 m.q+=Q.length;m.nsuj+=1;
 fs.writeFileSync('catalogue.json',JSON.stringify(cat));
 console.log('catalogue : q=',m.q,'nsuj=',m.nsuj);}

/* 5. empreinte x-plusapp dans index.html + sw.js */
const xh=crypto.createHash('sha1').update(fs.readFileSync('data/x-plusapp.js')).digest('hex').slice(0,8);
['index.html','sw.js'].forEach(f=>{let t=fs.readFileSync(f,'utf8');
 t=t.replace(/x-plusapp\.js\?v=[a-f0-9]*/g,'x-plusapp.js?v='+xh);fs.writeFileSync(f,t);});
console.log('empreinte x-plusapp :',xh,'propagée');
