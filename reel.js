/* Version test : vrai GPS, vraie carte (IGN), tout reste sur le téléphone. Chargé après les autres fichiers, il remplace ce qui était simulé. */
const VER='Appli 0.9.1',R0=6378137,RAD=Math.PI/180;
POSTS.length=0;for(const k in PO)delete PO[k];for(const k in FIND)delete FIND[k];
/* ---- latitude, longitude vers mètres autour d'un point o ---- */
const mX=lo=>R0*lo*RAD,mY=la=>R0*Math.log(Math.tan(Math.PI/4+la*RAD/2));
const toXY=(o,la,lo)=>{const c=Math.cos(o[0]*RAD);return[(mX(lo)-mX(o[1]))*c,-(mY(la)-mY(o[0]))*c]};
const toLL=(o,x,y)=>{const c=Math.cos(o[0]*RAD);return[(2*Math.atan(Math.exp((mY(o[0])-y/c)/R0))-Math.PI/2)/RAD,(mX(o[1])+x/c)/R0/RAD]};
/* vraie distance au sol entre deux points de ce plan */
const E2=.00669438,dist=(o,x1,y1,x2,y2)=>{const la=toLL(o,0,(y1+y2)/2)[0]*RAD,k=Math.cos(la)/Math.cos(o[0]*RAD),w=1-E2*Math.sin(la)**2;return Math.hypot((x2-x1)*k/Math.sqrt(w),(y2-y1)*k*(1-E2)/w**1.5)};

/* ---- carte : tuiles Plan IGN, sans clé, gardées par le téléphone pour marcher sans réseau ---- */
const TL=new Map(),TU=(z,x,y)=>`https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2&STYLE=normal&FORMAT=image/png&TILEMATRIXSET=PM&TILEMATRIX=${z}&TILEROW=${y}&TILECOL=${x}`;
let tT=0,tN=0,TNT=0;
const refresh=()=>{if(tT)return;tT=setTimeout(()=>{tT=0;VG.clear();if(LM){LM.b=null;LM.dirty=1}document.querySelectorAll('canvas[data-v],canvas[data-big]').forEach(c=>delete c.dataset.ok);paint()},160)};
function tile(z,x,y){const k=z+'/'+x+'/'+y;let t=TL.get(k);if(t){TL.delete(k);TL.set(k,t);return t}
  t={ok:0,i:null};TL.set(k,t);if(TL.size>420)TL.delete(TL.keys().next().value);
  const go=c=>{const i=t.i=new Image;if(c)i.crossOrigin='anonymous';i.onload=()=>{t.ok=1;if(!c)TNT=1;refresh();t.f?.()};i.onerror=()=>{if(c&&navigator.onLine!==false)return go(0);t.ok=-1;t.f?.()};i.src=TU(z,x,y)};t.w=new Promise(r=>t.f=r);go(1);return t}
addEventListener('online',()=>{for(const[k,t]of TL)if(t.ok<0)TL.delete(k);refresh()});
/* dessine les tuiles d'une vue ; renvoie celles qui manquent encore */
function tiles(g,cx,cy,s,w,h,o){const c=Math.cos(o[0]*RAD),C=2*Math.PI*R0,z=cl(Math.round(Math.log2(C*c*s/256)+.35),2,18),n=2**z,T=C/n,X0=mX(o[1])+(cx-w/2/s)/c,Y0=mY(o[0])-(cy-h/2/s)/c,px=T*c*s,a=Math.floor((X0+C/2)/T),b=Math.floor((X0+w/s/c+C/2)/T),d=Math.floor((C/2-Y0)/T),e=Math.floor((C/2-Y0+h/s/c)/T),mis=[];
  if((b-a+1)*(e-d+1)>260)return mis;g.save();g.beginPath();g.rect(0,0,w,h);g.clip();
  for(let y=Math.max(0,d);y<=Math.min(n-1,e);y++)for(let x=a;x<=b;x++){const q=((x%n)+n)%n,t=tile(z,q,y),sx=(x*T-C/2-X0)*c*s,sy=(Y0-(C/2-y*T))*c*s;
    if(t.ok===1){g.drawImage(t.i,sx,sy,px+.6,px+.6);continue}if(!t.ok)mis.push(t.w);
    /* en attendant : la tuile du dessus, agrandie */
    for(let u=1;u<5&&z-u>1;u++){const m=2**u,p=TL.get((z-u)+'/'+(q/m|0)+'/'+(y/m|0));if(p?.ok===1){const k=256/m;g.drawImage(p.i,(q%m)*k,(y%m)*k,k,k,sx,sy,px+.6,px+.6);break}}}
  if(dark()){g.globalCompositeOperation='multiply';g.fillStyle='#7f8aa3'}else g.fillStyle='rgba(255,255,255,.14)';g.fillRect(0,0,w,h);g.restore();return mis}
