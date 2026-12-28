// Il naufrago. La maglia e la pelle vengono dai disegni di Grok; il passo segue gli angoli veri di anca, ginocchio
// e caviglia misurati su chi cammina e chi corre, e il corpo si appoggia al piede che tocca terra.
import{mol}from'./motore.js';
const rot=(x,y,z)=>{const a=Math.cos(x),b=Math.sin(x),c=Math.cos(y),d=Math.sin(y),e=Math.cos(z),f=Math.sin(z);return mol(mol(new Float32Array([e,f,0,0,-f,e,0,0,0,0,1,0,0,0,0,1]),new Float32Array([c,0,-d,0,0,1,0,0,d,0,c,0,0,0,0,1])),new Float32Array([1,0,0,0,0,a,b,0,0,-b,a,0,0,0,0,1]))},tr=(x,y,z)=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]);
const y=v=>(700-v)/1170,OS=[[-1,0,0],[0,0,y(640)],[1,0,y(350)],[1,.082,y(388)],[1,-.082,y(388)],[3,.239,y(388)],[4,-.239,y(388)],[0,.046,-.005],[0,-.046,-.005],[7,.044,-.2227],[8,-.044,-.2227],[9,.043,-.4487],[10,-.043,-.4487]],per=(i,R)=>mol(mol(tr(OS[i][1],OS[i][2],0),R),tr(-OS[i][1],-OS[i][2],0));
export const ALTO=1.72;const RAD=Math.PI/180,mis=(a,b,t)=>a+(b-a)*t,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lis=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
// curva chiusa e morbida che passa per i valori dati (Catmull-Rom), in gradi
const curva=v=>{const n=v.length;return t=>{t=(t-Math.floor(t))*n;const i=Math.floor(t),f=t-i,q=k=>v[(i+k+n)%n],a=q(-1),b=q(0),c=q(1),d=q(2);return(b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a))))*RAD}};
const P={an:curva([28,25,15,4,-6,-11,-4,15,28,31]),gi:curva([4,16,14,7,5,13,38,59,46,14]),ca:curva([0,-5,3,7,11,3,-17,-8,0,2])}, // passo
 C={an:curva([36,31,18,2,-11,-8,12,36,50,46]),gi:curva([16,36,37,22,17,42,82,96,68,28]),ca:curva([4,19,21,2,-22,-16,-6,0,4,6])}; // corsa
const SX={an:.0,gi:.0};
// t giri di passo, k 0..1 fermo-cammina, corre 0..1, T secondi, nuota 0..1, gira velocita' di curva, sg sguardo [lato, alto]
export function posa({t,k,corre,T,nuota,gira=0,acc=0,sg=[0,0]}){const a=Array.from({length:13},()=>[0,0,0]),M={},f=t,g=t+.5,q=(n,u)=>mis(P[n](u),C[n](u),corre),w=6.28318,re=Math.sin(T*1.55),pe=Math.sin(T*.31)+.35*Math.sin(T*.83+1),lato=Math.tanh(pe*2.2);
 // fermo: il peso va da una gamba all'altra, l'altra resta morbida
 const ri=[lis(-.2,1,lato),lis(-.2,1,-lato)];
 [[7,9,11,f,ri[0],1],[8,10,12,g,ri[1],-1]].forEach(([c,s,p,u,m,v])=>{const an=mis(.02+.16*m,q('an',u)+.05*corre,k),gi=mis(.05+.30*m,q('gi',u),k),ca=mis(.03+.14*m,q('ca',u),k);a[c]=[-an,v*.06*m*(1-k),v*mis(.045+.03*m,-.018,k)];a[s][0]=gi;a[p][0]=-ca+ (an-gi)*0});
 const cp=Math.cos(w*(f-.02)),bac=mis(.085,.13,corre)*k,osc=Math.sin(w*(f+.0));
 const rB=mis(.045*lato,.045*Math.sin(w*(f-.10))*(1-.4*corre),k); // il bacino scende dal lato della gamba in volo
 const incl=mis(mis(.0,.045,k),.20,corre*k)+cl(acc*.05,-.10,.14),cur=cl(gira*.10*k*(1+corre),-.24,.24);
 a[1]=[.02*re*.6+incl*.35-.03*(1-k),-cp*bac*1.9+sg[0]*.38,-rB*1.25-cur*.35];a[2]=[-incl*.95-.02*re-sg[1],cp*bac*.95+sg[0]*.62,-(-rB*.35)-cur*.45];
 // braccia: spalla che oscilla in avanti e indietro, gomito che la segue in ritardo
 [[3,5,1,g],[4,6,-1,f]].forEach(([s,e,v,u])=>{const os=Math.cos(w*(u-.04)),oe=Math.cos(w*(u-.12)),av=mis(.05+.02*re,mis(.06+.40*os,-.12+.62*os,corre),k),ap=mis(1.40,mis(1.44,1.33,corre),k)-.012*re;M[s]=mol(mol(rot(-av,0,0),rot(0,-v*mis(.10,.22,corre*k),0)),rot(0,0,-v*ap));const go=mis(.24+.02*re,mis(.34+.20*Math.max(0,oe),1.52+.26*oe,corre),k);a[e]=[mis(.25,.1,k)*v*0,-v*go,0]});
 let p=incl*.55,yb=cp*bac,roll=rB+cur*.55,su=null;
 if(nuota>0){const n=nuota,va=k>.25?1:0,B=(T*mis(.42,.72,va))%1,wk=Math.sin(T*mis(3.2,9.5,va)),m=(o,v)=>{for(let i=0;i<3;i++)o[i]+=(v[i]-o[i])*n},cic=(...K)=>{let i=0;while(i<K.length-2&&B>K[i+1][0])i++;const A=K[i],Z=K[i+1];return mis(A[1],Z[1],lis(A[0],Z[0],B))};
  // rana: allungo, tirata larga, recupero coi gomiti stretti
  const z=va?cic([0,1.38],[.22,1.36],[.50,.05],[.66,-.15],[.88,1.15],[1,1.38]):-.25+.35*Math.sin(T*2.6),e=va?cic([0,.05],[.22,.10],[.46,.55],[.66,2.05],[.88,.75],[1,.05]):.55+.25*Math.sin(T*2.6+1.2),ab=va?cic([0,.10],[.4,.35],[.66,.9],[1,.10]):.55;
  for(const[s,g2,v]of[[3,5,1],[4,6,-1]]){const R=rot(0,-v*ab,v*z),Q=M[s];for(let i=0;i<16;i++)Q[i]=mis(Q[i],R[i],n);m(a[g2],[0,-v*e,0])}
  m(a[7],[va?-.20*wk:-.35+.25*wk,0,.05]);m(a[8],[va?.20*wk:-.35-.25*wk,0,-.05]);m(a[9],[va?.10+.16*Math.max(0,Math.cos(T*9.5)):.5-.3*wk,0,0]);m(a[10],[va?.10+.16*Math.max(0,-Math.cos(T*9.5)):.5+.3*wk,0,0]);m(a[11],[.95,0,0]);m(a[12],[.95,0,0]);m(a[1],[va?-.10-.10*lis(.4,.7,B):0,0,0]);m(a[2],[va?-.55-.35*lis(.42,.64,B)*lis(.98,.75,B):-.12,sg[0]*.5,0]);p=mis(p,va?1.36-.16*lis(.42,.64,B)*lis(.98,.75,B):.30,n);yb*=1-n;roll=mis(roll,cur,n);su=n}
 return{a,M,p,yb,roll,mn:su||0,volo:corre*k}}
