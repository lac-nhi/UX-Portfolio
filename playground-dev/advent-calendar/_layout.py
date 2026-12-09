import math, json
cx, cy, R, r = 50, 53, 48, 29
star=[]
for i in range(10):
    a=math.radians(-90+36*i); rad = R if i%2==0 else r
    star.append((cx+rad*math.cos(a), cy+rad*math.sin(a)))
def area(p): return sum(p[i][0]*p[(i+1)%len(p)][1]-p[(i+1)%len(p)][0]*p[i][1] for i in range(len(p)))/2
def offset(p,d):
    # move every edge inward by d (works for convex polys and for the star at small d)
    s = 1 if area(p)>0 else -1
    lines=[]
    n=len(p)
    for i in range(n):
        (x1,y1),(x2,y2)=p[i],p[(i+1)%n]
        dx,dy=x2-x1,y2-y1; L=math.hypot(dx,dy)
        nx,ny = (-dy/L, dx/L) if s>0 else (dy/L,-dx/L)
        lines.append(((x1+nx*d,y1+ny*d),(dx,dy)))
    out=[]
    for i in range(n):
        (p1,d1),(p2,d2)=lines[i-1],lines[i]
        den=d1[0]*d2[1]-d1[1]*d2[0]
        t=((p2[0]-p1[0])*d2[1]-(p2[1]-p1[1])*d2[0])/den
        out.append((p1[0]+t*d1[0],p1[1]+t*d1[1]))
    return out
inner=offset(star,2.2)
print("drawer star:", [(round(x,2),round(y,2)) for x,y in inner])

def clip(poly, x0,y0,x1,y1):
    def cl(p, inside, inter):
        out=[]
        for i in range(len(p)):
            a,b=p[i-1],p[i]
            if inside(b):
                if not inside(a): out.append(inter(a,b))
                out.append(b)
            elif inside(a): out.append(inter(a,b))
        return out
    def ix(X): return lambda a,b:(X, a[1]+(b[1]-a[1])*(X-a[0])/(b[0]-a[0]))
    def iy(Y): return lambda a,b:(a[0]+(b[0]-a[0])*(Y-a[1])/(b[1]-a[1]), Y)
    p=poly
    p=cl(p,lambda q:q[0]>=x0,ix(x0)); p=cl(p,lambda q:q[0]<=x1,ix(x1))
    p=cl(p,lambda q:q[1]>=y0,iy(y0)); p=cl(p,lambda q:q[1]<=y1,iy(y1))
    # drop duplicate points
    out=[]
    for q in p:
        if not out or math.hypot(q[0]-out[-1][0],q[1]-out[-1][1])>0.25: out.append(q)
    if math.hypot(out[0][0]-out[-1][0],out[0][1]-out[-1][1])<0.25: out.pop()
    # drop collinear points
    res=[]
    n=len(out)
    for i in range(n):
        a,b,c=out[i-1],out[i],out[(i+1)%n]
        if abs((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]))>1e-4: res.append(b)
    return res
def centroid(p):
    A=area(p); cx=cy=0
    for i in range(len(p)):
        (x1,y1),(x2,y2)=p[i],p[(i+1)%len(p)]
        f=x1*y2-x2*y1; cx+=(x1+x2)*f; cy+=(y1+y2)*f
    return cx/(6*A), cy/(6*A)
def xspan(p,y):
    xs=[]
    for i in range(len(p)):
        (x1,y1),(x2,y2)=p[i-1],p[i]
        if (y1<=y<=y2 or y2<=y<=y1) and y1!=y2: xs.append(x1+(x2-x1)*(y-y1)/(y2-y1))
    return (min(xs),max(xs)) if len(xs)>=2 else None
def band(p,y0,y1):
    lo,hi=-1e9,1e9
    for k in range(13):
        sp=xspan(p,y0+(y1-y0)*k/12)
        if not sp: return None
        lo,hi=max(lo,sp[0]),min(hi,sp[1])
    return lo,hi
