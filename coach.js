/* Coach : séance du jour, semaine, repas selon les goûts, conseils santé. Des règles écrites, pas d'intelligence artificielle. */

/* ---- aliments : id | nom | famille | repères d'exclusion | façon de faire | bienfait ----
   familles : p protéine, f féculent, l légume, r fruit, d laitier ou équivalent, n noix et bonnes graisses, b base du matin
   repères : v viande, b viande rouge, c porc, s poisson, g poisson gras, k crustacé, o œuf, m lait, w gluten, t fruit à coque, a arachide, y soja, u légume sec */
const FD=`poulet|Poulet|p|v|à la poêle, citron et herbes|prot
dinde|Dinde|p|v|émincée, curry doux|prot
boeuf|Steak haché 5 %|p|v,b|à la poêle|prot
porc|Filet mignon|p|v,b,c|au four, moutarde|prot
oeufs|Œufs|p|o|en omelette|prot
saumon|Saumon|p|s,g|au four, 12 minutes|om3
sardines|Sardines|p|s,g|en boîte, citron|om3
maquereau|Maquereau|p|s,g|au four ou en boîte|om3
thon|Thon|p|s|au naturel, en boîte|prot
cabillaud|Cabillaud|p|s|en papillote|prot
crevettes|Crevettes|p|k|sautées à l'ail|prot
lentilles|Lentilles|p|u|mijotées, oignon et thym|sec
poischiches|Pois chiches|p|u|en curry|sec
haricots|Haricots rouges|p|u|en chili|sec
tofu|Tofu|p|y|grillé, épices et citron|prot
riz|Riz complet|f|||comp
pates|Pâtes complètes|f|w||comp
patates|Pommes de terre|f|||pota
pdouce|Patate douce|f|||vita
quinoa|Quinoa|f|||magn
semoule|Semoule complète|f|w||comp
blenoir|Galette de blé noir|f|w||
brocoli|Brocoli|l|||vitc
hverts|Haricots verts|l|||cinq
carottes|Carottes|l|||vita
tomates|Tomates|l|||cinq
courgettes|Courgettes|l|||cinq
epinards|Épinards|l|||b9
poivrons|Poivrons|l|||vitc
champignons|Champignons|l|||cinq
poireaux|Poireaux|l|||cinq
choufleur|Chou-fleur|l|||cinq
salade|Salade verte|l|||cinq
betterave|Betterave|l|||cinq
banane|Banane|r|||pota
pomme|Pomme|r|||cinq
orange|Orange|r|||vitc
kiwi|Kiwi|r|||vitc
poire|Poire|r|||cinq
fraises|Fraises|r|||vitc
myrtilles|Myrtilles|r|||cinq
clementine|Clémentine|r|||vitc
avoine|Flocons d'avoine|b|w||avoi
pain|Pain complet|b|w||comp
galriz|Galettes de riz|b|||
fblanc|Fromage blanc|d|m||calc
yaourt|Yaourt nature|d|m||calc
lait|Lait|d|m||calc
fromage|Fromage|d|m||calc
bsoja|Boisson soja enrichie en calcium|d|y||calc
noix|Noix|n|t||noix
amandes|Amandes|n|t||magn
cacahuete|Beurre de cacahuète|n|a||
avocat|Avocat|n|||gras
olive|Huile d'olive|n|||gras
graines|Graines de courge|n|||magn`.split('\n').map(l=>{const[id,n,c,x,h,b]=l.split('|');return{id,n,c,x:x?x.split(','):[],h,b}}),FI=Object.fromEntries(FD.map(f=>[f.id,f]));
/* bienfaits : seulement ce que l'Europe autorise à dire ou ce que conseillent les autorités de santé */
const EU='Allégations autorisées, règlement européen 432/2012',SPF='Santé publique France',OMS='Organisation mondiale de la santé';
const BF={prot:['Protéines : elles aident à construire et à garder le muscle.',EU],om3:['Oméga-3 EPA et DHA : 250 mg par jour participent au bon fonctionnement du cœur.',EU],sec:['Des légumes secs au moins 2 fois par semaine : ils sont riches en fibres.',SPF],comp:['Un féculent complet par jour, pour les fibres.',SPF],pota:['Potassium : il participe au bon fonctionnement des muscles.',EU],vita:['Vitamine A : elle participe à une bonne vision.',EU],magn:['Magnésium : il aide à réduire la fatigue.',EU],vitc:['Vitamine C : elle aide à réduire la fatigue et à mieux absorber le fer.',EU],b9:['Vitamine B9 : elle aide à réduire la fatigue.',EU],cinq:['Au moins 5 fruits et légumes par jour, frais, surgelés ou en conserve.',SPF],avoi:['Ses bêta-glucanes aident à garder un cholestérol normal, à partir de 3 g par jour.',EU],calc:['Calcium : il participe à la solidité des os et au travail des muscles.',EU],noix:['30 g de noix par jour aident les vaisseaux sanguins à rester souples.',EU],gras:['Remplacer les graisses saturées par des insaturées aide à garder un cholestérol normal.',EU]};
const LK={[OMS]:'https://www.who.int/europe/fr/publications/i/item/9789240014886',[SPF]:'https://www.mangerbouger.fr/',[EU]:'https://eur-lex.europa.eu/eli/reg/2012/432/oj/fra'};
const TIPS=[['Bouger régulièrement réduit les signes d\'anxiété et de déprime, et aide à mieux réfléchir.',OMS],['150 à 300 minutes d\'effort modéré par semaine, c\'est le repère pour un adulte. Un effort soutenu compte double.',OMS],['Deux séances de renforcement par semaine, en plus de l\'endurance.',OMS],['Un peu de sport vaut mieux que pas de sport du tout. Dix minutes comptent.',OMS],['Une petite poignée de noix, d\'amandes ou de noisettes par jour, sans sel.',SPF],['Du poisson 2 fois par semaine, dont un gras comme la sardine ou le maquereau.',SPF],['Pas plus de 500 g de viande hors volaille par semaine, soit 3 ou 4 steaks.',SPF],['Au moins 2 litres d\'eau par jour en comptant tout ce que tu bois et manges : elle aide le corps à garder la bonne température.',EU]];
const srcU=(n,u)=>`<a class="src" href="${u}" target="_blank" rel="noopener">Source : ${n}</a>`,srcL=s=>srcU(s,LK[s]);
/* sans produit animal, la vitamine B12 manque toujours */
const B12='<div class="note al"><b>Végan : pense à la vitamine B12</b><p>Aucune plante n\'en apporte. Parle d\'un complément à ton médecin ou à ton pharmacien.</p>'+srcU('Santé.fr','https://www.sante.fr/node/7333905')+'</div>';
/* souci de santé signalé : l'accord du médecin passe avant un programme */
const medQ=()=>{if(!S.co?.risk.length||S.co.doc)return 0;sheet('<h2>Vois d\'abord ton médecin</h2><p>Tu as signalé un souci de santé au coach. En attendant son accord, reste sur une marche tranquille.</p><button type="button" class="b w wh" data-a="medok">Mon médecin est d\'accord</button>');return 1};
A.medok=()=>{S.co.doc=1;save();closeSheet();snd('ok');draw();toast('Noté. Tu peux commencer.')};