const base0=base;
base=function(g,cx,cy,s,w,h,o={}){const O=o.free?.o;base0(g,cx,cy,s,w,h,{free:1});if(!O)return[];const m=tiles(g,cx,cy,s,w,h,O);if(!o.mini&&!o.lm){g.save();g.font='600 11px Archivo,sans-serif';g.textAlign='right';g.lineWidth=3;g.strokeStyle='rgba(255,255,255,.85)';g.strokeText('© IGN',w-8,h-8);g.fillStyle='#3a4256';g.fillText('© IGN',w-8,h-8);g.restore()}return m};
/* pas de ville inventée : juste les tracés du téléphone, puis les photos */
loadMap=async function(){MAP={W:1,H:1,tr:{},road:[],lab:[]};for(const k in S.gx)gxIn(k);await dbO();await dbIn();return MAP};
gxIn=function(k){const q=S.gx[k];if(!q||!MAP||!q.p?.length)return;const n=q.p.length/2,d=new Float64Array(n);for(let i=1;i<n;i++)d[i]=d[i-1]+Math.hypot(q.p[i*2]-q.p[i*2-2],q.p[i*2+1]-q.p[i*2-1]);if(q.km&&d[n-1]>0){const f=q.km*1000/d[n-1];for(let i=1;i<n;i++)d[i]*=f}MAP.tr[k]={p:q.p,e:q.e,d,l:d[n-1],b:bb(q.p),up:q.up??climb(q.e),ne:q.ne,free:{o:q.o||null}}};
/* le même tracé, ramené autour d'un autre point */
const CV=new Map(),conv=(r,o)=>{const t=MAP?.tr[r];if(!t?.free.o)return null;const k=r+o;if(CV.has(k))return CV.get(k);const p=[];for(let i=0;i<t.p.length;i+=2){const[la,lo]=toLL(t.free.o,t.p[i],t.p[i+1]);p.push(...toXY(o,la,lo))}const v={...t,p,b:bb(p),free:{o}};CV.set(k,v);return v};
free=l=>!!MAP?.tr[l.r]&&!MAP.tr[l.r].free.o;
upOf=l=>Math.round(MAP?.tr[l.r]?.up||0);
/* montée : on ignore les petites vagues du GPS */
function climb(e,h=3){if(!e?.length)return 0;let u=0,b=e[0];for(const v of e){if(v>b+h){u+=v-b;b=v}else if(v<b-h)b=v}return Math.round(u)}

