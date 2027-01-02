/* Base : état, calculs, petits composants */
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const nz=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const maj1=s=>s.replace(/^./,c=>c.toUpperCase());
/* les formats de nombres et de dates sont gardés : les refaire à chaque chiffre ralentit les vieux téléphones */
const NF={},nf=(a,b)=>NF[a+'.'+b]||(NF[a+'.'+b]=new Intl.NumberFormat('fr-FR',{minimumFractionDigits:a,maximumFractionDigits:b})),DF={},df=o=>{const k=JSON.stringify(o)+new Date().getTimezoneOffset();return DF[k]||(DF[k]=new Intl.DateTimeFormat('fr-FR',o))};
const fr=(n,d=1)=>nf(0,d).format(Number(n));
const fx=(n,d=1)=>nf(d,d).format(Number(n));
const day0=t=>{const d=new Date(t);d.setHours(0,0,0,0);return +d};
const addD=(t,n)=>{const d=new Date(t);d.setDate(d.getDate()+n);return +d};
const mon0=t=>addD(day0(t),-((new Date(t).getDay()+6)%7));
const mth0=t=>{const d=new Date(t);return +new Date(d.getFullYear(),d.getMonth(),1)};
const clock=s=>{s=Math.max(0,Math.round(s));const H=Math.floor(s/3600),m=Math.floor(s%3600/60),x=String(s%60).padStart(2,'0');return H?`${H}:${String(m).padStart(2,'0')}:${x}`:`${m}:${x}`};
const dur=s=>{const m=Math.round(s/60);return m<60?m+' min':Math.floor(m/60)+' h '+String(m%60).padStart(2,'0')};
const ago=t=>{const m=Math.round((Date.now()-t)/6e4),h=df({hour:'2-digit',minute:'2-digit'}).format(t);if(m<1)return'à l\'instant';if(m<60)return`il y a ${m} min`;const d=Math.round((day0(Date.now())-day0(t))/864e5);return d===0?`aujourd'hui à ${h}`:d===1?`hier à ${h}`:d<7?`${df({weekday:'long'}).format(t)} à ${h}`:new Date(t).toLocaleDateString('fr-FR',{day:'numeric',month:'long'})};
const pl=(n,s,p)=>`${fr(n)} ${n>=2?(p||s+'s'):s}`;
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);return(h^h>>>13)>>>0};

