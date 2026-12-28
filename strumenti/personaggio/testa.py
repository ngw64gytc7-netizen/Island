import cv2,glob,numpy as np
from scipy import ndimage as nd
from vista import *
s=.00109;YC=1.566;Z0=-.006;UO=134
def crop(n,mir=False):
    a=cv2.imread(glob.glob(f'/mnt/user-data/uploads/*IMG_{n}*')[0]).astype(np.float32);a=a[:,:,::-1]
    d=np.abs(a-a[5,5]).sum(2)>70;y0=np.where(d.sum(1)>8)[0][0];xs=np.where(d[y0:y0+150].any(0))[0];cx=(xs[0]+xs[-1])//2
    c=a[y0-10:y0+300,cx-150:cx+150];b=np.median(np.r_[c[:8].reshape(-1,3)],0);m=np.abs(c-b).sum(2)
    if mir:c=c[:,::-1];m=m[:,::-1]
    m=nd.binary_fill_holes(nd.binary_opening(m>62,iterations=2));return c/255,m,b/255
A=[crop(5311),crop(5312),crop(5313,True),crop(5314,True)] # fronte, lato -x, retro (gia' specchiato: +x a destra), lato +x
R=np.arange(310)
def bordi(m):
    l=np.full(310,np.nan);r=l.copy()
    for y in range(310):
        q=np.where(m[y])[0]
        if len(q):l[y],r[y]=q[0],q[-1]
    ok=~np.isnan(l);l=np.interp(R,R[ok],l[ok]);r=np.interp(R,R[ok],r[ok]);return l,r
sm=lambda a,k:nd.gaussian_filter1d(a,k,mode='nearest')
fl,fr=bordi(A[0][1]);bl,br=bordi(A[2][1]);hw=sm(((fr-fl)/2+(br-bl)/2)/2,3)
z1=bordi(A[1][1]);z2=bordi(A[3][1]);zf=(z1[1]+z2[1]+3)/2;zb=sm((z1[0]+z2[0]+3)/2,3)
hw=np.where(R>205,np.minimum(hw,np.interp(R,[205,222,238,250,309],[62,50,38,30,28])),hw)   # mandibola e mento
zb=np.where(R>200,np.interp(R,[200,225,309],[zb[200],88,92]),zb)
prof=sm(zf,1.3);nudo=prof.copy();a,b=124,183;nudo[a:b]=np.interp(R[a:b],[a,b],[prof[a],prof[b]-1]);nudo=sm(nudo,2.5);nudo=np.where(R>236,np.interp(R,[236,246,309],[nudo[236],190,180]),nudo)
print('profilo',prof[90:250:10].round(),'\nhw',hw[0:250:25].round(),'zb',zb[0:250:25].round())
al=lambda t,f:np.interp(t,R,f)
def dentro(x,y,z): # in pixel: x dal centro, y verso il basso, z verso il davanti
    w=np.maximum(al(y,hw)-2.0,2);f=al(y,nudo);k=al(y,zb);zm=UO-6*np.clip((y-150)/80,0,1);ax=np.abs(x)
    # incavo degli occhi e guance
    f=f-6.5*np.exp(-((ax-26)/13)**2-((y-134)/9)**2)-3*np.exp(-((ax-34)/12)**2-((y-178)/16)**2)
    e=np.where(z>zm,2.35,2.1);d=np.where(z>zm,(z-zm)/np.maximum(f-zm,1),(zm-z)/np.maximum(zm-k,1));q=(ax/w)**2.2+np.abs(d)**e
    base=1-q
    nw=np.interp(y,[118,130,160,172,181,186],[7,7.5,11,17,13,6]);pr=al(y,prof);h=np.clip(1-(ax/nw)**2,0,1);naso=np.where((ax<nw)&(y>118)&(y<187)&(z>zm+20),(f-7+(pr-f+7)*h**.75-z)/60,-1)
    return np.maximum(base,naso)
NT,NP=88,64;c0=np.array([0,140.,UO+6])
def raggio(dx,dy,dz):
    lo=np.zeros_like(dx);hi=np.full_like(dx,190.);t=np.zeros_like(dx);best=np.zeros_like(dx)
    for r in np.arange(2,190,1.5): # stella: ultimo punto dentro
        y=c0[1]+dy*r;i=(dentro(dx*r,np.clip(y,0,309),c0[2]+dz*r)>0)&(y>8)&(y<300);best=np.where(i,r,best)
    return best+.75