/* ---- questionnaire ---- */
const BUT={forme:['Être en forme','Un peu de tout, sans me prendre la tête','heart'],muscle:['Prendre du muscle','Muscu d\'abord, un peu de cardio','gym'],courir:['Mieux courir','Endurance, vitesse et renforcement','run'],poids:['Perdre un peu de poids','Bouger plus et mieux remplir l\'assiette','target'],doux:['Reprendre en douceur','Marche et mouvements simples','walk']};
const NIV=[['deb','Débutant'],['reg','Régulier'],['conf','Confirmé']],LIEU=[['salle','Salle de sport'],['rien','Maison, sans matériel'],['halt','Maison, avec haltères'],['dehors','Dehors']],REG=[['tout','De tout'],['sporc','Sans porc'],['veg','Végétarien'],['vegan','Végan']],ALG=[['m','Lait'],['o','Œufs'],['w','Gluten'],['t','Fruits à coque'],['a','Arachide'],['s','Poisson'],['k','Crustacés'],['y','Soja']],RSQ=[['coeur','Problème de cœur, de tension ou malaise à l\'effort'],['trait','Maladie suivie ou traitement régulier'],['ence','Enceinte ou accouchement récent']];
const FAM=[['p','Pour les protéines'],['f','Pour l\'énergie'],['l','Légumes'],['r','Fruits'],['b','Le matin'],['d','Laitiers ou soja'],['n','Noix et bonnes graisses']];
const coNew=()=>({but:'forme',maj:1,niv:'reg',min:45,dy:[0,2,4],lieu:['salle','dehors'],card:S.sps.find(k=>k!=='gym')||'walk',...S.dbt,risk:[],doc:0,reg:'tout',no:[],like:[],sw:{},chk:[],t0:mon0(Date.now())});
const banF=c=>new Set([...c.no,...({sporc:['c'],veg:['v','s','k'],vegan:['v','s','k','o','m']}[c.reg]||[])]),okF=(f,c)=>{const b=banF(c);return!f.x.some(t=>b.has(t))};
const tg=(L,v)=>L.includes(v)?L.filter(x=>x!==v):[...L,v];
A.coq=i=>{closeSheet();U.cq={i:+(i||0),d:JSON.parse(JSON.stringify(S.co||coNew()))};A.go('coachq')};
const chp=(k,v,t,on)=>`<button type="button" class="chip" data-a="cq:${k}:${v}" aria-pressed="${!!on}">${t}</button>`;
V.coachq=()=>{const{i,d}=U.cq,card=(k,v,ic,t,s,on)=>`<button type="button" class="opt" data-a="cq:${k}:${v}" aria-pressed="${on}">${I(ic,26)}<span class="gr"><b>${t}</b>${s?`<small>${s}</small>`:''}</span></button>`;
 const Q=[()=>`<h1>Qu'est-ce que tu veux ?</h1><div class="opts">${Object.entries(BUT).filter(([k])=>k!=='poids'||d.maj).map(([k,[t,s,ic]])=>card('but',k,ic,t,s,d.but===k)).join('')}</div><div class="f">Mon âge${seg('cq.d.maj',[[1,'18 ans ou plus'],[0,'Moins de 18 ans']],d.maj)}</div>`,
 ()=>`<h1>Combien de temps as-tu ?</h1><div class="f">Mon niveau${seg('cq.d.niv',NIV,d.niv)}</div><div class="f">Par séance${seg('cq.d.min',[20,30,45,60].map(m=>[m,m+' min']),d.min)}</div><div class="f">Mes jours<div class="dy">${['L','M','M','J','V','S','D'].map((n,k)=>`<button type="button" data-a="cq:dy:${k}" aria-pressed="${d.dy.includes(k)}" aria-label="${JR[k]}">${n}</button>`).join('')}</div></div><p class="mut">${pl(d.dy.length,'jour')} par semaine. Garde au moins un jour de repos.</p>`,
 ()=>`<h1>Tu bouges où ?</h1><div class="chips wr">${LIEU.map(([k,n])=>chp('lieu',k,n,d.lieu.includes(k))).join('')}</div><div class="f">Ton cardio préféré${seg('cq.d.card',GPS.map(k=>[k,SP[k].n]),d.card)}</div>`,
 ()=>`<h1>Et ta santé ?</h1><p>Coche ce qui te concerne. Ça reste sur ton téléphone.</p><div class="lis">${RSQ.map(([k,n])=>`<button type="button" class="li" data-a="cq:risk:${k}" aria-pressed="${d.risk.includes(k)}"><span class="ckd ${d.risk.includes(k)?'on':''}">${d.risk.includes(k)?I('ok',18):''}</span><span class="gr"><b>${n}</b></span></button>`).join('')}</div>${d.risk.length?'<div class="note al"><b>Vois d\'abord ton médecin</b><p>En attendant son accord, le coach ne te propose que de la marche tranquille.</p></div>':''}<div class="f">Une zone qui fait mal en ce moment<div class="chips wr">${Object.keys(Z).map(k=>chp('zone',k,Z[k][0],S.zone.includes(k))).join('')}</div></div>${d.risk.length||S.zone.length?`<button type="button" class="li ok2" data-a="cq:acc:1" aria-pressed="${!!d.acc}"><span class="ckd ${d.acc?'on':''}">${d.acc?I('ok',18):''}</span><span class="gr"><b>J'accepte que mon coach utilise ces réponses</b><small>Seulement pour adapter tes séances. Tu peux les effacer dans les réglages du coach.</small></span></button>`:''}`,
 ()=>`<h1>Qu'est-ce que tu aimes manger ?</h1><div class="f">Je mange${seg('cq.d.reg',REG,d.reg)}</div>${d.reg==='vegan'?B12:''}<div class="f">Allergie ou intolérance<div class="chips wr">${ALG.map(([k,n])=>chp('no',k,n,d.no.includes(k))).join('')}</div></div>${d.no.length?'<p class="mut">Ces aliments n\'apparaîtront jamais. Lis quand même les étiquettes : l\'appli ne connaît pas toutes les recettes.</p>':''}<p>Touche tout ce que tu aimes. Le coach ne te proposera que ça.</p>${FAM.map(([c,t])=>`<div class="f">${t}<div class="chips wr">${FD.filter(f=>f.c===c&&okF(f,d)).map(f=>chp('like',f.id,f.n,d.like.includes(f.id))).join('')}</div></div>`).join('')}`];
 return`<div class="cq"><header><button type="button" class="ic" data-a="cqb" aria-label="Retour">${I(i?'back':'x')}</button><span class="pgs">${Q.map((_,k)=>`<i class="${k<=i?'on':''}"></i>`).join('')}</span></header><section class="sec st">${Q[i]()}</section><div class="foot"><button type="button" class="b w" data-a="cqn">${i<Q.length-1?'Continuer':'Voir ce que mon coach propose'}</button></div></div>`};