/* ---- photos dans la base du téléphone, le reste en texte ---- */
let DB=null;const IM=new Map(),dbO=()=>new Promise(r=>{try{const q=indexedDB.open('dossard',1);q.onupgradeneeded=()=>q.result.createObjectStore('ph');q.onsuccess=()=>{DB=q.result;r()};q.onerror=q.onblocked=()=>r()}catch{r()}setTimeout(r,1500)});
const dbIn=()=>new Promise(r=>{if(!DB)return r();const q=DB.transaction('ph').objectStore('ph').openCursor();q.onsuccess=()=>{const c=q.result;if(!c)return r();IM.set(c.key,c.value);const l=mine(c.key);if(l)l.img=c.value;c.continue()};q.onerror=()=>r()});
const dbP=()=>{if(!DB)return;const s=DB.transaction('ph','readwrite').objectStore('ph'),k=new Set;for(const l of S.log)if(l.img){k.add(l.id);if(IM.get(l.id)!==l.img){IM.set(l.id,l.img);s.put(l.img,l.id)}}for(const i of[...IM.keys()])if(!k.has(i)){IM.delete(i);s.delete(i)}};
/* les tracés ne changent plus une fois finis : leur texte est gardé, sinon chaque sauvegarde ralentit avec les années */
const NX=new WeakMap,njs=()=>{const g=Object.entries(S.gx).map(([k,v])=>{let t=NX.get(v);if(!t)NX.set(v,t=JSON.stringify(v));return JSON.stringify(k)+':'+t}).join(',');return JSON.stringify({...S,gx:0},(k,v)=>k==='img'&&DB?undefined:v).replace('"gx":0',()=>`"gx":{${g}}`)};
save=()=>{try{dbP()}catch{}try{localStorage.setItem(KEY,njs())}catch{toast('Mémoire du téléphone pleine : fais une sauvegarde dans Réglages')}};

/* ---- GPS ---- */
const GP={w:null,f:null,e:0,o:null},fOk=()=>GP.f&&Date.now()-GP.f.t<2e4;
let gpsOn=()=>{if(GP.w!==null)return;if(!navigator.geolocation){GP.e=2;return}GP.w=navigator.geolocation.watchPosition(fixIn,e=>{if(e.code!==3)GP.e=e.code;gpsUi()},{enableHighAccuracy:true,maximumAge:0,timeout:3e4})};
let gpsOff=()=>{if(GP.w===null)return;navigator.geolocation.clearWatch(GP.w);GP.w=null;GP.f=null};
const weak=()=>!fOk()||GP.f.ac>35;
gpsH=()=>I('sig',17)+(GP.e===1?'Position refusée : touche ici':!fOk()?'Recherche du GPS':GP.f.ac<=15?'Signal GPS bon':GP.f.ac<=35?'Signal GPS moyen':`Signal faible, à ${fr(GP.f.ac,0)} m près`);
let gpsUi=()=>{const e=$('gps');if(e){e.innerHTML=gpsH();e.classList.toggle('ok',!!fOk()&&GP.f.ac<=35)}const w=$('gw');if(w)w.hidden=!weak()};
const setO=o=>{GP.o=o;if(GP.f)[GP.f.x,GP.f.y]=toXY(o,GP.f.la,GP.f.lo);if(LM&&['demarrer','live'].includes(U.v)){LM.free={o};LM.b=null;LM.dirty=1}};
function fixIn(p){const c=p.coords,f={la:c.latitude,lo:c.longitude,ac:c.accuracy||50,al:c.altitude,v:c.speed??-1,h:c.heading??-1,t:p.t||Date.now()},n=!GP.f;GP.e=0;GP.f=f;const g=U.g;
  if(!GP.o||(!g&&Math.hypot(...toXY(GP.o,f.la,f.lo))>2e4))setO(g?.o||[f.la,f.lo]);[f.x,f.y]=toXY(GP.o,f.la,f.lo);S.lp=[+f.la.toFixed(3),+f.lo.toFixed(3)];
  if(g&&g.st==='run'&&!U.cd)track(g,f);if(U.v==='demarrer'&&(n||LM?.follow)&&!U.rt)sPos();gpsUi();if(LM)LM.dirty=1}
