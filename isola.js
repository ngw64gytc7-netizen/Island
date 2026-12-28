// La scena: mette insieme isola, vita, naufrago, telecamera e comandi.
import{maglia as magliaTerra,alt,pend,nelLago,riva,rumore,caso,LAGO,N,H}from'./terreno.js';
import*as MD from'./modelli.js';
import{motore,mol,guarda,prosp,orto,inversa}from'./motore.js';
import{Vita,SP,GIORNO,C}from'./vita.js';
import{caricaUomo,posa,ossa}from'./uomo.js';
const $=i=>document.getElementById(i),cv=$('c'),G=motore(cv),cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lis=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a.map((q,i)=>q+(b[i]-q)*t),giro=a=>Math.atan2(Math.sin(a),Math.cos(a));
if(!G){$('carica').textContent='Questo browser non riesce a disegnare in 3D. Prova ad aggiornarlo.';throw Error('webgl2')}
const{gl,PR}=G;let W,Hh,dpr=1,qual=1,scala=1,lenti=0;function misura(){dpr=Math.min(devicePixelRatio||1,2)*scala;W=innerWidth;Hh=innerHeight;cv.width=W*dpr;cv.height=Hh*dpr}addEventListener('resize',misura);misura();
// ---- mondo fermo
const vita=new Vita(21);vita.t=GIORNO*.1;const r=caso(99);
const terra=G.maglia(magliaTerra(),9,[3,3,3]);
const K=(m,n)=>G.copie(G.maglia(m),n),m={palma:K(MD.palma(),300),palmaL:K(MD.palma(true),300),ibisco:K(MD.ibisco(),320),banano:K(MD.banano(),420),felce:K(MD.felce(),760),sasso:K(MD.sasso(),200),conchiglia:K(MD.conchiglia(),220),maiale:K(MD.maialino(),80),varano:K(MD.varano(),30),granchio:K(MD.granchio(),140),gabbiano:K(MD.gabbiano(),50),pesce:K(MD.pesce(),220),farfalla:K(MD.farfalla(),60),capanna:K(MD.capanna(),1),falo:K(MD.falo(),1),zattera:K(MD.zattera(),1)};
// il campo: dove la spiaggia guarda il mare aperto
const ANG=.62;let CA=null;for(let q=112;q>40;q-=.25){const x=Math.cos(ANG)*q,z=Math.sin(ANG)*q;if(alt(x,z)>1.5){CA={x,z};break}}
const verso=Math.atan2(CA.x,CA.z),via=(d,l)=>({x:CA.x-Math.sin(verso)*d+Math.cos(verso)*l,z:CA.z-Math.cos(verso)*d-Math.sin(verso)*l});
const cap=via(3.2,2.4),fal=via(-1.6,-.6),zat=via(-9.5,4.6);
const lontano=(x,z,d)=>Math.hypot(x-cap.x,z-cap.z)>d&&Math.hypot(x-fal.x,z-fal.z)>d*.8;
vita.piante=vita.piante.filter(p=>lontano(p.x,p.z,4.6));
const D={banano:[],felce:[],sasso:[],conchiglia:[]};
function semina(l,n,f,s0,s1){for(let i=0,t=0;i<n&&t<n*60;t++){const x=(r()-.5)*220,z=(r()-.5)*220,h=alt(x,z);if(!lontano(x,z,3.6)||!f(x,z,h))continue;l.push([x,h-.04,z,s0+r()*(s1-s0),r()*6.28,r(),r(),.9+r()*.25]);i++}}
const lago=(x,z)=>Math.hypot(x-LAGO.x,z-LAGO.z),bosco=(x,z)=>rumore(x*.06+50,z*.06+9);
semina(D.banano,330,(x,z,h)=>h>1.9&&h<13&&pend(x,z)<.6&&lago(x,z)>10.5&&(bosco(x,z)>.52||lago(x,z)<15),.9,1.9);
semina(D.felce,620,(x,z,h)=>h>1.8&&h<20&&pend(x,z)<.75&&lago(x,z)>10.2&&bosco(x,z)>.42,.6,1.35);
semina(D.sasso,130,(x,z,h)=>(h>-1.6&&h<.9&&rumore(x*.05,z*.05)>.6)||(h>9&&pend(x,z)>.5),.5,2.1);semina(D.conchiglia,200,(x,z,h)=>h>.15&&h<1.35,.7,1.6);
// ---- naufrago
const io={x:via(-4.2,-1.2).x,z:via(-4.2,-1.2).z,y:0,yaw:verso+2.5,t:0,k:0,corre:0,nuota:0,vx:0,vz:0,meta:null};io.y=alt(io.x,io.z);const OS=new Float32Array(13*16);let UO=null;
const cam={yaw:verso+1.38,pit:.15,d:5.4,o:[0,0,0],f:[io.x,io.y+1.2,io.z],tocco:0};
// ---- tessitura delle altezze e dell'erba viva
const tex=(i)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);return t};
tex(1);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R32F,N+1,N+1,0,gl.RED,gl.FLOAT,H);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);
const EV=new Uint8Array(C*C);const tv=tex(2);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,C,C,0,gl.RED,gl.UNSIGNED_BYTE,EV);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);
function erbaViva(){for(let i=0;i<C*C;i++)EV[i]=vita.erba[i]*255;gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,tv);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,C,C,gl.RED,gl.UNSIGNED_BYTE,EV)}
gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,G.ot);
// erba: ogni ciuffo ha un posto casuale che segue la telecamera
const NE=15000,er=G.copie(G.maglia(MD.ciuffo()),NE,1);for(let i=0;i<NE*4;i++)er.d[i]=r();er.k=NE;G.carica(er);
const mare=G.maglia((()=>{const v=[],i=[],n=24;for(let a=0;a<=n;a++)for(let b=0;b<=n;b++)v.push(a/n*2-1,0,b/n*2-1);for(let a=0;a<n;a++)for(let b=0;b<n;b++){const q=a*(n+1)+b;i.push(q,q+1,q+n+1,q+1,q+n+2,q+n+1)}return{v:new Float32Array(v),i:new Uint16Array(i)}})(),3,[3]);
// ---- comandi: levetta a sinistra, telecamera col resto dello schermo
const dita=new Map(),lev={on:0,x:0,y:0,cx:0,cy:0},tasti={};let piz=0;const manopola=$('man'),base=$('lev');
function centro(){const b=base.getBoundingClientRect();lev.cx=b.left+b.width/2;lev.cy=b.top+b.height/2}
cv.onpointerdown=e=>{centro();const l=Math.hypot(e.clientX-lev.cx,e.clientY-lev.cy)<88&&![...dita.values()].some(d=>d.l);dita.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now(),l,m:0});if(l)leva(e);try{cv.setPointerCapture(e.pointerId)}catch(_){}
 const v=[...dita.values()].filter(d=>!d.l);if(v.length==2)piz=Math.hypot(v[0].x-v[1].x,v[0].y-v[1].y)/cam.d};
