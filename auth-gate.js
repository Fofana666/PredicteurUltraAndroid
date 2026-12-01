/* Connexion obligatoire. Les comptes, mots de passe et codes sont validés par Supabase.
   Ce verrou d'interface ne rend PAS privés les fichiers statiques de GitHub Pages. */
(function (global) {
  'use strict';
  const gmail = value => /^[a-z0-9]+(?:[a-z0-9._+\-]*[a-z0-9])?@gmail\.com$/i.test(String(value || '').trim());
  const confirmed = user => !!(user && !user.is_anonymous && gmail(user.email) && user.email_confirmed_at);
  // Export sans DOM pour les tests unitaires.
  if (typeof module !== 'undefined' && module.exports) { module.exports = {gmail, confirmed}; return; }
  const config = global.RI_AUTH_CONFIG;
  const rememberSession = config?.rememberSession !== false;
  let session = null, verified = false, mode = 'login', email = '', busy = false;
  let retryAt = 0, refreshTimer, generation = 0, recovery = null, refreshFlight = null;
  const waiters = new Set();
  const root = document.createElement('main');
  root.id = 'ri-auth';
  root.setAttribute('aria-label', 'Connexion à Révision INFAS');
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const locked = () => { document.documentElement.classList.add('ri-auth-locked'); root.hidden = false; };
  function notify() { global.dispatchEvent(new CustomEvent('ri-auth-session', {detail: {session}})); }
  function clearStored() {
    try { localStorage.removeItem(config.sessionKey); localStorage.removeItem('ri_cloud_statut'); } catch (_) {}
  }
  // Travail hors ligne : une « passe » locale (aucun jeton, aucun mot de passe)
  // mémorise qu'une connexion vérifiée par le serveur a déjà eu lieu sur cet
  // appareil. Elle ne prouve rien auprès du serveur : les services cloud restent
  // indisponibles tant qu'Internet ne revient pas.
  const PASS = 'ri_offline_pass_v1';
  function lirePasse() {
    try {
      const p = JSON.parse(localStorage.getItem(PASS) || 'null');
      return p && typeof p.uid === 'string' && p.uid.length >= 8 && p.uid.length <= 64
        && typeof p.email === 'string' && p.email.includes('@') && typeof p.at === 'number' ? p : null;
    } catch (_) { return null; }
  }
  function garderPasse(user) {
    try { localStorage.setItem(PASS, JSON.stringify({v:1, uid:user.id, email:user.email, at:Date.now()})); } catch (_) {}
  }
  function jetterPasse() { try { localStorage.removeItem(PASS); } catch (_) {} }
  const horsLigne = () => navigator.onLine === false;
  function lock(message = '') {
    generation++; clearTimeout(refreshTimer); session = null; verified = false; recovery = null;
    clearStored(); jetterPasse(); locked(); mode = 'login'; draw(message); notify();
  }
  function allowed() { return !!(verified && session && session.expires_at * 1000 > Date.now()); }
  function show() { if (!allowed()) { locked(); if (!root.childElementCount) draw(); } }
  function status(message, error = false) {
    const el = root.querySelector('#ria-status');
    if (el) { el.textContent = message; el.setAttribute('role', error ? 'alert' : 'status'); }
  }
  async function request(path, body, token, method) {
    if (!config || !config.url || !config.key) throw new Error('Configuration de connexion manquante. Contacte l’administrateur.');
    if (navigator.onLine === false) throw new Error('Connecte-toi à Internet pour vérifier ton compte.');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), config.timeoutMs);
    try {
      const headers = {apikey: config.key, 'Content-Type': 'application/json'};
      if (token) headers.Authorization = 'Bearer ' + token;
      const response = await fetch(config.url + '/auth/v1/' + path, {
        method: method || (body ? 'POST' : 'GET'), headers,
        body: body ? JSON.stringify(body) : undefined, signal: controller.signal, cache: 'no-store'
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const error = new Error(data.code || data.error_code || data.msg || data.message || data.error_description || 'auth_error');
        error.status = response.status; throw error;
      }
      return data;
    } catch (error) {
      if (error.name === 'AbortError') throw new Error('Le serveur ne répond pas. Réessaie dans un instant.');
      if (error.name === 'TypeError') throw new Error('Connexion impossible. Vérifie Internet puis réessaie.');
      throw error;
    } finally { clearTimeout(timeout); }
  }
  function explain(error) {
    const m = String(error.message || '');
    if (error.status === 429 || /rate_limit|too many|security purposes/i.test(m)) return 'Trop de tentatives. Attends quelques minutes avant de réessayer.';
    if (/invalid_credentials|Invalid login credentials/i.test(m)) return 'Adresse Gmail ou mot de passe incorrect.';
    if (/otp_expired|otp_disabled|Token has expired|invalid.*token/i.test(m)) return 'Code incorrect ou expiré. Vérifie-le ou demande un nouveau code.';
    if (/user_already_exists|already.*registered/i.test(m)) return 'Ce compte existe déjà. Choisis « Se connecter ».';
    if (/email_not_confirmed|Email not confirmed/i.test(m)) return 'Cette adresse n’est pas encore vérifiée. Choisis « Vérifier mon adresse » pour recevoir un code.';
    if (/weak_password|Password should/i.test(m)) return 'Choisis un mot de passe plus solide (au moins 8 caractères).';
    if (/email.*send|smtp|unexpected_failure|over_email_send_rate_limit/i.test(m)) return 'L’envoi du code est indisponible. Réessaie plus tard ou contacte Fofana Mohamed.';
    if (error.status >= 500 || error.status === 402) return 'Le service de connexion est indisponible. Réessaie plus tard ou contacte Fofana Mohamed.';
    if (error.status) return 'Impossible de valider cette demande. Vérifie les informations ou réessaie plus tard.';
    return m || 'Une erreur est survenue. Réessaie.';
  }
  function checkEmail(value) {
    const result = String(value || '').trim().toLowerCase();
    if (!gmail(result)) throw new Error('Utilise uniquement une adresse se terminant exactement par @gmail.com.');
    return result;
  }
  function password(value) {
    if (value.length < 8) throw new Error('Le mot de passe doit contenir au moins 8 caractères.');
    return value;
  }
  async function validate(candidate) {
    if (!candidate || !candidate.access_token || !candidate.refresh_token) throw new Error('Session non valide. Reconnecte-toi.');
    const user = await request('user', null, candidate.access_token);
    if (!confirmed(user)) throw new Error('Un compte Gmail confirmé est obligatoire. Vérifie ton adresse avant de continuer.');
    return {...candidate, email: user.email, user, expires_at: candidate.expires_at || Math.floor(Date.now()/1000) + (candidate.expires_in || 3600)};
  }
  function accept(candidate) {
    generation++; session = candidate; verified = true; recovery = null;
    // Aucun mot de passe ni code n’est enregistré dans le navigateur.
    if (rememberSession) { try { localStorage.setItem(config.sessionKey, JSON.stringify(session)); } catch (_) {} }
    else clearStored();
    // Autorise les ouvertures ultérieures hors ligne (passe locale, sans jeton).
    garderPasse(candidate.user);
    // Le formulaire masqué ne doit pas conserver le mot de passe saisi dans le DOM.
    root.querySelectorAll('input[type=password], #ria-code').forEach(input => { input.value = ''; });
    root.hidden = true; document.documentElement.classList.remove('ri-auth-locked');
    schedule(); notify(); for (const callback of waiters) callback(); waiters.clear();
  }
  // Ouverture hors ligne : session locale minimale sans jeton réseau. Le serveur
  // n'a validé ce compte qu'au moment de la connexion enregistrée par la passe.
  function ouvrirHorsLigne(p) {
    generation++;
    session = {user:{id:p.uid, email:p.email, email_confirmed_at:'hors-ligne'}, offline:true,
      expires_at:Math.floor(Date.now()/1000) + 86400, access_token:'', refresh_token:''};
    verified = true; recovery = null;
    root.hidden = true; document.documentElement.classList.remove('ri-auth-locked');
    notify(); for (const callback of waiters) callback(); waiters.clear(); schedule();
  }
  function schedule() {
    if (session && session.offline) return;
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => getSession(), Math.max(1000, session.expires_at * 1000 - Date.now() - 60000));
  }
  async function restore(candidate) {
    const ticket = ++generation;
    verified = false; locked(); status('Vérification de ta connexion…');
    try {
      if (!candidate) throw new Error('');
      if (!candidate.expires_at || candidate.expires_at * 1000 - Date.now() < 60000) {
        candidate = await request('token?grant_type=refresh_token', {refresh_token: candidate.refresh_token});
      }
      const checked = await validate(candidate);
      if (ticket === generation) accept(checked);
    } catch (error) {
      if (ticket !== generation) return;
      if (horsLigne()) {
        const p = lirePasse();
        if (p) { ouvrirHorsLigne(p); return; }
        lock('Connecte-toi une première fois avec Internet pour ouvrir ton compte, puis l’application fonctionnera aussi hors ligne.');
        return;
      }
      lock(candidate ? explain(error) : '');
    }
  }
  async function getSession() {
    if (refreshFlight) { await refreshFlight; return allowed() ? session : null; }
    if (!verified || !session) return null;
    if (session.offline) return session;
    if (session.expires_at * 1000 - Date.now() < 60000) {
      refreshFlight = restore(session);
      try { await refreshFlight; } finally { refreshFlight = null; }
    }
    return allowed() ? session : null;
  }
  const field = (label, type, id, autocomplete, extra = '') => `<label for="${id}">${label}</label><input id="${id}" name="${id}" type="${type}" autocomplete="${autocomplete}" required ${extra}>`;
  function draw(message = '') {
    const otp = mode === 'verify' || mode === 'recovery-code';
    const signup = mode === 'signup', reset = mode === 'reset-password';
    const emailOnly = mode === 'resend' || mode === 'forgot';
    const titles = {login:'Bienvenue', signup:'Créer mon compte', verify:'Vérifier mon adresse', resend:'Recevoir un nouveau code', forgot:'Mot de passe oublié', 'recovery-code':'Vérifier le code de récupération', 'reset-password':'Nouveau mot de passe'};
    const actions = {login:'Se connecter', signup:'Recevoir mon code', verify:'Valider mon code', resend:'Envoyer le code', forgot:'Envoyer un code de récupération', 'recovery-code':'Vérifier le code', 'reset-password':'Enregistrer et accéder à l’application'};
    root.innerHTML = `<section class="ria-card"><a class="ria-brand" href="#" aria-label="Révision INFAS">✚ RÉVISION INFAS</a><p class="ria-owner">Fofana Mohamed</p><h1>${titles[mode]}</h1>
      <p class="ria-intro">${otp ? 'Saisis le code envoyé à <strong>' + escape(email) + '</strong>. Vérifie aussi les spams.' : reset ? 'Choisis un nouveau mot de passe pour ton compte.' : 'Connecte-toi avec ton adresse Gmail vérifiée pour accéder à l’application. Première visite ? Choisis « Créer un compte » pour définir ton mot de passe et recevoir ton code numérique.'}</p>
      <form id="ria-form">${!otp && !reset ? field('Adresse Gmail','email','ria-email','email',`value="${escape(email)}" placeholder="exemple@gmail.com" maxlength="254" inputmode="email" autocapitalize="none" spellcheck="false"`) : ''}
      ${(!otp && !emailOnly) ? field(reset ? 'Nouveau mot de passe' : 'Mot de passe','password','ria-password', signup || reset ? 'new-password' : 'current-password',`${signup || reset ? 'minlength="8"' : ''} maxlength="128"`) : ''}
      ${signup || reset ? field('Confirmer le mot de passe','password','ria-confirm','new-password','minlength="8" maxlength="128"') : ''}
      ${otp ? field('Code reçu par e-mail','text','ria-code','one-time-code','inputmode="numeric" pattern="[0-9]{6,10}" minlength="6" maxlength="10" placeholder="Code de vérification"') : ''}
      <p id="ria-status" role="status" aria-live="polite" tabindex="-1">${escape(message)}</p><button class="ria-primary" type="submit">${actions[mode]}</button>
      </form><div class="ria-links">${mode === 'login' ? '<button type="button" data-mode="signup">Créer un compte</button><button type="button" data-mode="resend">Vérifier mon adresse</button><button type="button" data-mode="forgot">Mot de passe oublié ?</button>' : '<button type="button" data-mode="login">Retour à la connexion</button>'}
      ${otp ? '<button type="button" id="ria-resend">Renvoyer un code</button><button type="button" data-mode="' + (mode === 'verify' ? 'resend' : 'forgot') + '">Changer d’adresse</button>' : ''}</div>
      <p class="ria-note">Seules les adresses @gmail.com sont acceptées. Utilise un mot de passe propre à Révision INFAS, pas celui de ta messagerie Gmail. Ne partage jamais ton code.</p><a class="ria-privacy" href="${new URL('confidentialite.html', scriptUrl).href}">Confidentialité</a></section>`;
    root.querySelector('#ria-form').onsubmit = submit;
    root.querySelectorAll('[data-mode]').forEach(button => button.onclick = () => {
      if (busy) return;
      const input = root.querySelector('#ria-email'); if (input) email = input.value.trim();
      recovery = null; mode = button.dataset.mode; draw(); root.querySelector('input')?.focus();
    });
    const resend = root.querySelector('#ria-resend');
    if (resend) resend.onclick = () => run(async () => { await sendCode(mode === 'recovery-code'); draw('Si un compte correspond à cette adresse, un nouveau code a été demandé.'); });
    updateCooldown();
  }
  function updateCooldown() {
    const button = root.querySelector('#ria-resend'); if (!button) return;
    const seconds = Math.max(0, Math.ceil((retryAt - Date.now())/1000));
    button.disabled = busy || seconds > 0; button.textContent = seconds ? `Renvoyer dans ${seconds} s` : 'Renvoyer un code';
  }
  async function sendCode(recover) {
    if (Date.now() < retryAt) throw new Error('Patiente une minute avant de demander un nouveau code.');
    await request(recover ? 'recover' : 'resend', recover ? {email} : {type:'signup', email});
    retryAt = Date.now() + config.resendSeconds * 1000;
  }
  async function run(action) {
    if (busy) return; busy = true;
    root.querySelectorAll('button').forEach(button => button.disabled = true);
    status('Demande en cours…');
    try { await action(); } catch (error) { status(explain(error), true); }
    finally { busy = false; root.querySelectorAll('button').forEach(button => button.disabled = false); updateCooldown(); }
  }
  function submit(event) {
    event.preventDefault();
    return run(async () => {
      const ticket = ++generation;
      const input = id => root.querySelector('#ria-' + id)?.value || '';
      if (!['verify','recovery-code','reset-password'].includes(mode)) email = checkEmail(input('email'));
      if (mode === 'signup' || mode === 'reset-password') {
        password(input('password'));
        if (input('password') !== input('confirm')) throw new Error('Les deux mots de passe doivent être identiques.');
      }
      if (mode === 'signup') {
        const result = await request('signup', {email, password: input('password')});
        if (ticket !== generation) return;
        if (result.access_token || result.session) throw new Error('La confirmation des e-mails doit être activée par l’administrateur avant toute inscription.');
        retryAt = Date.now() + config.resendSeconds * 1000; mode = 'verify'; draw('Un code a été demandé. Consulte ta messagerie Gmail.');
      } else if (mode === 'login') {
        const result = await request('token?grant_type=password', {email, password: input('password')});
        const checked = await validate(result); if (ticket === generation) accept(checked);
      } else if (mode === 'resend' || mode === 'forgot') {
        const recover = mode === 'forgot'; await sendCode(recover); if (ticket !== generation) return; mode = recover ? 'recovery-code' : 'verify';
        draw('Si un compte correspond à cette adresse, un code a été demandé.');
      } else if (mode === 'verify' || mode === 'recovery-code') {
        const code = input('code').trim();
        if (!/^[0-9]{6,10}$/.test(code)) throw new Error('Saisis le code numérique reçu par e-mail (6 à 10 chiffres).');
        const result = await request('verify', {type: mode === 'verify' ? 'signup' : 'recovery', email, token: code});
        const checked = await validate(result);
        if (ticket !== generation) return;
        if (mode === 'recovery-code') { recovery = checked; mode = 'reset-password'; draw(); }
        else accept(checked);
      } else if (mode === 'reset-password') {
        if (!recovery) throw new Error('Recommence la récupération de ton compte.');
        await request('user', {password: input('password')}, recovery.access_token, 'PUT');
        const checked = await validate(recovery); if (ticket === generation) accept(checked);
      }
    });
  }
  const scriptUrl = document.currentScript?.src || new URL('auth-gate.js', location.href).href;
  const style = document.createElement('link'); style.rel = 'stylesheet'; style.href = new URL('auth-gate.css?v=' + encodeURIComponent(config?.styleVersion || '1'), scriptUrl).href; document.head.appendChild(style);
  document.body.prepend(root);
  global.RIAuth = {allowed, show, lock, getSession, currentSession: () => (verified || refreshFlight) ? session : null, whenVerified(callback) { if (allowed()) callback(); else waiters.add(callback); },
    async signOut() { const token = session?.access_token; lock('Tu es déconnecté.'); if (token) { try { await request('logout', {}, token); } catch (_) {} } }
  };
  locked(); draw();
  let stored = null; try { stored = JSON.parse(localStorage.getItem(config.sessionKey)); } catch (_) {}
  if (rememberSession) restore(stored);
  else {
    clearStored();
    // Hors ligne : une passe valide (connexion déjà vérifiée sur cet appareil) ouvre l'application.
    const passe = horsLigne() ? lirePasse() : null;
    if (passe) ouvrirHorsLigne(passe);
    else draw(horsLigne()
      ? 'Hors ligne : connecte-toi une première fois avec Internet pour ouvrir ton compte, puis l’application fonctionnera aussi sans connexion.'
      : 'Connexion requise à chaque nouveau chargement. Aucun compte n’est ouvert automatiquement sur cet appareil.');
  }
  setInterval(updateCooldown, 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && session) getSession(); });
  // Internet revient : la session hors ligne ne peut pas être renouvelée (aucun
  // jeton stocké) — une reconnexion explicite resynchronise le compte.
  global.addEventListener('online', () => {
    if (session && session.offline) lock('Internet est revenu. Reconnecte-toi pour synchroniser ta progression.');
  });
  global.addEventListener('storage', event => {
    if (event.key !== config.sessionKey && event.key !== null) return;
    if (!rememberSession) { if (!event.newValue) lock('Tu es déconnecté.'); return; }
    let next = null; try { next = JSON.parse(event.newValue); } catch (_) {} restore(next);
  });
  // Un retour arrière depuis le cache mémoire du navigateur ne rouvre pas le compte
  // (sauf session hors ligne déjà ouverte, qui reste l'état voulu de l'application).
  global.addEventListener('pageshow', event => {
    if (!rememberSession && event.persisted && !(session && session.offline)) lock('Reconnecte-toi pour rouvrir ton compte.');
  });
})(typeof window === 'undefined' ? globalThis : window);
