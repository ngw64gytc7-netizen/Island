import numpy as np,numba as nb,cv2
@nb.njit
def ras(X,Y,Z,N,C,I,W,H):
    im=np.full((H,W,3),235.,np.float32);zb=np.full((H,W),-1e9,np.float32)
    for t in range(len(I)):
        a,b,c=I[t];d=(X[b]-X[a])*(Y[c]-Y[a])-(Y[b]-Y[a])*(X[c]-X[a])
        if abs(d)<1e-9:continue
        for y in range(max(0,int(min(Y[a],Y[b],Y[c]))),min(H-1,int(max(Y[a],Y[b],Y[c]))+1)+1):
            for x in range(max(0,int(min(X[a],X[b],X[c]))),min(W-1,int(max(X[a],X[b],X[c]))+1)+1):
                u=((x-X[a])*(Y[c]-Y[a])-(y-Y[a])*(X[c]-X[a]))/d;v=((X[b]-X[a])*(y-Y[a])-(Y[b]-Y[a])*(x-X[a]))/d
                if u<0 or v<0 or u+v>1:continue
                w=1-u-v;z=w*Z[a]+u*Z[b]+v*Z[c]
                if z>zb[y,x]:
                    zb[y,x]=z;n0=w*N[a,0]+u*N[b,0]+v*N[c,0];n1=w*N[a,1]+u*N[b,1]+v*N[c,1];n2=w*N[a,2]+u*N[b,2]+v*N[c,2];l=(n0*n0+n1*n1+n2*n2)**.5+1e-9
                    s=.35+.75*max(0.,(n0*-.45+n1*.55+n2*.7)/l)
                    for k in range(3):im[y,x,k]=min(255.,(w*C[a,k]+u*C[b,k]+v*C[c,k])*255*s)
    return im
def norm(P,I):
    f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);n=np.zeros_like(P)
    for k in range(3):np.add.at(n,I[:,k],f)
    return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-12)
def vedi(P,I,C,yaw,cx,cy,S,W,H,pit=0,N=None):
    N=norm(P,I) if N is None else N;c,s=np.cos(yaw),np.sin(yaw);R=np.array([[c,0,-s],[0,1,0],[s,0,c]]);a,b=np.cos(pit),np.sin(pit);R=np.array([[1,0,0],[0,a,-b],[0,b,a]])@R
    p=P@R.T;n=N@R.T;return ras((p[:,0]-cx)*S+W/2,H/2-(p[:,1]-cy)*S,p[:,2],n,np.asarray(C,float)[:,::-1].copy(),I.astype(np.int64),W,H).astype(np.uint8)