function leva(e){let a=(e.clientX-lev.cx)/46,b=(e.clientY-lev.cy)/46;const l=Math.hypot(a,b);if(l>1){a/=l;b/=l}lev.x=a;lev.y=b;lev.on=1;io.meta=null;manopola.style.transform=`translate(${a*36}px,${b*36}px)`}
cv.onpointermove=e=>{const d=dita.get(e.pointerId);if(!d)return;if(d.l)return leva(e);const a=e.clientX-d.x,b=e.clientY-d.y;d.x=e.clientX;d.y=e.clientY;if(Math.hypot(d.x-d.x0,d.y-d.y0)>9)d.m=1;const v=[...dita.values()].filter(q=>!q.l);if(v.length==2){v[0].m=v[1].m=1;cam.d=cl(Math.hypot(v[0].x-v[1].x,v[0].y-v[1].y)/piz,2.4,34);if(!isFinite(cam.d))cam.d=5}else if(d.m){cam.yaw-=a*.0062;cam.pit=cl(cam.pit+b*.0048,-.22,1.2);cam.tocco=2.5}};
const pinza=()=>0;cv.onpointerup=cv.onpointercancel=e=>{const d=dita.get(e.pointerId);dita.delete(e.pointerId);if(!d)return;if(d.l){lev.on=lev.x=lev.y=0;manopola.style.transform=''}else if(!d.m&&performance.now()-d.t<350&&e.type=='pointerup')tocca(e.clientX,e.clientY)};
{const vv=cv.onpointermove;cv.onpointermove=e=>{const v=[...dita.values()].filter(q=>!q.l);if(v.length==2){const d=dita.get(e.pointerId);if(d&&!d.l){d.x=e.clientX;d.y=e.clientY;d.m=1;const l=Math.hypot(v[0].x-v[1].x,v[0].y-v[1].y);cam.d=cl(cam.d*(pd?pd/l:1),2.4,34);pd=l;return}}vv(e)}}let pd=0;addEventListener('pointerup',()=>pd=0);addEventListener('pointerdown',()=>pd=0,true);
cv.addEventListener('wheel',e=>{cam.d=cl(cam.d*Math.exp(e.deltaY*.0012),2.4,34);e.preventDefault()},{passive:false});addEventListener('keydown',e=>tasti[e.key.toLowerCase()]=1);addEventListener('keyup',e=>tasti[e.key.toLowerCase()]=0);
let VP=null,INV=null,scelto=null;const proietta=(x,y,z)=>{const w=VP[3]*x+VP[7]*y+VP[11]*z+VP[15];return w<.1?null:[(VP[0]*x+VP[4]*y+VP[8]*z+VP[12])/w*.5*W+W/2,Hh/2-(VP[1]*x+VP[5]*y+VP[9]*z+VP[13])/w*.5*Hh,w]};
function tocca(x,y){let b=null,bd=38;for(const a of vita.an){const q=proietta(a.x,a.y+.25,a.z);if(!q||q[2]>45)continue;const d=Math.hypot(q[0]-x,q[1]-y);if(d<bd){bd=d;b=a}}if(b){scelto=b;scheda();return}scelto=null;$('sch').hidden=true;
 const a=x/W*2-1,c=1-y/Hh*2,u=(z)=>{const I=INV,w=I[3]*a+I[7]*c+I[11]*z+I[15];return[(I[0]*a+I[4]*c+I[8]*z+I[12])/w,(I[1]*a+I[5]*c+I[9]*z+I[13])/w,(I[2]*a+I[6]*c+I[10]*z+I[14])/w]},p=u(-1),q=u(1),d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=Math.hypot(...d);for(let s=.3;s<140;s+=.15+s*.004){const X=p[0]+d[0]/l*s,Y=p[1]+d[1]/l*s,Z=p[2]+d[2]/l*s;if(Y<Math.max(alt(X,Z),-.05)){if(Math.hypot(X,Z)<122)io.meta={x:X,z:Z,t:performance.now()};break}}}
