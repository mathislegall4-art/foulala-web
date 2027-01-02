/* Course et muscu dans la même semaine, bilan de la semaine et série.
   Règles de placement : pas de course rapide ni longue le lendemain des jambes, pas deux courses dures de suite, les mêmes muscles jamais deux jours de suite.
   La plus longue course ne dépasse jamais de plus de 10 % la plus longue des 30 derniers jours (Frandsen et coll., BJSM 2025, 5 205 coureurs).
   À faire relire par un entraîneur diplômé. */

/* ---- les séances de muscu : s = salle, d = salle quand on débute, h = haltères, c = rien ---- */
const MZG={0:[],1:['F'],2:['A','B'],3:['P','J','T'],4:['H','J','G','K']};
const MZN={F:'Tout le corps',A:'Tout le corps, jambes d\'abord',B:'Tout le corps, haut d\'abord',P:'Haut du corps, poussée',J:'Jambes',T:'Haut du corps, tirage',H:'Haut du corps',G:'Haut du corps, plus léger',K:'Fessiers et mollets'};
const MZL={F:2,A:2,J:2,K:1.3,B:1}; /* fatigue laissée dans les jambes */
const MZX={
 s:{F:['squat','devcouche','rowbarre','sdtbarre','planche'],A:['squat','devcouche','tirhor','molmach','planche'],B:['devinch','tirvert','devepaules','legcurl','crunchp'],P:['devcouche','devepaules','devinch','elevlat','extpoulie'],J:['squat','sdtbarre','legext','molmach','crunchp'],T:['tirvert','rowbarre','facepullp','curlhalt','planchelat'],H:['devcouche','rowbarre','devepaules','curlhalt','planche'],G:['devinch','tirvert','elevlat','extpoulie','curlinc'],K:['hipthrust','legcurl','abdmach','molass']},
 d:{F:['presse','devmach','tirhor','legcurl','planche'],A:['presse','devmach','tirhor','molass','planche'],B:['tirvert','devepmach','legcurl','pont','crunch'],P:['devmach','devepmach','butterfly','extpoulie','planche'],J:['presse','legcurl','legext','molass','deadbug'],T:['tirvert','tirhor','oisma','curlhalt','birddog'],H:['devmach','tirhor','devepmach','planche'],G:['tirvert','butterfly','elevlat','extpoulie','curlhalt'],K:['pont','legcurl','abdmach','molcorps']},
 h:{F:['goblet','pompes','rowhalt','sdthalt','planche'],A:['goblet','pompes','rowhalt','molhalt','planche'],B:['devepaules','rowhalt','exthalt','pont1','deadbug'],P:['pompes','devepaules','elevlat','exthalt','planche'],J:['goblet','sdthalt','fentes','molhalt','crunch'],T:['rowhalt','oiseau','curlhalt','marteau','planchelat'],H:['pompes','rowhalt','devepaules','curlhalt','planche'],G:['devepaules','oiseau','elevlat','exthalt','marteau'],K:['pont1','molhalt','coussin','deadbug']},
 c:{F:['squatpdc','pompes','pont1','superman','planche'],A:['squatpdc','pompes','ysol','molcorps','planche'],B:['piquees','dipsbanc','superman','pont','planchelat'],P:['pompes','piquees','dipsbanc','planche'],J:['squatpdc','pont1','curlgliss','molcorps','deadbug'],T:['superman','ysol','birddog','planchelat','bicy'],H:['pompes','piquees','superman','planche'],G:['pompesser','dipsbanc','ysol','planchelat'],K:['pont1','coussin','molcorps','deadbug']}};
const mzX=(p,k)=>{let L=MZX[p.li==='salle'?(p.nv?'s':'d'):p.li==='halt'?'h':'c'][k];if(!p.nv&&p.li!=='salle')L=L.map(e=>({pompes:'pompesinc',piquees:'pompesinc',pompesser:'pompesinc',curlgliss:'pont',pont1:'pont'})[e]||e);return[...new Set(L)]};
const mzG=(p,w)=>GS[!p.nv?'de':p.li==='rien'?'pc':'mu'](w);

/* ---- ranger les séances dans les jours choisis ---- */
const mzK=p=>{const r=p.r;return[...(p.mr?Array(r).fill('m'):{0:[],1:['l'],2:['q','l'],3:['q','e','l'],4:['q','e','e','l']}[r]),...MZG[p.g]]};
const RN={q:1,l:1,e:1,m:1};
function mzC(D){let c=0,sv=0;for(let d=0;d<14;d++){if(D[d%7]){if(++sv>3&&d>=7)c+=1.2}else sv=0}
 for(let d=0;d<7;d++){const y=D[d];if(!y)continue;const x=D[(d+6)%7],z=D[(d+5)%7],lx=MZL[x]||0,ly=MZL[y]||0,lz=MZL[z]||0;
  if(y==='l'&&d<5)c+=1.2;
  if(lx)c+=lx*({q:6,l:5,m:1.6,e:.8}[y]||0);if(lz)c+=lz*({q:.8,l:.4}[y]||0);
  if(ly)c+=ly*({q:.8,l:1.4,m:.6}[x]||0);
  if(RN[x]&&RN[y])c+=x==='m'?4:x!=='e'&&y!=='e'?7:1;
  if(x&&!RN[x]&&!RN[y]){const s=lx&&ly?6:/[FAB]/.test(x+y)?5:/[HG]/.test(x)&&/[HG]/.test(y)?5:.5;c+=s}}
 return c}
/* meilleur ordre ; fx = séances déjà faites, qui gardent leur place */
const MZM={};
function mzO(K,dy,fx={}){const key=K.join('')+dy.join('')+JSON.stringify(fx);if(MZM[key])return MZM[key];const n=K.length,o=Array(n).fill(0),R=[...K];for(const i in fx){o[i]=fx[i];R.splice(R.indexOf(fx[i]),1)}
 let b={c:1e9,o:K};const D=Array(7).fill(0);(function go(i){if(i===n){for(let j=0;j<n;j++)D[dy[j]]=o[j];const c=mzC(D);if(c<b.c-1e-9)b={c,o:[...o]};return}if(fx[i])return go(i+1);const vu={};for(let j=0;j<R.length;j++){const k=R[j];if(!k||vu[k])continue;vu[k]=1;R[j]=0;o[i]=k;go(i+1);R[j]=k}})(0);return MZM[key]=b}
