// L'isola ha una storia, e la forma ne e' la conseguenza:
//  1. resta il fianco di un vecchio vulcano: una dorsale bassa di basalto, sul lato da cui arrivano vento e onde;
//  2. li' il mare la mangia: falesie, piattaforma d'erosione a pelo d'acqua, massi crollati;
//  3. sul lato riparato si posa la sabbia bianca della barriera corallina: battigia, berma, duna, conca dietro la duna;
//  4. la corrente lungo riva trascina la sabbia di lato e costruisce una lingua;
//  5. la pioggia scende dalla dorsale, scava solchi, riempie lo stagno e un ruscello taglia la duna fino al mare;
//  6. attorno c'e' la laguna, poi la barriera dove rompono le onde, poi lo strapiombo. Davanti al ruscello la barriera
//     e' interrotta, perche' il corallo non cresce nell'acqua dolce.
export const LATO=130,N=256,PASSO=LATO/N,META=LATO/2,SOTTOVENTO=.62,VENTO=SOTTOVENTO+Math.PI,LAGO={x:-3.5,z:1.5,r:5,y:1.32},FOCE=-.95;
export function caso(seme){let s=seme>>>0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const T=new Float32Array(65536);{const r=caso(7);for(let i=0;i<65536;i++)T[i]=r()}
export function rumore(x,y){const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b),q=(m,n)=>T[(m&255)+(n&255)*256];return(q(i,j)*(1-u)+q(i+1,j)*u)*(1-v)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*v}
export const fbm=(x,y)=>rumore(x,y)*.55+rumore(x*2.1+9,y*2.1+3)*.28+rumore(x*4.3+1,y*4.3+7)*.17;
export const lis=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const ang=a=>Math.atan2(Math.sin(a),Math.cos(a)),gob=(t,c,l)=>{const d=ang(t-c)/l;return Math.exp(-d*d)},mis=(a,b,t)=>a+(b-a)*t;
export const esposto=(x,z)=>.5+.5*Math.cos(Math.atan2(z,x)-VENTO+(fbm(x*.07,z*.07)-.5)*.5); // 0 riparato, 1 in faccia al vento
// distanza dalla riva: positiva a terra, negativa in mare
export function riva(x,z){const t=Math.atan2(z,x),w=lis(.5,.85,esposto(x,z));let r=33.5+2.2*Math.sin(2*t+.9)-3.6*gob(t,SOTTOVENTO,.55)+10*gob(t,SOTTOVENTO+1.35,.27)+2*gob(t,SOTTOVENTO+1.05,.35);
 r+=w*((fbm(x*.16+40,z*.16+40)-.5)*13+1.5)+(1-w)*(fbm(x*.045+4,z*.045+9)-.5)*4;return r-Math.hypot(x,z)}