/* ---- état, gardé dans le navigateur ---- */
const KEY='dossard-app-1',OBJ=()=>[{k:'vol',sp:'run',per:'week',g:20},{k:'ses',g:4},{k:'chr',d:10,t:3300},{k:'chg',id:'devcouche',g:90}];
function fresh(empty){
  const n=Date.now(),a=(d,h,o)=>({id:'s'+d+o.sp,t:Math.min(n-6e4,addD(day0(n),-d)+h*36e5),demo:1,...o}),g=(...x)=>x.flatMap(([id,kg,...r])=>r.map(k=>({id,kg,r:k})));
  return{on:0,v3:1,name:'',ph:null,b:empty?[0,0,0]:[23.4,31.2,37.8],li:{},cm:{},hid:[],ev:[],eq:[],zone:[],plus:0,snd:1,vox:1,priv:'potes',hide:1,live:[],ap:1,th:'auto',sps:['run','bike','walk','gym'],req:{in:empty?[]:['jade'],out:[]},nt:[],nf:{c:1,l:1,o:0},rou:empty?[]:[{id:'r1',n:'Haut du corps',ex:['devcouche','rowbarre','elevlat','curlhalt']}],cx:[],gx:{},app:{},hc:[],bg:100,co:null,ho:1,vide:empty?1:0,pg:empty?null:{id:'c2',done:['0-0']},ss:null,rf:{d:10,t:3490},cups:empty?[]:['run-bronze','run-silver'],fr:empty?[]:['alban','ines','yann','lena'],obj:empty?[{k:'ses',g:3}]:OBJ(),
  log:empty?[]:[a(0,8,{sp:'walk',r:'w2',km:2.4,s:1710}),a(2,18.4,{sp:'run',r:'r8',km:8.17,s:2790,co:[['ines','La montée du centre, chapeau.']]}),a(3,18,{sp:'gym',s:3420,nm:'Haut du corps',sets:g(['devcouche',60,10,9,8],['rowbarre',50,10,10,9],['elevlat',8,14,13,12],['curlhalt',12,10,9,9])}),a(5,10.2,{sp:'bike',r:'b27',km:29.57,s:4540}),a(6,18.6,{sp:'run',r:'r5',km:5.38,s:1790}),a(8,17.8,{sp:'gym',s:3300,nm:'Bas du corps',sets:g(['squat',70,8,8,7],['sdtbarre',60,10,9,9],['legcurl',35,12,11,10],['molmach',50,15,14,14])}),a(9,14,{sp:'walk',r:'w7',km:7.24,s:5260}),a(11,9.5,{sp:'run',r:'r10',km:10.21,s:3560}),a(12,18,{sp:'gym',s:3180,nm:'Haut du corps',sets:g(['devcouche',57.5,10,9,9],['tirvert',50,11,10,9],['extpoulie',25,13,12,11])}),a(14,10,{sp:'bike',r:'b35',km:33.47,s:5180}),a(16,18.5,{sp:'run',r:'r6',km:6.47,s:2230}),a(17,18,{sp:'gym',s:2900,nm:'Haut du corps',sets:g(['devcouche',55,10,10,9],['rowbarre',47.5,10,9,9])}),a(19,15,{sp:'walk',r:'w5',km:5.15,s:3700}),a(23,18.3,{sp:'run',r:'r7',km:7.2,s:2520}),a(27,10,{sp:'run',r:'r5',km:5.38,s:1850}),a(31,10.5,{sp:'bike',r:'b27',km:29.57,s:4700}),a(34,18,{sp:'run',r:'r6',km:6.47,s:2290})]};
}
const RL={r5:5.38,r6:6.47,r7:7.2,r8:8.17,r12:9.44,r10:10.21,w2:2.41,w5:5.15,w7:7.24,w9:7.86,b27:29.57,b35:33.47,b46:46.64};
const nearR=(sp,km)=>Object.keys(RL).filter(k=>k[0]==={run:'r',bike:'b',walk:'w'}[sp]).sort((a,b)=>Math.abs(RL[a]-km)-Math.abs(RL[b]-km))[0];
let S=fresh(1);S.plus=1;
try{const r=JSON.parse(localStorage.getItem(KEY)||'null');if(r&&r.log){S=Object.assign(fresh(1),{vide:0,fr:['alban','ines','yann','lena'],req:{in:['jade','malo'].filter(k=>!(r.fr||[]).includes(k)).slice(0,1),out:[]}},r);
  if(!r.v3){/* données de l'ancienne maquette : on garde tout, on ajoute un tracé à chaque sortie */
    S.v3=1;for(const l of S.log){if(l.ti){l.nm=l.ti;delete l.ti}if(l.sp!=='gym'&&!l.r)l.r=nearR(l.sp,l.km)}
    for(const p of r.my||[]){const l=S.log.filter(l=>l.sp===p.sp).sort((a,b)=>Math.abs(a.t-p.t0)-Math.abs(b.t-p.t0))[0];if(l&&Math.abs(l.t-p.t0)<6e5&&p.x)l.x=p.x}
    S.obj=OBJ();for(const k of['w','av','own','cl','my','vt','du','moo'])delete S[k]}}}catch{}
let save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{/* stockage plein : on garde tout sauf les photos des activités */try{localStorage.setItem(KEY,JSON.stringify({...S,log:S.log.map(l=>({...l,img:undefined}))}))}catch{}}};
/* écran en cours : v = vue, a = argument, bk = pile de retour */
let U={v:S.on?'accueil':'bienvenue',a:null,bk:[],q:'',m:'pecs',z:'genou',g:null,sp:'run',goal:null,rt:null,rk:'min',ps:'run',pt:'bande'};
const V={},A={},P={};

