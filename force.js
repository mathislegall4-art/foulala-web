/* La séance de muscu, aussi rapide qu'un carnet : un appui par série, repos automatique, réglage sans clavier.
   Repos par défaut : 90 secondes au moins avec une charge (Singer et coll., Front. Sports Act. Living 2024 : petit avantage au-delà de 60 s). À faire relire par un entraîneur. */

/* ---- repos ---- */
const RPS=[0,60,90,120,180,240],rpT=s=>s?clock(s):'Non';
const rpD=e=>{const x=XI[e.id],v=S.rp?.[e.id];if(v!==undefined)return v;const r=e.sets.find(a=>a.r)?.r||10;return!heavy(x)&&!e.l?60:x.e==='barre'?r<=6?180:150:r<=6?150:90};
/* pas de charge : ce qui existe vraiment sur les machines, les haltères et les barres */
const inc=(x,kg)=>x.e==='halt'?(kg<10?1:2):x.e==='mach'?(kg<40?2.5:5):2.5;
const chg=e=>heavy(XI[e.id])||e.l;

/* ---- charge conseillée : on monte quand tout est réussi, on baisse quand ça coince ---- */
const hisX=id=>S.log.filter(l=>l.sets?.some(e=>e.id===id&&e.r>0)).sort((a,b)=>b.t-a.t).slice(0,4).map(l=>{const L=l.sets.filter(e=>e.id===id&&e.r>0),kg=Math.max(...L.map(e=>e.kg||0)),T=L.filter(e=>(e.kg||0)===kg);return{kg,r:T.map(e=>e.r),t:l.t}});
sugg=function(id){const x=XI[id],p=plan(x),H=hisX(id);if(!H.length)return{kg:null,r:p.lo,t:heavy(x)?'Choisis une charge où il te reste 2 ou 3 répétitions.':`Vise ${p.lo} ${p.sec?'secondes':'répétitions propres'}.`};
 const h=H[0],kg=h.kg,mx=Math.max(...h.r),ok=h.r.every(r=>r>=p.hi),st=inc(x,kg),long=Date.now()-h.t>28*864e5;
 if(!kg)return{kg:null,r:ok?p.hi:Math.min(p.hi,mx+(p.sec?5:1)),t:ok?`Tu fais ${p.hi} ${p.sec?'secondes':'répétitions'} : ajoute une série, ou choisis plus dur.`:`Vise ${Math.min(p.hi,mx+(p.sec?5:1))} ${p.sec?'secondes':'répétitions'}.`};
 if(long){const k=Math.max(st,Math.round(kg*.9/st)*st);return{kg:k,r:p.lo,t:`Plus d'un mois sans en faire : repars à ${fr(k)} kg.`,dn:1}}
 if(ok){const u=+(kg+st).toFixed(1);return{kg:u,r:p.lo,t:`Tu as tout réussi : essaie ${fr(u)} kg.`,up:1}}
 /* trois séances à la même charge sans gagner une répétition, ou charge trop lourde */
 const bl=H.length>2&&H.slice(0,3).every(a=>a.kg===kg)&&Math.max(...H[0].r)<=Math.max(...H[2].r),tl=mx<p.lo-1;
 if(bl||tl){const k=Math.max(st,Math.round(kg*.9/st)*st);if(k<kg)return{kg:k,r:Math.min(p.hi,p.lo+2),t:tl?`Trop lourd la dernière fois : ${fr(k)} kg, et remonte.`:`Ça coince depuis trois séances : baisse à ${fr(k)} kg, puis remonte.`,dn:1}}
 return{kg,r:Math.min(p.hi,mx+(mx<p.hi&&h.r.length>1&&Math.min(...h.r)>=mx?1:0)),t:'Garde cette charge et gagne une répétition.'}};

/* ---- où on en est ---- */
const libre=e=>e.sets.findIndex(a=>!a.ok);
const enC=()=>{const s=S.ss;if(!s)return null;const f=i=>s.ex[i]&&libre(s.ex[i])>=0;let i=f(s.c)?s.c:-1;if(i<0){const k=s.c>=0?s.c:-1;i=s.ex.findIndex((e,n)=>n>k&&f(n));if(i<0)i=s.ex.findIndex((e,n)=>f(n))}return i<0?null:[i,libre(s.ex[i])]};
const serS=(e,a)=>`${chg(e)&&a.kg?fr(a.kg)+' kg × ':''}${a.r??'–'}${plan(XI[e.id]).sec?' s':''}`;
/* échauffement : quelques séries légères, jamais comptées */
const echS=(x,kg)=>{const st=inc(x,kg),mn=x.e==='barre'?S.br||20:st,R=k=>Math.max(mn,Math.round(kg*k/st)*st),L=kg>=80?[[.4,8],[.6,5],[.8,3]]:kg>=40?[[.5,8],[.75,4]]:[[.6,6]],o=[];for(const[k,r]of L){const v=+R(k).toFixed(1);if(v<kg&&!o.some(a=>a.kg===v))o.push({kg:v,r,ok:0})}return o};

