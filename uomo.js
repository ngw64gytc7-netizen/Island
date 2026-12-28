// Il naufrago. Le ossa e i movimenti sono registrati da un animatore (Universal Animation Library di Quaternius, CC0).
// Qui si mescolano fra loro e si adattano all'isola: passo giusto per la velocita', piedi sul terreno, sguardo, curve.
export const SC=.955; // da misure del modello a metri: alto circa 1,74
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mis=(a,b,t)=>a+(b-a)*t,lis=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
let D=null,NJ=0,PAR,T0,IB,AN={},J={},Q,Rm,Tm;
// ---- quaternioni in vettori lunghi: posto i*4
const qmul=(o,i,a,ai,b,bi)=>{const ax=a[ai],ay=a[ai+1],az=a[ai+2],aw=a[ai+3],bx=b[bi],by=b[bi+1],bz=b[bi+2],bw=b[bi+3];o[i]=aw*bx+ax*bw+ay*bz-az*by;o[i+1]=aw*by-ax*bz+ay*bw+az*bx;o[i+2]=aw*bz+ax*by-ay*bx+az*bw;o[i+3]=aw*bw-ax*bx-ay*by-az*bz};
const gira=(q,i,v)=>{const x=q[i],y=q[i+1],z=q[i+2],w=q[i+3],a=2*(y*v[2]-z*v[1]),b=2*(z*v[0]-x*v[2]),c=2*(x*v[1]-y*v[0]);return[v[0]+w*a+y*c-z*b,v[1]+w*b+z*a-x*c,v[2]+w*c+x*b-y*a]};
const asse=(x,y,z,a)=>{const s=Math.sin(a/2);return[x*s,y*s,z*s,Math.cos(a/2)]};
const dado=(a,b)=>{const la=Math.hypot(...a)||1,lb=Math.hypot(...b)||1,d=(a[0]*b[0]+a[1]*b[1]+a[2]*b[2])/(la*lb),c=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]].map(v=>v/(la*lb)),q=[...c,1+d],l=Math.hypot(...q)||1;return q.map(v=>v/l)};
const tmp=new Float32Array(4);
// aggiunge a (i) la posa della registrazione n al momento f (0..1), con peso w
function mescola(n,f,w){const a=AN[n],t=(f-Math.floor(f))*a.n,i=Math.floor(t)%a.n,j=(i+1)%a.n,u=t-Math.floor(t),A=a.q,p=i*NJ*4,r=j*NJ*4;for(let b=0;b<NJ;b++){const k=b*4;let s=A[p+k]*A[r+k]+A[p+k+1]*A[r+k+1]+A[p+k+2]*A[r+k+2]+A[p+k+3]*A[r+k+3]<0?-u:u;const x=A[p+k]*(1-u)+A[r+k]*s,y=A[p+k+1]*(1-u)+A[r+k+1]*s,z=A[p+k+2]*(1-u)+A[r+k+2]*s,o=A[p+k+3]*(1-u)+A[r+k+3]*s;const g=(x*Q[k]+y*Q[k+1]+z*Q[k+2]+o*Q[k+3]<0?-w:w)/32767;Q[k]+=x*g;Q[k+1]+=y*g;Q[k+2]+=z*g;Q[k+3]+=o*g}for(let k=0;k<3;k++)HI[k]+=(a.h[i*3+k]*(1-u)+a.h[j*3+k]*u)*1e-4*w}
const HI=[0,0,0];
function norma(){for(let k=0;k<NJ*4;k+=4){const l=1/(Math.hypot(Q[k],Q[k+1],Q[k+2],Q[k+3])||1);Q[k]*=l;Q[k+1]*=l;Q[k+2]*=l;Q[k+3]*=l}}
function catena(da=0){for(let i=da;i<NJ;i++){const p=PAR[i],v=i==J.hips?HI:[T0[i*3],T0[i*3+1],T0[i*3+2]];if(p<0){Rm.set(Q.subarray(0,4),0);Tm.set(v,0);continue}qmul(Rm,i*4,Rm,p*4,Q,i*4);const g=gira(Rm,p*4,v);Tm[i*3]=Tm[p*3]+g[0];Tm[i*3+1]=Tm[p*3+1]+g[1];Tm[i*3+2]=Tm[p*3+2]+g[2]}}
// gira un osso (e tutto quello che regge) attorno a un asse del corpo
function piega(n,q){const i=J[n];qmul(tmp,0,q,0,Rm,i*4);Rm.set(tmp,i*4)}
function ricatena(i0){for(let i=i0+1;i<NJ;i++){let p=PAR[i],s=p;while(s>i0)s=PAR[s];if(s!=i0)continue;qmul(Rm,i*4,Rm,p*4,Q,i*4);const g=gira(Rm,p*4,[T0[i*3],T0[i*3+1],T0[i*3+2]]);Tm[i*3]=Tm[p*3]+g[0];Tm[i*3+1]=Tm[p*3+1]+g[1];Tm[i*3+2]=Tm[p*3+2]+g[2]}}
const curva=(n,q)=>{piega(n,q);ricatena(J[n])},P=i=>[Tm[i*3],Tm[i*3+1],Tm[i*3+2]],dif=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
// gamba: porta la caviglia nel punto T senza cambiare il verso del ginocchio ne' quello del piede
function gamba(l,T){const a=J['thigh.'+l],b=J['shin.'+l],c=J['foot.'+l],A=P(a),L1=Math.hypot(...dif(P(b),A)),L2=Math.hypot(...dif(P(c),P(b)));let d=dif(T,A),D0=Math.hypot(...d);const m=(L1+L2)*.998;if(D0>m){d=d.map(v=>v*m/D0);D0=m}
 const piedeQ=Rm.slice(c*4,c*4+4),u=d.map(v=>v/D0),k=dif(P(b),A),e=k[0]*u[0]+k[1]*u[1]+k[2]*u[2];let n=[k[0]-u[0]*e,k[1]-u[1]*e,k[2]-u[2]*e],ln=Math.hypot(...n);if(ln<.004){const f=gira(Rm,0,[0,0,0]);n=[f[0],f[1]+.0,.01+f[2]];ln=Math.hypot(...n)}
 const x=(L1*L1-L2*L2+D0*D0)/(2*D0),h=Math.sqrt(Math.max(0,L1*L1-x*x)),g=[0,1,2].map(i=>u[i]*x+n[i]/ln*h);curva('thigh.'+l,dado(k,g));curva('shin.'+l,dado(dif(P(c),P(b)),dif([A[0]+d[0],A[1]+d[1],A[2]+d[2]],P(b))));Rm.set(piedeQ,c*4);ricatena(c)}