/* seuils par sport : pas utile, vitesse impossible, délai avant pause automatique, nervosité du filtre */
const GPR={run:{th:6,v:8.5,ap:12,q:4},bike:{th:9,v:27,ap:14,q:9},walk:{th:6,v:4.5,ap:20,q:2.2}};
function track(g,f){const G=GPR[g.sp];if(f.ac>(g.sp==='bike'?45:35))return;gtick(f.t);const[X,Y]=toXY(g.o,f.la,f.lo),n=f.t;
  if(!g.k){g.k={x:X,y:Y,v:f.ac*f.ac,t:n};g.ax=X;g.ay=Y;g.at=n;g.a0=g.t;g.q.push(+X.toFixed(1),+Y.toFixed(1));if(f.al!==null&&g.sp)g.al.push([Math.round(g.km*1000),Math.round(f.al*10)/10]);return}
  const k=g.k,dt=(n-k.t)/1e3;if(dt<.4)return;
  /* un saut impossible est ignoré ; s'il dure, on repart de là sans compter la distance */
  if(Math.hypot(X-k.x,Y-k.y)>G.v*dt*1.25+f.ac+12){g.jp=(g.jp||0)+1;if(g.jp<5)return;g.jp=0;g.k=null;return track(g,f)}g.jp=0;
  k.v+=dt*G.q*G.q;const K=k.v/(k.v+f.ac*f.ac);k.x+=K*(X-k.x);k.y+=K*(Y-k.y);k.v*=1-K;k.t=n;
  const d=dist(g.o,g.ax,g.ay,k.x,k.y),el=(n-g.at)/1e3;
  if(d<(g.ap?Math.max(G.th*1.4,f.ac):G.th)){if(S.ap&&!g.bl&&!g.ap&&g.km>.02&&el>G.ap){g.ap=1;g.t=Math.max(g.a0,g.t-el+3);$('apz')?.removeAttribute('hidden');say('Pause automatique')}return}
  if(g.ap){g.ap=0;$('apz')?.setAttribute('hidden','');say('Reprise')}
  if(el>25&&d>60)g.gap=(g.gap||0)+d/1000;
  g.ax=k.x;g.ay=k.y;g.at=n;const k0=g.km,t0=g.a0;g.km+=d/1000;g.a0=g.t;g.q.push(+k.x.toFixed(1),+k.y.toFixed(1));if(f.al!==null)g.al.push([Math.round(g.km*1000),Math.round(f.al*10)/10]);
  const st=g.sp==='bike'?.25:.1;if(Math.floor(g.km/st)>Math.floor(k0/st))g.tr.push([+g.km.toFixed(3),Math.round(g.t*10)/10]);
  g.rc.push([g.t,g.km]);while(g.rc.length>2&&g.t-g.rc[1][0]>20)g.rc.shift();const a=g.rc[0];g.pv=g.km-a[1]>.012?(g.t-a[0])/(g.km-a[1]):0;
  const u=KU(g.sp),i=Math.floor(g.km/u)*u;if(i>Math.floor(k0/u)*u){const T=[[0,0],...g.tr];if(T.at(-1)[0]<g.km)T.push([g.km,g.t]);const lap=tAt(T,i)-tAt(T,i-u);snd('ok');buzz(30);toast(`Kilomètre ${i} en ${g.sp==='bike'?pace('bike',u,lap):clock(lap)}`);say(`Kilomètre ${i}. Temps, ${spT(g.t)}. ${g.sp==='bike'?'Vitesse, '+fr(g.km/g.t*3600)+' kilomètres heure':'Allure, '+spT(g.t/g.km)+' au kilomètre'}.`)}
  const o=g.goal;if(o?.d&&k0<o.d&&g.km>=o.d)hitG()}
const hitG=()=>{snd('win');toast('Objectif atteint, tu peux t\'arrêter');say('Objectif atteint, bravo')};
gtick=function(n=Date.now()){const g=U.g;if(!g||g.st!=='run'||U.cd)return;if(n<=g.last)return;const dt=(n-g.last)/1e3;g.last=n;if(n-(g.kp||0)>(g.B?.length>500?12e3:4e3)){g.kp=n;keep()}if(g.ap)return;const t0=g.t;g.t+=dt;
  if(g.bl){let a=0,i=0;while(i<g.bl.length-1&&g.t>=a+g.bl[i].s){a+=g.bl[i].s;i++}if(i!==g.bi){const f=g.bi>=0;g.bi=i;if(f){snd('ok');buzz(40);say(VOX[g.bl[i].z])}}
    if(g.t>=sT(g.bl)){g.bl=null;g.goal=null;snd('win');say('Séance terminée, bravo. Rentre tranquille, puis touche Pause et Terminer.');toast('Séance terminée. Rentre tranquille.');if(U.v==='live')draw()}}
  const o=g.goal;if(o?.t&&t0<o.t&&g.t>=o.t)hitG()};

