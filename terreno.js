// L'isola: altezze, laghetto, colori. Tutto nasce da un seme, quindi e' sempre la stessa isola.
export const LATO=260,N=256,PASSO=LATO/N,META=LATO/2,LAGO={x:24,z:10,r:10,y:2.7};
export function caso(seme){let s=seme>>>0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const T=new Float32Array(65536);{const r=caso(7);for(let i=0;i<65536;i++)T[i]=r()}
export function rumore(x,y){const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b),q=(m,n)=>T[(m&255)+(n&255)*256];return(q(i,j)*(1-u)+q(i+1,j)*u)*(1-v)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*v}
export const fbm=(x,y)=>rumore(x,y)*.55+rumore(x*2.1+9,y*2.1+3)*.28+rumore(x*4.3+1,y*4.3+7)*.17;
const lis=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
export function riva(x,z){const r=Math.hypot(x,z),t=Math.atan2(z,x);return 80+11*Math.sin(2*t+.6)+7*Math.sin(3*t+2.1)+4*Math.sin(5*t)+(fbm(x*.03+40,z*.03+40)-.5)*26-r}
function quota(x,z){const d=riva(x,z);if(d<0){const a=-d;return-(a*.055+Math.pow(Math.max(0,a-24),1.35)*.05)}
 let h=1.9*(1-Math.exp(-d*.085));h+=lis(9,42,d)*(fbm(x*.022,z*.022)*8.5-1.6);
 const m=Math.hypot(x+30,z+26),c=fbm(x*.07+3,z*.07+8);h+=lis(6,30,d)*31*Math.exp(-m*m/560)*(.72+.56*c);
 const l=Math.hypot(x-LAGO.x,z-LAGO.z)+(rumore(x*.25,z*.25)-.5)*3.5;if(l<26){const g=LAGO.y+.25+lis(LAGO.r,26,l)*.8,k=1-lis(13,26,l);h=h*(1-k)+g*k;if(l<LAGO.r)h=g-lis(LAGO.r,2,l)*1.9}
 return h}
export const H=new Float32Array((N+1)*(N+1));for(let j=0;j<=N;j++)for(let i=0;i<=N;i++)H[i+j*(N+1)]=Math.max(-13,quota(i*PASSO-META,j*PASSO-META));
export function alt(x,z){const a=(x+META)/PASSO,b=(z+META)/PASSO;if(a<0||b<0||a>=N||b>=N)return-13;const i=a|0,j=b|0,u=a-i,v=b-j,k=i+j*(N+1);return(H[k]*(1-u)+H[k+1]*u)*(1-v)+(H[k+N+1]*(1-u)+H[k+N+2]*u)*v}
export function pend(x,z){return Math.hypot(alt(x+.8,z)-alt(x-.8,z),alt(x,z+.8)-alt(x,z-.8))/1.6}
export const nelLago=(x,z)=>Math.hypot(x-LAGO.x,z-LAGO.z)<16&&alt(x,z)<LAGO.y;
// quanto un punto e' adatto all'erba, da 0 a 1
export const fertile=(x,z)=>{const h=alt(x,z);return nelLago(x,z)?0:lis(1.35,2.3,h)*(1-lis(.55,.95,pend(x,z)))*(1-lis(17,26,h)*.7)};
export function maglia(){const v=new Float32Array((N+1)*(N+1)*9),ix=new Uint32Array(N*N*6);let p=0;
 const S=[.97,.89,.72],S2=[.92,.80,.60],E1=[.40,.62,.24],E2=[.54,.72,.31],B=[.29,.49,.22],R=[.62,.55,.47],R2=[.46,.42,.38],mix=(a,b,t)=>a.map((q,i)=>q+(b[i]-q)*t);
 for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const x=i*PASSO-META,z=j*PASSO-META,h=H[i+j*(N+1)],q=(a,b)=>H[Math.min(N,Math.max(0,i+a))+Math.min(N,Math.max(0,j+b))*(N+1)],nx=q(-1,0)-q(1,0),nz=q(0,-1)-q(0,1),l=Math.hypot(nx,2*PASSO,nz),s=Math.hypot(nx,nz)/(2*PASSO),n=fbm(x*.09,z*.09),n2=rumore(x*.6,z*.6);
  let c=mix(S,S2,n2*.6);if(h<.25)c=mix(c,[.80,.69,.48],lis(.25,-.1,h)*.55);
  const e=mix(mix(E1,E2,n),B,lis(.5,.75,fbm(x*.05+20,z*.05))*.7);c=mix(c,e,lis(1.3,2.2,h+(n2-.5)*.7));c=mix(c,mix(R,R2,n2),lis(.62,1.0,s));c=mix(c,mix(R,R2,n),lis(20,30,h)*.55);
  if(nelLago(x,z))c=mix(c,[.55,.50,.33],.7);v.set([x,h,z,nx/l,2*PASSO/l,nz/l,...c],p);p+=9}
 p=0;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=i+j*(N+1);ix.set([k,k+N+1,k+1,k+1,k+N+1,k+N+2],p);p+=6}return{v,ix}}
