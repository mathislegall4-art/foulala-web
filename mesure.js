/* Mesure de la distance. La position du GPS tremble toujours de quelques mètres : additionner des positions rallonge les lignes droites et coupe les virages.
   Le GPS mesure aussi la vitesse, directement, par effet Doppler : on additionne donc la vitesse. Les positions servent à dessiner le tracé et à surveiller :
   si les deux ne racontent plus la même histoire, on revient aux positions et on corrige. */
const MES={run:{th:6,v:8.5,stop:.55,ap:6,q:1.6,ac:45},bike:{th:9,v:27,stop:.8,ap:6,q:2.2,ac:55},walk:{th:6,v:4.5,stop:.3,ap:12,q:.9,ac:45}};
/* ancienne distance, par les positions seules : elle sert de témoin */
function temoin(g,X,Y,ac,n){const G=GPR[g.sp],w=g.w;if(ac>(g.sp==='bike'?45:35))return 0;if(!w){g.w={x:X,y:Y,v:ac*ac,t:n,ax:X,ay:Y};return 0}const dt=Math.max(.1,(n-w.t)/1e3);w.v+=dt*G.q*G.q;const K=w.v/(w.v+ac*ac);w.x+=K*(X-w.x);w.y+=K*(Y-w.y);w.v*=1-K;w.t=n;const d=dist(g.o,w.ax,w.ay,w.x,w.y);if(d<G.th)return 0;w.ax=w.x;w.ay=w.y;return d}
track=function(g,f){const G=MES[g.sp],n=f.t,sp=f.v>=0&&f.v<=G.v*1.1?f.v:-1;if(f.ac>(sp>=0?G.ac:g.sp==='bike'?45:35))return;gtick(n);const[X,Y]=toXY(g.o,f.la,f.lo);
 const pose=(x,y)=>{g.ax=x;g.ay=y;g.at=n;g.q.push(+x.toFixed(1),+y.toFixed(1));if(f.al!==null&&f.al!==undefined)g.al.push([Math.round(g.km*1000),Math.round(f.al*10)/10])};
 if(!g.k){const a=(f.h-90)*RAD,ok=sp>.7&&f.h>=0;g.k={x:X,y:Y,u:ok?sp*Math.cos(a):0,w:ok?sp*Math.sin(a):0,a:f.ac*f.ac*.5,b:0,c:ok?.3:4,t:n,s:sp};g.w=null;g.a0=g.t;g.fe=[];if(g.dop===undefined)g.dop=1;temoin(g,X,Y,f.ac,n);pose(X,Y);return}
 const k=g.k,dt=(n-k.t)/1e3;if(dt<.4)return;
 /* un saut impossible est ignoré ; s'il dure, on repart de là sans compter la distance */
 if(Math.hypot(X-k.x,Y-k.y)>G.v*dt*1.25+f.ac+12){g.jp=(g.jp||0)+1;if(g.jp<5)return;g.jp=0;g.k=null;return track(g,f)}g.jp=0;
 /* position lissée : elle suit la vitesse et le cap, puis se recale sur le point reçu */
 const q=G.q*G.q,d2=Math.min(dt,8),x0=k.x,y0=k.y;k.x+=k.u*d2;k.y+=k.w*d2;const A=k.a+2*k.b*dt+k.c*dt*dt+q*dt**3/3,B=k.b+k.c*dt+q*dt*dt/2,C=k.c+q*dt,R=Math.max(2.2,f.ac*.75)**2,S1=A+R,K1=A/S1,K2=B/S1,rx=X-k.x,ry=Y-k.y;k.x+=K1*rx;k.y+=K1*ry;k.u+=K2*rx;k.w+=K2*ry;k.a=A*(1-K1);k.b=B*(1-K1);k.c=C-K2*B;
 if(sp>=0&&g.dop&&(f.h>=0||sp<G.stop)){const a=(f.h-90)*RAD,vx=sp<G.stop?0:sp*Math.cos(a),vy=sp<G.stop?0:sp*Math.sin(a),r=sp<1.2?.5:.16,S2=k.c+r,k1=k.b/S2,k2=k.c/S2,ex=vx-k.u,ey=vy-k.w;k.x+=k1*ex;k.y+=k1*ey;k.u+=k2*ex;k.w+=k2*ey;k.a-=k1*k.b;k.b-=k1*k.c;k.c-=k2*k.c}
 k.t=n;const s0=k.s,on=sp>=G.stop,on0=s0>=G.stop;k.s=sp;
 /* deux distances en parallèle, comparées sur la dernière minute */
 const wd=temoin(g,X,Y,f.ac,n),ch=dist(g.o,x0,y0,k.x,k.y);let vd=0;if(sp>=0&&s0>=0){vd=((on?sp:0)+(on0?s0:0))/2*dt;if(dt>4&&(ch>vd*1.25+f.ac||vd>ch*1.5+f.ac+dt))vd=ch}else if(dt>4)vd=ch;
 const F=g.fe=g.fe||[];F.push([n,vd,wd,sp>=0?1:0,X,Y]);while(F.length&&n-F[0][0]>75e3)F.shift();let sv=0,sw=0,nv=0;for(const e of F){sv+=e[1];sw+=e[2];nv+=e[3]}const du=(n-F[0][0])/1e3;
 let d=g.dop?vd:wd;if(du>18||du>6&&sv<2){/* impossible d'avoir parcouru moins que la ligne droite : la vitesse ment, ou elle manque */const net=Math.hypot(X-F[0][4],Y-F[0][5]),faux=nv<F.length*.6||net>sv*1.2+Math.min(40,f.ac*2)+10;if(g.dop&&faux){g.dop=0;d=vd+Math.max(0,(nv<F.length*.6?Math.max(net,sw*.95):net)-sv)}else if(!g.dop&&!faux&&nv>F.length*.8&&du>40&&sv>sw*.6)g.dop=1}
 /* à l'arrêt : le chrono s'arrête, et le temps passé debout est rendu */
 const mo=g.dop?on:null;if(g.dop){if(on){g.sf=0;g.mv=(g.mv||0)+1}else{g.mv=0;if(!g.sf){g.sf=n;g.st0=g.t}}
  if(g.ap){if(g.mv>=2||dist(g.o,g.px,g.py,k.x,k.y)>Math.max(G.th*2.2,f.ac*1.2)){g.ap=0;g.t+=Math.min(3,dt*2);g.sf=0;$('apz')?.setAttribute('hidden','');say('Reprise')}else return}
  else if(S.ap&&!g.bl&&g.sf&&g.km>.02&&n-g.sf>G.ap*1e3){g.ap=1;g.t=Math.max(g.a0,g.st0+1);g.px=k.x;g.py=k.y;$('apz')?.removeAttribute('hidden');say('Pause automatique');return}}
 else{if(wd){g.wt=n;if(g.ap){g.ap=0;$('apz')?.setAttribute('hidden','');say('Reprise')}}else if(S.ap&&!g.bl&&!g.ap&&g.km>.02&&n-(g.wt||n)>GPR[g.sp].ap*1e3){g.ap=1;g.t=Math.max(g.a0,g.t-(n-g.wt)/1e3+3);$('apz')?.removeAttribute('hidden');say('Pause automatique');return}if(!g.wt)g.wt=n;if(g.ap)return}
 if(dt>25&&ch>60)g.gap=(g.gap||0)+ch/1000;if(dist(g.o,g.ax,g.ay,k.x,k.y)>=G.th)pose(k.x,k.y);if(!(d>0))return;
 const km0=g.km,t1=g.t;g.a0=g.t;g.km+=d/1000;const tq=m=>+(t1-dt*(g.km-m)/(g.km-km0||1)).toFixed(1);
 /* temps de passage tous les 100 m, au dixième */
 const st=g.sp==='bike'?.25:.1;for(let i=Math.floor(km0/st+1e-9)+1;i*st<=g.km+1e-9;i++)g.tr.push([+(i*st).toFixed(3),d<80?tq(i*st):+t1.toFixed(1)]);
 g.rc.push([g.t,g.km]);while(g.rc.length>2&&g.t-g.rc[1][0]>20)g.rc.shift();const a=g.rc[0];g.pv=g.km-a[1]>.012?(g.t-a[0])/(g.km-a[1]):0;
 const u=KU(g.sp),i=Math.floor(g.km/u+1e-9)*u;if(i>Math.floor(km0/u+1e-9)*u){const T=[[0,0],...g.tr],lap=tAt(T,i)-tAt(T,i-u),ti=tAt(T,i);snd('ok');buzz(30);toast(`Kilomètre ${i} en ${g.sp==='bike'?pace('bike',u,lap):clock(lap)}`);if(!g.bl)say(`Kilomètre ${i}. Temps, ${spT(ti)}. ${g.sp==='bike'?'Vitesse, '+fr(u/lap*3600)+' kilomètres heure':'Ce kilomètre, '+spT(lap)+'. Moyenne, '+spT(ti/i)}.`)}
 const o=g.goal;if(o?.d&&km0<o.d&&g.km>=o.d)hitG()};