/* ---- écran allumé : sans lui, le téléphone coupe le GPS d'une appli web ---- */
let WL=null,WP=0;let wlOn=async()=>{if(WL||WP||!U.g)return;WP=1;try{const w=await navigator.wakeLock.request('screen');if(!U.g)w.release();else{WL=w;w.addEventListener('release',()=>{if(WL===w)WL=null})}}catch{}WP=0};let wlOff=()=>{try{WL?.release()}catch{}WL=null};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(U.g)keep();return}if(U.g){wlOn();gpsOffOn()}else if(U.v==='demarrer')gpsOffOn()});
let gpsOffOn=()=>{if(GP.w!==null){navigator.geolocation.clearWatch(GP.w);GP.w=null}gpsOn()};
setInterval(()=>{if(!U.g&&U.v!=='demarrer')gpsOff();gpsUi()},3e3);

/* ---- départ ---- */
A.gpsq=()=>{if(GP.e!==1)return toast(weak()?'Mets-toi dehors, loin des murs, quelques secondes':'Le GPS est prêt');sheet(gpsAide())};
let gpsAide=()=>'<h2>Autorise ta position</h2><p>Sans elle, pas de distance ni de tracé.</p><button type="button" class="b w" data-a="close">Compris</button>';
sPos=()=>{if(!LM)return;const o=GP.o||S.lp;if(U.rt?.sp===U.sp){const t=conv(U.rt.r,GP.o||MAP.tr[U.rt.r]?.free.o);if(t){if(!GP.o)LM.free=t.free;return LM.frame(t.b,46,96,PAN())}}if(!o)return;const s=U.sp==='bike'?.2:.42;if(GP.f)center(GP.f.x,GP.f.y,LM.zs?0:s);else center(0,0,s);LM.zs=1;LM.follow=1};
P.demarrer=()=>{if(!SPS().includes(U.sp)&&!U.goal?.pl){U.sp=SPS()[0];return draw()}if(U.sp==='gym')return;gpsOn();mapIn();if(!LM)return;LM.free={o:GP.o||S.lp||null};LM.b=null;LM.zs=0;$('loc')?.classList.remove('on');LM.lay=(g,cx,cy,s,w,h)=>{const t=U.rt?.sp===U.sp&&conv(U.rt.r,GP.o||MAP.tr[U.rt.r]?.free.o);if(t)line(g,t,cx,cy,s,w,h,{c:SP[U.sp].c,w:5,ends:6});const f=GP.f;if(f){const x=(f.x-cx)*s+w/2,y=(f.y-cy)*s+h/2;if(f.ac>12){g.beginPath();g.arc(x,y,Math.min(400,f.ac*s),0,7);g.fillStyle='rgba(31,85,255,.12)';g.fill()}dot(g,x,y)}};LM.size();sPos();gpsUi()};
let g0=()=>{const sp=U.sp,p=U.goal?.pl,f=GP.f;setO([f.la,f.lo]);U.g={sp,r:'live',o:GP.o,d0:Date.now()+1800,st:'run',t:0,km:0,x:1,last:Date.now()+1e9,tr:[],q:[],al:[],rc:[],goal:U.goal,bl:p?p.bl:null,bi:-1,n:p?p.n:null,pk:p&&!p.co?p.w+'-'+p.i:null,sh:[]};LM&&(LM.zs=0);say('Prêt');snd('go');U.cd=3;A.go('live');wlOn();const g=U.g,T=(n,ms)=>setTimeout(()=>{if(U.g!==g)return;U.cd=n;const e=$('cd');if(n&&e)e.textContent=n;else{e?.remove();g.last=Date.now();say(g.bl?'C\'est parti. '+VOX[g.bl[0].z]:'C\'est parti');if(fOk())track(g,{...GP.f,t:Date.now()})}},ms);T(2,600);T(1,1200);T(0,1800)};
A.gstart=()=>{if(GP.e===1)return A.gpsq();if(!fOk()){snd('no');return toast('Le GPS te cherche encore. Mets-toi dehors, puis réessaie.')}if(!S.tip)return sheet(`<h2>Avant de partir</h2><ul class="dl"><li><b>Laisse Foulala ouverte.</b> Si tu éteins l'écran ou si tu changes d'appli, le téléphone coupe le GPS : c'est la limite de cette version test.</li><li><b>Mets-le dans ta poche.</b> Après 30 secondes sans le toucher, l'écran devient noir et ne réagit plus. Glisse le doigt sur le bouton du bas pour le rallumer. À vélo, touche le cadenas.</li><li>L'écran reste allumé tout seul. S'il s'éteint quand même, règle le verrouillage automatique sur « Jamais » le temps de la sortie.</li><li>Pars avec de la batterie : l'écran allumé en consomme.</li></ul><button type="button" class="b w" data-a="gtip">Compris, je démarre</button>`);if(GP.f.ac>35)toast('Signal faible : les premiers mètres seront approximatifs');g0()};
A.gtip=()=>{S.tip=1;save();closeSheet();A.gstart()};

