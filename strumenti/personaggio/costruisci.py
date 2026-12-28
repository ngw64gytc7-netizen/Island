from corpo2 import *;import json,base64
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix,diags
rs=np.random.default_rng(4)
def rum(shape,s,seed):
    n=np.random.default_rng(seed).standard_normal([int(np.ceil(a/2)) for a in shape]).astype(np.float32);n=nd.gaussian_filter(n,[q/2 for q in s],truncate=3);n/=n.std();return nd.zoom(n,2,order=1)[:shape[0],:shape[1],:shape[2]]
def camp(f,p):return nd.map_coordinates(f,((p-O)/h).T,order=1,mode='nearest')
def taglia(P,I,g):
    P=list(P);g=list(g);new=[];c={}
    def m(a,b):
        k=(min(a,b),max(a,b))
        if k not in c:t=g[a]/(g[a]-g[b]);c[k]=len(P);P.append(P[a]+(P[b]-P[a])*t);g.append(0.)
        return c[k]
    for t in I:
        d=[g[q]>=0 for q in t];s=sum(d)
        if s==3:new.append(t)
        elif s==1:
            k=d.index(True);a,b,e=t[k],t[(k+1)%3],t[(k+2)%3];new.append([a,m(a,b),m(a,e)])
        elif s==2:
            k=d.index(False);a,b,e=t[k],t[(k+1)%3],t[(k+2)%3];x,y=m(a,b),m(a,e);new+= [[x,b,e],[x,e,y]]
    I=np.array(new);P=np.array(P);g=np.array(g);u,k=np.unique(I,return_inverse=True);return P[u],k.reshape(-1,3).astype(np.int64),g[u]
B=corpo().astype(np.float32);S3=F.shape
# ---- testa ricostruita dai disegni
import testa as TT
zt=np.load('testa.npz');Pg,capg,tt=zt['P'],zt['cap'],zt['t'];mon=lambda Q:np.stack([Q[...,0]*TT.s,TT.YC+(238-Q[...,1])*TT.s,(Q[...,2]-TT.UO)*TT.s+TT.Z0],-1)
Pw=mon(Pg);c0=mon(TT.c0);nr,nc=Pw.shape[:2];q=np.arange((nr-1)*nc).reshape(nr-1,nc)[:,:-1].ravel();If=np.r_[np.c_[q,q+nc,q+1],np.c_[q+1,q+nc,q+nc+1]]
_,u=np.unique(Pw.reshape(-1,3).round(6),axis=0,return_inverse=True);u=u.ravel();Pu=np.zeros((u.max()+1,3));Pu[u]=Pw.reshape(-1,3);If=u[If];If=If[(If[:,0]!=If[:,1])&(If[:,1]!=If[:,2])&(If[:,0]!=If[:,2])]
If=If[Pu[If][:,:,1].min(1)>1.553-.25*np.minimum(0,Pu[If][:,:,2].mean(1)-.03)];fac=np.exp(-((Pu-[0,1.655,.10])**2).sum(1)/.06**2);Pt,It=semplifica(Pu,If,7600,1+5*fac)
Nt=norm(Pt,It)
if (Nt*(Pt-c0)).sum(1).mean()<0:It=It[:,::-1];Nt=-Nt
def uv(P):
    d=P-c0;d=d/np.linalg.norm(d,axis=1,keepdims=True);return np.c_[(np.arctan2(d[:,0],d[:,2])+np.pi)/(2*np.pi),np.arccos(np.clip(d[:,1],-1,1))/np.pi]
UV=uv(Pt);du=UV[It][:,:,0];cr=(du.max(1)-du.min(1))>.5;ne={};Pt=list(Pt);Nt=list(Nt);UV=list(UV)
for f in np.where(cr)[0]:
    for k in range(3):
        v=It[f,k]
        if UV[v][0]<.5:
            if v not in ne:ne[v]=len(Pt);Pt.append(Pt[v]);Nt.append(Nt[v]);UV.append(UV[v]+[1,0])
            It[f,k]=ne[v]