V.seance=()=>{const s=S.ss;if(!s)return hd('Séance')+'<section class="sec"><p>Aucune séance en cours.</p><button type="button" class="b w" data-a="newss">Séance libre</button></section>';
 const L=s.ex.flatMap(e=>e.sets),dn=L.filter(e=>e.ok).length,cur=enC(),rs=s.rs;
 return hd(esc(s.n),`<b class="num sst" id="sst">${clock((Date.now()-s.t0)/1e3)}</b>`)+`${L.length?`<section class="sec p0"><div class="sb"><span>${pl(dn,'série')} sur ${L.length}</span>${dn?`<span class="num">${fr(s.ex.reduce((k,e)=>k+e.sets.reduce((q,a)=>q+(a.ok?(a.kg||0)*(a.r||0):0),0),0),0)} kg</span>`:''}</div>${bar(dn/L.length,'var(--gym)')}</section>`:`<section class="sec"><p>Ajoute un premier exercice. Tes dernières charges se remplissent toutes seules.</p></section>`}
 ${s.ex.map((e,i)=>{const x=XI[e.id],c=chg(e),p=plan(x),pv=last(e.id),nt=S.nt?.[e.id],av=s.ex[i-1]?.en,on=cur&&cur[0]===i;return`<section class="sec exw ${on?'cur':''} ${av?'enc':''}" data-ex="${i}">${av?`<p class="ench">${I('swap',16)} Enchaîné, sans repos</p>`:''}<div class="rw"><button type="button" class="rw gr" data-a="exo:${x.id}">${thumb(x)}<span class="gr"><b>${esc(x.n)}</b><small>${e.tip||(pv.length?sugg(e.id).t:x.e==='halt'?'Compte le poids d\'un seul haltère':'Première fois')}</small></span></button><button type="button" class="ic" data-a="exm:${i}" aria-label="Options pour ${esc(x.n)}">${I('dots')}</button></div>${nt?`<button type="button" class="nte" data-a="exm:${i}">${esc(nt)}</button>`:''}
 <div class="sts"><div class="set hdr ${c?'':'nk'}" aria-hidden="true"><span></span><span>Avant</span>${c?'<span>kg</span>':''}<span>${p.sec?'Secondes':'Rép.'}</span><span></span></div>
 ${(e.w||[]).map((a,j)=>`<div class="set ech ${a.ok?'ok':''}"><span class="num">É</span><span class="gr">${fr(a.kg)} kg × ${a.r}, échauffement</span><button type="button" class="ck" data-a="ecw:${i}:${j}" aria-pressed="${!!a.ok}" aria-label="Valider l'échauffement ${j+1}">${I('ok',22)}</button></div>`).join('')}
 ${e.sets.map((a,j)=>{const q=pv[j];return`<div class="set ${a.ok?'ok':''} ${c?'':'nk'} ${on&&cur[1]===j?'now':''}"><span class="num">${j+1}</span>${q?`<button type="button" class="avt num" data-a="cpav:${i}:${j}" aria-label="Reprendre ${fr(q.kg||0)} kilos, ${q.r}">${c&&q.kg?fr(q.kg)+'×':''}${q.r}</button>`:'<span class="avt">–</span>'}${c?`<label><input type="number" inputmode="decimal" min="0" step="0.5" aria-label="Kilos, série ${j+1}" data-s="${i}:${j}:kg" value="${a.kg??''}"></label>`:''}<label><input type="number" inputmode="numeric" min="0" aria-label="${p.sec?'Secondes':'Répétitions'}, série ${j+1}" data-s="${i}:${j}:r" value="${a.r??''}"></label><button type="button" class="ck" data-a="ck:${i}:${j}" aria-pressed="${!!a.ok}" aria-label="Valider la série ${j+1}">${I('ok',24)}</button></div>`}).join('')}</div>
 ${on?`<div class="adj">${c?`<button type="button" data-a="aj:${i}:${cur[1]}:kg:-1" aria-label="Enlever ${pl(inc(x,Math.max(0,(e.sets[cur[1]].kg||0)-.1)),'kilo')}">−${fr(inc(x,Math.max(0,(e.sets[cur[1]].kg||0)-.1)))} kg</button><button type="button" data-a="aj:${i}:${cur[1]}:kg:1" aria-label="Ajouter ${pl(inc(x,e.sets[cur[1]].kg||0),'kilo')}">+${fr(inc(x,e.sets[cur[1]].kg||0))} kg</button>`:''}<button type="button" data-a="aj:${i}:${cur[1]}:r:-1" aria-label="${p.sec?'Cinq secondes de moins':'Une répétition de moins'}">−${p.sec?'5 s':'1 rép.'}</button><button type="button" data-a="aj:${i}:${cur[1]}:r:1" aria-label="${p.sec?'Cinq secondes de plus':'Une répétition de plus'}">+${p.sec?'5 s':'1 rép.'}</button></div>`:''}
 <div class="sb"><button type="button" class="lk" data-a="sadd:${i}">Ajouter une série</button>${x.e==='barre'?`<button type="button" class="lk" data-a="dsq:${i}">Disques</button>`:''}</div></section>`}).join('')}
 <section class="sec st"><button type="button" class="b w wh" data-a="pick">${I('plus',21)}Ajouter un exercice</button><button type="button" class="lk c" data-a="ssno">Abandonner la séance</button></section><div class="foot">${rs?rpB():''}${rs&&cur?'':`<button type="button" class="b w ${cur&&dn?'wh':''}" data-a="ssend" ${dn?'':'disabled'}>Terminer</button>`}</div>`};