/* ---- pendant la sortie ---- */
const DP={};
P.live=()=>{mapIn();if(!LM)return;const G0=U.g;LM.free={o:G0.o};GP.o=G0.o;LM.b=null;LM.follow=1;LM.v.s=G0.zs||(G0.sp==='bike'?.17:.5);const p=G0.k||GP.f||{x:0,y:0};DP.x=p.x;DP.y=p.y;gpsOn();wlOn();
  LM.lay=(g,cx,cy,s,w,h)=>{const G=U.g;if(!G)return;const X=x=>(x-cx)*s+w/2,Y=y=>(y-cy)*s+h/2,r=U.rt&&conv(U.rt.r,G.o);if(r)line(g,r,cx,cy,s,w,h,{c:'#7e8aa3',w:4,cas:3,dash:[1,8]});const q=G.q;if(q.length>2){g.lineJoin=g.lineCap='round';g.beginPath();let px=1e9,py=1e9;for(let i=0;i<q.length;i+=2){const x=X(q[i]),y=Y(q[i+1]);if(i&&i<q.length-2&&Math.abs(x-px)+Math.abs(y-py)<3)continue;i?g.lineTo(x,y):g.moveTo(x,y);px=x;py=y}g.lineTo(X(DP.x),Y(DP.y));g.strokeStyle='#fff';g.lineWidth=10;g.stroke();g.strokeStyle=SP[G.sp].c;g.lineWidth=6;g.stroke()}dot(g,X(DP.x),Y(DP.y),'#1f4dff',G.km>.02?G.hd??null:null)};LM.size();lmv()};
