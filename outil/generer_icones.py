#!/usr/bin/env python3
"""Génère les icônes PWA depuis le nouveau visuel infirmière (dépendance : Pillow).
Usage : python outil/generer_icones.py depuis n'importe quel dossier.
"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
source = Image.open(ROOT / 'img/splash-infirmiere.png').convert('RGB')
# Portrait cadré sur le haut du corps, lisible à petite taille.
side = min(source.size)
portrait = source.crop(((source.width - side) // 2, 0, (source.width + side) // 2, side))
icons = ROOT / 'icons'
icons.mkdir(exist_ok=True)
for size, name, legacy in [
    (192, 'infirmiere-192-v2.png', 'icon-192.png'),
    (512, 'infirmiere-512-v2.png', 'icon-512.png'),
    (180, 'infirmiere-apple-v2.png', 'apple-touch-icon.png'),
]:
    image = portrait.resize((size, size), Image.Resampling.LANCZOS)
    for filename in (name, legacy):
        image.save(icons / filename, optimize=True)

# Le portrait entier tient dans la zone sûre centrale d'une icône Android masquable.
# Pas de coins arrondis transparents : le système applique son propre masque.
maskable = Image.new('RGB', (512, 512), '#F2EFE4')
maskable.paste(portrait.resize((288, 288), Image.Resampling.LANCZOS), (112, 112))
for filename in ('infirmiere-maskable-512-v2.png', 'icon-maskable-512.png'):
    maskable.save(icons / filename, optimize=True)
print('Icônes Android, iPhone et notifications régénérées.')

# Aperçu de partage WhatsApp : nouveau chemin pour les caches sociaux, ancien
# chemin actualisé aussi pour les clients qui référencent encore partage.jpg.
share = portrait.resize((630, 630), Image.Resampling.LANCZOS)
for filename in ('partage-infirmiere-v2.jpg', 'partage.jpg'):
    share.save(ROOT / filename, quality=92, optimize=True)