/* la barre de repos */
const rpB=()=>{const s=S.ss,r=s.rs,c=enC(),e=c&&s.ex[c[0]],k=(r.f-Date.now())/1e3;return`<div class="rpb ${k<=0?'fin':''}" id="rpb"><i style="transform:scaleX(${cl(k/r.d,0,1).toFixed(3)})"></i><div class="rw"><b class="num" id="rpt" role="timer">${k>0?clock(Math.ceil(k)):'C\'est reparti'}</b><span class="gr">${e?`${c[0]!==r.i?esc(XI[e.id].n):'Série '+(c[1]+1)} : ${serS(e,e.sets[c[1]])}`:'Dernière série faite'}</span></div><div class="rpx"><button type="button" data-a="rp:-15" aria-label="Quinze secondes de moins">−15</button><button type="button" data-a="rp:15" aria-label="Quinze secondes de plus">+15</button><button type="button" data-a="rp:x">${k>0?'Passer':'Fermer'}</button></div></div>`};
const rpGo=(e,i)=>{const d=rpD(e),n=Date.now();S.ss.rs=d&&enC()?{f:n+d*1e3,d,i,b:0}:null;try{S.ss.rs&&wlSs(1)}catch{}};
/* l'écran reste allumé pendant le repos seulement */
let WLS=null;const wlSs=async on=>{if(!on){try{WLS?.release()}catch{}WLS=null;return}if(WLS||!navigator.wakeLock)return;try{const w=WLS=await navigator.wakeLock.request('screen');w.addEventListener('release',()=>{if(WLS===w)WLS=null})}catch{WLS=null}};
setInterval(()=>{const s=S.ss,r=s?.rs;if(!r){if(WLS)wlSs(0);return}const k=(r.f-Date.now())/1e3;if(k<=0&&!r.b){r.b=1;wlSs(0);if(k>-8){snd('go3');buzz([180,90,180])}save();if(U.v==='seance'&&$('sheet').hidden)rpDr();return}if(k<-600){s.rs=null;save();if(U.v==='seance')rpDr();return}if(U.v!=='seance')return;const t=$('rpt'),b=document.querySelector('#rpb i');if(t&&k>0){t.textContent=clock(Math.ceil(k));if(b)b.style.transform=`scaleX(${cl(k/r.d,0,1).toFixed(3)})`}},500);
SN.go3=()=>{nt(660,0,.13,.4,{w:'triangle',r:.2});nt(660,.2,.13,.4,{w:'triangle',r:.2});nt(990,.4,.4,.44,{w:'triangle',r:.4})};
/* on ne redessine que le pied de page : une saisie en cours n'est pas perdue */
const rpDr=()=>{const f=document.querySelector('#app .foot');if(!f)return;const t=document.createElement('div');t.innerHTML=V.seance();const n=t.querySelector('.foot');if(n)f.replaceWith(n)};
A.rp=k=>{const r=S.ss?.rs;if(!r)return;if(k==='x')S.ss.rs=null;else{const n=Date.now(),l=Math.max(0,r.f-n)+k*1e3;if(l<=0)S.ss.rs=null;else{r.f=n+l;r.d=Math.max(r.d,l/1e3);r.b=0;wlSs(1)}}save();snd('tick');rpDr()};