/* ---- mesures ---- */
const LG=(a,b=Infinity)=>S.log.filter(l=>l.t>=a&&l.t<b);
/* propre : sans les sorties ajoutées à la main ni les allures impossibles (records, trophées, classement) */
const susp=l=>l.sp!=='gym'&&l.km>.3&&l.km/l.s*3600>({run:23,bike:62,walk:9.5})[l.sp],ok1=l=>!l.man&&!susp(l);
function met(k,a,b=Infinity,pr=0){const L=pr?LG(a,b).filter(ok1):LG(a,b);if(k==='min')return L.reduce((s,l)=>s+l.s/60,0);
  if(GPS.includes(k))return L.filter(l=>l.sp===k).reduce((s,l)=>s+l.km,0);
  if(k==='sets')return L.reduce((s,l)=>s+(l.sets?.length||0),0);
  if(k==='gym')return L.filter(l=>l.sp==='gym').length;
  if(k==='days')return new Set(L.map(l=>day0(l.t))).size;
  if(k==='rest'){let n=0;for(let d=a;d<day0(Date.now());d=addD(d,1))if(!LG(d,addD(d,1)).length)n++;return n}
  return L.length}
const e1=(kg,r)=>r>0?kg*(1+Math.min(r,12)/30):0;
const best=(id,bf=Infinity)=>Math.max(0,...S.log.filter(l=>l.t<bf).flatMap(l=>(l.sets||[]).filter(e=>e.id===id).map(e=>e1(e.kg,e.r))));
const maxKg=(id,bf=Infinity)=>Math.max(0,...S.log.filter(l=>l.t<bf).flatMap(l=>(l.sets||[]).filter(e=>e.id===id&&e.r>0).map(e=>e.kg)));
const last=id=>S.log.filter(l=>l.sets?.some(e=>e.id===id)).sort((a,b)=>b.t-a.t)[0]?.sets.filter(e=>e.id===id)||[];
/* les 3 barres : elles avancent de moins en moins vite, environ 60 % après un an à 3 séances par semaine */
const BN=['Force','Cardio','Régularité'],grow=(x,amt)=>Math.min(99.9,x+.8*amt*Math.pow(1-x/100,1.6));
function credit(l){const b=[...S.b],nw=!LG(day0(l.t),addD(day0(l.t),1)).length;
  if(l.sp==='gym')b[0]=grow(b[0],Math.min(1.4,l.sets.length/14));else b[1]=grow(b[1],Math.min(2,l.km*({run:.1,bike:.032,walk:.045})[l.sp]));
  if(nw)b[2]=grow(b[2],1);const d=b.map((v,i)=>v-S.b[i]);S.b=b;S.log.push(l);return d}
/* défis de la semaine et du mois */
function chal(p){const n=Date.now(),a=p==='week'?mon0(n):mth0(n);let L=(p==='week'?WEEK:MONTH).filter(([k])=>SPS().includes(k==='sets'?'gym':k)||!SP[k]&&k!=='sets');if(p==='week')L=L.map((x,i)=>[hash(a+'-'+i),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]).slice(0,3);
  return L.map(([k,g,t,cup])=>{const v=met(k,a,Infinity,1);return{k,g,t,cup,v:Math.min(v,g),ok:v>=g-1e-6}})}
