import json, math
E=json.load(open('expect.json'))
W,H=760,300; L,R,T,B=8,62,24,40; pw,ph=W-L-R,H-T-B
ylo,yhi=3.0,5.0
X=lambda t:L+pw*math.sqrt(t/3); Y=lambda v:T+ph*(1-(v-ylo)/(yhi-ylo))
o=[f'<svg width="{W}" height="{H}" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg">']
for v in [3.0,3.5,4.0,4.5,5.0]:
    o.append(f'<line x1="{L}" x2="{L+pw}" y1="{Y(v):.1f}" y2="{Y(v):.1f}" stroke="#101A2E" stroke-opacity="0.08"/>')
    o.append(f'<text x="{L+pw+10}" y="{Y(v)+4:.1f}" font-family="Geist Mono" font-size="12" fill="#101A2E8C">{v:.2f}%</text>')
# fed band now (3.75-4.00)
o.append(f'<rect x="{L}" y="{Y(4.0):.1f}" width="{pw}" height="{Y(3.75)-Y(4.0):.1f}" fill="#101A2E" fill-opacity="0.08"/>')
o.append(f'<text x="{X(2.2):.1f}" y="{Y(3.875)+4:.1f}" font-family="Instrument Sans" font-size="12" fill="#101A2E8C">Fed target range today</text>')
def steps(path,stroke,dash,width,op=1):
    d=[]
    for lab,a,b,f in path:
        d.append(f"M{X(a):.1f},{Y(f):.1f} H{X(b):.1f}")
    pts=[]
    for i,(lab,a,b,f) in enumerate(path):
        pts.append((X(a),Y(f))); pts.append((X(b),Y(f)))
    p="M"+" L".join(f"{x:.1f},{y:.1f}" for x,y in pts)
    return f'<path d="{p}" fill="none" stroke="{stroke}" stroke-opacity="{op}" stroke-width="{width}" {"stroke-dasharray=\"5 4\"" if dash else ""} stroke-linejoin="round"/>'
o.append(steps(E['1y']['path'],'#101A2E',True,1.75,0.45))
o.append(f'<text x="{X(1.6):.1f}" y="{Y(3.26)+18:.1f}" font-family="Instrument Sans" font-size="12" fill="#101A2E99">1 year ago: cuts priced</text>')
# now path area + line
pts=[]
for lab,a,b,f in E['now']['path']: pts+= [(X(a),Y(f)),(X(b),Y(f))]
area="M"+f"{pts[0][0]:.1f},{Y(3.875):.1f} "+" ".join(f"L{x:.1f},{y:.1f}" for x,y in pts)+f" L{pts[-1][0]:.1f},{Y(3.875):.1f} Z"
o.append(f'<path d="{area}" fill="#D9612A" fill-opacity="0.12"/>')
o.append(steps(E['now']['path'],'#D9612A',False,2.5))
for lab,a,b,f in E['now']['path']:
    if b>=0.25:
        o.append(f'<text x="{(X(a)+X(b))/2:.1f}" y="{Y(f)-10:.1f}" text-anchor="middle" font-family="Geist Mono" font-size="12" fill="#101A2E">{f:.2f}%</text>')
# next FOMC tick (9 Dec 2026 = 14 days ~ 0.038y)
t=14/365
o.append(f'<line x1="{X(t):.1f}" x2="{X(t):.1f}" y1="{T}" y2="{T+ph}" stroke="#101A2E" stroke-opacity="0.4" stroke-dasharray="3 4"/>')
o.append(f'<text x="{X(t)+6:.1f}" y="{T+12}" font-family="Instrument Sans" font-size="12" fill="#101A2E">Next FOMC · 9 Dec</text>')
for tt,lab in [(0,'Now'),(0.25,'3M'),(0.5,'6M'),(1,'1Y'),(2,'2Y'),(3,'3Y')]:
    anchor='start' if tt==0 else ('end' if tt==3 else 'middle')
    o.append(f'<text x="{X(tt):.1f}" y="{H-14}" text-anchor="{anchor}" font-family="Geist Mono" font-size="12" fill="#101A2E8C">{lab}</text>')
o.append('</svg>')
open('live_svg/expect.svg','w').write("".join(o)); print("".join(o))