// ---- muovere lui
function muovi(dt){let a=lev.x,b=lev.y;if(tasti.w||tasti.arrowup)b-=1;if(tasti.s||tasti.arrowdown)b+=1;if(tasti.a||tasti.arrowleft)a-=1;if(tasti.d||tasti.arrowright)a+=1;let l=Math.hypot(a,b),vx=0,vz=0,f=0;
 const c=Math.cos(cam.yaw),s=Math.sin(cam.yaw);if(l>.12){io.meta=null;f=Math.min(1,l);vx=(-b*s-a*c)/l;vz=(-b*c+a*s)/l;if(cam.tocco<=0)cam.yaw+=giro(Math.atan2(vx,vz)-cam.yaw)*Math.min(1,dt*.75)*cl(1.15-Math.abs(giro(Math.atan2(vx,vz)-cam.yaw))/2.6)}
 else if(io.meta){const x=io.meta.x-io.x,z=io.meta.z-io.z,d=Math.hypot(x,z);if(d<.3||performance.now()-io.meta.t>30000)io.meta=null;else{f=Math.min(.62,d);if(d>9)f=1;vx=x/d;vz=z/d;if(cam.tocco<=0)cam.yaw+=giro(Math.atan2(vx,vz)-cam.yaw)*Math.min(1,dt*.7)}}
 cam.tocco-=dt;const prof=-alt(io.x,io.z),inAcqua=prof>1.12&&!nelLago(io.x,io.z);io.nuota+=((inAcqua?1:0)-io.nuota)*Math.min(1,dt*3.5);io.corre+=((f>.8&&!inAcqua?1:0)-io.corre)*Math.min(1,dt*5);
 const guado=cl(prof/1.1),v=(inAcqua?1.7:(1.75+2.7*io.corre)*(1-.5*guado))*(f>.1?Math.max(.45,f>.8?1:f/.62):0);io.vx+=(vx*v-io.vx)*Math.min(1,dt*9);io.vz+=(vz*v-io.vz)*Math.min(1,dt*9);const w=Math.hypot(io.vx,io.vz);
 if(w>.1)io.yaw+=giro(Math.atan2(io.vx,io.vz)-io.yaw)*Math.min(1,dt*9);let X=io.x+io.vx*dt,Z=io.z+io.vz*dt;const sp=(x,z,q)=>{const dx=X-x,dz=Z-z,d=Math.hypot(dx,dz);if(d<q){const k=q/(d||1);X=x+dx*k+dz*.02;Z=z+dz*k-dx*.02}};for(const p of vita.piante)if(p.cr>.35&&Math.abs(p.x-X)<2&&Math.abs(p.z-Z)<2)sp(p.x,p.z,p.tipo=='palma'?.42:.78);for(const q of D.sasso)if(Math.abs(q[0]-X)<3)sp(q[0],q[2],q[3]*.95);sp(fal.x,fal.z,.95);sp(cap.x,cap.z,1.9);
 if(Math.hypot(X,Z)<124&&(pend(X,Z)<1.15||alt(X,Z)<alt(io.x,io.z))){io.x=X;io.z=Z}else{io.meta=null}
 io.k+=(cl(w/1.1)-io.k)*Math.min(1,dt*9);io.t+=dt*(w<.05?0:3.1+w*2.05);const g=Math.max(alt(io.x,io.z),-1.25),ty=g*(1-io.nuota)+(-.10+.05*Math.sin(tm*1.6))*io.nuota;io.y+=(ty-io.y)*Math.min(1,dt*14)}