/* trophées gagnés : renvoie les nouveaux */
function award(l){const w=[];if(!ok1(l))return w;const ad=id=>{if(!S.cups.includes(id)){S.cups.push(id);w.push(id)}};chal('month').forEach(c=>c.ok&&ad(c.cup));if(l.sp==='run'){l.km>=5&&ad('run-bronze');l.km>=10&&ad('run-silver')}if(l.sp==='bike'&&l.km>=50)ad('bike-silver');if(l.sp==='walk'&&LG(day0(l.t),addD(day0(l.t),1)).filter(x=>x.sp==='walk').reduce((s,x)=>s+x.km,0)>=30)ad('walk-gold');return w}
/* objectifs : où j'en suis, avec ou sans la dernière activité */
const DN=d=>d==21.1?'semi-marathon':d==42.2?'marathon':fr(d)+' km';
function goal(o,ex){const L=l=>l!==ex;
  if(o.k==='vol'){const a=o.per==='week'?mon0(Date.now()):mth0(Date.now()),v=LG(a).filter(L).filter(l=>l.sp===o.sp).reduce((s,l)=>s+l.km,0);return{t:`${{run:'Courir',bike:'Rouler',walk:'Marcher'}[o.sp]} ${fr(o.g)} km par ${o.per==='week'?'semaine':'mois'}`,v,p:v/o.g,r:`${fr(v)} km`,left:v>=o.g?'Atteint':`encore ${fr(Math.max(.1,o.g-v))} km`,sp:o.sp}}
  if(o.k==='ses'){const v=LG(mon0(Date.now())).filter(L).length;return{t:`${pl(o.g,'séance')} par semaine`,v,p:v/o.g,r:pl(v,'séance'),left:v>=o.g?'Atteint':`encore ${fr(o.g-v)}`,sp:null}}
  if(o.k==='chr'){const b=bestT('run',o.d,S.log.filter(L)),ok=b&&b<=o.t;return{t:`${o.d==21.1||o.d==42.2?'Un '+DN(o.d):DN(o.d)} en ${clock(o.t)}`,v:b||0,p:b?cl(1-(b-o.t)/(o.t*.35),0.04,1):0,r:b?clock(b):'pas encore couru',left:ok?'Atteint':b?`encore ${clock(b-o.t)} à gagner`:'cours-le une première fois',sp:'run'}}
  const id=o.id,v=Math.max(0,...S.log.filter(L).flatMap(l=>(l.sets||[]).filter(e=>e.id===id&&e.r>0).map(e=>e.kg)));return{t:`${fr(o.g)} kg au ${XI[id].n.toLowerCase()}`,v,p:v/o.g,r:v?fr(v)+' kg':'pas encore fait',left:v>=o.g?'Atteint':`encore ${fr(o.g-v)} kg`,sp:'gym'}}

