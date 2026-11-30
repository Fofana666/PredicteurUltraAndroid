#!/usr/bin/env python3
"""Transport borné du seul APK public via GitHub Checks (stockage artifacts inaccessible).
Aucun keystore ni secret n'est lu. Le binaire reste aussi dans l'artifact normal.
Les annotations GitHub tronquent à 4096 caractères : fragments de 4000 maximum,
9 par étape, 5 étapes, moins de 50 annotations par job.
"""
import base64
import hashlib
import json
import os
from pathlib import Path
import sys


def fragments(data):
    if len(data) > 135000:
        raise ValueError('APK trop grand pour ce transport : utiliser les artifacts.')
    encoded = base64.b64encode(data).decode('ascii')
    return [encoded[i:i+4000] for i in range(0, len(encoded), 4000)]


def main():
    if sys.argv[1:] == ['--self-test']:
        original = bytes(range(256)) * 500
        parts = fragments(original)
        assert all(len(part) <= 4000 for part in parts)
        assert len(parts) <= 45
        assert base64.b64decode(''.join(parts), validate=True) == original
        try:
            fragments(bytes(135001))
        except ValueError:
            pass
        else:
            raise AssertionError('Limite de taille absente')
        print('Transport APK : auto-test réussi')
        return
    group = int(sys.argv[1])
    if group not in range(5):
        raise ValueError('Groupe invalide')
    data = Path('livraison-apk/Revision-INFAS-test-0.12.0.apk').read_bytes()
    parts = fragments(data)
    if group == 0:
        metadata = {'sha256': hashlib.sha256(data).hexdigest(), 'size': len(data),
            'parts': len(parts), 'commit': os.environ['GITHUB_SHA'],
            'signature': Path('livraison-apk/SIGNATURE-TEST.txt').read_text()}
        text = json.dumps(metadata)
        if len(text) > 4000:
            raise ValueError('Métadonnées trop longues')
        print('::notice title=APK_EXPORT_META::' + text)
    for index in range(group * 9, min((group + 1) * 9, len(parts))):
        print(f'::notice title=APK_EXPORT_DATA_{index+1:04d}::' + parts[index])


if __name__ == '__main__':
    main()