function telecamera(dt){const h=io.nuota>.5?.45:1.28,k=1-Math.exp(-dt*9);cam.f[0]+=(io.x-cam.f[0])*k;cam.f[1]+=(io.y+h-cam.f[1])*k;cam.f[2]+=(io.z-cam.f[2])*k;const lat=.34*cl(1-(cam.d-4)/9),c=Math.cos(cam.pit),F=[cam.f[0]-Math.cos(cam.yaw)*lat,cam.f[1]+.12,cam.f[2]+Math.sin(cam.yaw)*lat];let d=cam.d;const p=q=>[F[0]-Math.sin(cam.yaw)*c*q,F[1]+Math.sin(cam.pit)*q,F[2]-Math.cos(cam.yaw)*c*q];const o=p(d);o[1]=Math.max(o[1],Math.max(alt(o[0],o[2]),-.0)+.42);cam.o=o;cam.F=F}
// ---- luce del giorno
let ora=.24,veloc=1,tm=0;function luce(){const a=ora/.74*Math.PI,s=Math.sin(a),g=ora<.74?lis(.0,.26,s):0,alba=ora<.74?1-lis(.10,.62,s):1,pio=pioggia;let sole=[Math.cos(a)*.72,.10+s*.95,.52],C1=mix([2.25,2.02,1.62],[2.1,1.12,.52],alba),ci=mix([.23,.50,.92],[.30,.38,.70],alba),su=mix([.44,.38,.25],[.40,.27,.20],alba),oz=mix([.66,.86,.98],[1.0,.66,.46],alba);if(g<.02){sole=[-.35,.80,.45]}const n=1-g;C1=mix(C1,[.26,.36,.58],n);ci=mix(ci,[.055,.10,.23],n);su=mix(su,[.05,.06,.08],n);oz=mix(oz,[.10,.18,.31],n);if(g>0&&g<.35){const k=Math.abs(g-.02)<.0?0:1;C1=C1.map(v=>v*(.35+.65*lis(0,.3,g)))}
 C1=C1.map(v=>v*(1-.62*pio));ci=mix(ci,[.36,.46,.55].map(v=>v*(.25+.75*g)),pio*.7);oz=mix(oz,[.62,.72,.76].map(v=>v*(.2+.8*g)),pio*.8);const l=Math.hypot(...sole);return{sole:sole.map(v=>v/l),C1,ci,su,oz,notte:n}}
