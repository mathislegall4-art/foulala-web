/* Mesure de la distance. Deux témoins, chacun son défaut :
   - la vitesse du GPS est très régulière, mais faussée par le corps et la poche : jusqu'à 12 % trop basse en marchant (vu le 29/12/2026 sur un vrai iPhone) ;
   - les positions tremblent de quelques mètres, mais elles disent vrai sur la longueur.
   On additionne donc la vitesse, corrigée d'un rapport qu'on apprend pendant la sortie en la comparant au chemin que font les positions.
   À la fin, tout est recalculé avec ce que la sortie entière a appris. */
const MES={run:{th:6,v:8.5,stop:.55,ap:6,q:1.6,ac:45},bike:{th:9,v:27,stop:.8,ap:6,q:2.2,ac:55},walk:{th:6,v:4.5,stop:.3,ap:12,q:.9,ac:45}};
const CAL={run:[1.03,.07],walk:[1.04,.08],bike:[1.01,.03]},CLO=.82,CHI=1.35;
/* départ : ce que ce téléphone a déjà appris dans ce sport, sinon une valeur moyenne */
const cal0=sp=>{const a=CAL[sp],m=S.cal?.[sp];return m?.[1]>0?[m[0],Math.max(.03,a[1]/Math.sqrt(1+m[1]*2))]:a};
/* ancienne distance, par les positions seules : elle sert quand la vitesse manque */
function temoin(g,X,Y,ac,n){const G=GPR[g.sp],w=g.w;if(ac>(g.sp==='bike'?45:35))return 0;if(!w){g.w={x:X,y:Y,v:ac*ac,t:n,ax:X,ay:Y};return 0}const dt=Math.max(.1,(n-w.t)/1e3);w.v+=dt*G.q*G.q;const K=w.v/(w.v+ac*ac);w.x+=K*(X-w.x);w.y+=K*(Y-w.y);w.v*=1-K;w.t=n;const d=dist(g.o,w.ax,w.ay,w.x,w.y);if(d<G.th)return 0;w.ax=w.x;w.ay=w.y;return d}

/* ---- le rapport c ----
   Cinq inconnues : position vraie (x, y), rapport c, erreur lente du GPS (ex, ey). Par tronçon d'une dizaine de secondes. */
const TAU=45,cInit=(sp,X,Y,ac)=>{const[c,s]=cal0(sp),e=Math.max(1.5,ac*.55)**2,P=Array(25).fill(0);P[0]=P[6]=400;P[12]=s*s;P[18]=P[24]=e;return{s:[X,Y,c,0,0],P}};
/* un tronçon : [secondes au chrono, déplacement x, y et longueur selon la vitesse, X, Y, précision, durée, mètres hors vitesse, km affichés] */
function cPred(m,b){const[,u,w,v,,,ac,dt,o]=b,s=m.s,P=m.P,a=Math.exp(-dt/TAU),c=s[2],se=Math.max(1.5,ac*.55)**2*(1-a*a),L=v+o,qs=(.05*L)**2+.4+(o>0?(.12*o)**2:0);
 const F=[1,0,u,0,0, 0,1,w,0,0, 0,0,1,0,0, 0,0,0,a,0, 0,0,0,0,a],A=Array(25).fill(0),N=Array(25).fill(0);for(let i=0;i<5;i++)for(let k=0;k<5;k++){const f=F[i*5+k];if(f)for(let j=0;j<5;j++)A[i*5+j]+=f*P[k*5+j]}for(let i=0;i<5;i++)for(let k=0;k<5;k++){const f=F[i*5+k];if(f)for(let j=0;j<5;j++)N[j*5+i]+=f*A[j*5+k]}
 N[0]+=qs;N[6]+=qs;N[12]+=.02*.02*dt/300;N[18]+=se;N[24]+=se;return{s:[s[0]+c*u+(b[10]||0),s[1]+c*w+(b[11]||0),c,s[3]*a,s[4]*a],P:N,F}}
