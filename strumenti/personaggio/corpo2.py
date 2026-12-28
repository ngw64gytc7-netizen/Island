import numpy as np,ctypes,cv2
from scipy import ndimage as nd
from skimage.measure import marching_cubes
from gl import *
from vista import *
h=.003;O=np.array([-1.0,-.03,-.20]);F=np.load('F.npy')
lib=ctypes.CDLL('./qem.so')
def semplifica(P,I,goal,w=None):
    P=np.ascontiguousarray(P,np.float64).copy();I=np.ascontiguousarray(I,np.int32).copy();w=np.ones(len(P),np.float32) if w is None else np.ascontiguousarray(w,np.float32)
    f=lambda a:a.ctypes.data_as(ctypes.c_void_p)
    m=lib.qem(f(P),len(P),f(I),len(I),f(w),int(goal));I=I[:m];u,k=np.unique(I,return_inverse=True);return P[u],k.reshape(-1,3).astype(np.int64)
g=lambda s:nd.gaussian_filter(F,s,truncate=3)
X=(O[0]+h*np.arange(F.shape[0]))[:,None,None];Y=(O[1]+h*np.arange(F.shape[1]))[None,:,None];Z=(O[2]+h*np.arange(F.shape[2]))[None,None,:]
ls=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def corpo():
    a=g(.9);b=g(3.6);w=ls(.76,.70,abs(X))*np.ones_like(Y);w=np.maximum(w*ls(.05,.14,Y),0)
    return a*(1-w)+b*w
def sup(f,l=0.):
    p,i,_,_=marching_cubes(np.pad(f,1,constant_values=-9.),l,step_size=1);return O+h*(p-1),i[:,::-1]
if __name__=='__main__':
    B=corpo().astype(np.float32);np.save('B.npy',B)
    V,I,M=mesh();s=V[:,1]>1.62;print('testa z',V[s,2].min(),V[s,2].max(),'x',V[s,0].max());
    p,i=sup(np.where(Y>1.62,-5.,B));print(p.shape,i.shape)
    n=norm(p,i);print('verso',(n*(p-p.mean(0))).sum(1).mean())
    q,j=semplifica(p,i,16000,1+5*(abs(p[:,0])>.74)+1.5*(p[:,1]<.12));print(q.shape,j.shape);np.savez('nudo.npz',P=q,I=j)
    c=np.tile([.8,.6,.48],(len(q),1));cv2.imwrite('n.png',np.hstack([vedi(q,j,c,y,0,.85,500,700,950) for y in(0,.8,3.14)]))
    cv2.imwrite('m.png',np.vstack([vedi(q,j,c,0,.84,1.42,2600,900,420),vedi(q,j,c,0,.84,.06,2600,900,500,1.57)]))