const azzera=()=>{Q.fill(0);HI[0]=HI[1]=HI[2]=0};
// quanto si avanza in un giro completo, misurato sul piede appoggiato: cosi' non pattina
let FAL=[];const NM=8;function misuraPasso(){for(let q=0;q<=NM;q++){const m=q/NM,z=f=>{azzera();mescola('passo',f,1-m);mescola('corsa',f,m);norma();catena();const c=J['foot.L'],t=J['toe.L'];return[Math.min(Tm[c*3+1]-.09,Tm[t*3+1]),(Tm[c*3+2]+Tm[t*3+2])/2]};let s=0,n=0,V=[];for(let i=0;i<60;i++)V.push(z(i/60));for(let i=0;i<60;i++){const a=V[i],b=V[(i+1)%60];if(a[0]<.022&&b[0]<.022&&b[1]<a[1]){s+=a[1]-b[1];n++}}FAL.push(s/Math.max(1,n)*60*SC)}return FAL}
export const mistura=v=>cl((v-1.35)/4.3)**.85;
export const falcata=m=>{const q=cl(m)*NM,i=Math.min(NM-1,Math.floor(q));return mis(FAL[i],FAL[i+1],q-i)};
// s: {t giri, k 0..1 fermo-muove, m passo-corsa, T secondi, nuota, va, gira, acc, sg, x,y,z,yaw}  suolo(x,z) altezza del terreno
const ST={dl:0,dr:0,b:0,ro:0,in:0};export const vestiti=[0,0,0];
export function ossa(s,suolo,out,dt){const n=lis(0,1,s.nuota),k=s.k,t=s.t;azzera();const wn=n,wa=(1-n);
 if(wa>.001){if(k<.999)mescola('fermo',s.T/AN.fermo.d,wa*(1-k));if(k>.001){mescola('passo',t,wa*k*(1-s.m));mescola('corsa',t,wa*k*s.m)}}
 if(wn>.001){mescola('nuota',s.T/AN.nuota.d*mis(.7,1,s.va),wn*s.va);mescola('galla',s.T/AN.galla.d,wn*(1-s.va))}
 norma();
 // corpo intero: si inclina nelle curve e quando accelera
 const c=Math.min(1,dt*7);ST.ro+=(cl(s.gira*.075*k*(.6+s.m),-.20,.20)-ST.ro)*c;ST.in+=(cl(s.acc*.022,-.07,.10)*(1-n)-ST.in)*c;
 catena();const hp=J.hips;curva('hips',asse(0,0,1,-ST.ro*.8));if(Math.abs(ST.in)>.001)curva('spine.001',asse(1,0,0,ST.in));
 // sguardo: collo e testa, col petto che accompagna appena
 const g=s.sg[0]*(1-n),v=-s.sg[1]*(1-n);if(Math.abs(g)+Math.abs(v)>.002){curva('spine.003',asse(0,1,0,g*.18));curva('neck',asse(0,1,0,g*.34));curva('head',asse(0,1,0,g*.42));const L=gira(asse(0,1,0,g),0,[1,0,0]);curva('head',asse(...L,v*.8))}
 // piedi sul terreno: il bacino scende verso il piede piu' basso, l'altra gamba si piega
 const cy=Math.cos(s.yaw),sy=Math.sin(s.yaw),mondo=(p)=>[s.x+(p[0]*cy+p[2]*sy)*SC,s.z+(-p[0]*sy+p[2]*cy)*SC];let su=0;
 if(n<.5){const c2=Math.min(1,dt*13),F=['L','R'].map(l=>{const a=P(J['foot.'+l]),b=P(J['toe.'+l]),q=mondo([(a[0]+b[0])/2,0,(a[2]+b[2])/2]);return cl((suolo(...q)-s.y)/SC,-.32,.32)});ST.dl+=(F[0]-ST.dl)*c2;ST.dr+=(F[1]-ST.dr)*c2;ST.b+=(Math.min(0,ST.dl,ST.dr)-ST.b)*Math.min(1,dt*10);const w=1-n*2,B=ST.b*w;for(let i=0;i<NJ;i++)Tm[i*3+1]+=B;for(const[l,d]of[['L',ST.dl],['R',ST.dr]])if(Math.abs(d*w-B)>.004){const p=P(J['foot.'+l]);gamba(l,[p[0],p[1]+d*w-B,p[2]])}}
 su=-n*mis(1.46,1.05,s.va);
 // matrici per la scheda grafica: tre righe per osso
 for(let i=0;i<NJ;i++){const x=Rm[i*4],y=Rm[i*4+1],z=Rm[i*4+2],w=Rm[i*4+3],a=[1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w),2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w),2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y),Tm[i*3],Tm[i*3+1]+su,Tm[i*3+2]],o=i*12;for(let c=0;c<4;c++){const e=i*12+c*3,X=IB[e],Y=IB[e+1],Z=IB[e+2],h=c==3?1:0,u=a[0]*X+a[3]*Y+a[6]*Z+a[9]*h,v2=a[1]*X+a[4]*Y+a[7]*Z+a[10]*h,r=a[2]*X+a[5]*Y+a[8]*Z+a[11]*h;out[o+c]=(u*cy+r*sy)*SC+(c==3?s.x:0);out[o+4+c]=v2*SC+(c==3?s.y:0);out[o+8+c]=(-u*sy+r*cy)*SC+(c==3?s.z:0)}}
 return out}