let pioggia=0,LU=luce();
function comuni(P,occ){const u=P.u;gl.useProgram(P.p);gl.uniformMatrix4fv(u.uVP,false,VPa);if(u.uTv)gl.uniform1f(u.uTv,tm);if(u.uT)gl.uniform1f(u.uT,tm);if(u.uOcc)gl.uniform3fv(u.uOcc,cam.o);if(u.uSole)gl.uniform3fv(u.uSole,LU.sole);if(u.uSoleC)gl.uniform3fv(u.uSoleC,LU.C1);if(u.uCielo)gl.uniform3fv(u.uCielo,LU.ci);if(u.uSuolo)gl.uniform3fv(u.uSuolo,LU.su);if(u.uOriz)gl.uniform3fv(u.uOriz,LU.oz);if(u.uPioggia)gl.uniform1f(u.uPioggia,pioggia);if(u.uAlt)gl.uniform1i(u.uAlt,1);if(u.uVita)gl.uniform1i(u.uVita,2);if(u.uOmbra)gl.uniform1i(u.uOmbra,3);if(u.uLuce)gl.uniformMatrix4fv(u.uLuce,false,LV);if(u.uFalo)gl.uniform4f(u.uFalo,fal.x,alt(fal.x,fal.z)+.75,fal.z,(.10+.95*LU.notte)*(1+.10*Math.sin(tm*11)+.07*Math.sin(tm*17.3)));if(u.uLui)gl.uniform3f(u.uLui,io.x,io.y+1,io.z);if(u.uChi)gl.uniform4fv(u.uChi,CHI);return u}
let VPa,LV;const CHI=new Float32Array(32),metti=(M,x,y,z,s,a,b,c,d)=>{if(M.k>=M.max)return;const i=M.k*8;M.d[i]=x;M.d[i+1]=y;M.d[i+2]=z;M.d[i+3]=s;M.d[i+4]=a;M.d[i+5]=b;M.d[i+6]=c;M.d[i+7]=d;M.k++};
metti(m.capanna,cap.x,alt(cap.x,cap.z)-.05,cap.z,1,verso,0,.5,1);metti(m.falo,fal.x,alt(fal.x,fal.z)-.03,fal.z,1,verso+.6,0,.5,1);metti(m.zattera,zat.x,Math.max(alt(zat.x,zat.z),0)-.02,zat.z,1,verso+.5,0,.5,1);
const farf=Array.from({length:46},()=>({p:null,a:r()*6,c:r()}));
function copie(){const PI=['palma','palmaL','ibisco','banano','felce','sasso','conchiglia'],BE=['maiale','varano','granchio','gabbiano','pesce','farfalla'];for(const k of[...PI,...BE])m[k].k=0;const o=cam.o,fx=cam.F[0]-o[0],fy=cam.F[1]-o[1],fz=cam.F[2]-o[2],l=Math.hypot(fx,fy,fz),R=SR+7;
 const vede=(x,z,q,mx)=>{const a=x-o[0],b=z-o[2],d=Math.hypot(a,b);return d<mx&&((a*fx+b*fz)/l>-q||Math.hypot(x-io.x,z-io.z)<R)?d:0};
 for(const p of vita.piante){if(p.cr<.03)continue;const s=(p.tipo=='palma'?.25+.75*p.cr:.3+.7*p.cr)*p.g,d=vede(p.x,p.z,9,p.tipo=='palma'?420:130);if(!d)continue;if(p.tipo=='palma')metti(d<58?m.palma:m.palmaL,p.x,p.y,p.z,s,p.a,p.c,p.c,.85+p.c*.4);else metti(m.ibisco,p.x,p.y-.05,p.z,s*1.1,p.a,p.c,p.c,1)}
 for(const k of['banano','felce','sasso','conchiglia'])for(const q of D[k])if(vede(q[0],q[2],3,k=='conchiglia'?34:k=='felce'?70:170))metti(m[k],...q);
 for(const a of vita.an){const d=vede(a.x,a.z,3,a.s=='gabbiano'?260:85);if(!d)continue;const g=.5+.5*cl(a.eta/SP[a.s].ad),s=g*{maiale:1.05,varano:1.1,granchio:1.2,gabbiano:1.35,pesce:1.5}[a.s];metti(m[a.s],a.x,a.y,a.z,s,a.yaw,a.roll||0,a.ph,a.s=='pesce'?a.c:-1)}
 if(LU.notte<.6&&pioggia<.3)for(const f of farf){if(!f.p||f.p.via||Math.hypot(f.p.x-io.x,f.p.z-io.z)>40){const v=vita.piante[Math.random()*vita.piante.length|0];f.p=v&&v.tipo=='frutto'&&Math.hypot(v.x-io.x,v.z-io.z)<32?v:null;if(!f.p)continue}const t=tm*.7+f.a*9,x=f.p.x+Math.sin(t)*1.1+Math.sin(t*2.7)*.4,z=f.p.z+Math.cos(t*.83)*1.1;metti(m.farfalla,x,f.p.y+1.05+Math.sin(t*1.9)*.35,z,1.25,t*1.3,0,tm*16+f.a,f.c)}
 for(const k of[...PI,...BE])if(m[k].k)G.carica(m[k]);
 CHI.fill(0);CHI.set([io.x,io.y,io.z,1]);const v=vita.an.filter(a=>a.s!='pesce'&&a.s!='gabbiano').map(a=>[Math.hypot(a.x-cam.f[0],a.z-cam.f[2]),a]).sort((a,b)=>a[0]-b[0]).slice(0,7);v.forEach(([,a],i)=>CHI.set([a.x,a.y,a.z,a.s=='granchio'?.4:.85],4+i*4))}