/* ---- icônes au trait ---- */
const IC={home:'<path d="M3.500 11L12 4l8.500 7M5.500 9.500V20h13V9.500M10 20v-5.500h4V20"/>',target:'<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.500"/><circle cx="12" cy="12" r=".8" fill="currentColor"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.6-4 3.500-6 7.500-6s6.900 2 7.500 6"/>',
 gym:'<path d="M2.500 10v4M5.500 7v10M8.500 5.500v13M15.500 5.500v13M18.500 7v10M21.500 10v4M8.500 12h7"/>',
 run:'<path d="M2.800 9.200v6.300c0 1 .7 1.700 1.700 1.700h15c1 0 1.700-.7 1.700-1.600 0-1.500-1-2.400-2.600-2.800l-3-.8-5.200-5.500-1.500 1.700c-1.300 1.500-3.200 1.900-4.900 1.300zM3 14.200h18M12 8.800l-1.400 1.500M14 10.900l-1.400 1.500"/>',
 bike:'<circle cx="5.800" cy="16" r="3.800"/><circle cx="18.200" cy="16" r="3.800"/><path d="M5.800 16l3.400-7h6.300l2.700 7M9.200 9l3.300 7H5.800M12.500 16l3-7L14.700 6.500H17M7.800 6.800h2.700"/>',
 walk:'<path d="M7.600 3.500c1.900 0 3 1.900 3 4.300 0 1.700-.7 2.700-.8 4.200H5.900C5.700 10.500 4.800 9.500 4.800 7.700c0-2.400 1-4.200 2.800-4.200zM6 14.800h3.700c.1 1.700-.5 2.700-1.800 2.700S5.900 16.500 6 14.800zM16.400 6.500c-1.900 0-3 1.900-3 4.300 0 1.700.7 2.700.8 4.200h3.900c.2-1.500 1.100-2.500 1.100-4.300 0-2.400-1-4.200-2.800-4.200zM18 17.800h-3.700c-.1 1.700.5 2.700 1.800 2.700s2-1 1.900-2.700z"/>',
 play:'<path d="M8 5.500l10.500 6.500L8 18.500z" fill="currentColor"/>',pause:'<path d="M8 5.500v13M16 5.500v13" stroke-width="3.600"/>',stop:'<rect x="6.500" y="6.500" width="11" height="11" rx="1.500" fill="currentColor"/>',
 heart:'<path d="M12 20S3.800 15 3.800 9.200A4.300 4.300 0 0 1 12 7.300a4.300 4.300 0 0 1 8.200 1.900C20.200 15 12 20 12 20z"/>',msg:'<path d="M4 5.500h16v11h-8.500L7 20.500v-4H4z"/>',
 back:'<path d="M14.500 5l-7 7 7 7"/>',next:'<path d="M9.500 5.500l6.500 6.500-6.500 6.500"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',ok:'<path d="M5 12.500l4.700 4.700L19 7.500"/>',plus:'<path d="M12 5v14M5 12h14"/>',
 dots:'<g fill="currentColor" stroke="none"><circle cx="5.500" cy="12" r="1.700"/><circle cx="12" cy="12" r="1.700"/><circle cx="18.500" cy="12" r="1.700"/></g>',
 find:'<circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5.500 5.500"/>',cam:'<path d="M3.500 8h4L9 5.500h6L16.500 8h4v11.500h-17z"/><circle cx="12" cy="13.500" r="3.600"/>',lock:'<rect x="5.500" y="10.500" width="13" height="9.500" rx="1.800"/><path d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500"/>',
 loc:'<path d="M12 3v3M12 18v3M3 12h3M18 12h3"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/>',route:'<circle cx="6" cy="18.500" r="2.300"/><circle cx="18" cy="5.500" r="2.300"/><path d="M8.300 18.500H15a3.300 3.300 0 0 0 0-6.600H9a3.200 3.200 0 0 1 0-6.400h6.700"/>',
 live:'<circle cx="12" cy="12" r="2.200" fill="currentColor"/><path d="M7.800 16.200a6 6 0 0 1 0-8.400M16.200 7.800a6 6 0 0 1 0 8.400M5 19a10 10 0 0 1 0-14M19 5a10 10 0 0 1 0 14"/>',
 flag:'<path d="M6 21V4h12l-2.500 4L18 12H6"/>',podium:'<path d="M9 20V6h6v14M9 11H3.500v9h17v-6.500H15M12 9v3"/>',food:'<path d="M7 3v6.500a2.500 2.500 0 0 0 5 0V3M9.500 12v9M17.500 21V3c-2 1-3 3.500-3 7v3.500h3"/>',care:'<rect x="1.800" y="8" width="20.400" height="8" rx="4" transform="rotate(-45 12 12)"/><path d="M9.200 9.200l5.600 5.600M14.800 9.200L9.200 14.800" stroke-width="1.300"/>',
 plan:'<rect x="4" y="5.500" width="16" height="15" rx="1.800"/><path d="M4 10h16M8.500 3v4M15.500 3v4M8 14.500l2.500 2.500 5-4.500"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.200 2.200M16.200 16.200l2.200 2.200M5.600 18.400l2.200-2.200M16.200 7.800l2.200-2.200"/>',
 clock:'<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5.300l3.500 2"/>',medal:'<circle cx="12" cy="15" r="5.500"/><path d="M9 10.300L5.500 3.500h4L12 8.500l2.500-5h4L15 10.300"/>',eye:'<path d="M2.500 12S6 5.800 12 5.800 21.500 12 21.500 12 18 18.200 12 18.200 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>',swap:'<path d="M4 8.500h14.500l-3.500-3.500M20 15.500H5.500L9 19"/>',bin:'<path d="M4.500 7h15M9 7V4.500h6V7M6.500 7l1 13h9l1-13M10 11v5.500M14 11v5.500"/>',people:'<circle cx="9" cy="8.500" r="3.500"/><path d="M2.500 19.500c.4-3.500 2.900-5.300 6.500-5.300s6.100 1.800 6.500 5.300M15.500 5.300a3.500 3.500 0 0 1 0 6.400M18 14.800c2 .7 3.200 2.300 3.500 4.700"/>',bell:'<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 2h-15zM10 21h4"/>',share:'<path d="M12 15V4M8 7.500L12 3.500l4 4M5 12.500V20h14v-7.500"/>',watch:'<rect x="6.500" y="6.500" width="11" height="11" rx="2.500"/><path d="M9 6.500L9.500 3h5l.5 3.500M9 17.500l.5 3.500h5l.5-3.500M12 9.500V12l1.800 1.200"/>',sig:'<path d="M5 19v-4M10 19v-7M15 19V9M20 19V5" stroke-width="2.800"/>',edit:'<path d="M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19z"/>',son:'<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.300 4.300 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>'};