const PIEDI=[[11,.045,-.528,-.050],[11,.045,-.528,.088],[12,-.045,-.528,-.050],[12,-.045,-.528,.088]];
function catena(X,W){const M=[mol(mol(W,mol(rot(0,X.yb,0),rot(0,0,X.roll))),rot(X.p,0,0))];for(let i=1;i<13;i++)M[i]=mol(M[OS[i][0]],per(i,X.M[i]||rot(...X.a[i])));return M}
const ID=tr(0,0,0),piede=(M,[o,x,yy,z])=>{const m=M[o];return[m[4]*yy+m[0]*x+m[8]*z+m[12],m[1]*x+m[5]*yy+m[9]*z+m[13],m[2]*x+m[6]*yy+m[10]*z+m[14]]};
// il bacino sta all'altezza che serve perche' il piede piu' basso tocchi terra; nella corsa c'e' un attimo di volo
function alza(X,t){const M=catena(X,ID);let b=9;for(const p of PIEDI)b=Math.min(b,piede(M,p)[1]);const f=(t%.5+.5)%.5,volo=X.volo*.030*Math.sin(Math.PI*lis(.34,.5,f)+0)*1.0;return-b+volo}
export function ossa(X,x,yy,z,yaw,out,t=0){const c=Math.cos(yaw)*ALTO,s=Math.sin(yaw)*ALTO,su=mis(alza(X,t),0,X.mn),M=catena(X,mol(new Float32Array([c,0,-s,0,0,ALTO,0,0,s,0,c,0,x,yy,z,1]),tr(0,su,0)));for(let i=0;i<13;i++)out.set(M[i],i*16);return out}
// quanto si avanza in un giro completo: dalla corsa del piede appoggiato, cosi' non pattina
export const FALCATA=[0,1].map(co=>{let s=0,n=0;for(let i=4;i<30;i++){const u=i/100,z=t=>{const M=catena(posa({t,k:1,corre:co,T:0,nuota:0}),ID);return(piede(M,PIEDI[0])[2]+piede(M,PIEDI[1])[2])/2};s+=(z(u)-z(u+.01))/.01;n++}return s/n*ALTO});
export async function caricaUomo(G){const d=await(await fetch('corpo.json')).json(),b=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,V=new Int16Array(b(d.v)),n=V.length/11,q=[2e4,2e4,2e4,3e4,3e4,3e4,3e4,3e4,1,1,3e4],v=new Float32Array(n*13);
 for(let i=0;i<n;i++){const f=k=>V[i*11+k]/q[k];v.set([f(0),f(1),f(2),f(3),f(4),f(5),f(6),f(7),0,f(8),f(9),f(10),0],i*13)}
 // la spalla segue in parte il busto, cosi' non fa la punta
 for(let i=0;i<n;i++){const k=i*13,o=v[k+9];if(o==3||o==4){const x=(Math.abs(v[k])-.060)/.085;if(x<1){const w=Math.max(0,x);v[k+10]=1;v[k+11]=w*w*(3-2*w)}}}
 const m=G.maglia({v,i:new Uint16Array(b(d.i))}),im=new Image();await new Promise((s,e)=>{im.onload=s;im.onerror=e;im.src='data:image/jpeg;base64,'+d.t});const gl=G.gl,t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);return{m,t}}
