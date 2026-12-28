import json,numpy as np
D='/home/claude/quat/gltf-universal-animation-library-main/glTF/'
g=json.load(open(D+'AnimationLibrary_Godot_Standard.gltf'));B=open(D+'AnimationLibrary_Godot_Standard.bin','rb').read()
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(i):
    a=g['accessors'][i];b=g['bufferViews'][a['bufferView']];t=CT[a['componentType']];n=NC[a['type']];o=b.get('byteOffset',0)+a.get('byteOffset',0);st=b.get('byteStride')
    sz=np.dtype(t).itemsize*n
    if st and st!=sz:
        r=np.stack([np.frombuffer(B,t,n,o+k*st) for k in range(a['count'])])
    else:r=np.frombuffer(B,t,a['count']*n,o).reshape(a['count'],n)
    if a.get('normalized'):r=r/np.iinfo(t).max
    return r
N=g['nodes'];J=g['skins'][0]['joints'];nome=[N[j]['name'] for j in J];IB=acc(g['skins'][0]['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
PAR={c:i for i,n in enumerate(N) for c in n.get('children',[])}
par=[J.index(PAR[j]) if PAR.get(j) in J else -1 for j in J]
def qm(q):
    x,y,z,w=q;return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
T0=np.array([N[j].get('translation',[0,0,0]) for j in J],float);R0=np.array([N[j].get('rotation',[0,0,0,1]) for j in J],float)
def mond(T,R):
    M=[None]*len(J)
    def f(i):
        if M[i] is None:
            L=np.eye(4);L[:3,:3]=qm(R[i]);L[:3,3]=T[i];M[i]=L if par[i]<0 else f(par[i])@L
        return M[i]
    return np.array([f(i) for i in range(len(J))])
def clip(n):
    a=[x for x in g['animations'] if x['name']==n][0];o={}
    for c in a['channels']:
        s=a['samplers'][c['sampler']];j=c['target']['node']
        if j in J:o[J.index(j),c['target']['path']]=(acc(s['input'])[:,0],acc(s['output']),s.get('interpolation','LINEAR'))
    return o
def campiona(o,t):
    T=T0.copy();R=R0.copy();S=1
    for (j,p),(k,v,m) in o.items():
        i=np.clip(np.searchsorted(k,t,side='right')-1,0,len(k)-1);u=min(i+1,len(k)-1);f=0 if u==i or m=='STEP' else np.clip((t-k[i])/(k[u]-k[i]),0,1)
        a,b=v[i].astype(float),v[u].astype(float)
        if p=='rotation':
            if a@b<0:b=-b
            q=a*(1-f)+b*f;R[j]=q/np.linalg.norm(q)
        elif p=='translation':T[j]=a*(1-f)+b*f
        elif p=='scale':S=max(S,abs(a-1).max()+1)
    return T,R,S
def mesh():
    V=[];I=[];M=[];n=0
    for k,p in enumerate(g['meshes'][0]['primitives']):
        a=p['attributes'];q=[acc(a[x]).astype(float) for x in('POSITION','NORMAL','JOINTS_0','WEIGHTS_0')];V.append(np.hstack(q));i=acc(p['indices'])[:,0].astype(int).reshape(-1,3)+n;I.append(i);M+=[k]*len(q[0]);n+=len(q[0])
    return np.vstack(V),np.vstack(I),np.array(M)