/* ---- cocher ---- */
A.ck=(i,j)=>{const s=S.ss;if(!s)return;i=+i;j=+j;const e=s.ex[i],a=e?.sets[j];if(!a)return;const x=XI[e.id];if(!a.ok&&(!(a.r>0)||heavy(x)&&!(a.kg>0))){snd('no');return toast(heavy(x)?'Entre tes kilos et tes répétitions':'Entre tes répétitions')}
 a.ok=a.ok?0:1;if(!a.ok){s.rs=null;s.c=i;save();snd('tick');return draw()}
 buzz(12);{/* téléphone posé plus de 45 minutes : le trou ne compte pas */const n=Date.now(),w=n-(s.lt||s.t0);if(w>27e5)s.t0+=w-3e5}s.lt=Date.now();
 const b=maxKg(e.id),pv=Math.max(b,...e.sets.filter((q,k)=>q.ok&&k!==j).map(q=>q.kg||0));if(b&&a.kg>pv){snd('win');toast(`Nouveau record : ${fr(a.kg)} kg`)}else snd('ok');
 e.sets.slice(j+1).forEach(q=>{if(!q.ok){q.kg=a.kg;if(q.r==null)q.r=a.r}});
 /* exercices enchaînés : on passe au suivant sans repos, puis on revient au premier */
 const nx=s.ex[i+1];if(e.en&&nx&&nx.sets[j]&&!nx.sets[j].ok){s.c=i+1;s.rs=null}else{let k=i;while(s.ex[k-1]?.en)k--;s.c=k;while(s.c<i&&libre(s.ex[s.c])<0)s.c++;rpGo(e,i)}
 save();const c0=enC();draw();if(c0&&c0[0]!==i)setTimeout(()=>{const q=document.querySelector(`[data-ex="${c0[0]}"]`);if(!q||U.v!=='seance'||!$('sheet').hidden)return;const r=q.getBoundingClientRect();if(r.top<70||r.top>innerHeight*.55)scrollTo({top:scrollY+r.top-84,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})},140)};
