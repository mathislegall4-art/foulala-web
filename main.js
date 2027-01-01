/* Navigation, événements, boucle d'affichage */
const ROOT=['accueil','objectifs','train','profil'],NAV=[['accueil','home','Accueil'],['objectifs','target','Objectifs'],['demarrer','play','Démarrer'],['train','gym','S\'entraîner'],['profil','user','Profil']],FULL=['bienvenue','bilan','live','demarrer','carte','direct','annee','coachq'];
let lastV='';
/* un exercice que l'appli ne connaît plus (ancienne sauvegarde, exercice retiré) garde ses chiffres au lieu de faire planter la page */
function xiOk(){let n=0;const ids=[];for(const l of S.log)if(Array.isArray(l.sets))for(const e of l.sets)ids.push(e.id);if(S.ss?.ex)for(const e of S.ss.ex)ids.push(e.id);for(const id of ids)if(!XI[id]){XI[id]={id,n:'Exercice retiré',m:'pecs',e:'halt',s:[],k:'',z:[],r:'3 × 8 à 12',st:[],er:''};n++}return n}
function draw(top){
  const sc={};document.querySelectorAll('#app [id^=ch-]').forEach(e=>sc[e.id]=e.scrollLeft);
  const ae=document.activeElement,id=ae?.id,sel=id&&ae.type!=='number'&&'selectionStart'in ae?ae.selectionStart:null,y=scrollY,same=lastV===U.v+U.a,nv=!!ae&&$('nav').contains(ae),ak=!id&&(nv||$('app').contains(ae))&&ae.dataset?.a,Q=ak&&[...document.querySelectorAll(nv?'#nav [data-a]':'#app [data-a]')],an=ak&&[Q.length,Q.indexOf(ae),Q.filter(e=>e.dataset.a===ak).indexOf(ae)];
  let hx;try{hx=(V[U.v]||V.accueil)()}catch(e){if(!xiOk())throw e;hx=(V[U.v]||V.accueil)()}$('app').innerHTML=hx;
  document.querySelectorAll('#app [id^=ch-]').forEach(e=>e.scrollLeft=sc[e.id]||0);
  const full=FULL.includes(U.v)||!S.on,r=ROOT.includes(U.v)?U.v:U.bk.map(b=>b.v).filter(v=>ROOT.includes(v)).at(-1);$('nav').hidden=full;$('app').className=full?'nonav':'';
  $('nav').innerHTML=`<div>${NAV.map(([v,i,n])=>`<button type="button" class="${v==='demarrer'?'mid':''}" data-a="go:${v}" ${r===v?'aria-current="page"':''}>${v==='demarrer'?`<span>${I(i,26)}</span>`:I(i,25)}${n}</button>`).join('')}</div>`;
  scrollTo(0,top||!same?0:y);
  if(id&&same&&$(id)&&$(id)!==document.activeElement&&/INPUT|TEXTAREA|SELECT/.test($(id).tagName)){$(id).focus({preventScroll:true});if(sel!==null)try{$(id).setSelectionRange(sel,sel)}catch{}}
  /* lecteur d'écran et clavier : on reste sur le bouton touché ; sur une nouvelle page, on se place sur son titre */
  if($('sheet').hidden){if(ak&&(same||nv)){const q=[...document.querySelectorAll(nv?'#nav [data-a]':'#app [data-a]')],e=q.filter(e=>e.dataset.a===ak)[an[2]]||(q.length===an[0]?q[an[1]]:0);e&&e.focus({preventScroll:true})}else if(!same&&lastV&&!nv){const h=$('app').querySelector('h1,h2')||$('app');h.tabIndex=-1;h.focus({preventScroll:true})}}
  lastV=U.v+U.a;P[U.v]?.();paint();haut();eveil();
}
A.go=(v,a=null)=>{closeSheet();tOff();if(v==='progs'&&a){U.ps=a==='run'&&U.psv?U.ps:a;U.psv=1;a=null}if(v==='demarrer'&&U.g)v='live';if(U.v===v&&U.a===a&&!ROOT.includes(v))return;if(ROOT.includes(v)){U.bk=[];U.pick=0;U.more=0}else if((!['live','bienvenue'].includes(U.v)||v==='legal')&&!(U.v==='demarrer'&&v==='live'))U.bk.push({v:U.v,a:U.a});U.q='';U.v=v;U.a=a;if(ROOT.includes(v)&&location.hash!=='#'+v)try{history.replaceState(null,'','#'+v)}catch{}draw(1)};
A.back=()=>{tOff();const b=U.bk.pop();U.q='';U.pick=0;U.v=b?.v||(S.on?'accueil':'bienvenue');U.a=b?.a??null;if(U.v==='live'&&!U.g||U.v==='seance'&&!S.ss)U.v='accueil';if(U.v==='bilan'&&!U.bl)U.v='accueil';snd('tick');draw(1)};
A.close=()=>{closeSheet()};
document.addEventListener('click',e=>{if(e.target===$('sheet'))return A.close();const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const[n,...a]=b.dataset.a.split(':');A[n]?.(...a)});
document.addEventListener('submit',e=>{e.preventDefault();const id=e.target.dataset.f;if(!id)return;const i=e.target.querySelector('input'),t=i.value.trim();if(!t)return i.focus();(S.cm[id]=S.cm[id]||[]).push(t);i.value='';save();snd('ok');draw()});
document.addEventListener('input',e=>{const t=e.target,v=t.value,L=()=>U.v==='bilan'?U.bl?.l:mine(U.ed);
  if(t.id==='q'){U.q=v;return draw()}if(t.id==='b-nm'){const l=L();if(l){l.nm=v.trim()||undefined;save()}return}if(t.id==='b-x'){const l=L();if(l){l.x=v;save()}return}
  if(t.dataset.s){const[i,j,k]=t.dataset.s.split(':');S.ss.ex[i].sets[j][k]=v===''?null:+v;return save()}
  if(t.id==='g-g')return void(U.oe.o.g=+v);if(t.id==='g-t')return void(U.oe.o.t=pT(tF(t)));if(t.id==='g-id'){U.oe.o.id=v;return obS()}
  if(t.id==='o-d'){const d=Date.parse(v+'T12:00');U.ob.d=v;if(d>Date.now()){U.ob.w=Math.max(1,Math.floor((d-Date.now())/6048e5));$('o-w').value=U.ob.w;$('obo').innerHTML=obo()}return}
  if(t.id.startsWith('o-')&&$('obo')){U.ob[t.id.slice(2)]=v;return void($('obo').innerHTML=obo())}
  if(t.id.startsWith('n-')){U.ma[t.id.slice(2)]=v;save();return void($('mao').innerHTML=mao())}
  if(t.id==='r-t'){const k=pT(tF(t)),p=k/ref().d;if(p>=150&&p<=900){S.rf.t=k;save();$('rfo').innerHTML=rfo()}return}
  if(t.id==='m-km'||t.id==='m-t'){if(t.id==='m-t')U.mn.t=tF(t);else U.mn.km=v;return}
  if(t.id==='p-nm'){S.name=v.trim()||'Moi';return save()}});