/* deux séances le même jour : une course et une muscu, jamais deux courses. Dur avec dur, pour que le lendemain repose vraiment. */
function mzC2(U,G){let c=0,sv=0;for(let d=0;d<14;d++){if(U[d%7]||G[d%7]){if(++sv>3&&d>=7)c+=1.2}else sv=0}
 for(let d=0;d<7;d++){const p=(d+6)%7,a=(d+5)%7,y=U[d],g=G[d],lx=MZL[G[p]]||0,lz=MZL[G[a]]||0,ly=MZL[g]||0,x=U[p],h=G[p];
  if(y==='l'&&d<5)c+=1.2;if(y&&lx)c+=lx*({q:6,l:5,m:1.6,e:.8}[y]||0);if(y&&lz)c+=lz*({q:.8,l:.4}[y]||0);if(ly&&x)c+=ly*({q:.8,l:1.4,m:.6}[x]||0);
  if(x&&y)c+=x==='m'?4:x!=='e'&&y!=='e'?7:1;if(h&&g)c+=lx&&ly?6:/[FAB]/.test(h+g)?5:/[HG]/.test(h)&&/[HG]/.test(g)?5:.5;
  if(y&&g)c+=ly?ly*({q:.6,l:2.6,m:1.4,e:.5}[y]||0):y==='l'?.8:.1}
 return c}
function mzP(p,js){const K=mzK(p);if(js.length>=K.length){const r=mzO(K,js);return{...r,dy:[...js]}}
 const key='2'+K.join('')+js.join('');if(MZM[key])return MZM[key];const R=K.filter(k=>RN[k]),M=K.filter(k=>!RN[k]),U=Array(7).fill(0),G=Array(7).fill(0);let b={c:1e9};
 const put=(L,i,T,fin)=>{if(i===L.length)return fin();const from=i&&L[i]===L[i-1]?js.findIndex(d=>T[d]===L[i]&&d===T.z)+1:0;for(let j=from;j<js.length;j++){const d=js[j];if(T[d])continue;const z=T.z;T[d]=L[i];T.z=d;put(L,i+1,T,fin);T[d]=0;T.z=z}};
 put(R,0,U,()=>put(M,0,G,()=>{for(const d of js)if(!U[d]&&!G[d])return;const c=mzC2(U,G);if(c<b.c-1e-9)b={c,U:[...U],G:[...G]}}));
 const o=[],dy=[];for(const d of js){if(b.U[d]){o.push(b.U[d]);dy.push(d)}if(b.G[d]){o.push(b.G[d]);dy.push(d)}}return MZM[key]={c:b.c,o,dy}}
/* jours conseillés, trouvés en essayant toutes les semaines possibles */
const MZD={};
function mzB(p){const K=mzK(p),n=Math.min(p.nj||9,K.length),key=n+K.join('');if(MZD[key])return MZD[key];let b=null;for(let m=0;m<128;m++){const dy=[];for(let i=0;i<7;i++)if(m>>i&1)dy.push(i);if(dy.length!==n)continue;const r=mzP(p,dy),c=r.c+(dy.includes(4)&&n<5?.05:0);if(!b||c<b.c-1e-9)b={c,dy}}return MZD[key]=b.dy}
const mzOr=(p,w)=>{let o=null;for(const h of p.h)if(h.w<=w)o=h.o;return o||p.h[0].o};
/* jours changés en cours de route : ce qui est fait reste à sa place, le reste se range autour */
/* jours touchés dans la page du programme */
function mzDy(p,i){const n=p.nj||p.s,g=S.pg;let d=[...(g.dyp||new Set(days(p)))];d=d.includes(i)?d.filter(x=>x!==i):[...d,i];if(d.length>n)d.shift();d.sort();if(d.length<n){g.dyp=d;g.dy=null;return toast('Choisis encore '+pl(n-d.length,'jour'))}g.dyp=null;
 if(n===p.s){g.dy=p.js=d;return mzRe(p)}const cw=nextS()?.w??0,fait=[...g.done,...(g.sk||[])].some(k=>k.startsWith(cw+'-')),w=fait?cw+1:cw,r=mzP(p,d);p.js=d;p.h=[...p.h.filter(h=>h.w<w).map(h=>({...h,dy:h.dy||p.dy})),{w,o:r.o,dy:r.dy}];p.dy=g.dy=r.dy;if(fait)toast('Tes nouveaux jours commencent la semaine prochaine')}
function mzRe(p){const cw=nextS()?.w??0,o=mzOr(p,cw),fx={},K=mzK(p);o.forEach((k,i)=>{if(S.pg.done.includes(cw+'-'+i)||S.pg.sk?.includes(cw+'-'+i))fx[i]=k});p.dy=[...S.pg.dy];p.h=[...p.h.filter(h=>h.w<cw),{w:cw,o:mzO(K,p.dy,fx).o,dy:p.dy},{w:cw+1,o:mzO(K,p.dy).o,dy:p.dy}]}

/* ---- une semaine ---- */
const mzV=(p,w)=>{const n=w-Math.floor(w/4),L=w%4===3;return{V:Math.min(p.vm,p.v0*1.07**n)*(L?.72:1),L}};
function mzQ(km,w,L){const e=spk('run','ef');if(km*e<1920){const k=Math.max(Math.min(2.2,960/e),km-.8);return['Footing et accélérations',[B_('Endurance','ef',kmB('run','ef',k)),...rep(L?3:5,B_('Accélère #','vi',15),B_('Trot','re',45))],'Accélère en douceur, sans sprinter. Marche si tu as besoin.']}
 const lo=km*e>2700,a=lo?900:600,z=lo?480:300,b=Math.max(480,km*e-a-z)*(L?.62:1);
 if(w%2===0){const n=cl(Math.round(b/60),6,20),h=n>10?Math.ceil(n/2):n,g=n-h;return[`Fractionné ${n} × 30 s`,[B_('Échauffement','ef',a),...rep(h,B_('Vite #','vm',30),B_('Trot','re',30)),...(g?[B_('Récup','re',150),...rep(g,B_('Vite #','vm',30),B_('Trot','re',30))]:[]),B_('Retour au calme','re',z)],'Toutes les répétitions à la même vitesse. Si tu ralentis, arrête-toi là.']}
 let n=3,d=Math.floor(b/60/3-2);if(d<4){n=2;d=Math.floor(b/60/2-2)}d=cl(d,3,10);return[`Seuil ${n} × ${d} min`,[B_('Échauffement','ef',a),...rep(n,B_('Seuil #','se',d*60),B_('Trot','re',120)),B_('Retour au calme','re',z)],'Dur mais régulier : tu dis trois mots, pas une phrase.']}