function cUpd(m,b){const R0=1.2*1.2+(.15*b[6])**2,s=[...m.s];let P=[...m.P];for(const[i,z]of[[0,b[4]],[1,b[5]]]){const j=i+3,H=k=>P[k*5+i]+P[k*5+j],r=z-s[i]-s[j];let R=R0,V=H(i)+H(j);if(r*r>12*(V+R))R=r*r/9;const K=[0,1,2,3,4].map(k=>H(k)/(V+R)),Q=[...P];for(let k=0;k<5;k++)s[k]+=K[k]*r;for(let k=0;k<5;k++)for(let l=0;l<5;l++)Q[k*5+l]-=K[k]*(P[i*5+l]+P[j*5+l]);P=Q}s[2]=cl(s[2],CLO,CHI);return{s,P}}
const inv5=M=>{const n=5,A=M.map(v=>v),I=Array(25).fill(0);for(let i=0;i<n;i++)I[i*6]=1;for(let i=0;i<n;i++){let p=i;for(let r=i+1;r<n;r++)if(Math.abs(A[r*n+i])>Math.abs(A[p*n+i]))p=r;const v=A[p*n+i];if(!v)return null;for(let k=0;k<n;k++){[A[i*n+k],A[p*n+k]]=[A[p*n+k],A[i*n+k]];[I[i*n+k],I[p*n+k]]=[I[p*n+k],I[i*n+k]];A[i*n+k]/=v;I[i*n+k]/=v}for(let r=0;r<n;r++)if(r!==i){const f=A[r*n+i];if(f)for(let k=0;k<n;k++){A[r*n+k]-=f*A[i*n+k];I[r*n+k]-=f*I[i*n+k]}}}return I};
/* sortie finie : chaque tronçon profite de tout ce qui s'est passé avant et après lui */
function cFin(g){const B=g.B;if(!B?.length||!g.c0)return null;let m={s:[...g.c0.s],P:[...g.c0.P]};const T=[];for(const b of B){if(b[12]){m={s:[b[4],b[5],m.s[2],0,0],P:cInit(g.sp,0,0,b[6]).P.map((v,i)=>i===12?m.P[12]:v)}}const p=cPred(m,b),u=cUpd(p,b);T.push([p,u]);m=u}
 const C=Array(B.length);let s=m.s,P=m.P;C[B.length-1]=[s[2],P[12]];for(let i=B.length-2;i>=0;i--){const[,u]=T[i],[p]=T[i+1],V=inv5(p.P);if(!V||B[i+1][12]){/* reprise ailleurs : seul c se transmet */const k=u.P[12]/(u.P[12]+1e-6);s=[u.s[0],u.s[1],u.s[2]+k*(s[2]-u.s[2])*.9,u.s[3],u.s[4]];P=u.P;C[i]=[s[2],P[12]];continue}
  const A=Array(25).fill(0),G=Array(25).fill(0);for(let a=0;a<5;a++)for(let k=0;k<5;k++){let v=0;for(let j=0;j<5;j++)v+=u.P[a*5+j]*p.F[k*5+j];A[a*5+k]=v}for(let a=0;a<5;a++)for(let k=0;k<5;k++){let v=0;for(let j=0;j<5;j++)v+=A[a*5+j]*V[j*5+k];G[a*5+k]=v}
  const ds=s.map((v,k)=>v-p.s[k]),n=u.s.map((v,a)=>{for(let k=0;k<5;k++)v+=G[a*5+k]*ds[k];return v}),D=P.map((v,k)=>v-p.P[k]);let pc=u.P[12];for(let a=0;a<5;a++)for(let k=0;k<5;k++)pc+=G[10+a]*D[a*5+k]*G[10+k];s=n;P=u.P.map((v,k)=>v);{/* P lissé complet */const X=Array(25).fill(0);for(let a=0;a<5;a++)for(let k=0;k<5;k++)for(let j=0;j<5;j++)X[a*5+k]+=G[a*5+j]*D[j*5+k];for(let a=0;a<5;a++)for(let k=0;k<5;k++)for(let j=0;j<5;j++)P[a*5+k]+=X[a*5+j]*G[k*5+j]}
  C[i]=[cl(s[2],CLO,CHI),Math.max(1e-6,pc)]}return C}
