import re,os,glob,json,subprocess
for f in sorted(glob.glob('**/*.html',recursive=True)):
    s=open(f,encoding='utf-8').read(); h=re.sub(r'<script.*?</script>','',s,flags=re.S); p=[]
    t=re.search(r'<title>(.*?)</title>',s,re.S); d=re.search(r'name="description"[^>]*content="([^"]*)"|content="([^"]*)"[^>]*name="description"',s)
    t=len(t[1]) if t else 0; d=len(d[1] or d[2]) if d else 0
    if not 20<=t<=65:p.append(f'titre={t}')
    if not 70<=d<=165:p.append(f'desc={d}')
    if 'noindex' in s:p=[]
    n=1 if 'noindex' in s else len(re.findall(r'<h1[\s>]',h))
    if n!=1:p.append(f'h1={n}')
    for k,x in [('canonical','rel="canonical"'),('og:image','og:image'),('lang','lang="fr"'),('viewport','name="viewport"'),('ld','ld+json')]:
        if x not in s and 'noindex' not in s:p.append(k)
    for m in re.findall(r'<img[^>]*>',h):
        if 'alt=' not in m:p.append('img sans alt')
        if 'width=' not in m:p.append('img sans taille')
    for u in re.findall(r'(?:href|src)="([^"]*)"',h):
        if u=='#':p.append('lien#');continue
        if re.match(r'(https?:|mailto:|tel:|data:|#|//)',u):continue
        c=u.split('#')[0].split('?')[0]
        q=c.lstrip('/') if c.startswith('/') else os.path.normpath(os.path.join(os.path.dirname(f),c))
        if c not in ('','/') and not os.path.exists(q):p.append('cassé:'+u)
    for j in re.findall(r'ld\+json">(.*?)</script>',s,re.S):
        try:json.loads(j)
        except Exception:p.append('ld invalide')
    ids=re.findall(r'\sid="([^"]+)"',h)
    if len(ids)!=len(set(ids)):p.append('id doublé')
    print(f,{x:p.count(x) for x in p} or 'ok')
for f in glob.glob('js/*.js')+['sw.js']:
    r=subprocess.run(['node','--check',f],capture_output=True,text=True)
    if r.returncode:print(f,r.stderr[:200])
big=[(f,os.path.getsize(f)//1024) for f in glob.glob('img/**/*',recursive=True) if os.path.isfile(f) and os.path.getsize(f)>200000]
print(big)