A.ecw=(i,j)=>{const e=S.ss.ex[i],a=e?.w?.[j];if(!a)return;a.ok=a.ok?0:1;S.ss.c=+i;if(a.ok){S.ss.lt=Date.now();buzz(12)}save();snd(a.ok?'ok':'tick');draw()};
A.cpav=(i,j)=>{const e=S.ss.ex[i],q=last(e.id)[j],a=e.sets[j];if(!q||!a||a.ok)return;a.kg=q.kg||null;a.r=q.r;S.ss.c=+i;save();snd('tick');draw()};
A.aj=(i,j,k,d)=>{const e=S.ss.ex[i],a=e?.sets[j],x=XI[e?.id];if(!a)return;const sec=plan(x).sec;if(k==='kg'){const v=a.kg||0,st=+d>0?inc(x,v):inc(x,Math.max(0,v-.1));a.kg=Math.max(0,Math.round((v+d*st)*10)/10)||null;/* les séries d'après suivent, comme quand on change les disques */e.sets.slice(+j+1).forEach(q=>{if(!q.ok)q.kg=a.kg})}else a.r=Math.max(1,(a.r||0)+d*(sec?5:1));S.ss.c=+i;save();snd('tick');draw()};
A.sadd=i=>{const s=S.ss.ex[i].sets,l=s.at(-1)||{kg:null,r:10};s.push({kg:l.kg,r:l.r,ok:0});S.ss.c=+i;save();snd('tick');draw()};
A.srm=i=>{const e=S.ss.ex[i];if(e.sets.length<2)return A.exrm(i);const k=e.sets.findLastIndex?e.sets.findLastIndex(a=>!a.ok):-1;e.sets.splice(k<0?e.sets.length-1:k,1);save();closeSheet();snd('tick');draw()};
A.mv=(i,d)=>{const L=S.ss.ex,j=+i+ +d;if(!L[j])return;L.forEach(e=>delete e.en);[L[i],L[j]]=[L[j],L[i]];S.ss.c=-1;S.ss.rs=null;save();closeSheet();snd('tick');draw()};
A.enc=i=>{const e=S.ss.ex[i];if(!S.ss.ex[+i+1])return;e.en=e.en?0:1;save();snd('tick');closeSheet();draw();if(e.en)toast('Enchaînés : le repos vient après les deux')};
A.lest=i=>{const e=S.ss.ex[i];e.l=e.l?0:1;if(!e.l)e.sets.forEach(a=>{if(!a.ok)a.kg=null});save();closeSheet();snd('tick');draw()};
A.ech=i=>{const e=S.ss.ex[i],a=e.sets.find(a=>a.kg>0);if(e.w?.length){e.w=null}else{if(!a){closeSheet();return toast('Entre d\'abord ta charge de travail')}e.w=echS(XI[e.id],a.kg);if(!e.w.length){e.w=null;toast('Charge légère : ta première série suffit')}}S.ss.c=+i;save();closeSheet();snd('tick');draw()};
A.rpset=(i,v)=>{const id=S.ss.ex[i].id;S.rp={...S.rp,[id]:+v};save();snd('tick');A.exm(i)};
A.exm=i=>{i=+i;const s=S.ss,e=s.ex[i],x=XI[e.id],c=chg(e);sheet(`<h2>${esc(x.n)}</h2><div class="f">Repos après chaque série<div class="seg" role="group">${RPS.map(v=>`<button type="button" data-a="rpset:${i}:${v}" aria-pressed="${rpD(e)===v}">${rpT(v)}</button>`).join('')}</div></div><label class="f">Ma note<input id="nt-${esc(e.id)}" data-nt="${esc(e.id)}" maxlength="80" autocomplete="off" placeholder="Siège cran 4, prise large" value="${esc(S.nt?.[e.id]||'')}"></label>
 <div class="grl">${c&&heavy(x)?`<button type="button" class="b s wh" data-a="ech:${i}">${e.w?.length?'Enlever l\'échauffement':'Ajouter l\'échauffement'}</button>`:''}${!heavy(x)&&!plan(x).sec?`<button type="button" class="b s wh" data-a="lest:${i}">${e.l?'Sans lest':'Ajouter du lest'}</button>`:''}<button type="button" class="b s wh" data-a="srm:${i}">Enlever une série</button>${s.ex[i+1]?`<button type="button" class="b s wh" data-a="enc:${i}">${e.en?'Ne plus enchaîner':'Enchaîner avec le suivant'}</button>`:''}${i?`<button type="button" class="b s wh" data-a="mv:${i}:-1">Faire plus tôt</button>`:''}${s.ex[i+1]?`<button type="button" class="b s wh" data-a="mv:${i}:1">Faire plus tard</button>`:''}</div>
 <h3>Machine prise ? À la place</h3><div class="lis">${alt(x.id,4).map(y=>li(`swp:${i}:${y.id}`,thumb(y),esc(y.n),`${E[y.e]}, ${y.r}`,I('swap',20))).join('')||'<p class="mut">Rien d\'autre avec tes réglages.</p>'}</div><button type="button" class="b w wh" data-a="exrm:${i}">${I('bin',20)}Retirer de la séance</button>`)};
document.addEventListener('input',e=>{const k=e.target.dataset?.nt;if(!k)return;const v=e.target.value.trim().slice(0,80);S.nt={...S.nt};if(v)S.nt[k]=v;else delete S.nt[k];save()});
/* la note apparaît sous l'exercice dès qu'on a fini de l'écrire */
document.addEventListener('change',e=>{if(e.target.dataset?.nt&&U.v==='seance')draw()});
{const r0=A.exrm;A.exrm=i=>{const L=S.ss.ex;if(L[i-1])delete L[i-1].en;S.ss.c=-1;S.ss.rs=null;r0(i)};const w0=A.swp;A.swp=(i,id)=>{const en=S.ss.ex[i]?.en;w0(i,id);if(en&&S.ss.ex[i])S.ss.ex[i].en=en;S.ss.c=+i;save();draw()}}
/* toucher une case la sélectionne : on tape, ça remplace */
document.addEventListener('focusin',e=>{const t=e.target;if(t.matches?.('.set input'))setTimeout(()=>{try{t.select()}catch{}},30)});