Pt=np.array(Pt);Nt=np.array(Nt);UV=np.array(UV);samp=lambda U:np.stack([nd.map_coordinates(tt[...,k],[np.clip(U[:,1],0,1)*767,(U[:,0]%1)*1023],order=1) for k in range(3)],-1)
# ciocche che escono dalla sagoma
capu=nd.map_coordinates(capg,[UV[:,1]*(nr-1),(UV[:,0]%1)*(nc-1)],order=1);ok=np.where((capu>.75)&(Pt[:,1]>1.60)&(samp(UV).mean(1)<.27)&~((Pt[:,1]<1.70)&(abs(Pt[:,2])<.06)))[0];tuft=[];tI=[];tN=[];tU=[];nn=0;pres=[]
for v in rs.permutation(ok):
    if len(pres)>=230:break
    if pres and min(((Pt[v]-w)**2).sum() for w in pres)<.0125**2:continue
    pres.append(Pt[v]);n=Nt[v];giu=np.array([.0,-1,.0])+.55*n+rs.normal(0,.38,3)+np.array([Pt[v][0]*3,0,(Pt[v][2])*4]);giu-=n*(giu@n);giu/=np.linalg.norm(giu)+1e-9;L=rs.uniform(.022,.042);wd=np.cross(n,giu)*rs.uniform(.0035,.0065);al2=rs.uniform(.08,.34);cu=rs.uniform(-.3,.3)
    for k,(a1,ww) in enumerate(((-.15,.8),(.30,1.),(.68,.62),(1.,.0))):
        c1=Pt[v]+n*(-.003+L*(al2*a1-.30*al2*a1*a1*1.6))+giu*L*a1+np.cross(n,giu)*cu*L*a1*a1
        for sg in(-1,1):tuft.append(c1+wd*ww*sg);nm=n+sg*.55*wd/np.linalg.norm(wd);tN.append(nm/np.linalg.norm(nm));tU.append(UV[v]+np.array([sg*.006,a1*.03]))
        if k:q0=nn+2*k-2;tI+=[[q0,q0+1,q0+2],[q0+1,q0+3,q0+2]]
    nn+=8
tI=[t for t in tI];hp,hi,hN,hU=np.array(tuft),np.array(tI),np.array(tN),np.array(tU);print('testa',len(Pt),len(It),'ciocche',len(pres))
# ---- camicia
sm=g(6.5);ax=abs(X);tor=4.5+6.0*ls(1.30,1.02,Y)+2.0*ls(1.0,.88,Y);man=5.0+4.5*ls(.24,.40,ax);off=tor*ls(.24,.18,ax)+man*ls(.18,.24,ax)
n1=rum(S3,(5,26,6),11);n2=rum(S3,(6,9,9),12);n3=rum(S3,(9,9,9),13);dia=rum(S3,(12,12,12),14)
pieg=n1*1.5*ls(1.28,1.0,Y)*ls(.24,.18,ax)+n2*1.0*ls(.18,.26,ax)+n3*.55
cam=np.maximum(sm+off+pieg,B+2.6)*1.;cam=np.where((Y<.80)|(Y>1.60)|(ax>.47),-9,cam).astype(np.float32);cam=nd.gaussian_filter(cam,.8)
cp,ci=sup(cam);cp,ci=semplifica(cp,ci,8200)
def gcam(p):
    x,y,z=abs(p[:,0]),p[:,1],p[:,2];orlo=y-(.868+.030*np.clip(x/.17,0,1)**4*(z*0+1)-.012*(z<0));mani=.405-x+.10*(y-1.44);col=np.hypot(x,(z+.012)*1.05)-.088-.5*np.maximum(0,1.485-y);v=np.where(z>-.02,x-(y-1.315)*.26,1.);co=np.where(y>1.40,col,1.);return np.minimum(np.minimum(orlo,mani),np.minimum(co,np.where(y>1.30,v,1.)))
cp,ci,cg=taglia(cp,ci,gcam(cp));print('camicia',len(cp),len(ci))
# ---- calzoncini
s2=g(5.5);oc=4.2+5.8*ls(.92,.60,Y)+n1*1.1*ls(.90,.7,Y)+n3*.55;cal=np.maximum(s2+oc,B+2.2);cal=np.minimum(cal,np.where(Y<.84,(ax-.0045)/h+30*ls(.785,.835,Y),99));cal=np.where((Y<.55)|(Y>1.03)|(ax>.30),-9,cal).astype(np.float32);cal=nd.gaussian_filter(cal,.7)
kp,ki=sup(cal);kp,ki=semplifica(kp,ki,4600);kp,ki,kg=taglia(kp,ki,np.minimum(kp[:,1]-.605-.03*(kp[:,2]),1.005-kp[:,1]));print('calzoni',len(kp),len(ki))
# ---- corpo: via quello che sta nascosto sotto i vestiti e dentro la testa
p,i=sup(np.where(Y>1.64,-5.,B));p,i=semplifica(p,i,15000,1+7*(abs(p[:,0])>.74)+1.5*(p[:,1]<.12));p,i,_=taglia(p,i,1.588-.42*(p[:,2]-.0)-p[:,1])
x,yv,z=abs(p[:,0]),p[:,1],p[:,2];nas=((yv>.645)&(yv<1.27)&(x<.21))|((gcam(p)>.045)&(x<.335)&(yv>1.2));i=i[~nas[i].all(1)];u,k=np.unique(i,return_inverse=True);p=p[u];i=k.reshape(-1,3).astype(np.int64);print('corpo',len(p),len(i))
# ---- pesi: dal manichino, poi ammorbiditi lungo la maglia
V,I,M=mesh();W=np.zeros((len(V),len(J)));
for q in range(4):np.add.at(W,(np.arange(len(V)),V[:,6+q].astype(int)),V[:,10+q])
kv=cKDTree(V[:,:3])
def pesi(P,I,it,k=8,libera=None):
    d,j=kv.query(P,k=k);w=1/(d+.004)**2;w/=w.sum(1,keepdims=True);A=(W[j]*w[...,None]).sum(1);n=len(P);r=np.r_[I[:,0],I[:,1],I[:,2],I[:,1],I[:,2],I[:,0]];c=np.r_[I[:,1],I[:,2],I[:,0],I[:,0],I[:,1],I[:,2]];Q=coo_matrix((np.ones(len(r)),(r,c)),(n,n)).tocsr();Q.data[:]=1;Q=diags(1/np.maximum(1,np.asarray(Q.sum(1)).ravel()))@Q
    m=np.ones((n,1)) if libera is None else libera[:,None]
    for _ in range(it):A=A*(1-.6*m)+(Q@A)*.6*m
    o=np.argsort(-A,1)[:,:4];w=np.take_along_axis(A,o,1);w/=w.sum(1,keepdims=True);return o,w