let SR=20;['capanna','falo','zattera'].forEach(k=>G.carica(m[k]));
function disegna(){copie();G.conto.tri=G.conto.giri=0;const asp=W/Hh,fv=asp<1?1.16:.86,V=guarda(cam.o,cam.F);VP=mol(prosp(fv,asp,.12,900),V);INV=inversa(VP);
 SR=cl(cam.d*1.5+12,18,44);const S=LU.sole,fw=[Math.sin(cam.yaw)*SR*.55,0,Math.cos(cam.yaw)*SR*.55],q=SR*2/2048,cx=io.x+fw[0],cz=io.z+fw[2],cy=io.y;let Lv=guarda([S[0]*70,S[1]*70,S[2]*70],[0,0,0]);const lx=Lv[0]*cx+Lv[4]*cy+Lv[8]*cz,ly=Lv[1]*cx+Lv[5]*cy+Lv[9]*cz,lz=Lv[2]*cx+Lv[6]*cy+Lv[10]*cz;Lv[12]=-Math.round(lx/q)*q;Lv[13]=-Math.round(ly/q)*q;Lv[14]=-lz-70;LV=mol(orto(SR,1,150),Lv);
 if(UO)ossa(posa({t:io.t,k:io.k,corre:io.corre,T:tm,nuota:io.nuota}),io.x,io.y,io.z,io.yaw,OS);
 // ombre
 gl.bindFramebuffer(gl.FRAMEBUFFER,G.of);gl.viewport(0,0,G.OM,G.OM);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthMask(true);gl.disable(gl.CULL_FACE);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.6,3);VPa=LV;let u=comuni(PR.oPiante);gl.uniform1f(u.uSpinta,0);for(const k of['palma','ibisco','banano','felce','sasso','capanna','falo','zattera'])G.disegna(m[k],m[k].k);comuni(PR.oBestie);for(const k of['maiale','varano','granchio','gabbiano'])G.disegna(m[k],m[k].k);if(UO){u=comuni(PR.oUomo);gl.uniformMatrix4fv(u.uOs,false,OS);G.disegna(UO.m)}gl.disable(gl.POLYGON_OFFSET_FILL);
 // scena
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.clear(gl.DEPTH_BUFFER_BIT);VPa=VP;
 if(UO){u=comuni(PR.uomo);gl.uniformMatrix4fv(u.uOs,false,OS);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,UO.t);gl.uniform1i(u.uPelle,0);gl.uniform3fv(u.uStoffa,[.85,.16,.10]);G.disegna(UO.m)}
 u=comuni(PR.piante);gl.uniform1f(u.uSpinta,1);gl.uniform1f(u.uTrasp,1);for(const k of['ibisco','banano','felce'])G.disegna(m[k],m[k].k);gl.uniform1f(u.uSpinta,0);for(const k of['palma','palmaL'])G.disegna(m[k],m[k].k);gl.uniform1f(u.uTrasp,.0);for(const k of['sasso','conchiglia','capanna','falo','zattera'])G.disegna(m[k],m[k].k);
 u=comuni(PR.bestie);gl.uniform1f(u.uTrasp,0);gl.uniform3f(u.uLui,cam.o[0],cam.o[1]+.001,cam.o[2]);for(const k of['maiale','varano','granchio','gabbiano','pesce','farfalla'])G.disegna(m[k],m[k].k);
 u=comuni(PR.erba);gl.uniform1f(u.uTrasp,1);const R=30,fc=[io.x+Math.sin(cam.yaw)*R*.62,0,io.z+Math.cos(cam.yaw)*R*.62];gl.uniform3fv(u.uFuoco,fc);gl.uniform1f(u.uRaggio,R);gl.uniform3f(u.uLui,cam.o[0],cam.o[1]+.001,cam.o[2]);if(cam.d<20)G.disegna(er,Math.round(NE*qual));
 u=comuni(PR.terra);gl.uniform1f(u.uUmido,vita.umido);G.disegna(terra);
 gl.depthFunc(gl.LEQUAL);u=comuni(PR.cielo);gl.uniformMatrix4fv(u.uInv,false,INV);gl.uniform1f(u.uNubi,cl(vita.vapore*.55+pioggia*.6));gl.uniform1f(u.uNotte,LU.notte);G.disegna(G.quadro);gl.depthFunc(gl.LESS);
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);u=comuni(PR.mare);gl.uniform4f(u.uPiano,LAGO.x,LAGO.y,LAGO.z,13.5);G.disegna(mare);gl.uniform4f(u.uPiano,0,0,0,820);G.disegna(mare);
 gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);u=comuni(PR.fuoco);const fy=alt(fal.x,fal.z)+.06,dx=[V[0],0,V[8]];for(let i=0;i<3;i++){gl.uniform4f(u.uDove,fal.x+Math.sin(i*2.1)*.10,fy,fal.z+Math.cos(i*2.1)*.10,1);gl.uniform1f(u.uT,tm+i*3.3);gl.uniform3fv(u.uDx,dx);G.disegna(G.quadro)}
 if(pioggia>.05){u=comuni(PR.gocce);gl.uniform3fv(u.uOcc2,cam.o);gl.bindVertexArray(G.quadro.a);gl.disableVertexAttribArray(0);gl.drawArrays(gl.LINES,0,Math.floor(900*pioggia)*2);gl.enableVertexAttribArray(0)}
 gl.disable(gl.BLEND);gl.depthMask(true)}