/* les courses de toutes les semaines, dans l'ordre : aucune ne dépasse de plus de 10 % la plus longue du mois d'avant */
let MZS={k:''};
function mzS(p){const e=spk('run','ef'),k=[p.r,p.v0,p.vm,p.l0,p.w,e].join();if(MZS.k===k)return MZS.W;const mi=Math.min(3,1200/e),H=[p.l0],W=[],ef=(n,k,t)=>[n,[B_('Endurance','ef',kmB('run','ef',Math.max(mi,k)))],t];
 for(let w=0;w<p.w;w++){const{V,L}=mzV(p,w),mx=Math.max(...H.slice(-4))*1.1,run={};let kq=0;if(p.r>1){run.q=mzQ(Math.min(mx,V*{2:.46,3:.36,4:.29}[p.r]),w,L);kq=sK('run',run.q[1])}
  const re=Math.max(0,V-kq),lg=Math.min(mx,6300/e,re*{1:1,2:1,3:.62,4:.46}[p.r]);
  run.l=p.r===1?ef('Footing',lg,'Assez lentement pour pouvoir parler. Une seule course, alors profites-en.'):ef('Sortie longue',lg,'Lentement, jusqu\'au bout. Marche une minute si le souffle part.');
  if(p.r>2)run.e=ef('Footing tranquille',Math.min(lg*.85,re*{3:.38,4:.27}[p.r]),'Tu dois pouvoir parler. Il fait passer la fatigue de la muscu.');
  H.push(Math.max(...Object.values(run).map(x=>sK('run',x[1]))));W.push(run)}
 MZS={k,W};return W}
function wkM(p,w){const o=mzOr(p,w),run=p.mr||!p.r?{}:mzS(p)[w];
 const lv=Math.min(7,Math.floor(w*8/p.w)),last=o.lastIndexOf('m');
 return o.map((k,i)=>{if(!RN[k]){const x=mzX(p,k),g=mzG(p,w);return{n:p.li==='rien'&&k==='T'?'Dos et gainage':MZN[k],x,sp:'gym',g,k,m:Math.round(x.length*(g[0]*2.6+2)),d:`${pl(x.length,'exercice')}, ${g[0]} × ${g[1]}`}}
  const[n,bl,tip]=k==='m'?TS.mr(lv/7,0,i===last&&w===p.w-1?2:0):run[k],T=sT(bl),km=Math.round(sK('run',bl)*2)/2;return{n,t:'m'+i,bl,tip,sp:'run',k,m:Math.round(T/60),km,d:`${fr(km)} km, ${dur(T)}`,j:0}})}

/* ---- le réglage ---- */
const VM=[[0,'Je débute'],[6,'5 km'],[12,'12 km'],[20,'20 km +']];
const mzIn=()=>{const v=volR(),L=S.log.filter(l=>l.sp==='run'),lg=Math.max(0,...L.filter(l=>l.t>Date.now()-30*864e5).map(l=>l.km)),c=S.co,ng=S.log.filter(l=>l.sp==='gym').length;return{r:v<3?2:v<16?2:3,g:2,v:v<3?(L.some(l=>l.km>=4)?6:0):v<9?6:v<16?12:20,kn:vKn()||v>=3?1:0,lg,li:c?.lieu?.includes('salle')?'salle':c?.lieu?.includes('halt')?'halt':c?'rien':S.eq.length&&!S.eq.some(e=>e==='mach'||e==='barre')?(S.eq.includes('halt')?'halt':'rien'):'salle',nv:ng>12||c&&c.niv&&c.niv!=='deb'?1:0,dy:null}};
/* nombre de jours : un par séance, cinq au plus si on ne dit rien */
const mzN=o=>cl(o.nj||Math.min(5,o.r+o.g),Math.max(Math.min(2,o.r+o.g),o.r,o.g),Math.min(6,o.r+o.g));
function mkM(o){const mr=o.r&&o.v===0?1:0,vr=volR(),v=o.kn&&vr>=3&&(o.v===(vr<9?6:vr<16?12:20))?vr:o.v,r=o.r,g=o.g,p={id:'perso',mz:1,mix:1,sp:'run',g,r,s:r+g,nj:mzN(o),mr,li:o.li,nv:o.nv,w:mr?{1:12,2:10,3:8,4:8}[r]:8,l:'Sur mesure',n:!g?mr?'Mes premiers 5 km':'Courir chaque semaine':!r?'Muscu chaque semaine':'Course et muscu',go:!g?mr?'5 km sans marcher':'plus de souffle, et des sorties plus longues':!r?'plus de force, partout':mr?'5 km sans marcher, et des bases solides en muscu':'plus de souffle et plus de force, sans te cramer'};if(!r){p.sp='gym';p.mix=0}
 p.d=!g?`${pl(r,'course')} par semaine. ${mr?'Tu alternes marche et course, puis tu cours sans t\'arrêter.':'Un peu plus chaque semaine, et une semaine légère toutes les 4.'}`:!r?`${pl(g,'séance')} par semaine. Les charges montent, avec une semaine légère toutes les 4.`:`${pl(r,'course')} et ${pl(g,'séance')} de muscu par semaine, rangées pour que l'une ne gâche pas l'autre.`;
 if(!r){p.v0=p.vm=p.l0=0}else{p.v0=+Math.min(Math.max(v,{1:3,2:6,3:8,4:10.5}[r]),{1:9,2:17,3:28,4:40}[r]).toFixed(1);p.vm=+Math.min(p.v0*1.5,{1:12,2:22,3:35,4:48}[r]).toFixed(1);
 p.l0=+Math.max(3,o.lg||0,o.lg?0:v*{1:1,2:.55,3:.45,4:.36}[r]).toFixed(1)}
 p.js=(o.dy||mzB(p)).slice();const z=mzP(p,p.js);p.dy=z.dy;p.h=[{w:0,o:z.o,dy:z.dy}];return p}