const DX=Math.cos(VENTO),DZ=Math.sin(VENTO);
export function dorsale(x,z){const u=x*DX+z*DZ-19,v=-x*DZ+z*DX,c=Math.sin(v*.13)*2.2;const g=Math.exp(-((u-c)*(u-c))/(u>c?52:96)-v*v/330);return g*(2.1+1.4*(1-Math.abs(fbm(x*.11+5,z*.11+2)*2-1)))}
// il ruscello: dallo stagno alla foce
export const RUS=[];{const r=caso(31),a0=Math.atan2(Math.sin(FOCE),Math.cos(FOCE));const x0=LAGO.x+Math.cos(a0)*LAGO.r*.8,z0=LAGO.z+Math.sin(a0)*LAGO.r*.8,x1=Math.cos(a0)*39,z1=Math.sin(a0)*39,l=Math.hypot(x1-x0,z1-z0),nx=-(z1-z0)/l,nz=(x1-x0)/l;for(let i=0;i<=60;i++){const t=i/60,m=Math.sin(t*8.5)*1.9*Math.sin(t*3.14)+Math.sin(t*19)*.35;RUS.push([x0+(x1-x0)*t+nx*m,z0+(z1-z0)*t+nz*m,t])}}
export function vicinoRus(x,z){let b=1e9,t=0;for(const p of RUS){const d=(p[0]-x)**2+(p[1]-z)**2;if(d<b){b=d;t=p[2]}}return[Math.sqrt(b),t]}
export const pelo=t=>mis(LAGO.y-.03,-.02,lis(.12,.92,t)); // quota dell'acqua lungo il ruscello
function quota(x,z){const d=riva(x,z),e=esposto(x,z),w=lis(.52,.80,e),t=Math.atan2(z,x);
 if(d<0){const a=-d,lag=mis(14.5,8.5,w),gola=Math.max(gob(t,FOCE,.15),.0),n=fbm(x*.17,z*.17);
  // piattaforma d'erosione sotto la falesia, sabbia che digrada sotto la spiaggia
  const costa=mis(-a*.105,-.16-a*.05-Math.max(0,a-3.5)*.22,w);let f=Math.max(costa,-1.25-.35*n);
  f+=lis(.60,.72,rumore(x*.33+7,z*.33))*lis(4,7,a)*.55*(1-gola);                       // teste di corallo
  const cr=-.34-.22*rumore(x*.5,z*.5);f=mis(f,Math.max(f,cr),lis(lag-4.2,lag-.6,a)*(1-gola));f=mis(f,Math.min(f,-1.9),lis(.12,.75,gola)*lis(2,8,a));
  if(a>lag+1.6)f-=Math.pow(a-lag-1.6,1.25)*.62;return f}
 // lato riparato: battigia ripida, berma, duna, conca
 const du=1+.35*(fbm(x*.09+11,z*.09)-.5)*2;const sp=d<4.2?1.0*Math.pow(d/4.2,.82):d<6.5?mis(1.0,.90,lis(4.2,6.5,d)):d<10.5?mis(.90,1.62*du,lis(6.5,10.5,d)):mis(1.62*du,1.24,lis(10.5,15.5,d));
 // lato esposto: gradino di roccia
 const alta=1.7+1.6*fbm(x*.13+2,z*.13+8),fa=-.1+lis(.2,1.9,d)*alta;let h=mis(sp,fa,w);
 h+=dorsale(x,z)*lis(.4,6,d);h+=lis(13,20,d)*(fbm(x*.07,z*.07)-.45)*.9*(1-w);
 const l=Math.hypot(x-LAGO.x,(z-LAGO.z)*1.18)+(rumore(x*.35,z*.35)-.5)*2.4;if(l<12){const g=LAGO.y+.12+lis(LAGO.r,12,l)*.35;h=mis(h,g,1-lis(LAGO.r+1,12,l));if(l<LAGO.r)h=LAGO.y+.12-lis(LAGO.r,1,l)*1.3}
 return h}