// ---- schede
const FA={mangia:'Sta mangiando',gira:'Va in giro',riposa:'Si riposa',caccia:'Sta cacciando',frutta:'Cerca la frutta'};
function scheda(){const a=scelto;if(!a||a.via){$('sch').hidden=true;if(a){dici(SP[a.s].n+': non c\u2019è più.');scelto=null}return}const p=SP[a.s];$('sch').hidden=false;$('sn').textContent=(a.eta<p.ad?'Cucciolo di ':'')+(a.eta<p.ad?p.n.toLowerCase():p.n);$('sd').textContent=(a.s=='gabbiano'?(a.preda?'Punta un pesce':'Vola in cerchio'):FA[a.fa]||'')+', '+Math.max(1,Math.round(a.eta))+(a.eta<1.5?' giorno':' giorni');$('se').style.width=cl(a.en)*100+'%';$('se').style.background=a.en<.3?'#ff6a4d':'#28b89c'}
let dT;const dici=t=>{$('av').textContent=t;$('av').className='su';clearTimeout(dT);dT=setTimeout(()=>$('av').className='',3200)};
const COLO={maiale:'#b0693c',varano:'#4c8a3b',granchio:'#f0642e',gabbiano:'#7f97a8',pesce:'#1c9ec4'};
function pannello(){if($('vita').hidden)return;const n=vita.conta();$('lista').innerHTML=Object.keys(SP).map(k=>{const s=vita.storia.slice(-60).map(q=>q[k]),M=Math.max(4,...s,n[k])*1.1,P=s.map((v,i)=>(i/(Math.max(1,s.length-1))*100).toFixed(1)+','+(26-v/M*24).toFixed(1)).join(' ');return`<div><b style="color:${COLO[k]}">${n[k]}</b><span>${n[k]==1?SP[k].n:SP[k].pl}</span><svg viewBox="0 0 100 28" preserveAspectRatio="none"><polyline points="${P}" fill="none" stroke="${COLO[k]}" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg></div>`}).join('');
 $('gio').textContent='Giorno '+Math.floor(vita.t/GIORNO+1)+(vita.piove?', piove':'')+'. Nati '+vita.nati+', morti '+vita.morti+'.'}
