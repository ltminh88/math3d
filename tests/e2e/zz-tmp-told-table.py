# told-table.py <jsonl>…: questions too high after the first and after the last miss, per kind and frame
import json, sys, collections
for p in sys.argv[1:]:
    rows=[json.loads(l) for l in open(p) if l.strip()]
    err=collections.Counter((r['name'],r.get('error')) for r in rows if r.get('error'))
    if err: print('errors', dict(err))
    ok=[r for r in rows if not r.get('error')]
    frames=list(dict.fromkeys(r['frame'] for r in ok))
    print(p.split('/')[-1], frames, 'rows', len(ok), 'states', dict(collections.Counter(r['state'] for r in ok)))
    miss=collections.Counter(r['name'] for r in ok if r['state']=='NOT TOLD')
    if miss: print('  never told:', dict(miss))
    for lang in dict.fromkeys(r['lang'] for r in ok):
        for name in dict.fromkeys(r['name'] for r in ok):
            for st in ('wrong','told'):
                v=[]
                for f in frames:
                    g=[r for r in ok if r['lang']==lang and r['name']==name and r['state']==st and r['frame']==f]
                    bad=[r for r in g if max(r['item'],r['run'],r['side'])>1]
                    v.append('%d/%d%s'%(len(bad),len(g),(' max %d'%max(max(r['item'],r['run'],r['side']) for r in bad)) if bad else ''))
                if any('max' in x for x in v): print(' ',lang,name,st,v)
    br=collections.defaultdict(set)
    for r in ok:
        for b in r['broken']: br[(r['lang'],r['name'],r['state'],b)].add(r['frame'])
    for k,v in list(br.items())[:30]: print('  gãy',k,sorted(v))
    for r in sorted((r for r in ok if r['state']=='told' and max(r['item'],r['run'],r['side'])>1), key=lambda r:-max(r['item'],r['run'],r['side']))[:8]:
        print('  ',r['frame'],r['name'],r['skill'],'stage',r['stage'],'seed',r['seed'],'item',r['item'],'run',r['run'],'|',r['text'][:140])