export const H=new Float32Array((N+1)*(N+1)),ACQUA=new Float32Array((N+1)*(N+1));for(let j=0;j<=N;j++)for(let i=0;i<=N;i++)H[i+j*(N+1)]=Math.max(-9,quota(i*PASSO-META,j*PASSO-META));
// ---- pioggia vera: gocce che scendono, scavano e depositano
{const r=caso(5),M=N+1;for(let g=0;g<17000;g++){let x=(r()*.7+.15)*N,y=(r()*.7+.15)*N;if(dorsale(x*PASSO-META,y*PASSO-META)<.5&&r()<.75)continue;let dx=0,dy=0,v=1,q=1,s=0;for(let k=0;k<70;k++){const i=x|0,j=y|0;if(i<1||j<1||i>=N-1||j>=N-1)break;const u=x-i,w=y-j,c=i+j*M,a=H[c],b=H[c+1],d=H[c+M],e=H[c+M+1],h=(a*(1-u)+b*u)*(1-w)+(d*(1-u)+e*u)*w;if(h<.75)break;ACQUA[c]+=q;const gx=(b-a)*(1-w)+(e-d)*w,gy=(d-a)*(1-u)+(e-b)*u;dx=dx*.28-gx*.72;dy=dy*.28-gy*.72;const l=Math.hypot(dx,dy);if(l<1e-5)break;dx/=l;dy/=l;const nx=x+dx,ny=y+dy,i2=nx|0,j2=ny|0,c2=i2+j2*M,u2=nx-i2,w2=ny-j2,h2=(H[c2]*(1-u2)+H[c2+1]*u2)*(1-w2)+(H[c2+M]*(1-u2)+H[c2+M+1]*u2)*w2,dh=h2-h,cap=Math.max(-dh,.004)*v*q*2.6;let m;if(dh>0||s>cap){m=dh>0?Math.min(dh,s):(s-cap)*.28;s-=m}else{m=-Math.min((cap-s)*.10,-dh);s-=m}
  H[c]+=m*(1-u)*(1-w);H[c+1]+=m*u*(1-w);H[c+M]+=m*(1-u)*w;H[c+M+1]+=m*u*w;v=Math.sqrt(Math.max(.02,v*v-dh*6));q*=.975;x=nx;y=ny}}
 // il ruscello taglia la duna: letto piatto, sponde morbide
 for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const x=i*PASSO-META,z=j*PASSO-META,c=i+j*M,[d,t]=vicinoRus(x,z);if(d<5&&H[c]>-1.2){const lar=mis(.55,1.7,t*t),y=pelo(t)-.20;H[c]=Math.min(H[c],mis(y,Math.max(y,H[c]),lis(lar*.55,lar+2.2,d)));if(t<.86&&d>lar)H[c]=Math.max(H[c],mis(pelo(t)+.07,H[c],lis(lar+.8,lar+3,d)))}H[c]+=(rumore(x*1.9,z*1.9)-.5)*.05*lis(.5,1.2,H[c])}}
export function alt(x,z){const a=(x+META)/PASSO,b=(z+META)/PASSO;if(a<0||b<0||a>=N||b>=N)return-9;const i=a|0,j=b|0,u=a-i,v=b-j,k=i+j*(N+1);return(H[k]*(1-u)+H[k+1]*u)*(1-v)+(H[k+N+1]*(1-u)+H[k+N+2]*u)*v}
export function pend(x,z){return Math.hypot(alt(x+.6,z)-alt(x-.6,z),alt(x,z+.6)-alt(x,z-.6))/1.2}
export const nelLago=(x,z)=>Math.hypot(x-LAGO.x,z-LAGO.z)<8&&alt(x,z)<LAGO.y||(()=>{const[d]=vicinoRus(x,z);return d<.8})();
// roccia affiorante: dove la dorsale e' ripida o il mare l'ha pulita
export const roccia=(x,z,s=pend(x,z),h=alt(x,z))=>{const e=esposto(x,z),D=dorsale(x,z),n=fbm(x*.23+3,z*.23+1);return Math.min(1,lis(.62,1.0,s+(n-.5)*.5)+lis(.55,.72,e)*lis(3.4,.4,riva(x,z))*lis(-9.5,-6,riva(x,z))+lis(2.0,3.6,D)*lis(.45,.70,n))};
export const fertile=(x,z)=>{const h=alt(x,z),s=pend(x,z);return nelLago(x,z)?0:lis(1.02,1.42,h)*(1-lis(.55,.9,s))*(1-roccia(x,z,s,h))};
// dove cresce cosa, da 0 a 1
export function adatto(tipo,x,z){const h=alt(x,z),s=pend(x,z),d=riva(x,z),l=Math.hypot(x-LAGO.x,z-LAGO.z),rc=roccia(x,z,s,h),[dr]=vicinoRus(x,z);if(h<.85||dr<1.7||l<LAGO.r+.9||rc>.35)return 0;const um=Math.max(lis(11,6.2,l),lis(5.5,2,dr));
 if(tipo=='palma')return s>.55?0:Math.max(lis(6.2,8,d)*lis(17,13,d)*(1-esposto(x,z)*.55),um*.8,.07);
 if(tipo=='frutto')return h<1.25||s>.6?0:.25+.6*um+.3*lis(13,17,d);
 if(tipo=='banano')return h<1.2||s>.6?0:um*um*1.1+.05;
 if(tipo=='felce')return h<1.2||s>.85?0:.55*um+lis(.8,2.5,dorsale(x,z))*.7;
 return 1}
