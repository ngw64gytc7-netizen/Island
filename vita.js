// La vita del terrario. Nessuno la guida: erba, frutta, alghe, pioggia, chi mangia chi, nascite e morti.
import{adatto,LATO,META,alt,pend,fertile,nelLago,riva,caso,LAGO}from'./terreno.js';
export const GIORNO=180,C=64,LC=LATO/C;           // secondi in un giorno; celle dell'erba e loro lato
// consumo al giorno, vita in giorni, eta' adulta, pausa tra i figli, costo del parto, velocita'
export const SP={
 maiale:{n:'Maialino',pl:'Maialini',cons:.46,vita:24,ad:3,pausa:3.2,costo:.34,soglia:.74,vel:.8,max:8},
 varano:{n:'Varano',pl:'Varani',cons:.17,vita:44,ad:6,pausa:9,costo:.38,soglia:.78,vel:.62,max:4},
 granchio:{n:'Granchio',pl:'Granchi',cons:.5,vita:16,ad:2,pausa:1.5,costo:.26,soglia:.7,vel:.9,max:15},
 gabbiano:{n:'Gabbiano',pl:'Gabbiani',cons:.34,vita:40,ad:5,pausa:7,costo:.36,soglia:.76,vel:5.2,max:8},
 pesce:{n:'Pesce',pl:'Pesci',cons:.42,vita:14,ad:1.4,pausa:1.1,costo:.26,soglia:.66,vel:.8,max:30}};
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
export class Vita{
 constructor(seme=21){this.r=caso(seme);this.t=0;this.umido=.7;this.vapore=.35;this.piove=false;this.cap=new Float32Array(C*C);this.erba=new Float32Array(C*C);this.alghe=new Float32Array(C*C);this.capA=new Float32Array(C*C);
  for(let j=0;j<C;j++)for(let i=0;i<C;i++){const x=(i+.5)*LC-META,z=(j+.5)*LC-META,k=i+j*C,h=alt(x,z);this.cap[k]=fertile(x,z);this.erba[k]=this.cap[k]*(.6+.4*this.r());this.capA[k]=h<.3&&h>-5&&riva(x,z)>-20?1:0;this.alghe[k]=this.capA[k]*.7}
  this.an=[];this.piante=[];this.storia=[];this.nati=0;this.morti=0;this.ps=0;
  const dove=(f)=>{for(let i=0;i<4000;i++){const x=(this.r()-.5)*LATO*.9,z=(this.r()-.5)*LATO*.9;if(f(x,z,alt(x,z)))return[x,z]}return[0,0]};this.dove=dove;
  for(let i=0;i<46;i++)this.pianta('palma',null,.5+this.r()*.5);for(let i=0;i<34;i++)this.pianta('frutto',null,.5+this.r()*.5);
  for(const[s,n]of[['maiale',4],['varano',2],['granchio',9],['gabbiano',5],['pesce',20]])for(let i=0;i<n;i++)this.nasci(s,null,this.r()*SP[s].vita*.6)}
 cella(x,z){const i=cl(Math.floor((x+META)/LC),0,C-1),j=cl(Math.floor((z+META)/LC),0,C-1);return i+j*C}
 buono(s,x,z){const h=alt(x,z);if(s=='pesce')return h<-.7&&h>-6.5&&!nelLago(x,z);if(s=='gabbiano')return Math.hypot(x,z)<60;if(s=='granchio')return h>-.2&&h<1.05&&!nelLago(x,z);return h>.6&&pend(x,z)<.7&&!nelLago(x,z)}
 pianta(tipo,da,cr=0){const ok=(x,z)=>{if(this.r()>adatto(tipo,x,z))return false;const m=tipo=='palma'?2.7:2.2;for(const p of this.piante)if(Math.abs(p.x-x)<m&&Math.abs(p.z-z)<m)return false;return true};
  let q=null;for(let k=0;k<(da?14:900);k++){const x=da?da.x+(this.r()-.5)*13:(this.r()-.5)*LATO*.8,z=da?da.z+(this.r()-.5)*13:(this.r()-.5)*LATO*.8;if(!ok(x,z))continue;q=[x,z];break}
  if(!q)return;const v=tipo=='palma'?70+this.r()*60:26+this.r()*22;this.piante.push({tipo,x:q[0],z:q[1],y:alt(...q),cr,eta:cr*v*.7*this.r()+(cr?1:0),vita:v,g:.82+this.r()*.42,a:this.r()*6.28,c:this.r(),frutti:tipo=='frutto'?this.r():0,id:this.ps=(this.ps||0)+1})}
 nasci(s,da,eta=0){let x,z;if(da){x=da.x+(this.r()-.5);z=da.z+(this.r()-.5);if(!this.buono(s,x,z)){x=da.x;z=da.z}}else[x,z]=this.dove((x,z)=>this.buono(s,x,z));
  const a={s,x,z,y:alt(x,z),yaw:this.r()*6.28,eta,vita:SP[s].vita*(.8+.4*this.r()),en:.55+.3*this.r(),pausa:this.r()*SP[s].pausa,tx:x,tz:z,att:0,ph:this.r()*6,mv:0,c:this.r(),fa:'gira',pq:0,id:this.ps=(this.ps||0)+1};if(s=='gabbiano')a.q=7+this.r()*5;if(s=='pesce'){a.q=this.r();a.y=Math.max(alt(x,z)+.3,-1-a.q)}this.an.push(a);return a}
 vicini(a,s,d,f){let b=null,m=d*d;for(const o of this.an)if(o.s==s&&!o.via&&(!f||f(o))){const q=(o.x-a.x)**2+(o.z-a.z)**2;if(q<m){m=q;b=o}}return b}
 passo(dt){const g=dt/GIORNO;this.t+=dt;const ora=(this.t/GIORNO)%1,sole=ora<.75?1:.15;
  // acqua: il sole asciuga, si fanno nuvole, piove
  if(this.piove){this.vapore-=g*7;this.umido=cl(this.umido+g*4.5);if(this.vapore<.12)this.piove=false}else{this.vapore+=g*.75*sole*(.5+this.umido*.5);this.umido=cl(this.umido-g*.42*sole);if(this.vapore>1)this.piove=true}
  // erba e alghe ricrescono: un ottavo delle celle a ogni passo
  this.giro=((this.giro||0)+1)%8;const e=g*8;for(let k=this.giro;k<C*C;k+=8){const c=this.cap[k];if(c>.05)this.erba[k]=cl(this.erba[k]+e*(.95*(.3+this.umido)*(this.erba[k]+.05)*(1-this.erba[k]/c)),0,1);if(this.capA[k])this.alghe[k]=cl(this.alghe[k]+e*.95*(this.alghe[k]+.06)*(1-this.alghe[k]))}
  // piante
  for(const p of this.piante){p.eta+=g;const vecchia=p.eta>p.vita;p.cr=cl(p.cr+(vecchia?-g*.8:g*(p.tipo=='palma'?.11:.22)*(.4+this.umido)));if(vecchia&&p.cr<=0)p.via=1;if(p.tipo=='frutto'&&p.cr>.6)p.frutti=cl(p.frutti+g*.42*(.4+this.umido));
   if(p.cr>.8&&!vecchia&&this.r()<g*(p.tipo=='palma'?.05:.10)){const n=this.piante.reduce((s,q)=>s+(q.tipo==p.tipo),0);if(n<(p.tipo=='palma'?54:42))this.pianta(p.tipo,p)}}
  if(this.piante.some(p=>p.via))this.piante=this.piante.filter(p=>!p.via);
  const n=this.conta();for(const a of this.an)if(!a.via)this.vivi(a,dt,g,n);if(this.an.some(a=>a.via))this.an=this.an.filter(a=>!a.via);
  if(this.t>(this.pross||0)){this.pross=this.t+GIORNO/12;this.storia.push({...n});if(this.storia.length>120)this.storia.shift()}}
 conta(){const n={maiale:0,varano:0,granchio:0,gabbiano:0,pesce:0};for(const a of this.an)if(!a.via)n[a.s]++;return n}
 mori(a,preda){a.via=1;this.morti++;if(!preda&&a.s!='pesce'){const k=this.cella(a.x,a.z);if(this.cap[k])this.erba[k]=cl(this.erba[k]+.3,0,1)}}
 vivi(a,dt,g,n){const p=SP[a.s],r=this.r;a.eta+=g;a.pausa-=g;a.pq=Math.max(0,a.pq-dt);a.en-=g*p.cons*(a.mv?1.15:.85);if(n[a.s]<3)a.en=Math.max(a.en,.12);if(a.en<=0||a.eta>a.vita){if(n[a.s]<3){this.nasci(a.s,a);this.nati++}return this.mori(a)}
  if(a.eta>p.ad&&a.en>p.soglia&&a.pausa<0&&n[a.s]<p.max&&r()<g*2.6*(1-n[a.s]/p.max)**1.6){const vic=a.s=='varano'?this.an.reduce((s,o)=>s+(o.s=='varano'&&Math.hypot(o.x-a.x,o.z-a.z)<30),0):0;if(vic<3){a.pausa=p.pausa*(.8+.4*r());const f=a.s=='pesce'||a.s=='granchio'?2:a.s=='maiale'&&r()<.5?2:1;a.en-=p.costo;for(let i=0;i<f;i++)this.nasci(a.s,a);this.nati+=f;n[a.s]+=f}}
  if(a.s=='gabbiano')return this.vola(a,dt,g,n);
  const d=Math.hypot(a.tx-a.x,a.tz-a.z);
  if(a.preda){const o=a.preda;if(o.via||a.en>.92)a.preda=null;else{a.tx=o.x;a.tz=o.z;if(Math.hypot(o.x-a.x,o.z-a.z)<.55){a.en=cl(a.en+(o.s=='maiale'?.5:.17));this.mori(o,1);a.preda=null;a.att=6;a.fa='riposa'}}}
  a.v??=0;if(d>.25&&a.att<=0){a.scappa=(a.scappa||0)-dt;const lat=a.s=='granchio'?1.5708:0;let w=Math.atan2(a.tx-a.x,a.tz-a.z)-(a.yaw-lat);w=Math.atan2(Math.sin(w),Math.cos(w));const giraV=a.s=='granchio'?6:a.s=='pesce'?3.2:2.3,dw=cl(w*3.2,-giraV,giraV);a.gw=(a.gw||0)+(dw-(a.gw||0))*Math.min(1,dt*7);a.yaw+=a.gw*dt;
   const vm=p.vel*(a.preda?2.1:a.scappa>0?2.5:1)*(a.eta<p.ad?.85:1),fine=Math.max(.15,Math.min(vm,d*1.5+.1)),mira=fine*Math.max(.06,Math.cos(cl(w,-1.5,1.5))),k=mira>a.v?2.6:5;a.v+=(mira-a.v)*Math.min(1,dt*k);const u=a.yaw-lat,x=a.x+Math.sin(u)*a.v*dt,z=a.z+Math.cos(u)*a.v*dt;if(this.buono(a.s,x,z)){a.x=x;a.z=z}else{a.tx=a.x;a.tz=a.z;a.v=0;a.preda=null}a.mv=1;a.ph+=dt*a.v*(a.s=='maiale'?8.4:a.s=='varano'?9:a.s=='granchio'?26:11)/Math.max(.55,a.eta<p.ad?.7:1)}
  else{if(a.sosta>0){a.att=a.sosta;a.sosta=0}a.mv=0;a.gw=0;a.v*=Math.max(0,1-dt*6);a.att-=dt;const k=this.cella(a.x,a.z);if(a.fa=='mangia'){if(a.s=='maiale'){const m=Math.min(this.erba[k],g*9);if(a.en<.97){this.erba[k]-=m*.8;a.en=cl(a.en+m*.5)}}else if(a.s=='granchio'||a.s=='pesce'){const m=Math.min(this.alghe[k],g*(a.s=='pesce'?7:6));if(a.en<.97){this.alghe[k]-=m*(a.s=='pesce'?.085:.11);a.en=cl(a.en+m*.62)}}}if(a.s=='pesce')a.ph+=dt*4;if(a.att<=0)this.scegli(a,n)}
  a.y=a.s=='pesce'?Math.min(-.35,Math.max(alt(a.x,a.z)+.25,-.7-a.q*1.6)):alt(a.x,a.z)}
 scegli(a,n){const r=this.r,q=a.s=='pesce'?9:a.s=='granchio'?4.5:9;
  if(a.s=='varano'){if(a.en<.62){const c=this.vicini(a,'maiale',26,o=>o.eta<2),d=n.granchio>6?this.vicini(a,'granchio',34):null;a.preda=c&&n.maiale>4?c:d;if(a.preda){a.fa='caccia';if(a.preda.s=='maiale')a.preda.scappa=3;return}}}
  if(a.s=='maiale'&&a.en<.6){let b=null,m=400;for(const p of this.piante)if(p.tipo=='frutto'&&p.frutti>.6){const d=(p.x-a.x)**2+(p.z-a.z)**2;if(d<m){m=d;b=p}}if(b&&r()<.5){if(m<2.4){b.frutti=0;a.en=cl(a.en+.24);a.fa='frutta';a.att=4;return}a.tx=b.x+.9;a.tz=b.z+.5;if(this.buono(a.s,a.tx,a.tz)){a.fa='frutta';return}}}
  // cerca il posto migliore tra qualche prova
  const cibo=a.s=='maiale'?this.erba:a.s=='varano'?null:this.alghe;let B=-1;for(let i=0;i<7;i++){const w=r()*6.28,l=(.3+r())*q*(a.eta<1?.5:1),x=a.x+Math.sin(w)*l,z=a.z+Math.cos(w)*l;if(!this.buono(a.s,x,z))continue;const v=(cibo?cibo[this.cella(x,z)]*2:0)+r()*(a.en>.8?3:.6);if(v>B){B=v;a.tx=x;a.tz=z}}
  a.fa=a.en<.9&&cibo?'mangia':'riposa';a.att=a.fa=='mangia'?0:2+r()*6;a.dopo=5+r()*6;if(a.fa=='mangia'){a.att=0;a.att2=a.dopo}if(B<0)a.att=2;else if(a.fa=='riposa'&&r()<.6){a.att=0;a.fa='gira'}
  if(Math.hypot(a.tx-a.x,a.tz-a.z)<=.25)a.att=2;else if(a.fa=='mangia')a.sosta=a.dopo}
 vola(a,dt,g,n){const p=SP.gabbiano;a.mv=1;if(a.preda){const o=a.preda;if(o.via){a.preda=null}else{a.tx=o.x;a.tz=o.z;a.q+=((-.3)-a.q)*Math.min(1,dt*.9);if(Math.hypot(o.x-a.x,o.z-a.z)<1.3&&a.q<1.6){a.en=cl(a.en+.27);this.mori(o,1);a.preda=null}}}
  else{a.att-=dt;a.q+=((a.q0??=7+this.r()*5)-a.q)*Math.min(1,dt*.5);if(a.att<=0||Math.hypot(a.tx-a.x,a.tz-a.z)<4){const w=Math.atan2(a.x,a.z)+.5+this.r()*.8,R=20+this.r()*32;a.tx=Math.sin(w)*R;a.tz=Math.cos(w)*R;a.att=16;if(a.en<.66&&n.pesce>11)a.preda=this.vicini(a,'pesce',60)}}
  let w=Math.atan2(a.tx-a.x,a.tz-a.z)-a.yaw;w=Math.atan2(Math.sin(w),Math.cos(w));const c=cl(w*1.3,-1.1,1.1);a.yaw+=c*dt*(a.preda?2.4:1);a.roll=(a.roll||0)+((-c*.7)-(a.roll||0))*Math.min(1,dt*3);a.x+=Math.sin(a.yaw)*p.vel*dt;a.z+=Math.cos(a.yaw)*p.vel*dt;a.y=Math.max(a.q,alt(a.x,a.z)+4.5*(a.preda?.08:1));a.ph+=dt*(Math.sin(this.t*.6+a.c*9)>.1||a.preda?9:1.2)}
}
