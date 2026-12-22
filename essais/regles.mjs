// Vérifie les règles de la base avec l'émulateur officiel de Firestore, par la même interface que le site.
// firebase emulators:exec --only firestore --project demo-rue --config firebase-essai.json "node essais/regles.mjs"
const RACINE = 'http://127.0.0.1:8080/v1/projects/demo-rue/databases/(default)/documents/', b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url'), t = Math.floor(Date.now() / 1000);
const jeton = uid => b64({ alg: 'none', typ: 'JWT' }) + '.' + b64({ iss: 'https://securetoken.google.com/demo-rue', aud: 'demo-rue', sub: uid, user_id: uid, iat: t, auth_time: t, exp: t + 3600, firebase: { sign_in_provider: 'password', identities: {} } }) + '.';
const coder = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? Number.isSafeInteger(v) ? { integerValue: String(v) } : { doubleValue: v } : typeof v === 'boolean' ? { booleanValue: v } : { stringValue: String(v) }]));
async function appel(qui, methode, chemin, q = '', o) {
  const r = await fetch(RACINE + chemin + (q && '?' + q), { method: methode, headers: { ...(qui && { Authorization: 'Bearer ' + jeton(qui) }), ...(o && { 'content-type': 'application/json' }) }, ...(o && { body: JSON.stringify({ fields: coder(o) }) }) });
  const j = await r.json().catch(() => ({})); return { c: r.status, s: j.error?.status || '', j };
}
let n = 0, rates = 0; const dit = (nom, ok, r) => { n++; if (!ok) rates++; console.log((ok ? 'ok    ' : 'RATE  ') + nom, ok ? '' : JSON.stringify(r).slice(0, 300)); };
const M = 'mask.fieldPaths=maj', NEUF = 'currentDocument.exists=false&' + M, garde = v => 'currentDocument.updateTime=' + encodeURIComponent(v) + '&' + M, moi = 'data/users/moi/', J = { pseudo: 'Nathan', avatar: 'a3', cree: Date.now(), maj: Date.now() }, P = { maj: Date.now(), json: '{"v":3,"argent":1000}' };
let r = await appel('moi', 'GET', moi + 'partie0'); dit('lire ce qui n\'existe pas : 404', r.c === 404, r);
r = await appel('moi', 'PATCH', moi + 'joueur', NEUF, J); dit('créer son joueur', r.c === 200 && !!r.j.updateTime && Object.keys(r.j.fields || {}).join() === 'maj', r);
r = await appel('moi', 'GET', moi + 'joueur'); dit('relire son joueur', r.c === 200 && r.j.fields.pseudo.stringValue === 'Nathan' && r.j.fields.cree.integerValue === String(J.cree), r);
r = await appel('moi', 'PATCH', moi + 'joueur', M, { ...J, pseudo: 'Nat' }); dit('changer de pseudo', r.c === 200, r);
r = await appel('moi', 'PATCH', moi + 'joueur', M, { ...J, admin: true }); dit('champ en plus : refusé', r.c === 403, r);
r = await appel('moi', 'PATCH', moi + 'joueur', M, { ...J, pseudo: 'x'.repeat(41) }); dit('pseudo trop long : refusé', r.c === 403, r);
r = await appel('moi', 'PATCH', moi + 'partie0', NEUF, P); const v1 = r.j.updateTime; dit('créer sa partie', r.c === 200 && !!v1, r);
r = await appel('moi', 'PATCH', moi + 'partie0', NEUF, P); dit('la créer deux fois : 409', r.c === 409, r);
r = await appel('moi', 'PATCH', moi + 'partie0', garde(v1), { ...P, maj: P.maj + 1 }); const v2 = r.j.updateTime; dit('la mettre à jour avec la bonne version', r.c === 200 && v2 !== v1, r);
r = await appel('moi', 'PATCH', moi + 'partie0', garde(v1), P); dit('avec une vieille version : FAILED_PRECONDITION', r.s === 'FAILED_PRECONDITION', r);
r = await appel('moi', 'GET', moi + 'partie0', M); dit('lire la version seule', r.c === 200 && r.j.updateTime === v2 && !r.j.fields.json, r);
r = await appel('moi', 'PATCH', moi + 'partie0', garde(v2), { maj: P.maj + 2, json: '' }); dit('l\'effacer en gardant la trace', r.c === 200, r);
r = await appel('moi', 'PATCH', moi + 'partie1', NEUF, { ...P, json: 'x'.repeat(399999) }); dit('partie très lourde : acceptée', r.c === 200, r);
r = await appel('moi', 'PATCH', moi + 'partie2', NEUF, { ...P, json: 'x'.repeat(400000) }); dit('trop lourde : refusée', r.c === 403, r);
r = await appel('moi', 'PATCH', moi + 'autre-jeu-partie2', NEUF, P); dit('partie d\'un autre jeu', r.c === 200, r);
r = await appel('moi', 'PATCH', moi + 'partie3', NEUF, P); dit('quatrième partie : refusée', r.c === 403, r);
r = await appel('moi', 'PATCH', moi + 'nimporte', NEUF, P); dit('document inconnu : refusé', r.c === 403, r);
r = await appel('moi', 'PATCH', moi + 'partie0', M, { ...P, vol: 1 }); dit('partie avec un champ en plus : refusée', r.c === 403, r);
for (const [m, q, o] of [['GET', ''], ['PATCH', M, P], ['DELETE', '']]) { r = await appel('voisin', m, moi + 'partie0', q, o); dit('un autre joueur, ' + m + ' : refusé', r.c === 403, r); r = await appel(null, m, moi + 'partie0', q, o); dit('sans compte, ' + m + ' : refusé', r.c === 403 || r.c === 401, r); }
r = await appel('voisin', 'GET', 'data/users/moi'); dit('un autre joueur, toute la liste : refusé', r.c === 403, r);
r = await appel('moi', 'PATCH', 'ailleurs/x', '', P); dit('ailleurs dans la base : refusé', r.c === 403, r);
r = await appel('moi', 'PATCH', 'data/users', '', P); dit('au-dessus des joueurs : refusé', r.c === 403, r);
r = await appel('moi', 'PATCH', moi + 'partie0/sous/x', '', P); dit('en dessous d\'une partie : refusé', r.c === 403, r);
r = await appel('moi', 'DELETE', moi + 'partie0'); dit('supprimer sa partie', r.c === 200, r); r = await appel('moi', 'DELETE', moi + 'joueur'); dit('supprimer son joueur', r.c === 200, r); r = await appel('moi', 'GET', moi + 'joueur'); dit('il n\'en reste rien', r.c === 404, r);
console.log(n + ' essais, ' + rates + ' raté(s)'); process.exit(rates ? 1 : 0);
