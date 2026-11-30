#!/usr/bin/env python3
"""Archive privée du chantier serveur, pas de l'application ni des comptes.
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
        'supabase/gmail-auth-hooks.sql',
        'supabase/reconstruction/README.md',
        'supabase/reconstruction/001_comptes-et-reglages.sql',
        'supabase/reconstruction/002_paiements-manuels-et-codes.sql',
        'supabase/reconstruction/003_suivi-signalements-corrections.sql',
        'supabase/reconstruction/004_photos-privees.sql',
        'supabase/reconstruction/005_compositions-et-resultats.sql',
        'tests/serveur-reconstruction.test.cjs',
        'tests/reconstruction-lot3.cjs',
        'tests/reconstruction-compositions.cjs',
        'tools/generer-socle-reconstruction.cjs',
        'docs/CONNEXION-GMAIL.md',
        'docs/REPRISE-SERVICES-SUPABASE.md',
    ]
    files = {name: (ROOT / name).read_bytes() for name in names}
    files['supabase/reconstruction/IMPORT-SOCLE-APRES-003.sql'] = seed.encode()
    files['RESULTATS-TESTS-DEPOT.txt'] = tests.encode()
    now = datetime.now(timezone.utc)
    bilan = f'''RÉVISION INFAS — AVANCEMENT SERVEUR, ÉTAPE 05
Fofana Mohamed
Date UTC : {now.isoformat()}
Branche : {branche}
Commit : {commit}

CE FICHIER N'EST PAS UN APK NI UNE SAUVEGARDE DE LA BASE SUPABASE.
Nouveau serveur reconstruit indépendamment ; aucune donnée privée récupérée.
Application publique inchangée ; connexion obligatoire toujours en brouillon.
Aucun de ces lots métier n'a été installé sur le projet Supabase par l'agent.

CONSTRUIT ET TESTÉ LOCALEMENT
1. Comptes Gmail confirmés, profils privés, appareils et réglages.
2. Paiements à vérifier manuellement et codes Premium à usage unique.
3. Statistiques déclaratives, présence, installations, signalements et réponses.
4. Corrections : 4 790 entrées publiques conservées, publication et annulation.
5. Politiques SQL du bucket photos privé (service Storage réel non testé).
6. Compositions : création/clôture admin, tentatives par compte, chronomètre
   serveur, barème privé, remise idempotente et note calculée côté serveur.

TESTS
Dépôt complet : {summary['pass']}/{summary['tests']} tests réussis, {summary['fail']} échec.
Le journal complet est joint. Dans cette archive, les seuls tests inclus sont
ceux du serveur : npm ci puis npm test (PostgreSQL PGlite).
Auth/rôles et tables Storage sont simulés ; pas de test HTTP Supabase/Storage,
SMTP réel, paiement opérateur ou concurrence en production lors de cette étape.
Calculer une note au serveur ne certifie pas un examen sans aide extérieure.

RESTANT AVANT ACTIVATION COMPLÈTE
- Brancher le moteur sur les RPC privées et le nouveau protocole compositions.
- Lier les files hors ligne au bon compte et gérer renouvellement/expiration.
- Contributions, essais/offres avancées, tableau de bord propriétaire.
- Wave automatique et configuration fournisseur, rétention et quotas robustes.
- Installer/revoir le schéma sur le vrai Supabase, puis tests de bout en bout.

NE PAS COLLER TOUS LES FICHIERS AVEUGLÉMENT DANS SUPABASE.
Lire supabase/reconstruction/README.md. Les hooks Gmail existants ne doivent pas
être désactivés. Les lots SQL sont ordonnés ; le socle s'importe après 003 une
seule fois. Les prix, marchands, administrateurs et droits ne sont pas inventés.
Aucun mot de passe ni clé secrète n'est requis dans la conversation.
'''
    files['LIRE-AVANT-UTILISATION.txt'] = bilan.encode()
    manifest = {
        'date_utc': now.isoformat(), 'commit': commit, 'branche': branche,
        'portee': 'chantier-serveur-sans-donnees-privees', 'tests_depot': summary,
        'fichiers': {name: {'octets': len(data), 'sha256': hashlib.sha256(data).hexdigest()}
                     for name, data in files.items()},
    }
    files['MANIFESTE.json'] = (json.dumps(manifest, ensure_ascii=False, indent=2) + '\n').encode()
    output = ROOT / '.cache/livraisons' / f'Revision-INFAS-serveur-etape-05-{now:%Y%m%d}-{commit[:7]}.zip'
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
