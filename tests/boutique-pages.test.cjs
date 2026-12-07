/**
 * Tests de chargement des pages Atelier SIGNAL (jsdom).
 * Vérifie que chaque page se charge sans erreur JavaScript et que le
 * catalogue / le panier / le back-office s’initialisent correctement.
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const RACINE = path.resolve(__dirname, '..');

let JSDOM;
try {
  JSDOM = require('jsdom').JSDOM;
} catch (_) {
  JSDOM = null;
}

function demarrerServeur() {
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'signal-pages-'));
  const port = 4700 + Math.floor(Math.random() * 200);
  const processus = spawn(process.execPath, [path.join(RACINE, 'boutique', 'serveur', 'serveur.js')], {
    env: Object.assign({}, process.env, {
      PORT: String(port),
      HOST: '127.0.0.1',
      ADMIN_TOKEN: 'jeton-pages',
      SIGNAL_DATA_DIR: dossier,
      URL_PUBLIQUE: ''
    }),
    stdio: ['ignore', 'pipe', 'pipe']
  });
  return new Promise((resolve, reject) => {
    const minuteur = setTimeout(() => reject(new Error('serveur de pages non démarré')), 8000);
    processus.stdout.on('data', (bloc) => {
      if (String(bloc).includes('serveur démarré')) {
        clearTimeout(minuteur);
        resolve({ base: 'http://127.0.0.1:' + port, processus, dossier });
      }
    });
    processus.stderr.on('data', (bloc) => process.stderr.write(bloc));
    processus.on('exit', (code) => { clearTimeout(minuteur); reject(new Error('serveur arrêté : ' + code)); });
  });
}

/** Charge une page avec jsdom et renvoie la fenêtre + les erreurs JS. */
function chargerPage(base, chemin) {
  return new Promise((resolve, reject) => {
    const erreurs = [];
    const dom = new JSDOM('', { url: base + chemin, runScripts: 'outside-only' });
    // On télécharge le HTML puis on rejoue les scripts comme le ferait un navigateur.
    fetch(base + chemin).then((r) => r.text()).then((html) => {
      dom.window.document.write(html);
      dom.window.document.close();
      dom.window.addEventListener('error', (e) => erreurs.push(e.message || String(e.error)));
      dom.window.fetch = (url, options) => fetch(new URL(url, base + chemin), options);
      const scripts = Array.from(dom.window.document.querySelectorAll('script[src]')).map((s) => s.getAttribute('src'));
      let chaine = Promise.resolve();
      scripts.forEach((src) => {
        chaine = chaine.then(() => fetch(new URL(src, base + chemin)).then((r) => r.text()).then((code) => {
          const script = dom.window.document.createElement('script');
          script.textContent = code;
          try {
            dom.window.eval(code);
          } catch (e) {
            erreurs.push(src + ' : ' + e.message);
          }
          return script;
        }));
      });
      chaine.then(() => setTimeout(() => resolve({ dom, erreurs }), 120)).catch(reject);
    }).catch(reject);
  });
}

test('pages : chacune se charge sans erreur JavaScript', { skip: !JSDOM && 'jsdom absent (npm ci)' }, async (t) => {
  const serveur = await demarrerServeur();
  t.after(() => {
    serveur.processus.kill('SIGKILL');
    fs.rmSync(serveur.dossier, { recursive: true, force: true });
  });

  const pages = ['/', '/boutique.html', '/commander.html', '/shopify.html', '/confidentialite.html', '/admin.html', '/suivi.html'];
  for (const page of pages) {
    const { dom, erreurs } = await chargerPage(serveur.base, page);
    const titre = dom.window.document.title;
    assert.ok(titre && titre.length > 3, 'titre manquant sur ' + page);
    assert.deepEqual(erreurs, [], 'erreurs JavaScript sur ' + page + ' : ' + erreurs.join(' | '));
    dom.window.close();
  }
});

test('pages : le catalogue et le configurateur s’initialisent', { skip: !JSDOM && 'jsdom absent (npm ci)' }, async (t) => {
  const serveur = await demarrerServeur();
  t.after(() => {
    serveur.processus.kill('SIGKILL');
    fs.rmSync(serveur.dossier, { recursive: true, force: true });
  });

  const { dom } = await chargerPage(serveur.base, '/');
  const doc = dom.window.document;
  const cartes = doc.querySelectorAll('#grille-catalogue .carte-produit');
  assert.equal(cartes.length, 18, 'les 18 supports doivent être affichés');
  assert.ok(doc.querySelector('#lignes-devis').textContent.includes('Votre devis est vide'));
  const optionsZone = doc.querySelectorAll('#zone-livraison option');
  assert.equal(optionsZone.length, 4, 'quatre zones de livraison');
  assert.equal(doc.querySelector('#recap-devis').textContent.trim().length > 0, true);
  dom.window.close();
});

test('pages : la vitrine affiche les variantes et accepte un ajout au panier', { skip: !JSDOM && 'jsdom absent (npm ci)' }, async (t) => {
  const serveur = await demarrerServeur();
  t.after(() => {
    serveur.processus.kill('SIGKILL');
    fs.rmSync(serveur.dossier, { recursive: true, force: true });
  });

  const { dom } = await chargerPage(serveur.base, '/boutique.html');
  const doc = dom.window.document;
  const cartes = doc.querySelectorAll('#grille-boutique .carte-produit');
  assert.equal(cartes.length, 18);
  const bouton = doc.querySelector('[data-ajouter]');
  assert.ok(bouton, 'un bouton d’ajout doit exister');
  bouton.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
  assert.equal(doc.querySelector('#panier-compte').textContent, '1');
  assert.ok(doc.querySelector('#panier-lignes').textContent.length > 10);
  dom.window.close();
});