const mzJ=p=>{const D=Array.from({length:7},()=>[]),h=p.h.at(-1),dy=h.dy||p.dy;h.o.forEach((k,i)=>D[dy[i]].push(k));return D};
const mzBad=p=>{const D=mzJ(p);for(let d=0;d<7;d++){const y=D[d].find(k=>k==='q'||k==='l');if(y&&D[(d+6)%7].some(k=>MZL[k]>=1.3))return{x:(d+6)%7,y:d,q:y}}return null};
const mzIc=(k,s=34)=>spI(RN[k]?'run':'gym',s);
const mzSh={q:'Rapide',l:'Longue',e:'Calme',m:'Course',F:'Tout',A:'Tout',B:'Tout',P:'Haut',J:'Jambes',T:'Haut',H:'Haut',G:'Haut',K:'Jambes'};
function mzWhy(p){const o=mzOr(p,0),b=mzBad(p);if(b)return`<div class="note al"><b>Tes jambes seront lourdes ${JR[b.y]}</b><p>Tu les travailles ${JR[b.x]}, la veille d'une course ${b.q==='q'?'rapide':'longue'}. Ces jours-là, je ne peux pas faire mieux.</p><button type="button" class="b s" data-a="mzbd">Me proposer d'autres jours</button></div>`;
 const j=o.findIndex(k=>MZL[k]===2),q=o.findIndex(k=>k==='q'||k==='l'),H=o.map((k,i)=>[k,(p.dy[i]-p.dy[j]+7)%7]).filter(([k])=>k==='q'||k==='l'||k==='m').sort((a,b)=>a[1]-b[1]),r=H.find(h=>h[1]),mm=H.find(h=>!h[1]&&h[0]!=='m'),D=mzJ(p),dd=D.map((l,d)=>l.length>1?d:-1).filter(d=>d>=0);
 const deux=dd.length?`<p><b>Deux séances ${dd.map(d=>JR[d]).join(dd.length>2?', ':' et ')}.</b> Laisse plusieurs heures entre les deux si tu peux, et commence par ce qui compte le plus pour toi.</p>`:'';
 if(mm)return`<p><b>${JR[p.dy[j]].replace(/^./,c=>c.toUpperCase())} est ton gros jour : course dure et jambes.</b> C'est voulu. Tes jambes travaillent d'un coup, puis elles récupèrent vraiment.</p>${deux}`;
 return deux+`<p><b>${JR[p.dy[j]].replace(/^./,c=>c.toUpperCase())}, tu travailles les jambes.</b> ${r&&q>=0?`La course dure suivante arrive ${r[1]} jours après : elles ont le temps de récupérer.`:'Tes courses sont tranquilles et jamais collées, pour laisser tes jambes s\'habituer.'}</p>`}
V.duo=()=>{const o=U.mz=U.mz||mzIn(),tr=o.r+o.g>7,cap=o.v<=6&&o.r>3,p=tr||cap?null:mkM(o),n=mzN(o),jm=Math.max(2,o.r,o.g),jx=Math.min(6,o.r+o.g),sel=o.dp||p?.js||[],W=p&&Array.from({length:p.w},(_,w)=>wkM(p,w)),km=W?.map(L=>L.reduce((a,q)=>a+(q.km||0),0)),mi=W?.map(L=>L.reduce((a,q)=>a+q.m,0)),mx=mi&&Math.max(...mi);
 return hd('Course et muscu')+`<section class="sec st"><p>Dis combien tu veux en faire. L'appli range tes séances pour que tes jambes soient fraîches quand il faut.</p><div class="f">Courses par semaine${seg('mz.r',[1,2,3,4].map(n=>[n,n]),o.r)}</div><div class="f">Séances de muscu par semaine${seg('mz.g',[1,2,3,4].map(n=>[n,n]),o.g)}</div><div class="f">En ce moment, je cours par semaine${seg('mz.v',VM,o.v)}${o.kn?'<small class="mut">Lu dans tes sorties. Corrige si besoin.</small>':''}</div><div class="f">Ma muscu, je la fais${seg('mz.li',[['salle','En salle'],['halt','Avec haltères'],['rien','Sans rien']],o.li)}</div><div class="f">En muscu${seg('mz.nv',[[0,'Je débute'],[1,'J\'ai l\'habitude']],o.nv)}</div></section>
 ${tr?`<section class="sec"><div class="note al"><b>C'est trop pour une semaine</b><p>${o.r} courses et ${o.g} séances de muscu, ça fait ${o.r+o.g} séances. Le muscle et le souffle se construisent au repos.</p><button type="button" class="b s" data-a="mzc:3:3">Passer à 3 et 3</button></div></section>`
 :cap?`<section class="sec"><div class="note al"><b>4 courses, c'est trop tôt</b><p>Tu cours peu en ce moment. Tes tendons ont besoin de plus de temps que ton souffle. Commence par 2 ou 3, tu en ajouteras dans deux mois.</p><button type="button" class="b s" data-a="mzc:3:${o.g>3?3:o.g}">Passer à 3 courses</button></div></section>`
 :`<section class="sec"><h2>Mes jours</h2>${jx>jm?`<div class="f">Je m'entraîne combien de jours ?${seg('mz.nj',Array.from({length:jx-jm+1},(_,i)=>[jm+i,jm+i]),n)}</div>${n<o.r+o.g?`<p class="mut">${pl(o.r+o.g-n,'jour')} avec une course et une muscu.</p>`:''}`:''}<div class="dy">${['L','M','M','J','V','S','D'].map((x,i)=>`<button type="button" data-a="mzd:${i}" aria-pressed="${sel.includes(i)}" aria-label="${JR[i]}">${x}</button>`).join('')}</div>${sel.length<n?`<p class="mut" role="status">Choisis encore ${pl(n-sel.length,'jour')}.</p>`:''}</section>
 ${sel.length<n?'':`<section class="sec"><h2>Ta semaine</h2><div class="mzw">${['L','M','M','J','V','S','D'].map((x,d)=>{const L=mzJ(p)[d];return`<div class="${L.length?'':'off'}"><b>${x}</b>${L.length?L.map(k=>`${mzIc(k)}<small>${mzSh[k]}</small>`).join(''):'<i></i><small>Repos</small>'}</div>`}).join('')}</div>${mzWhy(p)}<div class="lis">${W[0].map((q,i)=>`<div class="li">${spI(q.sp)}<span class="gr"><small>${JR[p.dy[i]].replace(/^./,c=>c.toUpperCase())}</small><b>${q.n}</b><small>${q.d}</small></span>${q.x?`<span class="mut num">${dur(q.m*60)}</span>`:''}</div>`).join('')}</div></section>
 <section class="sec"><h2>${p.w} semaines</h2><div class="vol ro">${mi.map((k,i)=>`<span><i style="height:${6+70*k/mx}%"></i><span>${i+1}</span></span>`).join('')}</div><p class="mut">De ${fr(km[0],0)} à ${fr(Math.max(...km),0)} km de course par semaine, plus léger toutes les 4 semaines. ${p.mr?'Au début tu alternes marche et course.':'Ta plus longue course grandit de 10 % au plus.'}</p><button type="button" class="b w" data-a="mzgo">Commencer</button><p class="mut sm">Si tu as mal ou un souci de santé, vois un médecin avant. Séances à faire relire par un entraîneur avant le lancement.</p></section>`}`}`};
{const s0=A.set;A.set=(k,...v)=>{if(!k.startsWith('mz.'))return s0(k,...v);const o=U.mz,f=k.slice(3),x=v.join(':');o[f]=f==='li'?x:+x;if(f==='v')o.kn=0;if(f==='r'||f==='g'){o.dy=o.dp=o.nj=null}if(f==='nj')o.dy=o.dp=null;snd('tick');draw()}}
A.mzc=(r,g)=>{Object.assign(U.mz,{r:+r,g:+g,nj:null,dy:null,dp:null});snd('ok');draw()};
A.mzbd=()=>{U.mz.dy=U.mz.dp=null;snd('ok');draw()};
A.mzd=i=>{const o=U.mz,n=mzN(o);i=+i;let d=[...(o.dp||mkM(o).js)];d=d.includes(i)?d.filter(x=>x!==i):[...d,i];if(d.length>n)d.shift();if(d.length===n){o.dy=d.sort();o.dp=null}else o.dp=d;snd('tick');draw()};
A.mzgo=q=>{if(medQ())return;const cur=getP(S.pg?.id);if(cur&&S.pg.done.length&&!q)return sheet(`<h2>Remplacer ton programme ?</h2><p>« ${esc(cur.n)} » est en cours, avec ${pl(S.pg.done.length,'séance faite','séances faites')}. Tes séances restent dans ton historique.</p><div class="two"><button type="button" class="b wh" data-a="close">Le garder</button><button type="button" class="b" data-a="mzgo:1">Remplacer</button></div>`);closeSheet();
 mzSet(mkM(U.mz));U.wk=0;U.mz=null;U.bk=U.bk.filter(b=>b.v!=='duo');U.v='prog';U.a='perso';draw(1);toast('Programme commencé')};
