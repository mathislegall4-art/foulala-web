/* Inviter avec un lien : il ouvre Foulala et prépare la demande, sans code à taper. L'invité est toujours accepté à la main. */
const LIEN='https://mathislegall4-art.github.io/foulala-web/',INK='foulala-inv',nCod=c=>String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const invU=()=>`${LIEN}?p=${S.moi.code}&n=${encodeURIComponent(cNm(S.name))}`;
let INV=null;{let lu=null;try{const q=new URLSearchParams(location.search),c=nCod(q.get('p'));if(c.length===8)lu={c,n:cT(q.get('n'),24)}}catch{}
 try{const g=JSON.parse(localStorage.getItem(INK)||'null');if(lu&&!(S.invd||[]).includes(lu.c)){INV=lu;localStorage.setItem(INK,JSON.stringify(lu))}else if(g&&nCod(g.c).length===8&&!(S.invd||[]).includes(g.c))INV={c:nCod(g.c),n:cT(g.n,24)}}catch{INV=lu}
 /* iPhone : l'icône garde l'adresse de la page si aucun manifeste n'en impose une autre ; l'invitation la suit donc jusque dans l'icône */
 if(INV&&lu&&IOS&&!(matchMedia('(display-mode:standalone)').matches||navigator.standalone===true))document.querySelector('link[rel=manifest]')?.remove()}
const invN=()=>INV?.n||'Un pote',invFin=()=>{if(!INV)return;S.invd=[...(S.invd||[]),INV.c].slice(-20);INV=null;try{localStorage.removeItem(INK)}catch{}save()};
const invGo=async()=>{if(!INV||!S.moi)return;const{c}=INV,n=invN();if(c===S.moi.code)return invFin();const r=await agir('ami_demander',{p_code:c},r=>r.etat==='amis'?cNm(r.pseudo)+' est dans ta bande':`Demande envoyée à ${cNm(r.pseudo)||n}`);if(r){invFin();closeSheet();snd('win');syn(1);U.pt='potes';if(U.v==='potes')draw();else A.potes('potes')}};
A.invgo=()=>{closeSheet();if(S.moi)return invGo();A.potes('potes')};
A.invno=()=>{invFin();closeSheet()};
const invS=()=>{if(!INV||!S.on||U.g||!$('sheet').hidden)return;if(S.moi&&INV.c===S.moi.code)return invFin();if(S.moi&&!S.moi.code)return;sheet(`<h2>${esc(invN())} t'invite dans sa bande</h2><p>Vous verrez vos sorties, vos bravos et le classement de la semaine. ${S.moi?`${esc(invN())} devra accepter ta demande.`:'Il te faut un compte : ton prénom suffit, sans mail ni mot de passe.'}</p><button type="button" class="b w" data-a="invgo">${S.moi?'Rejoindre sa bande':'Continuer'}</button><button type="button" class="lk c" data-a="invno">Non merci</button>`)};
/* première page : dire qui invite */
{const v0=V.bienvenue;V.bienvenue=()=>{let h=v0();if(!INV)return h;h=h.replace('<p>Cours, roule, marche, soulève.</p>',`<p><b>${esc(invN())}</b> t'invite dans sa bande.</p>`);if(IOS&&!INST()&&!U.web)h=h.replace('<button type="button" class="lk c" data-a="web">',`<p class="mut sm c">Si Foulala te demande un code ensuite : <b>${cod(INV.c)}</b></p><button type="button" class="lk c" data-a="web">`);return h}}
{const s0=A.start;A.start=v=>{const d=S.invd;s0(v);if(d)S.invd=d;if(INV){save();A.potes('potes')}}}
{const v0=V.potes;V.potes=()=>{const h=v0();if(!INV||S.moi)return h;const n=esc(invN());return h.replace('<h2>Bougez ensemble, même chacun de son côté</h2>',`<h2>${n} t'attend dans sa bande</h2>`).replace('Ouvrir mon compte</button>',`Rejoindre ${INV.n?n:'la bande'}</button>`)}}
{const j0=A.join;A.join=async()=>{await j0();if(S.moi&&INV)await invGo()}}
A.invite=async()=>{const t=`Viens bouger avec moi sur Foulala, c'est gratuit et sans inscription compliquée : ${invU()}\n\nMon code, au cas où : ${cod(S.moi.code)}`;try{if(navigator.share)return await navigator.share({text:t})}catch(e){if(e.name==='AbortError')return}A.cp(t)};
addEventListener('load',()=>setTimeout(invS,1400));
{const c=LG0.conf[1];c.splice(c.findIndex(x=>x[0]==='La carte'),0,['Si tu envoies ton lien','Il contient ton prénom et ton code de pote. Qui a le lien peut te faire une demande, mais ne voit rien tant que tu n\'as pas accepté. Envoie-le seulement à des gens que tu connais.'])}
