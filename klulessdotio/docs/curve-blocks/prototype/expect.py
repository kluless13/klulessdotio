"""Market-implied short-rate path from FRED Treasury yields (bills + notes)."""
import importlib.util, json
from datetime import date, timedelta
spec=importlib.util.spec_from_file_location('live','live.py'); m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
S={k:m.fetch(k) for k in ['DGS1MO','DGS3MO','DGS6MO','DGS1','DGS2','DGS3']}
U,Lo=m.fetch('DFEDTARU'),m.fetch('DFEDTARL')
T={'DGS1MO':1/12,'DGS3MO':0.25,'DGS6MO':0.5,'DGS1':1,'DGS2':2,'DGS3':3}
slices=[(None,'DGS1MO','Next month'),('DGS1MO','DGS3MO','Months 1–3'),('DGS3MO','DGS6MO','Months 3–6'),('DGS6MO','DGS1','Months 6–12'),('DGS1','DGS2','Year 2'),('DGS2','DGS3','Year 3')]
def path(d):
    y={k:m.asof(S[k],d) for k in S}
    out=[]
    for a,b,lab in slices:
        if a is None: f=y[b]
        else:
            ta,tb=T[a],T[b]
            f=(((1+y[b]/100)**tb/(1+y[a]/100)**ta)**(1/(tb-ta))-1)*100
        out.append((lab,(T[a] if a else 0),T[b],f))
    mid=(m.asof(U,d)+m.asof(Lo,d))/2
    return out,mid
res={}
for k,d in [('now','2026-11-25'),('3m','2026-08-26'),('1y','2025-11-25')]:
    p,mid=path(d); res[k]={'mid':mid,'path':p}
    print(k,d,'fed mid',mid)
    for lab,a,b,f in p: print(f'   {lab:12s} {f:.2f}  vs Fed {100*(f-mid):+.0f}bp  ≈ {(f-mid)/0.25:+.1f} moves')
json.dump(res,open('expect.json','w'))
