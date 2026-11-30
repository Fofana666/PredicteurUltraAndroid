#!/usr/bin/env node
// Génère du SQL depuis le socle public livré, jamais depuis des données privées.
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const literal=value=>"'"+String(value).replaceAll("'","''")+"'";
function genererSocle(source){
 const data=JSON.parse(source);
 if(!data||!Array.isArray(data.a)||!data.a.length||data.n!==data.a.length||!Number.isFinite(Date.parse(data.t)))throw new Error('Socle invalide');
 const ids=new Set(),qids=new Set();
 for(const r of data.a){
  if(!Number.isSafeInteger(r.id)||r.id<1||ids.has(r.id)||typeof r.qid!=='string'||!r.qid.length||r.qid.length>120||qids.has(r.qid)||!r.c||typeof r.c!=='object'||Array.isArray(r.c)||!Number.isFinite(Date.parse(r.t))||Date.parse(r.t)>Date.parse(data.t))throw new Error('Correction invalide ou doublon');
  ids.add(r.id);qids.add(r.qid);
 }
 const hash=crypto.createHash('sha256').update(source).digest('hex');
 const rows=data.a.map(r=>`(${r.id},${literal(r.qid)},${literal(JSON.stringify(r.c))}::jsonb,${literal(r.t)}::timestamptz)`);
 return `-- Socle public : ${data.n} corrections, SHA-256 ${hash}\n-- À exécuter une seule fois après 003, uniquement dans SQL Editor.\nbegin;\nset local standard_conforming_strings=on;\nlock table ri_private.corrections_state in exclusive mode;\ndo $$ begin\n if exists(select 1 from ri_private.corrections_state where ready) or exists(select 1 from public.ri_corrections) then\n  raise exception 'Socle deja importe ou corrections presentes : aucune donnee remplacee';\n end if;\nend $$;\ninsert into public.ri_corrections(id,qid,c,t) values\n${rows.join(',\n')};\nselect setval(pg_get_serial_sequence('public.ri_corrections','id'),${Math.max(...ids)},true);\nupdate ri_private.corrections_state set ready=true,last_change=greatest(clock_timestamp(),${literal(data.t)}::timestamptz),socle_sha256=${literal(hash)} where singleton;\ncommit;\n`;
}
module.exports={genererSocle};
if(require.main===module){
 const source=fs.readFileSync(path.join(__dirname,'../corrections.json'),'utf8');
 const out=process.argv[2];
 if(!out){console.error('Usage : node tools/generer-socle-reconstruction.cjs CHEMIN_SORTIE.sql');process.exitCode=1;}
 else{fs.writeFileSync(out,genererSocle(source));console.log('SQL du socle généré : '+out);}
}
