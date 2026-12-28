from gl import *;import numba as nb,ctypes
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components as cc
V,I,M=mesh();P=V[:,:3];h=.003;O=np.array([-1.0,-.03,-.20]);D=np.array([667,640,148])
_,u=np.unique(P.round(5),axis=0,return_inverse=True);u=u.ravel();E=u[I];n=u.max()+1
k,l=cc(coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,2]])),(n,n)),False);pz=l[u][I[:,0]]
@nb.njit
def riempi(P,I,D,ax,out):
    b=(ax+1)%3;c=(ax+2)%3
    par=np.zeros((D[0],D[1],D[2]),nb.uint8)
    for t in range(len(I)):
        A,B,C=P[I[t,0]],P[I[t,1]],P[I[t,2]]
        d=(B[b]-A[b])*(C[c]-A[c])-(B[c]-A[c])*(C[b]-A[b])
        if abs(d)<1e-14:continue
        for i in range(int(np.ceil(min(A[b],B[b],C[b]))),int(np.floor(max(A[b],B[b],C[b])))+1):
            for j in range(int(np.ceil(min(A[c],B[c],C[c]))),int(np.floor(max(A[c],B[c],C[c])))+1):
                u=((i-A[b])*(C[c]-A[c])-(j-A[c])*(C[b]-A[b]))/d;v=((B[b]-A[b])*(j-A[c])-(B[c]-A[c])*(i-A[b]))/d
                if u<0 or v<0 or u+v>1:continue
                z=int(np.ceil(A[ax]+u*(B[ax]-A[ax])+v*(C[ax]-A[ax])))
                for q in range(z,D[ax]):
                    if ax==0:par[q,i,j]^=1
                    elif ax==1:par[j,q,i]^=1
                    else:par[i,j,q]^=1
    out+=par
Pg=(P-O)/h+1e-4*np.array([.37,.71,.53])
S=np.zeros(D,bool)
for q in range(k):
    f=I[pz==q];a=np.floor(Pg[f].reshape(-1,3).min(0)).astype(int)-2;b=np.ceil(Pg[f].reshape(-1,3).max(0)).astype(int)+3;d=b-a;o=np.zeros(d,np.uint8)
    for ax in range(3):riempi(Pg-a,f,d,ax,o)
    s=tuple(slice(x,y) for x,y in zip(a,b));S[s]|=o>=2
print('volume',S.sum()*h**3)
C=nd.binary_closing(np.pad(S,4),iterations=3)[4:-4,4:-4,4:-4];xx=abs(O[0]+h*np.arange(D[0]));S[xx<.79]=C[xx<.79]
F=(nd.distance_transform_edt(S)-nd.distance_transform_edt(~S)).astype(np.float32)
F-=np.sign(F)*.5
np.save('F.npy',F);print(F.shape)
lib=ctypes.CDLL('./qem.so')