document.addEventListener('change',e=>{if(e.target.id==='r-d'){const t=pred(+e.target.value);S.rf={d:+e.target.value,t:Math.round(t)};save();return draw()}if(e.target.id==='gpx')return loadGpx(e.target.files[0]);if(e.target.dataset.pho)loadPic(e.target.files[0],e.target.dataset.pho)});
document.addEventListener('keydown',e=>{if($('sheet').hidden)return;if(e.key==='Escape')return A.close();if(e.key==='Tab'){const f=[...$('sheet').querySelectorAll('button:not([disabled]),input,select,textarea')];if(e.shiftKey&&document.activeElement===f[0]){e.preventDefault();f.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===f.at(-1)){e.preventDefault();f[0].focus()}}});
addEventListener('hashchange',()=>{if(Date.now()-(U.ph||0)<400)return;const v=location.hash.slice(1);if(S.on&&ROOT.includes(v)&&v!==U.v)A.go(v)});
addEventListener('resize',()=>{LM&&(LM.dirty=1);paint()});
/* bande sous l'heure : dès que la page défile, sauf tant que le paysage est derrière */
const haut=()=>{if(vhT&&vhVu())vhGo();const h=$('hero'),b=parseFloat(getComputedStyle(document.body,'::before').height)||0;document.body.classList.toggle('ht',b>0&&scrollY>2&&!(h&&h.getBoundingClientRect().bottom-26>b))};
addEventListener('scroll',haut,{passive:true});
/* la sortie avance même quand l'écran n'est pas affiché */
setInterval(()=>{if(document.hidden||U.v!=='live')gtick();if(U.v==='seance'&&S.ss&&$('sst')){$('sst').textContent=clock((Date.now()-S.ss.t0)/1e3);const r=S.ss.lt?(Date.now()-S.ss.lt)/1e3:0;if($('rst'))$('rst').textContent=r&&r<900?'Repos '+clock(r):''}},500);
/* boucle d'affichage. Elle ne tourne à plein régime que si quelque chose bouge. Pendant une sortie, la carte est redessinée 30 fois par seconde tant qu'on touche l'écran, puis 15, puis 10 : c'est elle qui vide la batterie. */
U.tch=Date.now();let fT=0,lpT=0;
const calme=()=>Date.now()-Math.max(U.tch||0,U.g?.d0||0),lpW=()=>{if(document.hidden)return 1e3;if(U.v==='live'&&U.g?.st==='run'&&!U.cd){if(U.g.lk)return 500;if(GM&&glOn()){const c=calme();return c<15e3?30:c<6e4?66:100}return 16}return U.v==='direct'||U.v==='live'&&U.cd||LM&&LM.el.isConnected?16:1e3};
function loop(){lpT=0;const t=performance.now();try{if(!document.hidden){if(U.v==='live'){gtick();if(U.v==='live'&&U.g?.st==='run'){lmv();if(t-fT>(U.g.lk?900:115)){fT=t;gdraw()}}}else if(U.v==='direct'&&t-fT>60){fT=t;dmv()}if(LM&&LM.el.isConnected)LM.tick()}}finally{/* même si un dessin rate, la boucle continue */const w=lpW();if(w>16)lpT=setTimeout(loop,w);else lpT=-requestAnimationFrame(loop)}}
/* tout redémarre au premier toucher, ou quand la page change */
function eveil(){if(lpT>0){clearTimeout(lpT);lpT=-requestAnimationFrame(loop)}}
document.addEventListener('pointerdown',()=>{U.tch=Date.now();if(vhT&&vhVu())vhGo();eveil()},{capture:true,passive:true});document.addEventListener('visibilitychange',()=>{if(!document.hidden){U.tch=Date.now();vhGo();eveil()}});loop();
const boot=d=>{if(d?.S){S=d.S;U=d.U}else{const v=location.hash.slice(1);if(S.on&&ROOT.includes(v))U.v=v}if(U.v==='bilan'&&!U.bl)U.v='accueil';if(U.v==='live'&&!U.g)U.v='accueil';if(U.v==='prog'&&!getP(U.a))U.v='train';if(U.v==='coachq'&&!U.cq)U.v='train';if(U.g)U.g.last=Date.now();U.cd=0;theme();
  /* la carte arrive d'abord ; si elle tarde, l'appli s'ouvre quand même et se complète après */
  let ok=0;const go=()=>{if(!ok){ok=1;draw(1);if(S.on)found()}else if(U.v!=='seance'&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName))draw()};loadMap().then(go,()=>{go();toast('La carte ne se charge pas. Vérifie ta connexion.')});setTimeout(()=>{if(!ok)go()},2500)};
window.claude?.hot?.snapshot?.(()=>({S,U}));
(document.fonts?.load?document.fonts.load('600 16px Archivo').catch(()=>{}):Promise.resolve()).finally(()=>window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data));