$('bv').onclick=()=>{$('vita').hidden=!$('vita').hidden;$('bv').setAttribute('aria-expanded',!$('vita').hidden);pannello()};document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{veloc=+b.dataset.v;document.querySelectorAll('[data-v]').forEach(q=>q.setAttribute('aria-pressed',q==b))});
// ---- giro
let ult=0,resto=0,fr=0,ft=0,ag=0;function passo(dt){tm+=dt;ora=(ora+dt/720)%1;resto=Math.min(resto+dt*veloc,2.4);const h=veloc>1?.2:Math.max(.016,Math.min(.05,dt));while(resto>=h){vita.passo(h);resto-=h}pioggia+=((vita.piove&&veloc<30?1:0)-pioggia)*Math.min(1,dt*.6);LU=luce();muovi(dt);telecamera(dt);if((ag+=dt)>.4){ag=0;erbaViva();pannello();if(scelto)scheda()}}
function giroF(t){const dt=Math.min(.05,(t-ult)/1000||.016);fr++;if(t-ft>1000){const v=fr*1000/(t-ft);$('fps').textContent=Math.round(v)+' fps';lenti=v<38&&t>6000?lenti+1:0;if(lenti>2&&qual>.4){qual-=.25;scala*=.8;lenti=0;misura()}fr=0;ft=t}ult=t;passo(dt);disegna();if(!window.__ferma)requestAnimationFrame(giroF)}
erbaViva();caricaUomo(G).then(u=>{UO=u;$('carica').remove();requestAnimationFrame(giroF);dici('Usa la levetta per camminare, trascina per girarti.')}).catch(e=>{$('carica').textContent='Non riesco a caricare l\u2019isola. Ricarica la pagina.';console.error(e)});
window.__i={io,cam,vita,passo,disegna,ora:v=>ora=v,conto:G.conto,CA,via,lev,tocca,LAGO,pio:v=>{pioggia=v},proietta,pronto:()=>!!UO,vel:v=>veloc=v};