/* remet la distance, les temps de passage et le relief à la bonne échelle */
function finD(g){if(g.b?.v>0||g.b?.o>0)bloc(g,1);const C=cFin(g);if(!C)return;const B=g.B,Z=[[0,0,0]];let k=0,sv=0,sc=0;B.forEach((b,i)=>{k+=C[i][0]*b[3]+b[8];sv+=b[3];sc+=C[i][0]*b[3];Z.push([b[9]*1000,k,b[0]])});const live=g.km*1000,l=Z.at(-1);if(live-l[0]>.5)Z.push([live,l[1]+live-l[0],g.t]);let K=Z.at(-1)[1];if(!(K>0)||K/live<.7||K/live>1.5)return;
 /* une seule vérité : moins de 1 % d'écart, c'est le bruit du GPS (simulé : ni la distance ni les temps n'y gagnent). La page garde alors exactement ce que la voix a dit. */
 if(Math.abs(K-live)>=Math.max(12,live*.01)){
 /* objectif ou distance ronde annoncés pendant la sortie : on ne les reprend pas pour quelques mètres */
 const pal=[g.goal?.d,1,5,10,21.0975,42.195].filter(d=>d&&g.km>=d&&K<d*1000&&K>=d*985).pop(),to=pal?pal*1000+.5:K;g.lv=+(live/1000).toFixed(2);if(to!==K){for(const z of Z)z[1]*=to/K;K=to}
 const at=(x,a,b)=>{let i=0,j=Z.length-1;if(x<=Z[0][a])return Z[0][b];if(x>=Z[j][a])return Z[j][b];while(j-i>1){const m=i+j>>1;Z[m][a]<=x?i=m:j=m}const w=Z[j][a]-Z[i][a];return Z[i][b]+(w>0?(Z[j][b]-Z[i][b])*(x-Z[i][a])/w:0)};
 const st=g.sp==='bike'?.25:.1,tr=[];for(let i=1;i*st<=K/1000+1e-9;i++)tr.push([+(i*st).toFixed(3),+at(i*st*1000,1,2).toFixed(1)]);g.al=g.al.map(([m,a])=>[Math.round(at(m,0,1)),a]);g.tr=tr;if(g.gap)g.gap*=K/live;g.km=K/1000}
 /* ce que ce téléphone a appris, pour partir juste la prochaine fois */
 if(sv>500){const v=C[C.length>>1][1],c=sc/sv,o=S.cal?.[g.sp],n=Math.min(4,o?.[1]||0),w=Math.min(1,6e-4/v);if(w>.25){S.cal=S.cal||{};S.cal[g.sp]=[+(((o?.[0]||0)*n+c*w)/(n+w)).toFixed(4),+(n+w).toFixed(2)]}}}
{const e0=A.gend;A.gend=()=>{const g=U.g;if(g&&!g.fd&&g.B?.length){g.fd=1;try{finD(g)}catch(e){console.error(e)}}const r=e0(),l=U.v==='bilan'&&U.bl?.l;if(g&&l?.r){l.m2=1;if(g.lv&&Math.abs(g.lv-l.km)>=.01)l.lv=g.lv;save()}return r}}
/* sorties faites avant cette mesure : la vitesse les raccourcissait, mais leur tracé est bon. On remet la distance du tracé, une seule fois. */
function recal(){let n=0;for(const l of S.log){const q=l.r&&S.gx[l.r];if(l.m2||l.man||!q?.p||!l.r.startsWith('g')||!GPS.includes(l.sp))continue;l.m2=1;let L=0;for(let i=2;i<q.p.length;i+=2)L+=q.o?dist(q.o,q.p[i-2],q.p[i-1],q.p[i],q.p[i+1]):Math.hypot(q.p[i]-q.p[i-2],q.p[i+1]-q.p[i-1]);const f=L/(l.km*1000);if(!(f>1.03&&f<1.35))continue;l.cor=l.km;l.km=Math.round(L/10)/100;S.gx[l.r]={...q,km:l.km};const k=l.km/l.cor;if(l.tr){/* les temps de passage suivent */const T=[[0,0],...l.tr.map(([a,t])=>[a*k,t])],st=l.sp==='bike'?.25:.1,R=[];if(T.at(-1)[0]<l.km)T.push([l.km,l.s]);for(let i=1;i*st<=l.km+1e-9;i++)R.push([+(i*st).toFixed(3),+tAt(T,i*st).toFixed(1)]);l.tr=R}n++}if(n)save();return n}
{const l0=loadMap;loadMap=async function(){try{recal()}catch(e){console.error(e)}/* Démarrer s'ouvre sur ton dernier sport */const z=S.log.filter(l=>GPS.includes(l.sp)).sort((a,b)=>b.t-a.t)[0];if(z&&!U.g&&SPS().includes(z.sp))U.sp=z.sp;return l0()}}
/* ferme le tronçon en cours */
function bloc(g,fin){const b=g.b;if(!b)return;const r=v=>+v.toFixed(2),L=[+g.t.toFixed(1),r(b.u),r(b.w),r(b.v),r(b.x),r(b.y),Math.round(b.ac),+Math.max(.5,(b.n-b.t)/1e3).toFixed(1),r(b.o),+g.km.toFixed(4)];if(b.ox||b.oy||b.nw){L[10]=r(b.ox);L[11]=r(b.oy);if(b.nw)L[12]=1}g.B.push(L);
 if(b.nw&&g.cm)g.cm={s:[b.x,b.y,g.cm.s[2],0,0],P:cInit(g.sp,0,0,b.ac).P.map((v,i)=>i===12?g.cm.P[12]:v)};else{const m=cUpd(cPred(g.cm,L),L);g.cm={s:m.s.map(v=>+v.toPrecision(12)),P:m.P.map(v=>+v.toPrecision(9))}}g.c=g.cm.s[2];g.b=fin?null:{t:b.n,n:b.n,u:0,w:0,v:0,o:0,ox:0,oy:0,x:b.x,y:b.y,ac:b.ac}}