function mzSet(p){const wd=(new Date(Date.now()).getDay()+6)%7,late=p.dy.filter(d=>d<wd),st=late.length*2<=p.s;/* plus de la moitié des jours déjà passés : on commence lundi */S.cp=p;S.pg={id:'perso',done:[],t0:st?mon0(Date.now()):addD(mon0(Date.now()),7),dy:[...p.dy],...(st&&late.length?{sk:late.map((_,i)=>'0-'+i)}:{})};
 if(p.li!=='salle')S.eq=p.li==='halt'?['corps','halt']:['corps'];else if(S.eq.length&&!S.eq.includes('mach'))S.eq=[];
 const ob=S.obj.find(o=>o.k==='ses');if(ob)ob.g=p.s;save();snd('win')}

/* jambes travaillées hier, course dure aujourd'hui : on le dit, et on propose de la courir tranquille */
const legH=()=>{const n=Date.now(),l=S.log.filter(l=>l.sp==='gym'&&n-l.t<30*36e5).sort((a,b)=>b.t-a.t).find(l=>l.sets.filter(e=>LOW.includes(XI[e.id]?.m)).length>=6);return l};
const durQ=q=>q.sp==='run'&&q.bl&&(q.k?q.k==='q'||q.k==='l':q.bl.some(b=>b.z==='vi'||b.z==='vm'||b.z==='se'));
{const s0=A.sess;A.sess=(id,w,i)=>{s0(id,w,i);const q=wkS(getP(id),+w)[i],ds=S.pg?.id===id&&S.pg.done.includes(w+'-'+i),zn=q.sp==='run'&&S.zone.filter(z=>['genou','cheville','hanche'].includes(z));if(!ds&&zn?.length)document.querySelector('#sheet .pf')?.insertAdjacentHTML('beforebegin',`<div class="note al"><b>Zone fragile : ${zn.map(z=>lc(Z[z][0])).join(', ')}</b><p>Ne cours que si tu n'as pas mal, et arrête dès que ça tire. Sinon, marche ou roule à la place.</p></div>`);if(ds||!durQ(q)||!legH())return;document.querySelector('#sheet .pf')?.insertAdjacentHTML('beforebegin',`<div class="note al"><b>Tes jambes ont travaillé il y a peu</b><p>Décale cette séance à demain, ou cours-la tranquillement : tu ne perds rien.</p><button type="button" class="b s" data-a="pgoe:${id}:${w}:${i}">La courir tranquille</button></div>`)}}
A.pgoe=(id,w,i)=>{A.pgo(id,w,i);const g=U.goal?.pl;if(!g?.bl)return;const m=Math.max(1200,Math.round(sT(g.bl)*.75/60)*60);Object.assign(g,{n:'Footing tranquille',bl:[B_('Endurance','ef',m)],tip:'Tu dois pouvoir parler.',m:m/60,km:Math.round(m/spk('run','ef')*2)/2,d:`${fr(Math.round(m/spk('run','ef')*2)/2)} km, ${dur(m)}`});draw(1)};