# content sizes (star units): stacked = number over handle; row = number beside handle
STACK=(3.6,4.6); ROW=(7.0,2.9); PAD=.2
def anchor(p):
    ys=[q[1] for q in p]; top,bot=min(ys),max(ys); mid=(top+bot)/2
    for mode,(w,h) in (("s",STACK),("r",ROW),("c",(2.6,3.6))):
        best=None
        n=200
        for k in range(n+1):
            yc=top+h/2+PAD+(bot-top-h-2*PAD)*k/n
            if yc-h/2<top or yc+h/2>bot: continue
            b=band(p,yc-h/2-PAD,yc+h/2+PAD)
            if not b or b[1]-b[0]<w+2*PAD: continue
            score=(b[1]-b[0]) - 0.6*abs(yc-mid)
            if best is None or score>best[0]: best=(score,(b[0]+b[1])/2,yc)
        if best: return best[1],best[2],mode
    raise SystemExit("no room in cell %s" % [(round(x,1),round(y,1)) for x,y in p])

L,H=-50,150
TIP_Y=12.6  # the very tip of the star is a decorative silver finial, not a drawer
Y=dict(top=inner[0][1], a=20.5, b=25.2, ib=inner[1][1], w0=43.24, wm=52.24, w1=inner[3][1], bm=70.4, notch=inner[5][1])
rects=[
 (L,TIP_Y,H,Y['a']),
 (L,Y['a'],50,Y['ib']),(50,Y['a'],H,Y['ib']),
]
xs=[L,26,inner[9][0],42,50,58,inner[1][0],74,H]
for i in range(8): rects.append((xs[i],Y['ib'],xs[i+1],Y['w0']))
rects += [(L,Y['w0'],41,Y['wm']),(59,Y['w0'],H,Y['wm']),(L,Y['wm'],41,Y['w1']),(59,Y['wm'],H,Y['w1'])]
rects += [(L,Y['w1'],41,Y['bm']),(41,Y['w1'],59,Y['bm']),(59,Y['w1'],H,Y['bm'])]
xs2=[L,34.9,45,55,65.1,H]
for i in range(5): rects.append((xs2[i],Y['bm'],xs2[i+1],Y['notch']))
rects += [(L,Y['notch'],50,H),(50,Y['notch'],H,H)]
print(len(rects))
G=0.45
cells=[]
for rc in rects:
    p=clip(inner,*rc)
    if area(p)<0: p=p[::-1]
    p=offset(p,G)
    cells.append(p)
win=offset([(41,Y['w0']),(59,Y['w0']),(59,Y['w1']),(41,Y['w1'])],G)
DAYS=[25,6,20, 16,11,1,9,12,23,19,14, 2,4,17,10, 21,13,7, 22,8,18,3,15, 24,5]
assert sorted(DAYS)==list(range(1,26))
data=[]
for day,p in zip(DAYS,cells):
    xs_=[q[0] for q in p]; ys_=[q[1] for q in p]
    bx,by=min(xs_),min(ys_); bw,bh=max(xs_)-bx,max(ys_)-by
    c=centroid(p)
    hair=offset(p,0.75)
    rel=lambda pts:[[round(q[0]-bx,2),round(q[1]-by,2)] for q in pts]
    ax,ay,mode=anchor(hair)
    data.append(dict(day=day,box=[round(bx,2),round(by,2),round(bw,2),round(bh,2)],poly=rel(p),hair=rel(hair),c=[round(ax-bx,2),round(ay-by,2)],m=mode))
    print(day, len(p), [round(bx,1),round(by,1),round(bw,1),round(bh,1)])
tip=offset(clip(inner,L,Y['top'],H,TIP_Y),G)
open("cells.js","w").write("var CELLS = "+json.dumps(data,separators=(',',':'))+";\nvar TIP = "+json.dumps([[round(x,2),round(y,2)] for x,y in tip])+";\nvar WINDOW_BOX = "+json.dumps([round(win[0][0],2),round(win[0][1],2),round(win[1][0]-win[0][0],2),round(win[2][1]-win[0][1],2)])+";\n")
print(open("cells.js").read()[-120:])