A.cq=(k,v)=>{const d=U.cq.d;snd('tick');if(k==='but')d.but=v;else if(k==='acc')d.acc=d.acc?0:1;else if(k==='dy')d.dy=tg(d.dy,+v).sort((a,b)=>a-b);else if(k==='zone'){S.zone=tg(S.zone,v);save()}else d[k]=tg(d[k],v);const y=$('app').querySelector('.cq section')&&scrollY;draw();scrollTo(0,y||0)};
A.cqb=()=>{if(U.cq.i){U.cq.i--;return draw(1)}A.back()};
A.cqn=()=>{const q=U.cq,d=q.d;if(q.i===1&&!d.dy.length)return toast('Choisis au moins un jour');if(q.i===1&&d.dy.length>6)return toast('Garde au moins un jour de repos');if(q.i===2&&!d.lieu.length)return toast('Choisis au moins un endroit');if(q.i===3&&(d.risk.length||S.zone.length)&&!d.acc)return toast('Donne ton accord, ou décoche tes réponses santé');if(!d.maj&&d.but==='poids')d.but='forme';if(q.i<4){q.i++;snd('tick');return draw(1)}d.sw={};d.like=d.like.filter(x=>okF(FI[x],d));if(!d.risk.length)d.doc=0;delete d.auto;S.co=d;save();snd('win');U.cm=null;U.bk=U.bk.filter(b=>b.v!=='coachq'&&b.v!=='coach');U.v='coach';U.a=null;draw(1)};

/* ---- séances ---- */
const PAT={forme:['full','ef','haut','in','bas','lg'],muscle:['haut','bas','ef','full','in','haut'],courir:['in','full','lg','ef','doux','ef'],poids:['full','ef','full','lg','doux','ef'],doux:['wa','doux','wa','doux','wa','wa']};
const FOC={full:['quadriceps','pecs','dos','ischios','epaules','abdos','fessiers'],haut:['pecs','dos','epaules','biceps','triceps','abdos','trapezes'],bas:['quadriceps','ischios','fessiers','mollets','abdos','adducteurs','lombaires'],doux:['fessiers','dos','abdos','quadriceps','epaules']};
const KN={full:'Tout le corps',haut:'Haut du corps',bas:'Bas du corps',doux:'Renforcement doux',ef:'Cardio tranquille',in:'Cardio rythmé',lg:'Sortie longue',wa:'Marche active',off:'Repos'},GY=['full','haut','bas','doux'];
const slots=(c=S.co)=>{const a=Array(7).fill('off');c.dy.forEach((d,i)=>a[d]=PAT[c.but][i%6]);return a};
const wkN=()=>Math.max(0,Math.round((mon0(Date.now())-S.co.t0)/6048e5)),legg=()=>wkN()%4===3;
const eqOf=c=>new Set(['corps',...(c.lieu.includes('salle')?['halt','barre','mach','trac','elas']:[]),...(c.lieu.includes('halt')?['halt']:[])]);
function gymS(k,seed,m,eq){const c=S.co,deb=c.niv==='deb'||!c.maj||k==='doux',g=deb?[2,12,0,4]:c.niv==='reg'?[3,10,.68,3]:[4,8,.74,2];if(legg())g[0]=Math.max(2,g[0]-1);const n=cl(Math.floor((m-4)/(g[0]*2.5)),3,7),E2=eq||eqOf(c),used=[],av=x=>E2.has(x.e)&&okZ(x)&&!(deb&&(x.e==='trac'||x.id==='nordic'))&&!(k==='doux'&&!['corps','elas','halt'].includes(x.e));
  for(let r=0;r<2&&used.length<n;r++)for(const f of FOC[k]){if(used.length>=n)break;const x=X.filter(x=>x.m===f&&av(x)&&!used.includes(x.id)&&!x.id.startsWith('cx')).map(x=>[(hash(seed+x.id)%100)/100+(E2.has('barre')&&x.s.length>1?.5:0)+(deb&&x.e==='mach'?.6:0)+(!deb&&x.e==='barre'?.4:0)+(E2.has('halt')&&x.e!=='corps'?.3:0)+(last(x.id).length?.35:0),x]).sort((a,b)=>b[0]-a[0])[0];if(x)used.push(x[1].id)}
  if(used.length<3&&k!=='full'&&k!=='doux'){const q=gymS('full',seed,m,eq);return q&&{...q,n:'Renforcement adapté'}}
  return used.length?{n:KN[k],x:used,sp:'gym',g,m:Math.round(used.length*g[0]*2.5+4),d:`${pl(used.length,'exercice')}, ${g[0]} × ${g[1]}`,k}:null}