/* une séance faite sans passer par le programme peut quand même compter */
const pgCd=l=>{if(!S.pg||l.pk||l.t<(S.pg.t0||0))return null;const p=getP(S.pg.id);if(!p)return null;const w=Math.floor(Math.round((mon0(l.t)-mon0(S.pg.t0||l.t))/864e5)/7);if(w<0||w>=p.w||lockW(w))return null;const L=wkS(p,w),i=L.findIndex((q,i)=>q.sp===l.sp&&!S.pg.done.includes(w+'-'+i)&&!S.pg.sk?.includes(w+'-'+i)&&l.s>=q.m*60*.5);return i<0?null:{p,w,i,q:L[i]}};
{const v0=V.bilan;V.bilan=()=>{const h=v0(),l=U.bl.l,c=pgCd(l);return c?h.replace('<section class="sec"><h2>Comment tu te sens ?</h2>',`<section class="sec"><h2>C'était ta séance « ${esc(c.q.n)} » ?</h2><p class="mut">Elle est prévue cette semaine dans ${esc(c.p.n)}.</p><button type="button" class="b w wh" data-a="pgck:${c.w}:${c.i}">Oui, la cocher</button></section><section class="sec"><h2>Comment tu te sens ?</h2>`):h}}
A.pgck=(w,i)=>{const l=U.bl?.l,k=w+'-'+i;if(!l||!S.pg||S.pg.done.includes(k))return;S.pg.done.push(k);l.pk=[S.pg.id,k];save();snd('ok');draw();toast('Cochée dans ton programme')};

/* ---- la semaine : combien, de quoi, et la série ---- */
const wkL=a=>LG(a,addD(a,7)).filter(l=>l.s>=60);
/* séances qui comptent, semaine par semaine : 10 minutes au moins, deux par jour au plus */
const wkMap=()=>{const D=new Map,W=new Map;for(const l of S.log)if(l.s>=600){const d=day0(l.t),n=D.get(d)||0;if(n<2)D.set(d,n+1)}for(const[d,n]of D){const w=mon0(d);W.set(w,(W.get(w)||0)+n)}return W};
const srG=()=>S.srg||Math.min(2,S.obj.find(o=>o.k==='ses')?.g||2);
/* série : une semaine ratée sur quatre ne la casse pas */
function serie(){const a=mon0(Date.now()),g=srG(),C=wkMap(),nb=s=>C.get(s)||0,now=nb(a),f=S.log.length?mon0(S.log.reduce((m,l)=>Math.min(m,l.t),Infinity)):a,W=[];let n=now>=g?1:0,lm=-9,jk=0,k=0;for(let s=addD(a,-7),i=1;s>=f&&i<520;s=addD(s,-7),i++){const c=nb(s);if(c>=g){n++;k=i}else if(i-lm>=4){lm=i;if(i===1)jk=1}else break}
 for(let i=7;i>=0;i--){const s=addD(a,-7*i);W.push([s,s<f?-1:i&&i>k&&n?nb(s)>=g?0:-1:nb(s)>=g?1:0])}
 return{n:n,now,g,jk,W,ok:now>=g}}