iT=nome.index('DEF-head');fis=lambda n:(np.tile([iT,0,0,0],(n,1)),np.tile([1.,0,0,0],(n,1)))
fuori=nd.gaussian_filter((F>0).astype(np.float32),7);occ=lambda P,N:np.clip(1-1.25*np.maximum(0,camp(fuori,P+N*.028)-.12),.35,1)
# ---- colori
im,ma,_=TT.A[0];cx=np.array([np.median(im[150:176,150+q-7:150+q+7].reshape(-1,3),0) for q in(-36,36)]);print(cx);pel=cx.mean(0)*[1.03,1.0,.95]
#np.array([[.5+.10,.60],[.5-.10,.60],[.5+.09,.57],[.5-.09,.57],[.5,.42+.02]]))
parti=[]
def agg(P,I,mat,C,bw,bordo,oc):parti.append((P,I,norm(P,I),np.full(len(P),mat),C,*bw,bordo,oc))
nn0=norm(p,i);p=p-nn0*(.011*ls(.598,.625,p[:,1])*(p[:,1]<.80))[:,None];fs=1-.20*ls(1.50,1.575,p[:,1])*(abs(p[:,0])<.12);p[:,0]*=fs;p[:,2]=(p[:,2]+.022)*fs-.022+.006*(fs<1);n=norm(p,i);oc=occ(p,n);C=np.tile(pel,(len(p),1));ro=np.zeros(len(p))
for c0,r in(((.466,1.441,-.10),.06),((.089,.55,.06),.07),((.089,.03,.17),.05),((.86,1.45,-.07),.05),((.089,.05,-.09),.05)):ro=np.maximum(ro,np.exp(-((np.c_[abs(p[:,0]),p[:,1:]]-c0)**2).sum(1)/r**2))
C=C*(1-ro[:,None]*np.array([.02,.13,.16]));agg(p,i,0,C,pesi(p,i,14,libera=ls(.80,.70,abs(p[:,0]))*.9+.1),np.ones(len(p)),oc)
agg(Pt,It,1,np.c_[UV,np.zeros(len(Pt))],fis(len(Pt)),np.ones(len(Pt)),ls(1.545,1.60,Pt[:,1])*.3+.7)
parti[-1]=parti[-1][:2]+(Nt,)+parti[-1][3:]
agg(hp,hi,1,np.c_[hU,np.ones(len(hp))],fis(len(hp)),np.ones(len(hp)),np.full(len(hp),.95));parti[-1]=parti[-1][:2]+(hN,)+parti[-1][3:]
agg(cp,ci,3,np.zeros((len(cp),3)),pesi(cp,ci,26),cg,occ(cp,norm(cp,ci)))
agg(kp,ki,4,np.zeros((len(kp),3)),pesi(kp,ki,20),kg,occ(kp,norm(kp,ki)))
np.savez('uomo.npz',**{f'{a}{q}':v for q,pt in enumerate(parti) for a,v in zip('PINMCJWGO',pt)})
col={3:[.86,.82,.72],4:[.55,.28,.18]};PP=[];II=[];CC=[];NN=[];nn=0
for pt in parti:PP.append(pt[0]);NN.append(pt[2]);II.append(pt[1]+nn);nn+=len(pt[0]);m=pt[3][0];CC.append((samp(pt[4][:,:2]) if m==1 else pt[4] if m==0 else np.tile(col[m],(len(pt[0]),1)))*pt[8][:,None])
PP=np.vstack(PP);II=np.vstack(II);CC=np.vstack(CC);NN=np.vstack(NN);print('tot',len(PP),len(II))
cv2.imwrite('v1.png',np.hstack([vedi(PP,II,CC*1.2,y,0,.9,480,640,920,N=NN) for y in(0,-.9,3.14)]));cv2.imwrite('v2.png',np.hstack([vedi(PP,II,CC*1.2,y,0,1.66,2000,480,640,N=NN) for y in(0,-1.0,-2.2,3.14)]))