track=function(g,f){const G=MES[g.sp],n=f.t;let sp=f.v>=0&&f.v<=G.v*1.1?f.v:-1;if(f.ac>(sp>=0?G.ac:g.sp==='bike'?45:35))return;gtick(n);const[X,Y]=toXY(g.o,f.la,f.lo);
 const pose=(x,y)=>{g.ax=x;g.ay=y;g.at=n;g.q.push(+x.toFixed(1),+y.toFixed(1));if(f.al!==null&&f.al!==undefined)g.al.push([Math.round(g.km*1000),Math.round(f.al*10)/10])};
 if(!g.k){const a=(f.h-90)*RAD,ok=sp>.7&&f.h>=0;g.k={x:X,y:Y,u:ok?sp*Math.cos(a):0,w:ok?sp*Math.sin(a):0,a:f.ac*f.ac*.5,b:0,c:ok?.3:4,t:n,s:sp};g.w=null;g.a0=g.t;g.fe=[];if(g.dop===undefined)g.dop=1;temoin(g,X,Y,f.ac,n);pose(X,Y);
  if(!g.B){g.B=[];g.V=g.D=0;g.T0=g.km*1000;if(g.km>.005)g.fd=1;g.cm=cInit(g.sp,X,Y,f.ac);g.c0=g.cm;g.c=g.cm.s[2];g.b={t:n,n,u:0,w:0,v:0,o:0,ox:0,oy:0,x:X,y:Y,ac:f.ac}}else{if(g.b?.v>0||g.b?.o>0)bloc(g);g.b={t:n,n,u:0,w:0,v:0,o:0,ox:0,oy:0,x:X,y:Y,ac:f.ac,nw:1};bloc(g)}return}
 const k=g.k,dt=(n-k.t)/1e3;if(dt<.4)return;
 /* un saut impossible est ignoré ; s'il dure, on repart de là sans compter la distance */
 if(Math.hypot(X-k.x,Y-k.y)>G.v*dt*1.25+f.ac+12){g.jp=(g.jp||0)+1;if(g.jp<5)return;g.jp=0;g.k=null;return track(g,f)}g.jp=0;
 const c=g.c;
 /* position lissée : elle suit la vitesse et le cap, puis se recale sur le point reçu */
 const q=G.q*G.q,d2=Math.min(dt,8),x0=k.x,y0=k.y,u0=k.u,w0=k.w;k.x+=k.u*d2;k.y+=k.w*d2;const A=k.a+2*k.b*dt+k.c*dt*dt+q*dt**3/3,B=k.b+k.c*dt+q*dt*dt/2,C=k.c+q*dt,R=Math.max(2.2,f.ac*.75)**2,S1=A+R,K1=A/S1,K2=B/S1,rx=X-k.x,ry=Y-k.y;k.x+=K1*rx;k.y+=K1*ry;k.u+=K2*rx;k.w+=K2*ry;k.a=A*(1-K1);k.b=B*(1-K1);k.c=C-K2*B;
 if(sp>=0&&g.dop&&(f.h>=0||sp<G.stop)){const a=(f.h-90)*RAD,vx=sp<G.stop?0:c*sp*Math.cos(a),vy=sp<G.stop?0:c*sp*Math.sin(a),r=sp<1.2?.5:.16,S2=k.c+r,k1=k.b/S2,k2=k.c/S2,ex=vx-k.u,ey=vy-k.w;k.x+=k1*ex;k.y+=k1*ey;k.u+=k2*ex;k.w+=k2*ey;k.a-=k1*k.b;k.b-=k1*k.c;k.c-=k2*k.c}
 const vraie=sp>=0;/* une vitesse manque de temps en temps : on prend celle du chemin */if(!vraie&&g.dop&&dt<5&&k.s>=0){const v=Math.hypot(k.u,k.w)/c;sp=v<=G.v?v:-1}
 k.t=n;const s0=k.s,on=sp>=G.stop,on0=s0>=G.stop;k.s=sp;
 /* distance de ce pas : v selon la vitesse (brute), o hors vitesse ; et le témoin des positions */
 const wd=temoin(g,X,Y,f.ac,n),ch=dist(g.o,x0,y0,k.x,k.y);let v=0,o=0;if(sp>=0&&s0>=0){v=((on?sp:0)+(on0?s0:0))/2*dt;if(dt>60||dt>4&&(ch>c*v*1.25+f.ac||c*v>ch*1.5+f.ac+dt)){v=0;o=ch}}else if(dt>4)o=ch;
 const vd=c*v+o,F=g.fe=g.fe||[];F.push([n,vd,wd,vraie?1:0,X,Y]);while(F.length&&n-F[0][0]>75e3)F.shift();let sv=0,sw=0,nv=0;for(const e of F){sv+=e[1];sw+=e[2];nv+=e[3]}const du=(n-F[0][0])/1e3;
 if(!g.dop){v=0;o=wd}if(du>18||du>6&&sv<2){/* impossible d'avoir parcouru moins que la ligne droite : la vitesse ment, ou elle manque */const net=Math.hypot(X-F[0][4],Y-F[0][5]),faux=nv<F.length*.6||net>sv*1.25+Math.min(40,f.ac*2)+10;if(g.dop&&faux){g.dop=0;o+=Math.max(0,(nv<F.length*.6?Math.max(net,sw*.95):net)-sv)}else if(!g.dop&&!faux&&nv>F.length*.8&&du>40&&sv>sw*.6)g.dop=1}
 /* à l'arrêt : le chrono s'arrête, et le temps passé debout est rendu */
 if(g.dop){if(on){g.sf=0;g.mv=(g.mv||0)+1}else{g.mv=0;if(!g.sf){g.sf=n;g.st0=g.t}}
  if(g.ap){if(on){g.pv0=(g.pv0||0)+v;g.pt0=(g.pt0||0)+dt}else g.pv0=g.pt0=0;if(g.mv>=2||dist(g.o,g.px,g.py,k.x,k.y)>Math.max(G.th*2.2,f.ac*1.2)){/* les premiers pas de la reprise comptent aussi */g.ap=0;v=g.pv0||0;o=0;g.t+=Math.min(6,g.pt0||dt);g.pv0=g.pt0=0;g.sf=0;$('apz')?.setAttribute('hidden','');say('Reprise')}else return}
  else if(S.ap&&!g.bl&&g.sf&&g.km>.02&&n-g.sf>G.ap*1e3){g.ap=1;g.pv0=g.pt0=0;g.t=Math.max(g.a0,g.st0+1);g.px=k.x;g.py=k.y;$('apz')?.removeAttribute('hidden');say('Pause automatique');return}}
 else{if(wd){g.wt=n;if(g.ap){g.ap=0;$('apz')?.setAttribute('hidden','');say('Reprise')}}else if(S.ap&&!g.bl&&!g.ap&&g.km>.02&&n-(g.wt||n)>GPR[g.sp].ap*1e3){g.ap=1;g.t=Math.max(g.a0,g.t-(n-g.wt)/1e3+3);$('apz')?.removeAttribute('hidden');say('Pause automatique');return}if(!g.wt)g.wt=n;if(g.ap)return}
 if(dt>25&&ch>60)g.gap=(g.gap||0)+ch/1000;if(dist(g.o,g.ax,g.ay,k.x,k.y)>=G.th)pose(k.x,k.y);
 /* le tronçon : la vitesse suit le cap */
 const b=g.b=g.b||{t:n-dt*1e3,n,u:0,w:0,v:0,o:0,ox:0,oy:0,x:X,y:Y,ac:f.ac};if(v>0){/* le cap : celui du GPS, sans le lisser (lisser arrondit les virages et fausse le rapport), à défaut celui du chemin */const ux=u0+k.u,uy=w0+k.w,h=Math.hypot(ux,uy),e=vraie&&f.h>=0&&f.v>.5?[Math.cos((f.h-90)*RAD),Math.sin((f.h-90)*RAD)]:null;let hx=0,hy=0;if(h>.4){hx=ux/h;hy=uy/h}
  if(e){const e0=g.e0||e,mx=(e[0]+e0[0])/2,my=(e[1]+e0[1])/2,co=mx*hx+my*hy;if(h<=.4||co>-.2){/* tremblement du cap en ligne droite : il raccourcit un peu le déplacement, on le rend */if(h>.8&&g.d0x!==undefined&&hx*g.d0x+hy*g.d0y>.999)g.ks=(g.ks??.004)+.01*(cl(1-co,0,.12)-(g.ks??.004));const r=1/(1-(g.ks??.004));g.d0x=hx;g.d0y=hy;hx=mx*r;hy=my*r}else{g.d0x=hx;g.d0y=hy}}g.e0=e;b.u+=v*hx;b.w+=v*hy;b.v+=v}else g.e0=null;if(o>0){b.o+=o;b.ox+=k.x-x0;b.oy+=k.y-y0}b.x=X;b.y=Y;b.ac=f.ac;b.n=n;
 let d=c*v+o;if(!(d>0))return;
 g.V+=v;g.T0+=o;const r=g.V*Math.min(1,dt/600);g.V-=r;g.T0+=c*r;const du0=g.T0+g.c*g.V-(g.km*1000+d),base=d;d+=cl(du0,-.35*d,.6*d);g.D+=base/1000;
 const km0=g.km,t1=g.t;g.a0=g.t;g.km+=d/1000;const tq=m=>+(t1-dt*(g.km-m)/(g.km-km0||1)).toFixed(1);
 /* temps de passage tous les 100 m, au dixième */
 const st=g.sp==='bike'?.25:.1;for(let i=Math.floor(km0/st+1e-9)+1;i*st<=g.km+1e-9;i++)g.tr.push([+(i*st).toFixed(3),d<80?tq(i*st):+t1.toFixed(1)]);
 g.rc.push([g.t,g.D]);while(g.rc.length>2&&g.t-g.rc[1][0]>20)g.rc.shift();const a=g.rc[0];g.pv=g.D-a[1]>.012?(g.t-a[0])/(g.D-a[1]):0;
 if((n-b.t>=9e3||b.v+b.o>60)&&b.v+b.o>2)bloc(g);
 const u=KU(g.sp),i=Math.floor(g.km/u+1e-9)*u;if(i>Math.floor(km0/u+1e-9)*u){const T=[[0,0],...g.tr],lap=tAt(T,i)-tAt(T,i-u),ti=tAt(T,i);snd('ok');buzz(30);toast(`Kilomètre ${i} en ${g.sp==='bike'?pace('bike',u,lap):clock(lap)}`);if(!g.bl)say(kmV(g.sp,i,u,lap,ti))}
 const ob=g.goal;if(ob?.d&&km0<ob.d&&g.km>=ob.d)hitG()};

