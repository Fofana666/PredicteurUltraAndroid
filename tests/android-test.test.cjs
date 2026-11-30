const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const base='android/app/src/main/java/com/fofana/revisioninfas/test/';
test('APK de test : pas de permission IMEI, sauvegarde ou trafic HTTP',()=>{
 const manifest=read('android/app/src/main/AndroidManifest.xml');
 assert.match(manifest,/allowBackup="false"/);assert.match(manifest,/usesCleartextTraffic="false"/);
 assert.doesNotMatch(manifest,/READ_PHONE_STATE|READ_PRIVILEGED_PHONE_STATE|READ_EXTERNAL_STORAGE|REQUEST_INSTALL_PACKAGES|READ_MEDIA/);
 assert.equal((manifest.match(/uses-permission/g)||[]).length,1);assert.match(manifest,/android[.]permission[.]INTERNET/);
});
test('WebView : aucune interface JavaScript privilégiée, ni accès fichier, ni SSL contourné',()=>{
 const source=read(base+'MainActivity.java');
 assert.doesNotMatch(source,/addJavascriptInterface\s*\(|\.proceed\s*\(/);
 for(const setting of ['setAllowFileAccess(false)','setAllowContentAccess(false)','setWebContentsDebuggingEnabled(false)','MIXED_CONTENT_NEVER_ALLOW'])assert.ok(source.includes(setting),setting);
 assert.match(source,/UrlPolicy[.]trusted\(url\).*UrlPolicy[.]trusted\(view[.]getUrl\(\)\)/);
 assert.match(source,/request[.]hasGesture\(\)/);
});
test('identité native : Keystore EC persistant, pas de remplacement aléatoire ni identifiant Gmail',()=>{
 const source=read(base+'InstallationIdentity.java');
 assert.match(source,/AndroidKeyStore/);assert.match(source,/if \(!store[.]containsAlias\(ALIAS\)\)/);
 assert.match(source,/getPublicKey\(\)[.]getEncoded\(\)/);assert.match(source,/SHA-256/);
 assert.doesNotMatch(source,/TelephonyManager|getImei|ANDROID_ID|randomUUID|email|gmail/i);
});
test('injection de la clé publique : format JSON compatible avec le client web',()=>{
 const id='dev-native-'+'a'.repeat(64),storage=new Map();
 // Équivalent des deux appels JSONObject.quote du code Java.
 const source="(function(){try{localStorage.setItem('ri_device_id',"+JSON.stringify(JSON.stringify(id))+");return true;}catch(e){return false;}})()";
 assert.equal(vm.runInNewContext(source,{localStorage:{setItem:(k,v)=>storage.set(k,v)}}),true);
 assert.equal(JSON.parse(storage.get('ri_device_id')),id);assert.match(id,/^[a-zA-Z0-9_-]{8,160}$/);
});
test('aucune attestation simulée : limites affichées dans l’APK et notice incluse',()=>{
 assert.match(read(base+'MainActivity.java'),/Play Integrity non activé/);
 assert.match(read(base+'MainActivity.java'),/Google Play Integrity : NON CONFIGURÉ/);
 assert.match(read('android/LIRE-AVANT-INSTALLATION.txt'),/n'est pas une version de production attestée/);
 assert.match(read('.github/workflows/android-test.yml'),/apksigner.*verify/);
 assert.match(read('.github/workflows/android-test.yml'),/testDebugUnitTest lintDebug assembleDebug/);
});
test('logo infirmière inclus dans les cinq densités Android',()=>{
 for(const d of ['mdpi','hdpi','xhdpi','xxhdpi','xxxhdpi']){
  const image=fs.readFileSync(path.join(root,'android/app/src/main/res/mipmap-'+d+'/ic_launcher.png'));
  assert.equal(image.subarray(1,4).toString(),'PNG');assert.ok(image.length>500);
 }
});

test('transport APK : fragments intègres et bornés, aucun secret de signature lu',()=>{
 const {spawnSync}=require('node:child_process');
 const result=spawnSync('python3',['tools/transporter-apk-test.py','--self-test'],{cwd:root,encoding:'utf8'});
 assert.equal(result.status,0,result.stderr);assert.match(result.stdout,/réussi/);
 const source=read('tools/transporter-apk-test.py');assert.match(source,/4000/);assert.doesNotMatch(source,/Path\([^)]*(?:[.]jks|[.]keystore)/);
});