function carS(k,m,sp0){const c=S.co;let sp=k==='wa'?'walk':sp0||c.card;if(sp==='run'&&S.zone.some(z=>['genou','cheville','hanche'].includes(z)))sp='walk';if(legg())m=Math.max(15,Math.round(m*.8));let B;const w=sp==='walk'?'re':'re';
  if(k==='in'&&c.niv!=='deb'){const[on,of,zo,zr]=sp==='run'?[60,60,'vi','re']:sp==='bike'?[120,120,'se','re']:[120,120,'vi','ef'],n=cl(Math.round((m*60-780)/(on+of)),3,14);B=[B_('Mise en route',sp==='run'?'ef':'re',480),...rep(n,B_('Vite #',zo,on),B_('Tranquille',zr,of)),B_('Retour au calme',w,300)]}
  else if(sp==='run'&&c.niv==='deb'){const n=Math.max(3,Math.round((m*60-480)/180));B=[B_('Marche pour t\'échauffer','wk',300),...rep(n,B_('Cours #','ef',120),B_('Marche','wk',60)),B_('Retour au calme','wk',180)]}
  else{const t=(k==='lg'?Math.round(m*1.5):m)*60;B=[B_('Mise en route',w,Math.min(300,t*.2)),B_(sp==='walk'?'Marche active':'Endurance','ef',t-Math.min(300,t*.2)-Math.min(180,t*.12)),B_('Retour au calme',w,Math.min(180,t*.12))]}
  B=B.map(b=>({...b,s:Math.round(b.s/30)*30}));const s=sT(B),km=Math.round(sK(sp,B)*2)/2;return{n:k==='lg'?{run:'Course longue',bike:'Vélo long',walk:'Grande marche'}[sp]:k==='in'?{run:'Course rythmée',bike:'Vélo rythmé',walk:'Marche rapide'}[sp]:{run:'Course tranquille',bike:'Vélo tranquille',walk:'Marche active'}[sp],bl:B,sp,m:Math.round(s/60),km,d:`${fr(km)} km environ, ${dur(s)}`,k,tip:k==='in'?'Vite, mais pareil du début à la fin. Si tu ralentis, tu es parti trop fort.':'Tu dois pouvoir parler en bougeant. Sinon, ralentis.'}}