/* ---- la vraie vie : heure du téléphone qui recule, GPS muet à l'arrêt, voiture après une course oubliée ---- */
const photo=g=>({t:g.t,km:g.km,q:g.q.length,B:g.B?.length||0,al:g.al.length,n:g.k?.t||0});
{const t0=track;track=function(g,f){const h=Date.now()-performance.now();
 /* l'heure a reculé : on repart de la nouvelle heure, sans perdre ce qui est fait */
 if(g.hh!==undefined&&h<g.hh-3e3&&!document.hidden){const d=h-g.hh;if(g.d0)g.d0+=d;g.k=null;g.sf=g.wt=0;g.fe=[];g.vd=g.vz=null;g.last=Math.min(Date.now(),f.t)-1e3}g.hh=h;
 /* rien reçu du GPS pendant plus de 45 secondes et toujours au même endroit : c'est une pause, pas de la course */
 if(g.k&&S.ap&&!g.bl&&!g.ap){const dt=(f.t-g.k.t)/1e3;if(dt>45){const[X,Y]=toXY(g.o,f.la,f.lo);if(dist(g.o,g.k.x,g.k.y,X,Y)<Math.max(f.ac*1.2+10,dt*.25)){g.t=Math.max(g.a0||0,(g.tk??g.t)+2);g.last=f.t;g.k=null;g.fe=[];g.ap=1;g.pv0=g.pt0=g.mv=g.sf=0;g.px=X;g.py=Y;$('apz')?.removeAttribute('hidden');if(dt>180&&!document.hidden)toast(`GPS muet pendant ${Math.round(dt/60)} minutes, et tu n'as pas bougé : ce temps n'est pas compté.`)}}}
 const p=g.vp;t0(g,f);g.tk=g.t;
 /* trop vite, trop longtemps : une voiture, un bus. On retient l'endroit, et on demandera à la fin */
 const[X,Y]=toXY(g.o,f.la,f.lo),dt=p?(f.t-p[2])/1e3:0,v=f.v>=0?f.v:dt>.4&&dt<20?Math.hypot(X-p[0],Y-p[1])/dt:-1;if(!p||dt>.4)g.vp=[X,Y,f.t];if(v<0||g.vs||f.ac>40)return;
 const M=g.sp==='bike'?21:7.2,N=g.sp==='bike'?40e3:25e3;if(v<.6)g.vz={...photo(g),n:f.t};if(v>M){if(!g.vd)g.vd={...photo(g),n:f.t};g.vl=f.t;if(f.t-g.vd.n>N){g.vs=g.vz&&g.vd.n-g.vz.n<12e4?g.vz:g.vd;g.vd=null;if(g.vs.km<.1){g.vs=null;return}toast('Tu vas très vite. Si tu es en voiture, pense à terminer ta sortie.');say('Tu vas très vite. Si tu es en voiture, pense à terminer ta sortie.')}}else if(g.vd&&f.t-g.vl>8e3)g.vd=null}}
