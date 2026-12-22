"""Range une partie dans un compte, seulement si la place est libre. Lit la partie sur l'entrée. python3 ranger.py compte place empreinte"""
import sys, json, hashlib, subprocess, urllib.request, urllib.error
uid, place, attendu = sys.argv[1:4]; s = sys.stdin.buffer.read().decode('utf8'); assert hashlib.sha256(s.encode()).hexdigest() == attendu, 'colis abîmé'
jeton = subprocess.check_output(['gcloud', 'auth', 'print-access-token'], text=True).strip(); N = 'projects/rue-des-jeux/databases/(default)/documents'
def appel(methode, suite, corps=None):
    q = urllib.request.Request('https://firestore.googleapis.com/v1/' + N + suite, method=methode, data=json.dumps(corps).encode() if corps else None, headers={'Authorization': 'Bearer ' + jeton, 'Content-Type': 'application/json'})
    try: return json.load(urllib.request.urlopen(q))
    except urllib.error.HTTPError as e: sys.exit('refus ' + str(e.code) + ' ' + e.read().decode()[:300])
chemin = f'/data/users/{uid}/partie{place}'
r = appel('POST', ':commit', {'writes': [{'update': {'name': N + chemin, 'fields': {'maj': {'integerValue': str(json.loads(s)['maj'])}, 'json': {'stringValue': s}}}, 'currentDocument': {'exists': False}}]})
print('écrit', r['writeResults'][0]['updateTime']); d = appel('GET', chemin); f = d['fields']; print('relu, identique :', hashlib.sha256(f['json']['stringValue'].encode()).hexdigest() == attendu, sorted(f), f['maj'], d['updateTime'])