const I=(n,s=24,c)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${c?` style="color:${c}"`:''}>${IC[n]}</svg>`;
const spI=(sp,s=40)=>`<span class="spi" style="--c:${SP[sp].c};width:${s}px;height:${s}px">${I(sp,s*.6)}</span>`;

/* ---- photos : p = où cadrer quand on coupe ---- */
const PH={route:'50% 62%',col:'50% 78%',rando:'38% 66%',salle:'55% 66%',crete:'50% 22%',sommet:'50% 22%',plage:'50% 82%',foret:'55% 58%',bois:'50% 74%'};
const PC={...PH,route:'50% 66%',col:'50% 93%',plage:'50% 100%',foret:'60% 76%',rando:'40% 82%',bois:'50% 84%',crete:'50% 14%'}; /* sous un titre : le sujet reste au-dessus du texte */
const pic=(k,c='',P=PH)=>`<img class="${c}" src="photo/${k}.webp" alt="" style="object-position:${P[k]}">`;
const SPH={run:'route',bike:'col',walk:'rando',gym:'salle'},pPh=p=>({c6:'crete',v1:'foret',v2:'foret',w1:'crete',w2:'bois'})[p.id]||SPH[p.mix&&p.g==='mu'?'gym':p.sp];
const cov=(k,h,c='')=>`<div class="cov ${c}">${pic(k,'',PC)}<div>${h}</div></div>`;

/* ---- petits composants ---- */
const ALL=()=>({...PO,...FIND}),who=k=>k==='me'?{n:S.name||'Moi',c:'#5d6b8a'}:ALL()[k]||{n:'Quelqu’un',c:'#5d6b8a',b:[0,0,0],m:{run:0,bike:0,walk:0,gym:0},pr:{},tr:[],rec:[]};
const ava=(k,s=40)=>{const p=who(k);if(p.img)return`<img class="ava" src="${p.img}" alt="" style="width:${s}px;height:${s}px">`;if(k==='me'&&S.ph)return`<img class="ava" src="${S.ph}" alt="" style="width:${s}px;height:${s}px">`;return k==='me'||LKF[k]?`<img class="ava" src="${teteU(k)}" alt="" style="width:${s}px;height:${s}px">`:`<span class="ava" style="--c:${p.c};width:${s}px;height:${s}px;font-size:${s*.4}px" aria-hidden="true">${esc([...p.n][0]||'?').toUpperCase()}</span>`};
const bar=(p,c,p0)=>`<span class="bar" style="--c:${c||'var(--bl)'}">${p0!==undefined?`<i class="nw" style="width:${cl(p,0,1)*100}%"></i>`:''}<i style="width:${cl(p0??p,0,1)*100}%"></i></span>`;
const seg=(k,o,cur,c='')=>`<div class="seg ${c}" role="group">${o.map(([v,n])=>`<button type="button" data-a="set:${k}:${v}" aria-pressed="${v==cur}">${n}</button>`).join('')}</div>`;
const hd=(t,x='')=>`<header class="hd"><button type="button" class="ic" data-a="back" aria-label="Retour">${I('back')}</button><h1>${t}</h1>${x}</header>`;
const figs=(L,c='')=>`<dl class="figs ${c}">${L.map(([v,u,n])=>`<div><dt>${n}</dt><dd>${v}${u?`<small>${u}</small>`:''}</dd></div>`).join('')}</dl>`;
const li=(a,ic,t,s,r='')=>`<button type="button" class="li" data-a="${a}">${ic}<span class="gr"><b>${t}</b>${s?`<small>${s}</small>`:''}</span>${r||I('next',18)}</button>`;
const plusL=t=>S.plus?'':`<button type="button" class="plusl" data-a="plus">${I('lock',17)}<span>${t||'Inclus dans Foulala Coach, ouvert ici pour que tu testes'}</span></button>`;
/* médaille plate : un métal, un chiffre gravé */
const MT={gold:['#f6dd8f','#d9a72c','#8a6210'],silver:['#eef1f5','#b4bcc9','#566072'],bronze:['#f0c9a4','#c07a43','#74401a']};
const medal=(id,s=72,on=1)=>{const c=CUPS.find(c=>c[0]===id),[sp,m]=id.split('-'),[a,b,d]=on?MT[m]:['var(--m1)','var(--m2)','var(--m3)'],g='g'+id+(on?1:0)+s;return`<svg class="medal" width="${s}" height="${s}" viewBox="0 0 80 80" role="img" aria-label="${esc(c[2])}${on?'':', pas encore gagné'}"><defs><linearGradient id="${g}" x1=".1" y1="0" x2=".85" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><circle cx="40" cy="40" r="38" fill="url(#${g})"/><circle cx="40" cy="40" r="32.500" fill="none" stroke="${d}" stroke-opacity=".35" stroke-width="1.200"/>${s<60?'':`<g transform="translate(28 11.500) scale(1)" fill="none" stroke="${d}" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round">${IC[sp==='days'?'plan':sp]}</g>`}<text x="40" y="${s<60?50:60}" text-anchor="middle" font-size="${s<60?(c[1].length>2?27:32):c[1].length>2?22:25}" font-weight="700" fill="${d}">${c[1]}</text></svg>`};
const bars3=(b,d)=>`<div class="b3">${BN.map((n,i)=>`<div><span>${n}</span><b>${fr(b[i],0)}<small> %</small></b>${bar(b[i]/100,['var(--gym)','var(--bl)','var(--walk)'][i])}${d?`<em>${d[i]>.004?'+'+fx(d[i],2):''}</em>`:''}</div>`).join('')}</div>`;

/* ---- feuille, message ---- */
let shF=null,toT;
function sheet(h){shF=shF||document.activeElement;$('sheet').innerHTML=`<div class="sh" role="dialog" aria-modal="true" tabindex="-1"><button type="button" class="ic x" data-a="close" aria-label="Fermer">${I('x',22)}</button>${h}</div>`;$('sheet').hidden=false;/* un défilement en cours décalerait la feuille */scrollTo(scrollX,scrollY);document.body.style.overflow='hidden';{const d=$('sheet').firstChild,t=d.querySelector('h2');if(t){t.id=t.id||'sh-t';d.setAttribute('aria-labelledby',t.id)}else d.setAttribute('aria-label','Choix');d.focus({preventScroll:true})}paint()}
function closeSheet(){if($('sheet').hidden)return;$('sheet').hidden=true;$('sheet').innerHTML='';document.body.style.overflow='';try{shF?.isConnected&&shF.focus({preventScroll:true})}catch{}shF=null}
/* un message ne suit pas sur la page d'après */
let TT0=0;const tOff=()=>{if(Date.now()-TT0>350)$('toast').classList.remove('on')};
let toast=t=>{TT0=Date.now();$('toast').textContent=t;$('toast').classList.add('on');clearTimeout(toT);toT=setTimeout(()=>$('toast').classList.remove('on'),2800)};
let buzz=n=>{try{navigator.vibrate?.(n)}catch{}};

/* thème clair ou sombre, réglable ou automatique */
const MQ=matchMedia('(prefers-color-scheme:dark)'),dark=()=>S.th==='sombre'||S.th==='auto'&&MQ.matches;
const theme=()=>{document.documentElement.dataset.t=dark()?'nuit':'jour';if(typeof MCS!=='undefined'){Object.assign(MC,MCS[dark()?1:0]);VG.clear();if(LM){LM.b=null;LM.dirty=1}}};
MQ.addEventListener?.('change',()=>{theme();draw()});
/* exercices créés par l'utilisateur */
const addX=c=>{if(XI[c.id])return;const x={s:[],k:'',z:[],r:'3 × 8 à 12',st:[],er:'',...c};X.push(x);XI[x.id]=x};S.cx.forEach(addX);
const SPS=()=>{const L=Object.keys(SP).filter(k=>S.sps.includes(k));return L.length?L:Object.keys(SP)};