/* à la fin, on propose de couper là où ça roulait */
{const e0=A.gend;A.gend=()=>{const g=U.g;if(!g?.vs||g.vq||g.km-g.vs.km<.15)return e0();g.st='pause';keep();sheet(`<h2>Tu as roulé à la fin ?</h2><p>À partir de ${fx(g.vs.km,2)} km, tu vas bien trop vite pour ${{run:'une course',walk:'une marche',bike:'un vélo'}[g.sp]}. Si tu étais en voiture ou en bus, coupe là : ta vraie sortie reste juste.</p><button type="button" class="b w" data-a="gcut:1">Garder ${fx(g.vs.km,2)} km en ${clock(g.vs.t)}</button><button type="button" class="b w wh" data-a="gcut:0">Tout garder, ${fx(g.km,2)} km</button>`)}}
A.gcut=c=>{const g=U.g;if(!g)return closeSheet();g.vq=1;if(+c&&g.vs){const v=g.vs;g.km=v.km;g.t=v.t;g.tr=g.tr.filter(x=>x[0]<=v.km+1e-9);g.q=g.q.slice(0,Math.max(4,v.q));g.al=g.al.slice(0,v.al);if(g.B)g.B=g.B.slice(0,v.B);g.b=null;g.k=null;delete g.goal}closeSheet();A.gend()};