# ---- pacchetto per il gioco
b64=lambda a:base64.b64encode(a.tobytes()).decode();cat=lambda k:np.concatenate([pt[k] for pt in parti]);off=np.cumsum([0]+[len(pt[0]) for pt in parti]);IX=np.vstack([pt[1]+o for pt,o in zip(parti,off)])
o4=cat(5);w4=np.round(cat(6)*255).astype(int);w4[:,0]+=255-w4.sum(1)
FPS=30;an={};lista=dict(fermo='Idle_Loop',passo='Walk_Loop',corsa='Jog_Fwd_Loop',nuota='Swim_Fwd_Loop',galla='Swim_Idle_Loop')
for k,nm in lista.items():
    o=clip(nm);d=max(x[0][-1] for x in o.values());nf=round(d*FPS);Q=[];H=[]
    for f in range(nf):T,Rq,_=campiona(o,f*d/nf);Q.append(Rq);H.append(T[1])
    Q=np.array(Q)
    for f in range(1,nf):s_=np.sign((Q[f]*Q[f-1]).sum(1));Q[f]*=np.where(s_==0,1,s_)[:,None]
    if k=='fermo': # braccia e mani sciolte: media della camminata piu' il respiro della registrazione
        ow=clip('Walk_Loop');dw=max(x[0][-1] for x in ow.values());WQ=np.array([campiona(ow,f*dw/24)[1] for f in range(24)])
        def qx(a,b):
            x1,y1,z1,w1=np.moveaxis(a,-1,0);x2,y2,z2,w2=np.moveaxis(b,-1,0);return np.stack([w1*x2+x1*w2+y1*z2-z1*y2,w1*y2-x1*z2+y1*w2+z1*x2,w1*z2+x1*y2-y1*x2+z1*w2,w1*w2-x1*x2-y1*y2-z1*z2],-1)
        def media(A):A=A*np.sign((A*A[:1]).sum(-1,keepdims=True)+1e-9);m=A.mean(0);return m/np.linalg.norm(m,axis=-1,keepdims=True)
        mw,mi=media(WQ),media(Q);inv=mi*[-1,-1,-1,1]
        for b_,nm_ in enumerate(nome):
            if any(z in nm_ for z in('upper_arm','forearm','hand','f_','thumb','shoulder')):Q[:,b_]=qx(np.tile(mw[b_],(nf,1)),qx(np.tile(inv[b_],(nf,1)),Q[:,b_]))
    an[k]=dict(d=round(float(d),4),n=nf,q=b64(np.round(Q*32767).astype(np.int16)),h=b64(np.round(np.array(H)*1e4).astype(np.int16)))
ok_,jp=cv2.imencode('.jpg',np.clip(tt[:,:,::-1]*255,0,255).astype(np.uint8),[1,88]);Bw=mond(T0,R0);IBm=np.array([m[:3].T.ravel() for m in IB])
out=dict(n=len(PP),p=b64(np.round(cat(0)*1.7e4).astype(np.int16)),nn=b64(np.round(cat(2)*127).astype(np.int8)),c=b64(np.round(np.clip(cat(4),0,2)*32767).astype(np.uint16)),m=b64(cat(3).astype(np.uint8)),b=b64(np.round(np.clip(cat(7),0,.255)*1000).astype(np.uint8)),o=b64(np.round(cat(8)*255).astype(np.uint8)),j=b64(o4.astype(np.uint8)),w=b64(w4.astype(np.uint8)),i=b64(IX.astype(np.uint16)),t=base64.b64encode(jp.tobytes()).decode(),
 nomi=[x.replace('DEF-','') for x in nome],par=par,T0=np.round(T0,5).ravel().tolist(),ib=np.round(IBm,5).ravel().tolist(),an=an)
json.dump(out,open('/home/claude/isola/uomo.json','w'),separators=(',',':'));print({k:len(v) if hasattr(v,'__len__') else v for k,v in out.items()});import os;print(os.path.getsize('/home/claude/isola/uomo.json')/1e6,'MB')
