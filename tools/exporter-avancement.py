#!/usr/bin/env python3
"""Archive privée du chantier serveur et du branchement, sans données de comptes.
Exige un checkout propre et les dépendances npm déjà installées. Ne contacte Drive
ni Supabase. Les fichiers sont sélectionnés explicitement pour éviter les secrets.
"""
import hashlib
import io
import json
from pathlib import Path
import re
import subprocess
from datetime import datetime, timezone
import zipfile

ROOT = Path(__file__).resolve().parents[1]


def run(*args):
    return subprocess.run(args, cwd=ROOT, capture_output=True, text=True, check=True).stdout


def exporter():
    if run('git', 'status', '--porcelain').strip():
        raise SystemExit('Dépôt modifié : sauvegarder/revoir les changements avant export.')
    commit = run('git', 'rev-parse', 'HEAD').strip()
    branche = run('git', 'branch', '--show-current').strip()
    print('Exécution des tests complets…', flush=True)
    tests = run('npm', 'test')
    summary = {key: int(re.search(r'^# ' + key + r' (\d+)$', tests, re.M).group(1))
               for key in ('tests', 'pass', 'fail')}
    if summary['fail'] or summary['pass'] != summary['tests']:
        raise SystemExit('Tests incomplets ou en échec : pas de livraison.')
    # Le socle est dérivé uniquement du fichier public livré dans le dépôt.
    seed = run('node', '-e', "const fs=require('fs');process.stdout.write(require('./tools/generer-socle-reconstruction.cjs').genererSocle(fs.readFileSync('corrections.json','utf8')))")
    names = [
        'package.json', 'package-lock.json', 'corrections.json',
        'verification.html', 'verification.js', 'tests/verification.test.cjs',
        'access-gate.js', 'access-gate.css', 'tests/access-gate.test.cjs',
        'tests/reconstruction-essai.cjs', 'docs/ESSAI-ET-ABONNEMENT.md',
        'index.html', 'engine.js', 'cloud-client.js', 'resource-map.js',
        'auth-config.js', 'auth-gate.js', 'auth-gate.css', 'sw.js', 'version.json',
        'plus/index.html', 'unifiee/index.html',
        'tests/android-test.test.cjs', 'tools/transporter-apk-test.py', 'tools/exporter-avancement.py',
        '.github/workflows/android-test.yml', 'docs/ANDROID-LIVRAISON-TEST.md',
        'tests/cloud-client.test.cjs', 'tests/cloud-moteur.test.cjs', 'tests/auth-gate.test.cjs',
        'docs/BRANCHEMENT-APPLICATION.md', 'tools/synchroniser-cache.cjs',
        'supabase/gmail-auth-hooks.sql',
        'supabase/reconstruction/README.md',
        'supabase/reconstruction/001_comptes-et-reglages.sql',
        'supabase/reconstruction/002_paiements-manuels-et-codes.sql',
        'supabase/reconstruction/003_suivi-signalements-corrections.sql',
        'supabase/reconstruction/004_photos-privees.sql',
        'supabase/reconstruction/005_compositions-et-resultats.sql',
        'supabase/reconstruction/006_reservation-administrateur.sql',
        'supabase/reconstruction/007_etat-services.sql',
        'supabase/reconstruction/008_essai-sept-jours.sql',
        'supabase/reconstruction/009_essai-par-installation.sql',
        'tests/reconstruction-installation.cjs', 'confidentialite.html',
        'supabase/configuration/20261130_tarifs-et-mobile-money.sql',
        'tests/serveur-reconstruction.test.cjs',
        'tests/reconstruction-lot3.cjs',
        'tests/reconstruction-compositions.cjs',
        'tools/generer-socle-reconstruction.cjs',
        'docs/CONNEXION-GMAIL.md',
        'docs/REPRISE-SERVICES-SUPABASE.md',
    ]
    # Seulement les sources Android suivies par Git, jamais les keystores/builds.
    names.extend(run('git', 'ls-files', 'android').splitlines())
    # Seulement les scripts locaux explicites du HTML, pas les cours/images ni
    # une exploration récursive du workspace (qui pourrait inclure des secrets).
    html = (ROOT / 'index.html').read_text()
    for src in re.findall(r'<script[^>]+src="([^"?]+[.]js)(?:[?][^"]*)?"', html):
        asset = (ROOT / src).resolve()
        if not asset.is_relative_to(ROOT) or not asset.is_file():
            raise SystemExit('Ressource JavaScript invalide : ' + src)
        names.append(src)
    # Le moteur charge aussi les chapitres JavaScript à la demande via __MATF.
    names.extend(str(p.relative_to(ROOT)) for p in sorted((ROOT / 'data').glob('*.js')))
    files = {name: (ROOT / name).read_bytes() for name in dict.fromkeys(names)}
    files['supabase/reconstruction/IMPORT-SOCLE-APRES-003.sql'] = seed.encode()
    files['RESULTATS-TESTS-DEPOT.txt'] = tests.encode()
    now = datetime.now(timezone.utc)
    bilan = f'''RÉVISION INFAS — SERVEUR ET ANDROID DE TEST, ÉTAPE 12
Fofana Mohamed
Date UTC : {now.isoformat()}
Branche : {branche}
Commit : {commit}

CE ZIP DE SOURCES N'EST PAS UN APK NI UNE SAUVEGARDE SUPABASE.
L'APK de test signé est livré séparément, avec sa notice et son empreinte SHA-256.
GOOGLE PLAY INTEGRITY NON CONFIGURÉ : pas d'attestation active dans cet APK.
Le propriétaire a choisi le test sans compte Google Play Console.
Clé Keystore propre à l'installation, aucun IMEI ; ni preuve native vérifiée par
le serveur, ni identité matérielle garantie après réinstallation/réinitialisation.
Nouveau serveur reconstruit indépendamment ; aucune donnée privée récupérée.
Lots métier 001–009 installés sur le vrai Supabase, socle de 4 790 corrections.
Publication GitHub Pages autorisée ; état du déploiement à vérifier sur GitHub.
Tarifs et numéros Mobile Money confirmés : configuration SQL incluse.
3 mois : 90 jours / 5 000 F CFA ; annuel : 365 jours / 10 000 F CFA.
Deux comptes Wave affichés ; contrôle manuel avant toute attribution Premium.
Entrée publique : Gmail + mot de passe à chaque chargement ; ancienne session
administrateur ignorée et supprimée. Jetons en mémoire seulement. Inscription
avec confirmation par code numérique inchangée. Aucune donnée serveur effacée.
Essai unique par compte et identifiant d’installation : 7 jours depuis confirmation Gmail, datés par
le serveur ; après expiration, paiement déclaré ne débloque rien avant validation
administrateur. Admin exempté. Écran abonnement reste accessible après expiration.
Un deuxième Gmail est refusé pour l’essai sur la même installation. Un
abonnement validé reste utilisable. Marqueur navigateur déclaratif, pas une
identification du téléphone physique : autre navigateur, effacement ou changement
d’identifiant peuvent contourner ce contrôle. Aucun IMEI ni empreinte matérielle.
IMPORTANT : fichiers GitHub Pages déjà publics non privatisés, copies déjà
téléchargées non révocables. Cette étape ne livre pas une protection anti-copie.

CONSTRUIT ET TESTÉ (JAVASCRIPT LOCAL ; ANDROID SUR GITHUB ACTIONS)
1. Comptes Gmail confirmés, profils privés, appareils et réglages.
2. Paiements à vérifier manuellement et codes Premium à usage unique.
3. Statistiques déclaratives, présence, installations, signalements et réponses.
4. Corrections : 4 790 entrées publiques conservées, publication et annulation.
5. Politiques SQL du bucket photos privé (service Storage réel non testé).
6. Compositions : création/clôture admin, tentatives par compte, chronomètre
   serveur, barème privé, remise idempotente et note calculée côté serveur.
7. Moteur branché : transport authentifié, session renouvelée par
   RIAuth, files séparées par compte, photos privées et réponses réelles aux compos.
8. Console propriétaire : comptes, paiements, codes, signalements et compositions.
9. Projet Android WebView de test, logo infirmière et diagnostic Keystore.
10. Fichier HTML et scripts/données JavaScript de démarrage et chapitres différés inclus.
   Ce paquet ne contient pas les illustrations, applis annexes ni icônes web.
   Les icônes Android compilables sont incluses.

TESTS
Dépôt complet : {summary['pass']}/{summary['tests']} tests réussis, {summary['fail']} échec.
Le journal complet est joint. Cette archive inclut les tests SQL, transport/Auth
et moteur branché, mais pas tous les tests du catalogue du dépôt complet.
Commande : npm ci puis npm test (PostgreSQL PGlite + jsdom, HTTP simulé).
Tests automatisés : Auth/rôles et tables Storage simulés. En plus, contrôles SQL
transactionnels réussis sur le vrai Supabase, puis annulés par ROLLBACK. Pas de
test HTTP Storage, SMTP réel, paiement opérateur ou concurrence lors de cette étape.
Calculer une note au serveur ne certifie pas un examen sans aide extérieure.

RESTANT AVANT ACTIVATION COMPLÈTE
- Configuration Play Console, signature de production et vraie attestation serveur.
- Parcours réels de l’APK sur un téléphone Android.
- Contributions et essais/offres avancées.
- Wave automatique et configuration fournisseur, rétention et quotas robustes.
- Vérifications de bout en bout sur téléphone avec le compte propriétaire confirmé.
- Effectuer une vérification réelle opérateur avant chaque validation de paiement.
- Les règles sont désormais Premium par défaut, avec essai individuel de 7 jours.
- Déplacer les fichiers publics vers un stockage privé pour protéger leurs URL.

NE PAS COLLER TOUS LES FICHIERS AVEUGLÉMENT DANS SUPABASE.
Lire supabase/reconstruction/README.md. Les hooks Gmail existants ne doivent pas
être désactivés. Les lots SQL sont ordonnés ; le socle s'importe après 003 une
seule fois. Les prix, marchands, administrateurs et droits ne sont pas inventés.
Aucun mot de passe ni clé secrète n'est requis dans la conversation.
'''
    files['LIRE-AVANT-UTILISATION.txt'] = bilan.encode()
    manifest = {
        'date_utc': now.isoformat(), 'commit': commit, 'branche': branche,
        'portee': 'serveur-et-android-test-sans-donnees-privees', 'tests_depot': summary,
        'fichiers': {name: {'octets': len(data), 'sha256': hashlib.sha256(data).hexdigest()}
                     for name, data in files.items()},
    }
    files['MANIFESTE.json'] = (json.dumps(manifest, ensure_ascii=False, indent=2) + '\n').encode()
    output = ROOT / '.cache/livraisons' / f'Revision-INFAS-branchement-etape-12-{now:%Y%m%d}-{commit[:7]}.zip'
    output.parent.mkdir(parents=True, exist_ok=True)
    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, 'w', compression=zipfile.ZIP_DEFLATED) as archive:
        for name, data in files.items():
            archive.writestr(name, data)
    data = buffer.getvalue()
    if len(data) > 100 * 1024 * 1024:
        raise SystemExit('Archive trop grande pour le connecteur Drive.')
    output.write_bytes(data)
    with zipfile.ZipFile(output) as archive:
        if archive.testzip() is not None:
            raise SystemExit('Archive endommagée.')
        assert set(archive.namelist()) == set(files)
        for name, entry in manifest['fichiers'].items():
            assert hashlib.sha256(archive.read(name)).hexdigest() == entry['sha256']
    print(json.dumps({'path': str(output), 'octets': len(data), 'sha256': hashlib.sha256(data).hexdigest(),
                      'tests': summary}, ensure_ascii=False))


if __name__ == '__main__':
    exporter()
