// Il naufrago: la maglia e la pelle nate dai disegni di Grok, 13 ossa, le pose scritte a mano.
import{mol}from'./motore.js';
const rot=(x,y,z)=>{const a=Math.cos(x),b=Math.sin(x),c=Math.cos(y),d=Math.sin(y),e=Math.cos(z),f=Math.sin(z);return mol(mol(new Float32Array([e,f,0,0,-f,e,0,0,0,0,1,0,0,0,0,1]),new Float32Array([c,0,-d,0,0,1,0,0,d,0,c,0,0,0,0,1])),new Float32Array([1,0,0,0,0,a,b,0,0,-b,a,0,0,0,0,1]))},tr=(x,y,z)=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]);
const y=v=>(700-v)/1170,OS=[[-1,0,0],[0,0,y(640)],[1,0,y(350)],[1,.082,y(388)],[1,-.082,y(388)],[3,.239,y(388)],[4,-.239,y(388)],[0,.046,-.005],[0,-.046,-.005],[7,.044,-.2227],[8,-.044,-.2227],[9,.043,-.4487],[10,-.043,-.4487]],per=(i,R)=>mol(mol(tr(OS[i][1],OS[i][2],0),R),tr(-OS[i][1],-OS[i][2],0));
export const ALTO=1.72;
// t = fase del passo, k = quanto cammina 0..1, corre 0..1, T = tempo per il respiro, nuota 0..1
export function posa({t,k,corre,T,nuota}){const a=Array.from({length:13},()=>[0,0,0]),s=Math.sin(t),c=Math.cos(t),giu=1.33,r=Math.sin(T*1.7),A=k*(.48+.32*corre);
 a[7][0]=-A*s;a[8][0]=A*s;a[9][0]=k*(.14+(.75+.55*corre)*Math.max(0,c));a[10][0]=k*(.14+(.75+.55*corre)*Math.max(0,-c));a[11][0]=k*(-.12+.25*Math.max(0,s));a[12][0]=k*(-.12+.25*Math.max(0,-s));
 a[3]=[.85*A*s,0,-giu-.02*r];a[4]=[-.85*A*s,0,giu+.02*r];a[5]=[0,-.22-k*(.22+.9*corre),0];a[6]=[0,.22+k*(.22+.9*corre),0];a[1]=[.02*r+.03*k,.13*s*k,.015*s*k];a[2]=[-.02*r,-.09*s*k+.35*Math.sin(T*.45)*(1-k),0];
 let p=.05*k+.12*corre*k,su=.518-.012*k+.022*Math.abs(c)*k;
 if(nuota>0){const w=Math.sin(T*(k>.3?7:3.4)),z=Math.cos(T*(k>.3?7:3.4)),B=T*(k>.3?3.1:1.7),n=nuota,m=(q,v)=>{for(let i=0;i<3;i++)q[i]+=(v[i]-q[i])*n};m(a[7],[-.3*w,0,0]);m(a[8],[.3*w,0,0]);m(a[9],[.15+.3*Math.max(0,z),0,0]);m(a[10],[.15+.3*Math.max(0,-z),0,0]);m(a[11],[.8,0,0]);m(a[12],[.8,0,0]);const d=k>.3?1:.35;m(a[3],[0,-1.0*d*Math.cos(B)-.4,-.25+.5*Math.sin(B)]);m(a[4],[0,1.0*d*Math.cos(B)+.4,.25-.5*Math.sin(B)]);m(a[5],[0,-.5-.4*Math.sin(B),0]);m(a[6],[0,.5+.4*Math.sin(B),0]);m(a[2],[-.75*k-.1,0,0]);p+=((k>.3?1.38:.35)-p)*n;su+=(0-su)*n}
 return{a,p,su}}
export function ossa(P,x,yy,z,yaw,out){const c=Math.cos(yaw)*ALTO,s=Math.sin(yaw)*ALTO,W=new Float32Array([c,0,-s,0,0,ALTO,0,0,s,0,c,0,x,yy,z,1]),M=[mol(mol(W,tr(0,P.su,0)),rot(P.p,0,0))];for(let i=1;i<13;i++)M[i]=mol(M[OS[i][0]],per(i,rot(...P.a[i])));for(let i=0;i<13;i++)out.set(M[i],i*16);return out}
export async function caricaUomo(G){const d=await(await fetch('corpo.json')).json(),b=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,V=new Int16Array(b(d.v)),n=V.length/11,q=[2e4,2e4,2e4,3e4,3e4,3e4,3e4,3e4,1,1,3e4],v=new Float32Array(n*13);
 for(let i=0;i<n;i++){const f=k=>V[i*11+k]/q[k];v.set([f(0),f(1),f(2),f(3),f(4),f(5),f(6),f(7),0,f(8),f(9),f(10),0],i*13)}
 // la spalla segue in parte il busto, cosi' non fa la punta
 for(let i=0;i<n;i++){const k=i*13,o=v[k+9];if(o==3||o==4){const x=(Math.abs(v[k])-.060)/.085;if(x<1){const w=Math.max(0,x);v[k+10]=1;v[k+11]=w*w*(3-2*w)}}}
 const m=G.maglia({v,i:new Uint16Array(b(d.i))}),im=new Image();await new Promise((s,e)=>{im.onload=s;im.onerror=e;im.src='data:image/jpeg;base64,'+d.t});const gl=G.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);return{m,t}}
