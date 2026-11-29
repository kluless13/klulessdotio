import json, math, importlib.util, os
spec=importlib.util.spec_from_file_location('cl','charts_live.py'); cl=importlib.util.module_from_spec(spec)
import sys, io, contextlib
with contextlib.redirect_stdout(io.StringIO()): spec.loader.exec_module(cl)
C=json.load(open('compare.json'))
# big blocks chart vs 1Y ago
cl.L['then']=C['frames']['1Y']['curve']
cl.blocks_chart('cmp_1y',[1,2,5,10,30],selected=None,ylo=3.0,yhi=5.8)
# minis
TEN=cl.TEN
def mini(key):
    W,H=260,110; L,R,T,B=4,4,8,8
    now,then=C['now'],C['frames'][key]['curve']
    vals=[v for c in (now,then) for v in c.values()]
    lo,hi=math.floor(min(vals)*4)/4-0.05,math.ceil(max(vals)*4)/4+0.05
    X=lambda t:L+(W-L-R)*math.sqrt(t/30); Y=lambda v:T+(H-T-B)*(1-(v-lo)/(hi-lo))
    p=lambda c:"M"+" L".join(f"{X(t):.1f},{Y(c[l]):.1f}" for t,l in TEN)
    return (f'<svg width="{W}" height="{H}" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg">'
            f'<path d="{p(then)}" fill="none" stroke="#101A2E" stroke-opacity="0.45" stroke-width="1.5" stroke-dasharray="4 3"/>'
            f'<path d="{p(now)}" fill="none" stroke="#101A2E" stroke-width="2" stroke-linejoin="round"/>'
            f'<circle cx="{X(2):.1f}" cy="{Y(now["2Y"]):.1f}" r="3.5" fill="#D9612A"/><circle cx="{X(30):.1f}" cy="{Y(now["30Y"]):.1f}" r="3.5" fill="#3B4FC4"/></svg>')
for k in ['1W','1M','3M','YTD','1Y','5Y']:
    open(f'live_svg/mini_{k}.svg','w').write(mini(k))
print(open('live_svg/mini_1W.svg').read()[:300])