const dK=(t=Date.now())=>{const d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const mkS=(k,seed,m,o={})=>k==='off'?null:GY.includes(k)?gymS(k,seed,m,o.eq)||carS('wa',m):carS(k,m,o.sp);
/* la proposition du jour, avec sa raison */
function coDay(){const c=S.co,n=Date.now(),wd=(new Date(n).getDay()+6)%7,cm=U.cm,td=LG(day0(n)).filter(vrai),lt=[...S.log].sort((a,b)=>b.t-a.t)[0],seed=dK()+(U.cr||0);let k=slots()[wd],why='',m=c.min,o={};
  const walk=(w,mm=25)=>({k:'wa',q:carS('wa',mm),why:w});
  if(c.risk.length&&!c.doc)return{...walk('Tu as signalé un souci de santé. En attendant l\'accord de ton médecin, on reste sur une marche tranquille.',20),risk:1};
  if(td.length&&!cm)return{k:'done',why:`${esc(title(td.at(-1)))}, ${dur(td.reduce((s,l)=>s+l.s,0))} : c'est fait pour aujourd'hui. Le muscle se construit pendant le repos.`};
  if(lt?.fe==='mal'&&n-lt.t<3*864e5&&!cm)return{k:'off',why:'Tu avais mal à ta dernière sortie. On laisse passer. Si la douleur reste ou si ça gonfle, va voir un médecin ou un kiné.',mal:1};
  if(k==='off'&&!cm)return{k:'off',why:'Jour de repos prévu. C\'est là que tu progresses. Une petite marche fait toujours du bien.'};
  if(k==='off')k=PAT[c.but][0];
  if(cm==='autre'){k=GY.includes(k)?(c.but==='doux'?'wa':'ef'):(c.but==='doux'?'doux':'full');why='Une autre idée pour aujourd\'hui, qui ne casse pas ta semaine.'}
  if(cm==='fat'||(lt?.fe==='fat'&&n-lt.t<2*864e5&&!cm))return{k:'wa',q:carS(c.but==='doux'?'wa':'ef',Math.min(25,c.min),c.card==='run'?'walk':c.card),why:'Tu es fatigué, alors on fait court et tranquille. Garder le rythme compte plus que forcer.'};
  if(cm==='court'){m=20;why='20 minutes bien faites valent mieux qu\'une séance sautée.'}
  if(cm==='pluie'){if(!GY.includes(k))k=c.but==='doux'?'doux':'full';if(!c.lieu.includes('salle'))o.eq=new Set(['corps',...(c.lieu.includes('halt')?['halt']:[])]);why='Il pleut : on reste à l\'intérieur.'}
  if(cm==='rien'){if(!GY.includes(k))k=c.but==='doux'?'doux':'full';o.eq=new Set(['corps']);why='Sans matériel, avec le poids du corps.'}
  if(GY.includes(k)&&!cm){const y=new Set(S.log.filter(l=>l.sp==='gym'&&n-l.t<42*36e5).flatMap(l=>l.sets.map(e=>XI[e.id]?.m))),h=FOC[k].slice(0,4).filter(f=>y.has(f));if(h.length>1){k=c.but==='doux'?'wa':'ef';why=`Tu as travaillé ${h.slice(0,2).map(f=>M[f][0].toLowerCase()).join(' et ')} il y a peu : ces muscles ont besoin de 48 heures. On passe au cardio.`}}
  if(!GY.includes(k)&&c.card==='run'&&!cm&&!why){const a=mon0(n),w=met('run',a),p=met('run',addD(a,-21),a)/3;if(p>5&&w>p*1.3){k='wa';why=`Tu as déjà couru ${fr(w)} km cette semaine, plus que d'habitude. On marche pour éviter la blessure.`}}
  const q=mkS(k,seed,m,o);if(!why)why={full:'Tous les grands muscles en une fois : parfait quand on s\'entraîne peu de jours.',haut:'On pousse et on tire autant, pour un dos et des épaules équilibrés.',bas:'Les jambes portent tout le reste : elles t\'aident aussi à mieux courir.',doux:'Des mouvements simples, sans charge lourde, pour retrouver de la force.',ef:'L\'allure facile construit ton cardio sans te fatiguer.',in:'Un peu de vitesse, une seule fois dans la semaine : ça suffit pour progresser.',lg:'La sortie la plus utile de la semaine, à ton rythme.',wa:'La marche entretient le cœur et ne traumatise pas les articulations.'}[k];
  if(q&&q.sp==='walk'&&c.card==='run'&&S.zone.length&&k!=='wa')why='Une zone te fait mal : on remplace la course par la marche.';
  if(legg())why+=' Semaine légère : un peu moins, pour mieux repartir.';return{k,q,why}}
/* une petite balade ne remplace pas la séance */
const vrai=l=>l.s>=(l.sp==='walk'?2700:900);
const coFree=()=>S.plus||!S.coF||S.coF===dK();
const cPh=(k,sp)=>({full:'salle',haut:'salle',bas:'salle',doux:'crete',off:'sommet',done:'sommet',wa:'bois'}[k]||{run:'route',bike:'col',walk:'rando'}[sp||S.co?.card]);
/* contenu d'une séance en quelques lignes */
const seq=bl=>{const g=[];for(const b of bl){const n=b.n.replace(/ \d+\/\d+$/,''),p=g.at(-2),l=g.at(-1);if(p&&p.n===n&&p.s===b.s){p.c++;l.w=1}else if(l&&l.w&&l.n===n&&l.s===b.s){l.w=0;l.c++}else g.push({n,z:b.z,s:b.s,k:b.k,p:b.p,c:1})}return g};
const coBody=q=>q.x?`<div class="lis">${q.x.map(e=>{const x=XI[e],b=best(e),kg=q.g[2]&&b?Math.round(b*q.g[2]/2.5)*2.5:0;return li('exo:'+e,thumb(x),esc(x.n),`${q.g[0]} × ${plan(x).sec?'30 s':q.g[1]}${kg&&heavy(x)?` à ${fr(kg)} kg`:''}`)}).join('')}</div>`:`<ol class="blk">${seq(q.bl).map(b=>`<li style="--c:${ZN[q.sp][b.z][1]}"><span><b>${b.c>1?b.c+' × ':''}${b.n}</b><small>effort ${FEEL[b.z]}</small></span><span><b>${bL(b)}</b><small>${zb(q.sp,b)}</small></span></li>`).join('')}</ol><p>${q.tip}</p>`;
A.cogo=d=>{const q=d!==undefined?mkS(slots()[+d],mon0(Date.now())+'-'+d,S.co.min):coDay().q;if(!q)return;if(d!==undefined&&!S.plus)return A.plus();if(!coFree())return A.plus();if(!S.plus)S.coF=dK();save();closeSheet();
  if(q.x){if(S.ss){toast('Termine d\'abord ta séance en cours');return A.go('seance')}U.pgk=null;startSS(q.n,q.x);S.ss.ex.forEach(e=>{const[n,r,pc,rs]=q.g,b=best(e.id),sec=plan(XI[e.id]).sec,kg=pc&&b?Math.round(b*pc/2.5)*2.5:e.sets[0]?.kg??null;e.sets=Array.from({length:n},()=>({kg,r:sec?30:r,ok:0}));e.tip=`Coach : ${n} × ${sec?'30 s':r}${kg&&heavy(XI[e.id])?` à ${fr(kg)} kg`:''}, garde ${pl(rs,'répétition')} en réserve.`});save();return A.go('seance')}
  if(U.g)return A.go('live');U.sp=q.sp;U.rt=null;U.goal={pl:{p:{id:'coach',n:'Coach'},co:1,...q}};A.go('demarrer')};
A.com_=k=>{U.cm=U.cm===k?null:k;if(k==='autre')U.cr=(U.cr||0)+1;snd('tick');const y=scrollY;draw();scrollTo(0,y)};

/* ---- page du coach ---- */
const lockC=(h,t)=>S.plus?h:`<div class="lockd"><div class="bl" aria-hidden="true">${h.replace(/data-a="[^"]*"/g,'tabindex="-1"').replace(/ id="[^"]*"/g,'')}</div><button type="button" class="b" data-a="plus">${I('lock',19)}${t}</button></div>`;
V.coach=()=>{const c=S.co;if(!c)return coIntro();const t=coDay(),q=t.q,a=mon0(Date.now()),sl=slots(),wd=(new Date(Date.now()).getDay()+6)%7,free=coFree(),L=LG(a),end=L.reduce((s,l)=>s+(l.sp==='gym'?0:l.s/60*(l.sp==='run'?2:1)),0),rf=new Set(L.filter(l=>l.sp==='gym').map(l=>day0(l.t))).size,tip=TIPS[hash(dK())%TIPS.length],pr=nextS();
 return hd('Mon coach',`<button type="button" class="ic" data-a="coset" aria-label="Régler mon coach">${I('gear')}</button>`)+cov(cPh(t.k,q?.sp),`<p>${maj1(df({weekday:'long',day:'numeric',month:'long'}).format(Date.now()))}</p><h2>${q?q.n:t.k==='done'?'Bien joué, repose-toi':t.pf?'En pause':'Repos'}</h2>${q?`<p>${q.d}</p>`:''}`,'edge')
 +`<section class="sec"><p>${t.why}</p>${t.risk?'<button type="button" class="b w wh" data-a="codoc">Mon médecin est d\'accord</button>':''}${t.mal?'<button type="button" class="b w wh" data-a="go:zones">Ouvrir Blessures</button>':''}
 ${q?`${free?coBody(q):lockC(coBody(q),'Voir la séance du jour')}${free?`<button type="button" class="b w" data-a="cogo">Commencer</button>${S.plus?'':'<p class="mut c">Ta première séance est offerte.</p>'}`:''}`:''}
 ${t.risk||t.pf?'':`<h3>${q?'Ça ne va pas aujourd\'hui ?':'Envie de bouger quand même ?'}</h3><div class="chips wr">${[['court','J\'ai 20 minutes'],['fat','Je suis fatigué'],['pluie','Il pleut'],['rien','Sans matériel'],['autre','Autre chose']].map(([k,n])=>`<button type="button" class="chip" data-a="com_:${k}" aria-pressed="${U.cm===k}">${n}</button>`).join('')}<button type="button" class="chip" data-a="go:zones">J'ai mal</button>${S.pg&&nextS()&&!pfOn()?'<button type="button" class="chip" data-a="pfq">Ça va durer plusieurs jours</button>':''}</div>`}</section>${pfN()}
 ${pr&&!pr.lk&&!t.risk&&!t.pg&&!t.pn&&!t.pf&&t.k!=='done'?`<section class="sec p0">${li(`sess:${pr.p.id}:${pr.w}:${pr.i}`,I('plan',24),'Ou ta séance du programme',`${esc(pr.p.n)} : ${pr.n.toLowerCase()}, ${pr.d}`)}</section>`:''}
 <section class="sec"><div class="sb"><h2>Tes repas du jour</h2>${S.plus&&!c.auto?'<button type="button" class="lk" data-a="go:repas">Toute la semaine</button>':''}</div>${c.auto?`<p>Dis ce que tu aimes et ce que tu ne manges pas. Le coach prépare ta semaine et ta liste de courses.</p><button type="button" class="b w wh" data-a="coq:3">Répondre à 2 questions</button>`:lockC(mealsH(wd,1),'Voir mes repas')}</section>
 ${coSem()||`<section class="sec"><h2>Ta semaine</h2>${lockC(`<div class="wkc">${sl.map((k,i)=>{const d=addD(a,i),x=L.filter(l=>l.t>=d&&l.t<addD(d,1)&&vrai(l));return`<button type="button" class="li ${i===wd?'now':''}" data-a="coday:${i}" ${k==='off'?'disabled':''}><small>${JR[i].slice(0,3).replace(/^./,x=>x.toUpperCase())}</small>${x.length?`<span class="spi dn">${I('ok',22)}</span>`:k==='off'?`<span class="spi of">${I('heart',20)}</span>`:spI(GY.includes(k)?'gym':k==='wa'?'walk':c.card,40)}<span class="gr"><b>${x.length?esc(title(x[0])):KN[k]}</b></span>${k==='off'||x.length?'':I('next',18)}</button>`}).join('')}</div>`,'Voir ma semaine')}</section>`}
 <section class="sec"><h2>Ta santé cette semaine</h2>${c.maj?`<div class="ob"><div class="sb"><b>Endurance, ${fr(end,0)} min sur 150</b></div>${bar(end/150,'var(--bl)')}</div><div class="ob"><div class="sb"><b>Renforcement, ${rf} jour${rf>1?'s':''} sur 2</b></div>${bar(rf/2,'var(--gym)')}</div><p class="mut sm">Les repères pour un adulte. La course compte double.</p>`:'<p>Avant 18 ans, le repère est de 60 minutes d\'activité par jour en moyenne, sport à l\'école compris.</p>'}${srcL(OMS)}</section>
 <section class="sec"><h2>Bon à savoir</h2><p class="big">${tip[0]}</p>${srcL(tip[1])}</section>
 <section class="sec"><p class="mut sm">Conseils généraux pour une personne en bonne santé, construits avec des règles écrites. Ils ne remplacent ni un médecin, ni un coach diplômé, ni un diététicien.</p></section>`};
const coIntro=()=>hd('Mon coach')+cov('plage','<h2>Ton coach de poche</h2><p>Une séance, un cardio, des repas. Chaque jour, pour toi.</p>','edge')+`<section class="sec"><ul class="oks">${['Ta séance du jour, selon ton temps, ton matériel et ta forme','Ton cardio guidé, en course, à vélo ou en marchant','Des repas avec ce que tu aimes, et la liste de courses','Des conseils santé avec leurs sources'].map(t=>`<li>${I('ok',22,'var(--lnk)')}<span>${t}</span></li>`).join('')}</ul><button type="button" class="b w" data-a="coq">Faire connaissance</button><p class="mut c">5 questions, une minute.</p></section>`;
A.coday=i=>{const k=slots()[+i],q=mkS(k,mon0(Date.now())+'-'+i,S.co.min);if(!q)return;snd('tick');sheet(`<h2>${JR[+i].replace(/^./,x=>x.toUpperCase())} : ${q.n.toLowerCase()}</h2><p class="mut">${q.d}</p>${coBody(q)}<button type="button" class="b w" data-a="cogo:${i}">La faire maintenant</button>`)};
A.codoc=()=>{S.co.doc=1;save();snd('ok');draw()};
A.coset=()=>sheet(`<h2>Régler mon coach</h2><div class="lis">${[['Mon but',BUT[S.co.but][0]],['Mon temps',`${pl(S.co.dy.length,'jour')} par semaine, ${S.co.min} min`],['Mes endroits',LIEU.filter(l=>S.co.lieu.includes(l[0])).map(l=>l[1]).join(', ')],['Ma santé',S.co.risk.length?'À surveiller':'Rien à signaler'],['Mes goûts',`${pl(S.co.like.length,'aliment')}, ${REG.find(r=>r[0]===S.co.reg)[1].toLowerCase()}`]].map(([t,s],i)=>li('coq:'+i,I(['target','clock','gym','care','food'][i],24),t,s)).join('')}</div><button type="button" class="lk c" data-a="cosan">Effacer mes réponses santé</button>`);
A.cosan=()=>{S.co.risk=[];S.co.acc=0;S.co.doc=0;S.zone=[];save();closeSheet();draw();toast('Réponses santé effacées')};

/* ---- repas ---- */
const pool=(c,f)=>{const A0=FD.filter(x=>x.c===f&&okF(x,c)),L=A0.filter(x=>c.like.includes(x.id));return L.length>=({p:3,f:2,l:3,r:2,b:1,d:1,n:1})[f]?L:[...L,...A0.filter(x=>!L.includes(x))].slice(0,Math.max(L.length,({p:5,f:4,l:6,r:4,b:2,d:2,n:2})[f]))};
let MC0=null;
function menu(){const c=S.co,ky=JSON.stringify([c.like,c.no,c.reg,c.sw,mon0(Date.now())]);if(MC0?.ky===ky)return MC0.W;const P=Object.fromEntries(['p','f','l','r','b','d','n'].map(f=>[f,pool(c,f)])),us={},s0=mon0(Date.now()),W=[];
  const pick=(f,flt,sl,av=[])=>{let L=P[f].filter(flt||(()=>1));if(!L.length)L=P[f];if(!L.length)return null;L=[...L].sort((a,b)=>(us[a.id]||0)*3+(av.includes(a.id)?5:0)+(hash(s0+sl+a.id)%100)/60-((us[b.id]||0)*3+(av.includes(b.id)?5:0)+(hash(s0+sl+b.id)%100)/60));const x=L[(c.sw[sl]||0)%L.length];us[x.id]=(us[x.id]||0)+1;return x};
  const has=(t)=>x=>x.x.includes(t),TY=['','u','s','','','','u','','g','','','u','',''];let red=0,fi=0,lp=[];
  for(let d=0;d<7;d++){const D={};D.m=[pick('b',0,d+'m1'),pick('d',0,d+'m2'),pick('r',0,d+'m3'),pick('n',x=>x.id!=='olive'&&x.id!=='avocat',d+'m4')].filter(Boolean);
    for(const[i,s]of['a','s'].entries()){const ty=TY[d*2+i],sl=d+s,cap=x=>!(x.x.includes('b')&&red>=2)&&!(x.x.includes('s')&&fi>=2),ok=x=>cap(x)&&!lp.includes(x.id),w1=x=>has(ty)(x)&&ok(x),want=ty&&!c.sw[sl]&&P.p.some(w1)?w1:P.p.some(ok)?ok:cap,p=pick('p',want,sl+'p',lp);if(p){if(p.x.includes('b'))red++;if(p.x.includes('s'))fi++;lp=[p.id,...lp].slice(0,2)}const f=pick('f',0,sl+'f',W[d-1]?.[s]?.filter(Boolean).map(x=>x.id)||[]),l=pick('l',0,sl+'l',D.a?.map(x=>x.id)||[]);D[s]=[p,f,l,i&&P.d.some(x=>x.id!=='lait'&&x.id!=='bsoja')?pick('d',x=>x.id!=='lait'&&x.id!=='bsoja',sl+'d'):pick('r',0,sl+'r')].filter(Boolean)}
    D.g=[pick('r',0,d+'g1',D.m.map(x=>x.id)),pick('n',x=>['noix','amandes','graines','cacahuete'].includes(x.id),d+'g2')].filter(Boolean);W.push(D)}
  MC0={ky,W};return W}
const lc=s=>s.charAt(0).toLowerCase()+s.slice(1),MN={m:'Matin',a:'Midi',g:'Goûter',s:'Soir'};
const mealT=(k,L)=>k==='a'||k==='s'?`${L[0].n}, ${lc(L[1]?.n||'')} et ${lc(L[2]?.n||'')}`:L.map((x,i)=>i?lc(x.n):x.n).join(', ');
function mealsH(d,short){const W=menu()[d],trn=S.pg&&getP(S.pg.id)?days(getP(S.pg.id)).includes(d):slots()[d]!=='off'&&S.co.dy.includes(d);return`<div class="lis mls">${['m','a','g','s'].map(k=>{const L=W[k];if(!L.length)return'';const b=L.map(x=>BF[x.b]&&[x,BF[x.b]]).filter(Boolean),bb=b[(d+k.charCodeAt(0))%Math.max(1,b.length)];return`<div class="ml"><small>${MN[k]}</small><div class="gr"><b>${mealT(k,L)}</b>${(k==='a'||k==='s')&&L[0].h?`<small>${L[0].n} ${L[0].h}${L[3]?`. Puis ${lc(L[3].n)}`:''}</small>`:k==='g'&&trn?'<small>1 à 2 heures avant ta séance</small>':''}${!short&&bb?`<p class="bf"><b>${bb[0].n}.</b> ${bb[1][0]}</p>`:''}</div>${k==='a'||k==='s'||!short?`<button type="button" class="ic" data-a="msw:${d}:${k}" aria-label="Changer le repas du ${MN[k].toLowerCase()}">${I('swap',21)}</button>`:''}</div>`}).join('')}</div>`}
A.msw=(d,k)=>{const s=S.co.sw,b=n=>s[n]=(s[n]||0)+1;if(k==='a'||k==='s'){b(d+k+'p');b(d+k+'l')}else if(k==='m'){b(d+'m1');b(d+'m3')}else{b(d+'g1');b(d+'g2')}s[d+k]=1;save();snd('tick');const y=scrollY;draw();scrollTo(0,y)};
V.repas=()=>{const c=S.co;if(!c||c.auto)return hd('Nutrition')+cov('bois','<h2>Des repas que tu aimes</h2>','edge')+`<section class="sec"><p>Dis au coach ce que tu aimes et ce que tu ne manges pas. Il prépare ta semaine et ta liste de courses.</p><button type="button" class="b w" data-a="${c?'coq:3':'coq'}">${c?'Répondre à 2 questions':'Faire connaissance'}</button><div class="lis">${li('go:manger',I('target',24),'Mes calories','Un repère pour un adulte')}</div></section>`;
 const d=U.md??(new Date().getDay()+6)%7,ex=[...c.no.map(k=>lc(ALG.find(a=>a[0]===k)[1]))];return hd('Mes repas')+`<section class="sec p0"><div class="dy">${['L','M','M','J','V','S','D'].map((n,i)=>`<button type="button" data-a="md:${i}" aria-pressed="${i===d}" aria-label="${JR[i]}">${n}</button>`).join('')}</div></section><section class="sec"><h2>${JR[d].replace(/^./,x=>x.toUpperCase())}</h2>${lockC(mealsH(d),'Voir mes repas')}${c.reg==='vegan'?B12:''}${ex.length?`<p class="mut sm">Sans ${ex.join(', ')}. Lis quand même les étiquettes.</p>`:''}</section>
 <section class="sec"><h2>Combien dans l'assiette ?</h2><div class="as"><svg viewBox="0 0 100 100" width="112" height="112" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="var(--soft)"/><path d="M50 50V8A42 42 0 0 0 50 92Z" fill="var(--walk)"/><path d="M50 50H92A42 42 0 0 0 50 8Z" fill="var(--gym)"/><path d="M50 50V92A42 42 0 0 0 92 50Z" fill="#e0a020"/></svg><ul><li><i style="background:var(--walk)"></i>Une moitié de légumes</li><li><i style="background:var(--gym)"></i>Un quart de protéines</li><li><i style="background:#e0a020"></i>Un quart de féculents</li></ul></div><p>Grosse séance ? Ajoute des féculents. Mange à ta faim, pas à la calorie près.</p></section>
 <section class="sec"><div class="lis">${li(S.plus?'courses':'plus',I('plan',24),'Ma liste de courses','Pour toute la semaine')}${li('coq:4',I('heart',24),'Mes goûts',`${pl(c.like.length,'aliment aimé','aliments aimés')}`)}${c.maj?li('go:manger',I('target',24),'Mes calories','Un repère, si tu en veux un'):''}</div></section>
 <section class="sec"><p class="mut sm">Idées de repas pour une personne en bonne santé, à faire relire par un diététicien avant le lancement. Maladie, grossesse ou rapport difficile à la nourriture : vois un professionnel de santé.</p>${srcL(SPF)}${srcL(EU)}</section>`};
A.md=i=>{U.md=+i;snd('tick');draw()};
/* quantités pour une personne et une portion */
const QT={p:[130,'g'],f:[70,'g'],l:[200,'g'],r:[1,''],b:[60,'g'],d:[125,'g'],n:[30,'g']},QX={oeufs:[2,''],lentilles:[60,'g secs'],poischiches:[60,'g secs'],haricots:[60,'g secs'],patates:[200,'g'],pdouce:[200,'g'],blenoir:[1,''],fraises:[125,'g'],myrtilles:[80,'g'],lait:[200,'ml'],bsoja:[200,'ml'],fromage:[30,'g'],avocat:[.5,''],salade:[80,'g'],crevettes:[130,'g'],cacahuete:[20,'g'],kiwi:[2,''],clementine:[2,'']};
const shop=()=>{const N={};menu().forEach(D=>Object.values(D).flat().forEach(x=>N[x.id]=(N[x.id]||0)+1));return FAM.map(([c,t])=>[t,Object.keys(N).filter(i=>FI[i].c===c).map(i=>{const[q,u]=QX[i]||QT[c],v=q*N[i];return[i,FI[i].n,u.startsWith('g')&&v>=1000?fr(v/1000)+' kg'+u.slice(1):u==='ml'&&v>=1000?fr(v/1000)+' l':fr(Math.ceil(v),0)+(u?' '+u:'')]})]).filter(x=>x[1].length)};
A.courses=()=>{const L=shop(),c=S.co,wk=mon0(Date.now());if(c.cw!==wk){c.cw=wk;c.chk=[];save()}sheet(`<h2>Liste de courses</h2><p class="mut">Pour toi, 7 jours. Regarde d'abord dans tes placards.</p>${L.map(([t,x])=>`<h3>${t}</h3><div class="lis crs">${x.map(([i,n,q])=>`<button type="button" class="li" data-a="crs:${i}" aria-pressed="${c.chk.includes(i)}"><span class="ckd ${c.chk.includes(i)?'on':''}">${c.chk.includes(i)?I('ok',18):''}</span><span class="gr"><b>${n}</b></span><span class="num">${q}</span></button>`).join('')}</div>`).join('')}<button type="button" class="b w wh" data-a="crsc">Copier la liste</button>`)};
A.crs=i=>{S.co.chk=tg(S.co.chk,i);save();snd('tick');const s=document.querySelector('.sh'),y=s.scrollTop;A.courses();document.querySelector('.sh').scrollTop=y};
A.crsc=()=>A.cp(shop().map(([t,x])=>t+'\n'+x.map(([,n,q])=>`- ${n}, ${q}`).join('\n')).join('\n\n'));

/* ---- cartes d'entrée ---- */
const coCard=()=>{const c=S.co,t=c&&coDay();return`<button type="button" class="cov coc" data-a="go:coach">${pic(c?cPh(t.k):'plage','',PC)}<span class="d"><small>${c?'Ton coach, aujourd\'hui':'Nouveau'}</small><b>${c?(t.q?t.q.n:t.k==='done'?'Bien joué, repose-toi':'Repos'):'Ton coach de poche'}</b><small>${c?(t.q?t.q.d:'Et tes repas du jour'):'Séance, cardio et repas, chaque jour pour toi'}</small></span></button>`};
const coLine=()=>{const c=S.co,t=c&&coDay();return`<button type="button" class="lvb" data-a="go:coach">${I(c&&t.q?t.q.sp:'heart',24)}<span class="gr"><b>${c?'Coach : '+(t.q?lc(t.q.n):t.k==='done'?'c\'est fait':'repos'):'Un coach rien que pour toi'}</b><small>${c?(t.q?t.q.d:'Regarde tes repas du jour'):'Séance, cardio et repas selon tes goûts'}</small></span>${I('next',18)}</button>`};

/* ---- gratuit ou Coach ---- */
const OFF=[['Enregistrer course, vélo, marche',1],['Carnet de muscu et 106 exercices',1],['Potes, bande et position en direct',1],['Objectifs, défis et trophées',1],['Blessures : quoi faire, quoi éviter',1],['Bilan de l\'année',1],['Séance du jour adaptée à ta forme',0,'1 offerte'],['Cardio guidé',0,'1 offert'],['Programmes et plan sur mesure',0,'1re semaine'],['Programme qui s\'adapte : fatigue, maladie, vacances',0],['Plan pour le jour de ta course',0],['Repas selon tes goûts et courses',0],['Analyses détaillées après la sortie',0]];
A.plus=()=>{snd('tick');sheet(`${cov('crete','<h2>Foulala Coach</h2><p>Ta séance, ton cardio et tes repas, chaque jour.</p>','top')}<p class="huge"><b>4,99 €</b> par mois</p><table class="cmp"><thead><tr><th></th><th>Gratuit</th><th>Coach</th></tr></thead><tbody>${OFF.map(([t,f,x])=>`<tr><td>${t}</td><td>${f?I('ok',20,'var(--okt)'):x?`<small>${x}</small>`:'<span aria-label="non">–</span>'}</td><td>${I('ok',20,'var(--lnk)')}</td></tr>`).join('')}</tbody></table><div class="foot in"><button type="button" class="b w" data-a="plusok">Essayer 7 jours gratuits</button></div><p class="mut c sm">On te prévient 2 jours avant la fin. Tu arrêtes en 2 gestes, dans Réglages. Maquette : rien n'est payé, tout se débloque pour que tu testes.</p>`)};
A.plusok=()=>{S.plus=1;save();closeSheet();snd('win');toast('Foulala Coach débloqué pour l\'essai');if(!S.co)return A.coq(0);draw()};