export const quanteOssa=()=>NJ;export const dove=(n)=>P(J[n]);
export async function caricaUomo(G){D=await(await fetch('uomo.json')).json();const b=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;NJ=D.par.length;PAR=D.par;T0=D.T0;IB=D.ib;D.nomi.forEach((n,i)=>J[n]=i);Q=new Float32Array(NJ*4);Rm=new Float32Array(NJ*4);Tm=new Float32Array(NJ*3);for(const k in D.an){const a=D.an[k];AN[k]={d:a.d,n:a.n,q:new Int16Array(b(a.q)),h:new Int16Array(b(a.h))}}misuraPasso();
 const n=D.n,p=new Int16Array(b(D.p)),nn=new Int8Array(b(D.nn)),c=new Uint16Array(b(D.c)),m=new Uint8Array(b(D.m)),bo=new Uint8Array(b(D.b)),oc=new Uint8Array(b(D.o)),j=new Uint8Array(b(D.j)),w=new Uint8Array(b(D.w)),v=new Float32Array(n*20);
 for(let i=0;i<n;i++)v.set([p[i*3]/1.7e4,p[i*3+1]/1.7e4,p[i*3+2]/1.7e4,nn[i*3]/127,nn[i*3+1]/127,nn[i*3+2]/127,c[i*3]/32767,c[i*3+1]/32767,c[i*3+2]/32767,m[i],bo[i]/1000,oc[i]/255,j[i*4],j[i*4+1],j[i*4+2],j[i*4+3],w[i*4]/255,w[i*4+1]/255,w[i*4+2]/255,w[i*4+3]/255],i*20);
 const M=G.maglia({v,i:new Uint16Array(b(D.i))},20,[3,3,3,3,4,4]),im=new Image();await new Promise((s,e)=>{im.onload=s;im.onerror=e;im.src='data:image/jpeg;base64,'+D.t});const gl=G.gl,t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);D=null;return{m:M,t}}
