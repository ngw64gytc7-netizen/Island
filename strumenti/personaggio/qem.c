// semplificazione di maglie a quadriche (heap semplice, contrazione di spigoli)
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef struct{double c;int a,b,sa,sb;}E;
static E*h;static int hn,hm;
static void push(E e){if(hn==hm){hm=hm?hm*2:1<<20;h=realloc(h,hm*sizeof(E));}int i=hn++;while(i){int p=(i-1)/2;if(h[p].c<=e.c)break;h[i]=h[p];i=p;}h[i]=e;}
static E pop(){E r=h[0],e=h[--hn];int i=0;for(;;){int c=2*i+1;if(c>=hn)break;if(c+1<hn&&h[c+1].c<h[c].c)c++;if(h[c].c>=e.c)break;h[i]=h[c];i=c;}h[i]=e;return r;}
static double*P;static double(*Q)[10];static int*st,**vf,*vn,*vm;static int*T;static char*dead;static float*Wt;
static double ev(double*q,double*p){double x=p[0],y=p[1],z=p[2];return q[0]*x*x+2*q[1]*x*y+2*q[2]*x*z+2*q[3]*x+q[4]*y*y+2*q[5]*y*z+2*q[6]*y+q[7]*z*z+2*q[8]*z+q[9];}
static double best(int a,int b,double*o){double q[10];for(int i=0;i<10;i++)q[i]=Q[a][i]+Q[b][i];double A=q[0],B=q[1],C=q[2],D=q[4],F=q[5],G=q[7],d=A*(D*G-F*F)-B*(B*G-F*C)+C*(B*F-D*C);double bc=1e30;double L=0;for(int i=0;i<3;i++)L+=(P[a*3+i]-P[b*3+i])*(P[a*3+i]-P[b*3+i]);
 for(int k=0;k<3;k++){double t=k*.5,p[3];for(int i=0;i<3;i++)p[i]=P[a*3+i]*(1-t)+P[b*3+i]*t;double c=ev(q,p);if(c<bc){bc=c;memcpy(o,p,24);}}
 if(fabs(d)>1e-12){double r0=-q[3],r1=-q[6],r2=-q[8],p[3];p[0]=(r0*(D*G-F*F)-B*(r1*G-F*r2)+C*(r1*F-D*r2))/d;p[1]=(A*(r1*G-F*r2)-r0*(B*G-F*C)+C*(B*r2-r1*C))/d;p[2]=(A*(D*r2-r1*F)-B*(B*r2-r1*C)+r0*(B*F-D*C))/d;double m=0;for(int i=0;i<3;i++){double u=p[i]-(P[a*3+i]+P[b*3+i])/2;m+=u*u;}if(m<L){double c=ev(q,p);if(c<bc){bc=c;memcpy(o,p,24);}}}
 return (fabs(bc)+1e-9*0+L*2e-7)*(Wt[a]+Wt[b])*.5;}