lmv=()=>{const G=U.g;if(!G||!LM)return;const p=G.k||GP.f;if(p){const dx=p.x-DP.x,dy=p.y-DP.y;if(Math.hypot(dx,dy)>200){DP.x=p.x;DP.y=p.y}else{DP.x+=dx*.07;DP.y+=dy*.07}}const q=G.q,n=q.length;if(n>=6){const a=Math.atan2(DP.y-q[n-5],DP.x-q[n-6]);if(G.hd===undefined)G.hd=a;let d=a-G.hd;d=Math.atan2(Math.sin(d),Math.cos(d));G.hd+=d*.1}G.zs=LM.v.s;if(LM.follow)center(DP.x,DP.y);LM.dirty=1};
A.gres=()=>{const g=U.g;g.st='run';g.k=null;g.ap=0;g.rc=[];g.pv=0;g.last=Date.now();gpsOn();wlOn();snd('tick');draw()};
/* tracé allégé : on garde la forme à 2 m près */
function slim(q,e=2){const n=q.length/2,k=new Uint8Array(n);k[0]=k[n-1]=1;const st=[[0,n-1]];while(st.length){const[a,b]=st.pop();let m=0,mi=-1;const ax=q[a*2],ay=q[a*2+1],dx=q[b*2]-ax,dy=q[b*2+1]-ay,L=dx*dx+dy*dy;for(let i=a+1;i<b;i++){const u=L?cl(((q[i*2]-ax)*dx+(q[i*2+1]-ay)*dy)/L,0,1):0,d=Math.hypot(q[i*2]-ax-u*dx,q[i*2+1]-ay-u*dy);if(d>m){m=d;mi=i}}if(m>e){k[mi]=1;st.push([a,mi],[mi,b])}}const r=[];for(let i=0;i<n;i++)if(k[i])r.push(q[i*2],q[i*2+1]);return r}
/* relief tous les 50 m, lissé, compté depuis le point le plus bas */
function relief(al,L){const n=Math.max(3,Math.floor(L/50)+2);if(al.length<8)return{e:Array(n).fill(0),up:0,ne:1};const r=[];let j=0;for(let i=0;i<n;i++){const m=Math.min(i*50,al.at(-1)[0]);while(j<al.length-2&&al[j+1][0]<m)j++;const a=al[j],b=al[j+1];r.push(a[1]+(b[1]-a[1])*cl((m-a[0])/Math.max(1,b[0]-a[0]),0,1))}
  const md=r.map((_,i)=>[...r.slice(Math.max(0,i-2),i+3)].sort((a,b)=>a-b)).map(a=>a[a.length>>1]),e=md.map((_,i)=>{const a=md.slice(Math.max(0,i-3),i+4);return a.reduce((s,v)=>s+v,0)/a.length}),mn=Math.min(...e),E=e.map(v=>Math.round((v-mn)*10)/10);return{e:E,up:climb(E)}}
A.gend=()=>{const g=U.g;if(!g)return;const q=g.q;if(g.k&&dist(g.o,g.ax,g.ay,g.k.x,g.k.y)>4){q.push(+g.k.x.toFixed(1),+g.k.y.toFixed(1))}wlOff();
  if(g.km<.1){U.g=null;U.goal=null;U.rt=null;keep();gpsOff();U.bk=[];closeSheet();if(g.t>=180)return dedans(g);toast('Moins de 100 m : rien n\'est enregistré.');return A.go('accueil')}
  const id=Date.now(),r='g'+id,km=Math.round(g.km*100)/100,l={id:'l'+id,t:g.d0||id,sp:g.sp,r,km,s:Math.round(g.t),tr:g.tr.slice(0,3000)};if(g.n)l.nm=g.n;const rb=resB(g);if(rb)l.bl=rb;if(g.gap>.15)l.gap=Math.round(g.gap*100)/100;S.gx[r]={p:slim(q),o:g.o,km,...relief(g.al,km*1000)};gxIn(r);const pk=g.pk;U.g=null;keep();gpsOff();closeSheet();U.goal=null;U.rt=null;finish(l,pk)};
keep=()=>{const g=U.g;try{if(g)localStorage.setItem(RK,JSON.stringify({...g,goal:g.goal?.pl?null:g.goal,rt:U.rt,at:Date.now()}));else localStorage.removeItem(RK)}catch{}};
found=()=>{try{const g=JSON.parse(localStorage.getItem(RK)||'null');if(!g||U.g)return;if(g.km<.1||!g.o){localStorage.removeItem(RK);if(g.o&&g.t>=180)dedans(g);return}const gp=g.at;U.g={...g,st:'pause',last:Date.now(),lk:0,ap:0,k:null,rc:[]};delete U.g.at0;U.rt=g.rt&&MAP.tr[g.rt.r]?g.rt:null;GP.o=g.o;sheet(`<h2>Ta sortie est sauvée</h2><p>Foulala s'est fermée ${ago(gp)}, pendant que tu bougeais. Rien n'est perdu : ${fx(g.km,2)} km en ${clock(g.t)}.</p><div class="two"><button type="button" class="b" data-a="go:live">Continuer</button><button type="button" class="b wh" data-a="gend">Terminer</button></div>`)}catch{}};
/* tracés : seulement les miens */
traces=sp=>S.log.filter(a=>a.sp===sp&&a.r&&hasR(a)&&!free(a)).sort((a,b)=>b.t-a.t).slice(0,20).map(l=>({...l,w:'me'}));