def sfera(nt,np_):
    th=np.linspace(-np.pi,np.pi,nt+1);ph=np.linspace(.0,np.pi,np_+1);T,H=np.meshgrid(th,ph);return np.sin(H)*np.sin(T),-np.cos(H),np.sin(H)*np.cos(T),T,H
TW,TH=1024,768
def tutto():
    dx,dy,dz,T,H=sfera(256,192);r=raggio(dx,dy,dz);r=nd.gaussian_filter(r,(1.1,1.1),mode=('nearest','wrap'));
    # ciocche: rilievo preso dal disegno
    P=np.stack([dx*r,c0[1]+dy*r,c0[2]+dz*r],-1)
    def tex(P,N):
        o=0;W=0
        A0=A[0][0]
        for (im,m,b),v,u in((A[0],N[...,2],150+P[...,0]),(A[2],-N[...,2],150+P[...,0]),(A[1],-N[...,0],P[...,2]),(A[3],N[...,0],P[...,2])):
            # solo pixel del personaggio: fuori sagoma si trascina il colore piu' vicino
            j=nd.distance_transform_edt(~nd.binary_erosion(m,iterations=4),return_distances=False,return_indices=True);im2=im[j[0],j[1]]
            w=np.clip(v,0,1)**5+1e-6;vi=np.clip((P[...,2]-193)/14,0,1)*np.clip((P[...,1]-92)/14,0,1)*np.clip((225-P[...,1])/20,0,1);w=np.where(im is A0,w+vi*3,w*(1-.97*vi));c=np.stack([cv2.remap(im2[...,k].astype(np.float32),u.astype(np.float32),P[...,1].astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE) for k in range(3)],-1);o=o+c*w[...,None];W=W+w
        return np.clip(o/W[...,None],0,1)
    def nor(P):
        a=np.gradient(P,axis=1);b=np.gradient(P,axis=0);n=np.cross(a,b);n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9;s=np.sign((n*(P-c0)).sum(-1,keepdims=True));return n*s
    N=nor(P);c=tex(P,N);lu=c.mean(-1);cap=np.clip((.36-nd.gaussian_filter(lu,3))/.10,0,1)*np.clip((215-P[...,1])/12,0,1);cap=np.where((P[...,2]>UO+30)&(P[...,1]>108),0,cap);cap=nd.gaussian_filter(cap,2)
    ril=nd.gaussian_filter(lu,1.6)-nd.gaussian_filter(lu,9);pol=np.clip((np.sin(H)-.10)/.25,0,1);r2=r+cap*(2.0+np.clip(ril*70,-4.5,6.5)*pol);r2[:7]=r2[7].mean()+(r2[:7]-r2[7].mean())*np.linspace(0,1,7)[:,None];P=np.stack([dx*r2,c0[1]+dy*r2,c0[2]+dz*r2],-1)
    # tessitura a sfera
    dX,dY,dZ,_,_=sfera(TW-1,TH-1);iy=np.linspace(0,192,TH)[:,None]*np.ones((1,TW));ix=np.linspace(0,256,TW)[None,:]*np.ones((TH,1));PT=np.stack([nd.map_coordinates(P[...,k],[iy,ix],order=1) for k in range(3)],-1);NTx=nor(nd.gaussian_filter(PT,(5,5,0)));t=tex(PT,NTx)
    return P,cap,t
if __name__=='__main__':
    P,cap,t=tutto();np.savez('testa.npz',P=P,cap=cap,t=t);cv2.imwrite('tt.png',(t[:,:,::-1]*255).astype(np.uint8))
    W=np.stack([P[...,0]*s,YC+(238-P[...,1])*s,(P[...,2]-UO)*s+Z0],-1);p=W.reshape(-1,3);n=257;q=np.arange(192*257).reshape(192,257)[:,:-1].ravel();I=np.r_[np.c_[q,q+n,q+1],np.c_[q+1,q+n,q+n+1]]
    iy,ix=np.meshgrid(np.linspace(0,TH-1,193),np.linspace(0,TW-1,257),indexing='ij');C=np.stack([nd.map_coordinates(t[...,k],[iy,ix],order=1) for k in range(3)],-1).reshape(-1,3)
    N=norm(p,I);f=1 if (N*(p-p.mean(0))).sum(1).mean()>0 else -1;print(p.min(0),p.max(0),f)
    cv2.imwrite('t.png',np.hstack([vedi(p,I,C*1.25,y,0,1.69,1900,480,560,N=N*f) for y in(0,-.5,-1.0,2.4)]))