export function maglia(){const v=new Float32Array((N+1)*(N+1)*12),ix=new Uint32Array(N*N*6);let p=0;const mix=(a,b,t)=>a.map((q,i)=>q+(b[i]-q)*t);
 const S=[.98,.91,.76],S2=[.93,.82,.63],E1=[.33,.53,.20],E2=[.47,.63,.27],B=[.24,.41,.18],BA=[.37,.345,.33],BA2=[.50,.46,.42],FE=[.58,.40,.30],SU=[.47,.36,.25],LI=[.62,.63,.44],COR=[[.86,.52,.50],[.83,.70,.42],[.62,.50,.66]];
 for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const x=i*PASSO-META,z=j*PASSO-META,h=H[i+j*(N+1)],q=(a,b)=>H[Math.min(N,Math.max(0,i+a))+Math.min(N,Math.max(0,j+b))*(N+1)],nx=q(-1,0)-q(1,0),nz=q(0,-1)-q(0,1),l=Math.hypot(nx,2*PASSO,nz),s=Math.hypot(nx,nz)/(2*PASSO),n=fbm(x*.13,z*.13),n2=rumore(x*.7,z*.7),n3=rumore(x*2.3,z*2.3),d=riva(x,z);
  let c=mix(S,S2,n2*.6),sab=1,um=0;const rc=h>-1.7?roccia(x,z,s,h):0,ac=Math.min(1,ACQUA[i+j*(N+1)]/46);
  const er=lis(1.0,1.42,h+(n2-.5)*.35);if(er>0){let e=mix(mix(E1,E2,n),B,Math.max(lis(.5,.75,fbm(x*.08+20,z*.08))*.6,ac*.55));e=mix(e,SU,lis(.34,.62,s+(n3-.5)*.2)*.85);c=mix(c,e,er);sab=1-er}
  if(rc>0){const fascia=Math.sin(h*4.6+n*5)*.5+.5;let b=mix(BA,BA2,n2*.7+n3*.3);b=mix(b,FE,fascia*fascia*.42);b=mix(b,LI,lis(.6,.8,n3)*lis(1.6,2.6,h)*.55);b=mix(b,[.20,.205,.21],lis(.75,.1,h)*.75);c=mix(c,b,rc);sab*=1-rc}
  const L=Math.hypot(x-LAGO.x,z-LAGO.z),[dr,t]=vicinoRus(x,z);if(L<9&&h<LAGO.y+.12||dr<1.5+t){const k=L<9&&h<LAGO.y+.12?1:lis(1.5+t,.5,dr);um=k;c=mix(c,mix([.52,.45,.32],[.70,.64,.54],n3),k*(1-t*.5)*.85)}
  if(h<-.3){const a=-d,cor=lis(.60,.72,rumore(x*.33+7,z*.33))*lis(4,7,a)+lis(-.95,-.5,h)*lis(5,9,a);if(cor>.05){const k=COR[(rumore(x*.9+3,z*.9)*3)|0]||COR[0];c=mix(c,mix(k,[.40,.42,.33],n3*.55),Math.min(1,cor)*.9);sab*=1-Math.min(1,cor)}c=mix(c,[.42,.52,.50],lis(-2.2,-5,h)*.6)}
  v.set([x,h,z,nx/l,2*PASSO/l,nz/l,...c,rc,um,sab],p);p+=12}
 p=0;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=i+j*(N+1);if((i+j)&1)ix.set([k,k+N+1,k+1,k+1,k+N+1,k+N+2],p);else ix.set([k,k+N+1,k+N+2,k,k+N+2,k+1],p);p+=6}return{v,ix}}