const serT=s=>s.ok?'C\'est fait pour cette semaine.':`Encore ${pl(s.g-s.now,'séance')} pour ${s.n?'la garder':'la lancer'}.`;
const serL=()=>{if(S.ho===0||!S.log.length)return'';const s=serie();if(!s.n&&!s.now)return'';return`<button type="button" class="srl" data-a="go:hebdo:0"><span class="srn num">${s.n}</span><span class="gr"><b>${s.n>1?'semaines de suite':s.n?'semaine tenue':'Ta série commence'}</b><small>${serT(s)}</small></span>${I('next',18)}</button>`};
const hMi=m=>{m=Math.round(m);return m<60?[m,'min']:[Math.floor(m/60)+' h '+String(m%60).padStart(2,'0'),'']};
const wkD=a=>{const e=addD(a,6),f=(t,o)=>new Date(t).toLocaleDateString('fr-FR',o);return`Du ${new Date(a).getMonth()===new Date(e).getMonth()?new Date(a).getDate():f(a,{day:'numeric',month:'long'})} au ${f(e,{day:'numeric',month:'long'})}`};
/* la plus longue course de la semaine, comparée à celles des 30 jours d'avant */
const bond=a=>{const L=wkL(a).filter(l=>l.sp==='run'&&ok1(l)).sort((x,y)=>y.km-x.km)[0];if(!L||L.km<4)return null;const P=S.log.filter(l=>l.sp==='run'&&l.t<L.t&&l.t>L.t-30*864e5&&!susp(l)).map(l=>l.km);if(!P.length)return null;const m=Math.max(...P);return L.km>m*1.1+.3?{l:L,m,p:Math.round((L.km/m-1)*100)}:null};
const wkB=a=>{const L=wkL(a),m=L.reduce((x,l)=>x+l.s/60,0),K=['run','bike','walk','gym'].map(k=>[k,L.filter(l=>l.sp===k)]).filter(x=>x[1].length),P=[1,2,3,4].map(i=>wkL(addD(a,-7*i)).reduce((x,l)=>x+l.s/60,0)),av=P.reduce((x,y)=>x+y,0)/4;return{L,m,K,av,hv:P.filter(x=>x>0).length}};
V.hebdo=()=>{const i=Math.max(0,+(U.a||0)),a=addD(mon0(Date.now()),-7*i),x=wkB(a),s=serie(),f0=S.log.length?mon0(S.log.reduce((m,l)=>Math.min(m,l.t),Infinity)):a,[v,u]=hMi(x.m),D=Array.from({length:7},(_,d)=>{const L=LG(addD(a,d),addD(a,d+1));return{t:L.reduce((y,l)=>y+l.s,0),g:Object.keys(SP).map(k=>[k,L.filter(l=>l.sp===k).reduce((y,l)=>y+l.s,0)])}}),mx=Math.max(1800,...D.map(d=>d.t)),dl=x.m-x.av,b=bond(a),nx=i===0?nextS():null,td=(new Date().getDay()+6)%7;
 const tx=!x.L.length?(i?'Rien cette semaine-là. Ça arrive.':'Rien pour l\'instant. Elle ne fait que commencer.'):i===0||x.hv<2?'':Math.abs(dl)<15?'Pareil que tes quatre semaines d\'avant.':dl>0?`${dur(dl*60)} de plus que d'habitude.`:`${dur(-dl*60)} de moins que d'habitude. Une semaine calme repose aussi.`;
 return hd('Ma semaine',x.L.length?`<button type="button" class="ic" data-a="hbs:${i}" aria-label="Partager ma semaine">${I('share')}</button>`:'')+`<section class="sec"><div class="hbn"><button type="button" class="ic" data-a="hb:${i+1}" aria-label="Semaine d'avant" ${a<=f0?'disabled':''}>${I('back',22)}</button><b>${i===0?'Cette semaine':i===1?'La semaine dernière':wkD(a)}</b><button type="button" class="ic fw" data-a="hb:${i-1}" aria-label="Semaine d'après" ${i?'':'disabled'}>${I('next',22)}</button></div>
 <p class="huge hb"><b class="num">${v}</b>${u?`<span>${u}</span>`:''}</p><p class="mut c">${i<2?wkD(a)+', ':''}${pl(x.L.length,'séance')}</p>${tx?`<p class="c">${tx}</p>`:''}
 <div class="wks hbd" role="img" aria-label="Temps de sport chaque jour">${D.map((d,j)=>`<span><small>${d.t?(d.t>=3600?Math.floor(d.t/3600)+'h'+String(Math.floor(d.t%3600/60)).padStart(2,'0'):Math.round(d.t/60)+'\''):''}</small><i style="height:calc((100% - 44px)*${Math.max(.02,d.t/mx).toFixed(3)})">${d.g.filter(g=>g[1]).map(([k,w])=>`<u style="flex:${w};background:${SP[k].c}"></u>`).join('')}</i><em${i===0&&j===td?' class="on"':''}>${'LMMJVSD'[j]}</em></span>`).join('')}</div></section>
 ${x.K.length?`<section class="sec"><div class="lis">${x.K.map(([k,L])=>{const t=L.reduce((y,l)=>y+l.s,0),km=L.reduce((y,l)=>y+(l.km||0),0);return`<div class="li">${spI(k)}<span class="gr"><b>${SP[k].n}</b><small>${pl(L.length,k==='gym'?'séance':'sortie')}${k==='gym'?', '+pl(L.reduce((y,l)=>y+l.sets.length,0),'série'):''}, ${dur(t).replace(/ /g,' ')}</small></span><b class="num">${k==='gym'?fr(L.reduce((y,l)=>y+tons(l),0),0)+' kg':fr(km,1)+' km'}</b></div>`}).join('')}</div></section>`:''}
 ${b?`<section class="sec"><div class="note al"><b>Ta plus longue course a fait un bond</b><p>${fx(b.l.km,1)} km, soit ${b.p} % de plus que ton maximum du mois d'avant. Les blessures sont plus fréquentes après ce genre de saut. Reste sous ${fr(Math.floor(b.l.km*2)/2)} km pour la prochaine longue.</p></div></section>`:''}
 ${nx&&!nx.lk?`<section class="sec"><h2>La suite</h2>${nxB(nx)}</section>`:''}
 <section class="sec"><h2>${s.n?`${s.n} ${s.n>1?'semaines de suite':'semaine tenue'}`:'Ma série'}</h2><div class="srw" role="img" aria-label="Tes 8 dernières semaines">${s.W.map(([t,o],j)=>`<span class="${o===1?'on':o===0&&j<7?'no':''} ${j===7?'nw':''}"><i>${o===1?I('ok',17):''}</i><em>${j===7?'là':new Date(t).getDate()+'/'+(new Date(t).getMonth()+1)}</em></span>`).join('')}</div><p>${s.jk&&!s.ok&&s.n?'La semaine dernière était creuse, ta série tient quand même. ':''}${serT(s)}</p><div class="f">Une semaine compte à partir de${seg('srg',[1,2,3,4,5].map(n=>[n,n]),s.g)}</div><p class="mut sm">Toute séance de 10 minutes ou plus compte. Une semaine ratée sur quatre ne casse rien : les vacances et les rhumes, ça existe.</p></section>
 ${x.L.length?`<section class="sec"><button type="button" class="b w" data-a="hbs:${i}">${I('share',21)}Partager ma semaine</button></section>`:''}`};
P.hebdo=()=>{if(+U.a===1&&S.hbv!==mon0(Date.now())){S.hbv=mon0(Date.now());save()}};
{const s0=A.set;A.set=(k,...v)=>{if(k!=='srg')return s0(k,...v);S.srg=+v[0];save();snd('tick');draw()}}
A.hb=i=>{U.a=String(Math.max(0,+i));snd('tick');draw()};
/* le lundi, le mardi et le mercredi, l'accueil propose le bilan tant qu'il n'a pas été ouvert */
const hbC=()=>{const n=Date.now(),a=mon0(n);if(S.hbv===a||(new Date(n).getDay()+6)%7>2)return'';const x=wkB(addD(a,-7));if(!x.L.length)return'';const[v,u]=hMi(x.m);return`<button type="button" class="lvb" data-a="go:hebdo:1">${I('plan',24)}<span class="gr"><b>Ta semaine dernière</b><small>${pl(x.L.length,'séance')}, ${v} ${u}</small></span>${I('next',18)}</button>`};
/* séances ratées : rien à rattraper. Semaine faite à moitié ou plus, on passe à la suite ; sinon le programme attend. Une course datée, elle, ne bouge pas. */
function pgMaj(){const g=S.pg,p=g&&getP(g.id);if(!p||U.g||S.ss)return;const now=mon0(Date.now());if(!g.t0){g.t0=now;save();return}const cw=Math.round((now-mon0(g.t0))/6048e5);let ch=0,ra=0;for(let w=0;w<Math.min(cw,p.w);w++){const K=Array.from({length:p.s},(_,i)=>w+'-'+i),d=K.filter(k=>g.done.includes(k)).length,u=K.filter(k=>!g.done.includes(k)&&!g.sk?.includes(k));if(!u.length)continue;
  if(d>=p.s/2||p.dt||p.D&&p.dy){(g.sk=g.sk||[]).push(...u);ch=1;if(d<p.s/2)ra++;continue}
  const n=cw-w;g.t0=addD(g.t0,7*n);g.sk=(g.sk||[]).filter(k=>!k.startsWith(w+'-'));g.ms=w>0&&n>=3?['long',n]:g.done.length?['dec',n]:0;ch=1;ra=0;break}
 if(ra)g.ms=['date',ra];if(ch)save()}
let pgN=()=>{const m=S.pg?.ms;if(!m)return'';const[k,n]=m;return`<section class="sec"><div class="note"><b>${k==='date'?'Ta course n\'a pas bougé':'Content de te revoir'}</b><p>${k==='date'?'Les séances ratées sont passées. Rien à rattraper, on continue avec celle d\'après.':k==='long'?`Ton programme t'a attendu ${pl(n,'semaine')}. Après une coupure pareille, refais d'abord la dernière semaine : ton souffle revient vite, tes tendons moins.`:`Ton programme s'est décalé de ${pl(n,'semaine')}. Rien à rattraper, tu reprends où tu en étais.`}</p>${k==='long'?'<div class="two"><button type="button" class="b" data-a="pgbk">Refaire une semaine</button><button type="button" class="b wh" data-a="pgmx">Non merci</button></div>':'<button type="button" class="b s wh" data-a="pgmx">D\'accord</button>'}</div></section>`};
A.pgmx=()=>{if(S.pg)delete S.pg.ms;save();snd('tick');draw()};
A.pgbk=()=>{const g=S.pg,n=nextS();if(!n)return;const w=Math.max(0,n.w-1),ok=k=>+k.split('-')[0]<w;g.done=g.done.filter(ok);g.sk=(g.sk||[]).filter(ok);g.t0=addD(mon0(Date.now()),-7*w);delete g.ms;save();snd('ok');draw();toast('On repart de la semaine '+(w+1))};
/* séance du programme, sur l'accueil : une seule chose à faire à la fois */
const pgL=()=>{const n=nextS();if(!n||n.lk||U.g)return'';const d=addD(S.pg.t0||mon0(Date.now()),n.w*7+days(n.p,n.w)[n.i]),k=Math.round((d-day0(Date.now()))/864e5),J=k<=0?'Aujourd\'hui':k===1?'Demain':k<7?JR[(new Date(d).getDay()+6)%7].replace(/^./,c=>c.toUpperCase()):'Le '+new Date(d).toLocaleDateString('fr-FR',{day:'numeric',month:'long'});return`<button type="button" class="lvb" data-a="sess:${n.p.id}:${n.w}:${n.i}">${I(n.sp,24)}<span class="gr"><b>${J} : ${lc(n.n)}</b><small>${n.d}</small></span>${I('next',18)}</button>`};
{const v0=V.accueil;V.accueil=()=>{pgMaj();const c=coLine(),p=pgL(),b=hbC();let h=v0();if(p)h=h.replace(c,()=>pgN()+p);if(b){h=h.replace(/<button type="button" class="lvb" data-a="go:annee">.*?<\/button>/s,'');h=h.replace('<div class="feed">',()=>b+'<div class="feed">')}return h}}
{const v0=V.prog;V.prog=()=>{pgMaj();const h=v0();return S.pg?.id===U.a&&S.pg.ms?h.replace('<section class="sec"><h2>Charge de chaque semaine</h2>',()=>pgN()+'<section class="sec"><h2>Charge de chaque semaine</h2>'):h}}
{const v0=V.train;V.train=()=>{pgMaj();const p=getP(S.pg?.id);let h=v0();if(p&&!nextS()){const n=S.pg.done.length;h=h.replace(/<section class="sec"><h2>Un programme pour toi<\/h2>.*?<\/section>/s,()=>`<section class="sec"><h2>Programme terminé</h2><p>« ${esc(p.n)} » : ${pl(n,'séance faite','séances faites')}. Prends trois ou quatre jours tranquilles, puis repars d'un cran plus haut.</p><button type="button" class="b w" data-a="${p.mz&&p.g&&p.r?'go:duo':p.D?'go:chrono:'+p.D:'go:progs:'+p.sp}">Préparer la suite</button></section>`)}return S.pg?.ms?h.replace('<section class="sec"><h2>Ta prochaine séance</h2>',()=>pgN()+'<section class="sec"><h2>Ta prochaine séance</h2>'):h}}

/* ---- image de la semaine ---- */
async function hebImg(i){const a=addD(mon0(Date.now()),-7*i),x=wkB(a),s=serie(),W=1080,H=1920,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle='#241c4a';g.fillRect(0,0,W,H);
 TX(g,'Ma semaine de sport',72,210,64,740);TX(g,wkD(a),72,280,42,560,'#c3cbdb');const[v,u]=hMi(x.m),w=TX(g,v,62,560,230,760,'#fff','left',930);if(u)TX(g,u,62+w+22,560,72,650);
 const D=Array.from({length:7},(_,d)=>{const L=LG(addD(a,d),addD(a,d+1));return Object.keys(SP).map(k=>[k,L.filter(l=>l.sp===k).reduce((y,l)=>y+l.s,0)])}),mx=Math.max(1800,...D.map(d=>d.reduce((y,z)=>y+z[1],0)));
 D.forEach((d,j)=>{const X0=72+j*137,h=430;let y=1080;const n=d.reduce((q,z)=>q+z[1],0);if(!n){g.fillStyle='rgba(255,255,255,.14)';g.fillRect(X0,1072,114,8)}for(const[k,t]of d)if(t){const z=t/mx*h;y-=z;g.fillStyle=SP[k].c;g.fillRect(X0,y,114,Math.max(6,z-6))}TX(g,'LMMJVSD'[j],X0+57,1140,40,620,'#c3cbdb','center')});
 let y=1270;for(const[k,L]of x.K){const km=L.reduce((q,l)=>q+(l.km||0),0);g.fillStyle=SP[k].c;g.beginPath();g.arc(104,y-16,22,0,7);g.fill();TX(g,SP[k].n,156,y,50,640);TX(g,k==='gym'?pl(L.length,'séance'):fr(km,1)+' km',W-72,y,50,720,'#fff','right');y+=96}
 if(s.n>1&&i<2)TX(g,`${s.n} semaines de suite`,72,y+34,46,640,'#ffd166');
 const lo=await imgOf('logo/mot-clair.svg');if(lo)g.drawImage(lo,62,H-142,86*lo.width/lo.height,86);else TX(g,'Foulala',72,H-70,46,740);return c.toDataURL('image/jpeg',.9)}
A.hbs=i=>{sheet(`<h2>Partager ma semaine</h2><div class="sty" id="sty"><span class="mut">Création de l'image</span></div><button type="button" class="b w" data-a="stgo">${I('share',21)}Partager l'image</button><p class="mut c">Tu peux aussi appuyer longtemps dessus pour l'enregistrer. Aucun lieu n'y est montré.</p>`);hebImg(+i).then(u=>{if($('sty'))$('sty').innerHTML=`<img src="${u}" alt="Ma semaine de sport">`})};