/* ---- disques de chaque côté de la barre ---- */
const DQ=[25,20,15,10,5,2.5,1.25],DC={25:'#d6372b',20:'#2f6bff',15:'#e0a800',10:'#1f9d57',5:'#8a8fa3',2.5:'#6b4fd8',1.25:'#b8bccb'};
const dqs=(kg,br)=>{let r=(kg-br)/2,o=[];for(const d of DQ)while(r>=d-1e-9){o.push(d);r=+(r-d).toFixed(3)}return{o,r:Math.max(0,r)}};
A.dsq=(i,k)=>{const e=S.ss.ex[i],c=libre(e),a=e.sets[c<0?e.sets.length-1:c];if(k)a.kg=Math.max(S.br||20,(a.kg||S.br||20)+ +k);const br=S.br||20,kg=a.kg||br,{o,r}=dqs(kg,br);if(k){e.sets.slice(e.sets.indexOf(a)+1).forEach(q=>{if(!q.ok)q.kg=a.kg});save();snd('tick');draw()}
 sheet(`<h2>${fr(kg)} kg à la barre</h2>${kg<br?`<p>C'est moins que la barre seule (${br} kg).</p>`:`<div class="brr" role="img" aria-label="${o.length?'De chaque côté : '+o.map(d=>fr(d)).join(', ')+' kilos':'Barre seule'}"><span class="mch"></span>${o.map(d=>`<i style="height:${30+Math.sqrt(d)*15}px;background:${DC[d]}"></i>`).join('')}<span class="bt"></span></div><p class="c"><b>${o.length?`De chaque côté : ${[...new Set(o)].map(d=>{const n=o.filter(x=>x===d).length;return(n>1?n+' × ':'')+fr(d)}).join(' + ')} kg`:'La barre seule'}</b>${r>.01?`<br><span class="mut">Il manque ${fr(+(r*2).toFixed(2))} kg : ${fr(kg-r*2)} kg est le plus proche.</span>`:''}</p>`}<div class="two"><button type="button" class="b wh" data-a="dsq:${i}:-2.5">−2,5 kg</button><button type="button" class="b wh" data-a="dsq:${i}:2.5">+2,5 kg</button></div><div class="f">Ma barre pèse<div class="seg" role="group">${[20,15,10].map(b=>`<button type="button" data-a="dsb:${i}:${b}" aria-pressed="${br===b}">${b} kg</button>`).join('')}</div></div><button type="button" class="b w" data-a="close">C'est bon</button>`)};
A.dsb=(i,b)=>{S.br=+b;save();A.dsq(i)};

/* ---- fin de séance ---- */
/* une série sautée au milieu : souvent un oubli */
{const e0=A.ssend;A.ssend=q=>{const s=S.ss;if(!s)return;const T=s.ex.flatMap(e=>{const k=e.sets.reduce((m,a,j)=>a.ok?j:m,-1);return e.sets.filter((a,j)=>j<k&&!a.ok&&a.r>0&&(!heavy(XI[e.id])||a.kg>0))});if(q==='1')T.forEach(a=>a.ok=1);if(T.length&&q===undefined)return sheet(`<h2>${pl(T.length,'série oubliée','séries oubliées')} ?</h2><p>Tu as validé des séries après ${T.length>1?'elles':'elle'}. Tu les as faites ?</p><button type="button" class="b w" data-a="ssend:1">Oui, ${T.length>1?'les':'la'} compter</button><button type="button" class="b w wh" data-a="ssend:0">Non, terminer sans</button>`);closeSheet();wlSs(0);e0()}}
/* la prochaine fois, exercice par exercice */
const prCh=l=>{const L=[...new Set(l.sets.map(e=>e.id))].filter(id=>XI[id]).map(id=>[XI[id],sugg(id)]).filter(([x,g])=>g.kg&&(g.up||g.dn));return L.length?`<section class="sec"><h2>La prochaine fois</h2><div class="lis">${L.slice(0,6).map(([x,g])=>`<div class="li">${thumb(x)}<span class="gr"><b>${esc(x.n)}</b><small>${g.up?'Tout réussi, tu peux monter':'Un cran plus léger pour repartir'}</small></span><b class="num">${fr(g.kg)} kg</b></div>`).join('')}</div></section>`:''};
{const v0=V.bilan;V.bilan=()=>{const h=v0(),l=U.bl.l;return l.sp==='gym'&&l.sets?.length?h.replace('<section class="sec"><h2>Comment tu te sens ?</h2>',()=>prCh(l)+'<section class="sec"><h2>Comment tu te sens ?</h2>'):h}}
