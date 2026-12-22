// Vérifie les règles de la base avec l'émulateur officiel de Firestore, par la même interface que le site.
// firebase emulators:exec --only firestore --project demo-rue --config firebase-essai.json "node essais/regles.mjs"
const NOM = 'projects/demo-rue/databases/(default)/documents', RACINE = 'http://127.0.0.1:8080/v1/' + NOM, b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url'), t = Math.floor(Date.now() / 1000);
const jeton = uid => b64({ alg: 'none', typ: 'JWT' }) + '.' + b64({ iss: 'https://securetoken.google.com/demo-rue', aud: 'demo-rue', sub: uid, user_id: uid, iat: t, auth_time: t, exp: t + 3600, firebase: { sign_in_provider: 'password', identities: {} } }) + '.';
const coder = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? Number.isSafeInteger(v) ? { integerValue: String(v) } : { doubleValue: v } : typeof v === 'boolean' ? { booleanValue: v } : { stringValue: String(v) }]));
async function appel(qui, methode, suite, envoi) {
  const r = await fetch(RACINE + suite, { method: methode, headers: { ...(qui && { Authorization: 'Bearer ' + jeton(qui) }), ...(envoi && { 'content-type': 'application/json' }) }, ...(envoi && { body: JSON.stringify(envoi) }) });
  const j = await r.json().catch(() => ({})); return { c: r.status, s: j.error?.status || '', j, v: j.writeResults?.[0].updateTime || j.updateTime };
}
/** Comme doc(...).set dans liaison.js : garde = version remplacée, null = ne doit pas exister, rien = dans tous les cas. */
const poser = (qui, chemin, o, garde) => appel(qui, 'POST', ':commit', { writes: [{ update: { name: NOM + '/' + chemin, fields: coder(o) }, ...(garde !== undefined && { currentDocument: garde ? { updateTime: garde } : { exists: false } }) }] });
const lire = (qui, chemin) => appel(qui, 'GET', '/' + chemin), oter = (qui, chemin) => appel(qui, 'DELETE', '/' + chemin);
let n = 0, rates = 0; const dit = (nom, ok, r) => { n++; if (!ok) rates++; console.log((ok ? 'ok    ' : 'RATE  ') + nom, ok ? '' : JSON.stringify(r).slice(0, 300)); };
const moi = 'data/users/moi/', J = { pseudo: 'Nathan', avatar: 'a3', cree: Date.now(), maj: Date.now() }, P = { maj: Date.now(), json: '{"v":3,"argent":1000}' };
let r = await lire('moi', moi + 'partie0'); dit('lire ce qui n\'existe pas : 404', r.c === 404, r);
r = await poser('moi', moi + 'joueur', J); dit('créer son joueur', r.c === 200 && !!r.v, r);
r = await lire('moi', moi + 'joueur'); dit('relire son joueur', r.c === 200 && r.j.fields.pseudo.stringValue === 'Nathan' && r.j.fields.cree.integerValue === String(J.cree), r);
r = await poser('moi', moi + 'joueur', { ...J, pseudo: 'Nat' }); dit('changer de pseudo', r.c === 200, r);
r = await poser('moi', moi + 'joueur', { ...J, admin: true }); dit('champ en plus : refusé', r.c === 403, r);
r = await poser('moi', moi + 'joueur', { ...J, pseudo: 'x'.repeat(41) }); dit('pseudo trop long : refusé', r.c === 403, r);
r = await poser('moi', moi + 'partie0', P, null); const v1 = r.v; dit('créer sa partie', r.c === 200 && !!v1, r);
r = await lire('moi', moi + 'partie0'); dit('même version à la lecture', r.v === v1, r);
r = await poser('moi', moi + 'partie0', P, null); dit('la créer deux fois : 409', r.c === 409, r);
r = await poser('moi', moi + 'partie0', { ...P, maj: P.maj + 1 }, v1); const v2 = r.v; dit('la mettre à jour avec la bonne version', r.c === 200 && !!v2 && v2 !== v1, r);
r = await poser('moi', moi + 'partie0', P, v1); dit('avec une vieille version : FAILED_PRECONDITION', r.s === 'FAILED_PRECONDITION', r);
r = await lire('moi', moi + 'partie0?mask.fieldPaths=maj'); dit('lire la version seule', r.c === 200 && r.v === v2 && !r.j.fields.json && r.j.fields.maj.integerValue === String(P.maj + 1), r);
r = await poser('moi', moi + 'partie0', { maj: P.maj + 2, json: '' }, v2); dit('l\'effacer en gardant la trace', r.c === 200, r);
r = await poser('moi', moi + 'partie1', P, v2); dit('mettre à jour ce qui n\'existe plus : conflit', r.c === 404 || r.c === 409 || r.s === 'FAILED_PRECONDITION', r);
r = await poser('moi', moi + 'partie1', { ...P, json: 'x'.repeat(399999) }, null); dit('partie très lourde : acceptée', r.c === 200, r);
r = await poser('moi', moi + 'partie2', { ...P, json: 'x'.repeat(400000) }, null); dit('trop lourde : refusée', r.c === 403, r);
r = await poser('moi', moi + 'autre-jeu-partie2', P, null); dit('partie d\'un autre jeu', r.c === 200, r);
r = await poser('moi', moi + 'partie3', P, null); dit('quatrième partie : refusée', r.c === 403, r);
r = await poser('moi', moi + 'nimporte', P, null); dit('document inconnu : refusé', r.c === 403, r);
r = await poser('moi', moi + 'partie0', { ...P, vol: 1 }); dit('partie avec un champ en plus : refusée', r.c === 403, r);
for (const [nom, f] of [['lire', q => lire(q, moi + 'partie0')], ['écrire', q => poser(q, moi + 'partie0', P)], ['créer', q => poser(q, moi + 'partie2', P, null)], ['supprimer', q => oter(q, moi + 'partie0')]]) { r = await f('voisin'); dit('un autre joueur, ' + nom + ' : refusé', r.c === 403, r); r = await f(null); dit('sans compte, ' + nom + ' : refusé', r.c === 403 || r.c === 401, r); }
r = await lire('voisin', 'data/users/moi'); dit('un autre joueur, toute la liste : refusé', r.c === 403, r);
r = await poser('moi', 'ailleurs/x', P); dit('ailleurs dans la base : refusé', r.c === 403, r);
r = await poser('moi', 'data/users', P); dit('au-dessus des joueurs : refusé', r.c === 403, r);
r = await poser('moi', moi + 'partie0/sous/x', P); dit('en dessous d\'une partie : refusé', r.c === 403, r);
r = await oter('moi', moi + 'partie0'); dit('supprimer sa partie', r.c === 200, r); r = await oter('moi', moi + 'partie0'); dit('la supprimer deux fois : sans erreur', r.c === 200, r); r = await oter('moi', moi + 'joueur'); dit('supprimer son joueur', r.c === 200, r); r = await lire('moi', moi + 'joueur'); dit('il n\'en reste rien', r.c === 404, r);
console.log(n + ' essais, ' + rates + ' raté(s)'); process.exit(rates ? 1 : 0);