static void addf(int v,int f){if(vn[v]==vm[v]){vm[v]=vm[v]?vm[v]*2:8;vf[v]=realloc(vf[v],vm[v]*4);}vf[v][vn[v]++]=f;}
static void nrm(double*a,double*b,double*c,double*n){double u[3],v[3];for(int i=0;i<3;i++){u[i]=b[i]-a[i];v[i]=c[i]-a[i];}n[0]=u[1]*v[2]-u[2]*v[1];n[1]=u[2]*v[0]-u[0]*v[2];n[2]=u[0]*v[1]-u[1]*v[0];}
static int flip(int v,int o,double*p){for(int k=0;k<vn[v];k++){int f=vf[v][k];if(dead[f])continue;int*t=T+f*3;if(t[0]==o||t[1]==o||t[2]==o)continue;double n0[3],n1[3],*q[3];for(int i=0;i<3;i++)q[i]=P+t[i]*3;nrm(q[0],q[1],q[2],n0);for(int i=0;i<3;i++)if(t[i]==v)q[i]=p;nrm(q[0],q[1],q[2],n1);double d=0,a=0,b=0;for(int i=0;i<3;i++){d+=n0[i]*n1[i];a+=n0[i]*n0[i];b+=n1[i]*n1[i];}if(d<.25*sqrt(a*b)||b<1e-22)return 1;}return 0;}
int qem(double*p,int nv,int*t,int nt,float*w,int goal){P=p;T=t;Wt=w;hn=0;Q=calloc(nv,80);st=calloc(nv,4);vf=calloc(nv,sizeof(int*));vn=calloc(nv,4);vm=calloc(nv,4);dead=calloc(nt,1);int live=nt;
 for(int f=0;f<nt;f++){double n[3];nrm(P+T[f*3]*3,P+T[f*3+1]*3,P+T[f*3+2]*3,n);double l=sqrt(n[0]*n[0]+n[1]*n[1]+n[2]*n[2]);if(l<1e-20)l=1e-20;double ar=l*.5*1e4;for(int i=0;i<3;i++)n[i]/=l;double*a=P+T[f*3]*3,d=-(n[0]*a[0]+n[1]*a[1]+n[2]*a[2]);double q[10]={n[0]*n[0],n[0]*n[1],n[0]*n[2],n[0]*d,n[1]*n[1],n[1]*n[2],n[1]*d,n[2]*n[2],n[2]*d,d*d};for(int k=0;k<3;k++){for(int i=0;i<10;i++)Q[T[f*3+k]][i]+=q[i]*ar;addf(T[f*3+k],f);}}
 double o[3];for(int f=0;f<nt;f++)for(int k=0;k<3;k++){int a=T[f*3+k],b=T[f*3+(k+1)%3];if(a<b){E e={best(a,b,o),a,b,0,0};push(e);}}
 while(live>goal&&hn){E e=pop();if(st[e.a]!=e.sa||st[e.b]!=e.sb||vn[e.a]<0||vn[e.b]<0)continue;int a=e.a,b=e.b;best(a,b,o);
  // condizione di collegamento
  int com=0,sh=0;for(int k=0;k<vn[a];k++){int f=vf[a][k];if(dead[f])continue;for(int i=0;i<3;i++)if(T[f*3+i]==b)sh++;}
  {static int mk[4096];int m=0;for(int k=0;k<vn[a];k++){int f=vf[a][k];if(dead[f])continue;for(int i=0;i<3;i++){int v=T[f*3+i];if(v==a||v==b)continue;int s=0;for(int j=0;j<m;j++)s|=mk[j]==v;if(!s&&m<4096)mk[m++]=v;}}for(int j=0;j<m;j++){int s=0;for(int k=0;k<vn[b]&&!s;k++){int f=vf[b][k];if(!dead[f])for(int i=0;i<3;i++)s|=T[f*3+i]==mk[j];}com+=s;}}
  if(com!=sh||sh==0)continue;if(flip(a,b,o)||flip(b,a,o))continue;
  for(int k=0;k<vn[b];k++){int f=vf[b][k];if(dead[f])continue;int has=0;for(int i=0;i<3;i++)has|=T[f*3+i]==a;if(has){dead[f]=1;live--;}else{for(int i=0;i<3;i++)if(T[f*3+i]==b)T[f*3+i]=a;addf(a,f);}}
  memcpy(P+a*3,o,24);for(int i=0;i<10;i++)Q[a][i]+=Q[b][i];free(vf[b]);vf[b]=0;vn[b]=-1;st[a]++;st[b]++;
  int m=0;for(int k=0;k<vn[a];k++)if(!dead[vf[a][k]])vf[a][m++]=vf[a][k];vn[a]=m;
  for(int k=0;k<vn[a];k++){int f=vf[a][k];for(int i=0;i<3;i++){int v=T[f*3+i];if(v!=a&&T[f*3+(i+1)%3]==a||v!=a&&T[f*3+(i+2)%3]==a){double z[3];E g={best(a,v,z),a,v,st[a],st[v]};push(g);}}}
 }
 int m=0;for(int f=0;f<nt;f++)if(!dead[f]){memmove(T+m*3,T+f*3,12);m++;}for(int v=0;v<nv;v++)if(vn[v]>0||vf[v])free(vf[v]);free(vf);free(vn);free(vm);free(st);free(Q);free(dead);return m;}
