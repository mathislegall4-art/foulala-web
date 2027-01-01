/* La carte de Foulala : routes épaisses, couleurs vives, vue en relief qui tourne avec toi, et ton coureur dessus.
   Moteur MapLibre, plans OpenStreetMap servis par OpenFreeMap (monde entier, gratuit, sans compte).
   Si le téléphone ne sait pas dessiner en relief ou si ce service tombe, l'ancienne carte IGN reprend toute seule. */
const GL={m:null,s:null,go:null,ko:0,style:''},OFM='https://tiles.openfreemap.org/planet';

/* ---- couleurs, jour et nuit ---- */
const GC=[{land:'#e4f3d3',city:'#ebe9f5',ind:'#e3dfee',bld:'#f7ead7',bldh:['#fff0da','#ffe0cf','#fff7ea','#ffe8b8','#f3e4ff'],water:'#7fd0fa',wat2:'#5dbbee',wood:'#a4dc8f',grass:'#c9ecae',park:'#b6e79c',sand:'#ffeab0',pitch:'#93d982',road:'#ffffff',cas:'#c6bfdc',ter:'#ffffff',sec:'#fff0b0',seca:'#e3c565',pri:'#ffd451',pria:'#dfa722',mot:'#ffab52',mota:'#d97a21',path:'#b9773a',cyc:'#2f7fe6',rail:'#b7b0c4',town:'#241c4a',txt:'#4b4468',txw:'#1f6ea3',halo:'#ffffff',adm:'#b9a9d6',me:'#ffc629'},
 {land:'#201a42',city:'#262050',ind:'#2a2452',bld:'#3b336f',bldh:['#4a4089','#54458f','#453c80','#5b4a86','#4a3f95'],water:'#173f78',wat2:'#24569a',wood:'#1c4444',grass:'#23414b',park:'#22504a',sand:'#4a4152',pitch:'#2a5e52',road:'#5a5094',cas:'#17122f',ter:'#655aa3',sec:'#7b6cb8',seca:'#17122f',pri:'#c79433',pria:'#17122f',mot:'#d97f3a',mota:'#17122f',path:'#c99a68',cyc:'#5fa3ff',rail:'#4d4580',town:'#fff6e0',txt:'#cfc6ee',txw:'#8fc3f2',halo:'#17122f',adm:'#6b5da6',me:'#ffc629'}];
const zw=(...a)=>['interpolate',['exponential',1.55],['zoom'],...a];
/* ---- style de la carte : les couches de bas en haut ---- */
function glSty(nu,tj){const C=GC[nu?1:0],S0='plan',L=[],F=(...f)=>['all',...f],cls=(...v)=>['match',['get','class'],v,true,false],line=['match',['geometry-type'],['LineString','MultiLineString'],true,false],nm=['coalesce',['get','name:fr'],['get','name:latin'],['get','name']];
 const add=(id,type,sl,o)=>L.push({id,type,source:S0,'source-layer':sl,...o});
 L.push({id:'fond',type:'background',paint:{'background-color':C.land}});
 add('sol','fill','landuse',{filter:cls('residential','suburb','neighbourhood','commercial','retail'),paint:{'fill-color':C.city}});
 add('sol2','fill','landuse',{filter:cls('industrial','railway','military'),paint:{'fill-color':C.ind}});
 add('herbe','fill','landcover',{filter:cls('grass','farmland','wetland'),paint:{'fill-color':['match',['get','class'],'farmland',C.land,C.grass]}});
 add('bois','fill','landcover',{filter:cls('wood'),paint:{'fill-color':C.wood}});
 add('sable','fill','landcover',{filter:cls('sand'),paint:{'fill-color':C.sand}});
 add('parc','fill','park',{paint:{'fill-color':C.park,'fill-opacity':.45}});
 add('stade','fill','landuse',{filter:cls('pitch','track','stadium','playground','cemetery'),paint:{'fill-color':['match',['get','class'],'cemetery',C.grass,C.pitch]}});
 add('eau','fill','water',{filter:['!=',['get','brunnel'],'tunnel'],paint:{'fill-color':C.water}});
 add('riv','line','waterway',{filter:['!=',['get','brunnel'],'tunnel'],minzoom:9,layout:{'line-cap':'round'},paint:{'line-color':C.water,'line-width':zw(9,.8,14,['match',['get','class'],'river',5,2],18,['match',['get','class'],'river',22,8])}});
 add('bat','fill','building',{minzoom:13.6,paint:{'fill-color':C.bld,'fill-opacity':['interpolate',['linear'],['zoom'],13.6,0,14.4,1]}});
 add('rail','line','transportation',{filter:F(line,cls('rail','transit')),minzoom:11,paint:{'line-color':C.rail,'line-width':zw(11,.6,16,2.4),'line-dasharray':[3,2]}});
 /* chemins, escaliers, pistes cyclables : ce qui compte quand on court */
 add('chcas','line','transportation',{filter:F(line,cls('path','track')),minzoom:14,layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':C.halo,'line-opacity':.75,'line-width':zw(14,2.4,17,6,20,13)}});
 add('ch','line','transportation',{filter:F(line,cls('path','track')),minzoom:12.5,layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':['match',['get','subclass'],'cycleway',C.cyc,C.path],'line-width':zw(12.5,.7,14,1.3,17,3,20,7),'line-dasharray':[.2,1.7]}});
 const W={r:zw(12,.4,13,1.3,15,5.5,17,17,20,95),t:zw(10,.6,13,3,15,8.5,17,23,20,125),s:zw(8,.6,11,2.2,13,4.4,15,11,17,28,20,150),p:zw(6,.7,9,2,11,3.4,13,6,15,13,17,32,20,170),m:zw(5,.8,8,2.4,11,4.6,13,7.5,15,15,17,36,20,190)};
 const R=[['r',cls('minor','service'),C.road,C.cas,12.2,['match',['get','class'],'service',.55,1]],['t',cls('tertiary'),C.ter,C.cas,10],['s',cls('secondary'),C.sec,C.seca,8],['p',cls('primary','trunk'),C.pri,C.pria,6],['m',cls('motorway'),C.mot,C.mota,5]];
 for(const[k,f,,c,z]of R)add(k+'cas','line','transportation',{filter:F(line,f,['!=',['get','brunnel'],'tunnel']),minzoom:Math.max(z,k==='r'?13:z),layout:{'line-cap':'butt','line-join':'round'},paint:{'line-color':c,'line-width':wadd(W[k],1.6)}});
 for(const[k,f,c,,z]of R)add(k,'line','transportation',{filter:F(line,f),minzoom:z,layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':c,'line-width':W[k],'line-opacity':['match',['get','brunnel'],'tunnel',.45,1]}});
 add('pieton','fill','transportation',{filter:F(['==',['geometry-type'],'Polygon'],cls('path','pedestrian')),paint:{'fill-color':C.city}});
 add('limite','line','boundary',{filter:['<=',['get','admin_level'],4],paint:{'line-color':C.adm,'line-width':zw(3,.6,10,2),'line-dasharray':[4,2],'line-opacity':.7}});
 add('bat3','fill-extrusion','building',{minzoom:14.6,layout:{visibility:'none'},paint:{'fill-extrusion-color':['match',['%',['to-number',['id'],['round',['*',10,['coalesce',['get','render_height'],6]]]],5],0,C.bldh[0],1,C.bldh[1],2,C.bldh[2],3,C.bldh[3],C.bldh[4]],'fill-extrusion-height':['interpolate',['linear'],['zoom'],14.6,0,15.4,['min',30,['*',.6,['coalesce',['get','render_height'],6]]]],'fill-extrusion-opacity':.92,'fill-extrusion-vertical-gradient':true}});
 /* textes : la police de l'appli, dessinée sur place */
 const T=(id,sl,o,size,w=700)=>add(id,'symbol',sl,{...o,layout:{'text-field':nm,'text-font':[w>650?'Archivo Bold':'Archivo Medium'],'text-size':size,'text-max-width':8,...(o.layout||{})},paint:{'text-color':C.txt,'text-halo-color':C.halo,'text-halo-width':1.8,...(o.paint||{})}});
 T('nrue','transportation_name',{filter:cls('minor','service','path','track'),minzoom:14.8,layout:{'symbol-placement':'line','text-pitch-alignment':'viewport','text-letter-spacing':.01,'symbol-spacing':320}},['interpolate',['linear'],['zoom'],15,11,18,15],500);
 T('nrue2','transportation_name',{filter:cls('tertiary','secondary','primary','trunk'),minzoom:13,layout:{'symbol-placement':'line','text-pitch-alignment':'viewport','symbol-spacing':380}},['interpolate',['linear'],['zoom'],13,11.5,18,16]);
 T('neau','water_name',{layout:{'text-letter-spacing':.06},paint:{'text-color':C.txw}},13,500);
 L.push({id:'poi',type:'symbol',source:S0,'source-layer':'poi',minzoom:14.5,filter:['match',['get','subclass'],['drinking_water','fountain','viewpoint','picnic_site'],true,false],layout:{'icon-image':['match',['get','subclass'],['drinking_water','fountain'],'eau',['toilets'],'wc','vue'],'icon-size':['interpolate',['linear'],['zoom'],14.5,.7,17,1]}});L.push({id:'poiwc',type:'symbol',source:S0,'source-layer':'poi',minzoom:16.3,filter:['==',['get','subclass'],'toilets'],layout:{'icon-image':'wc','icon-size':.85}});
 T('ncoin','place',{filter:cls('village','hamlet','suburb','quarter','neighbourhood','isolated_dwelling'),minzoom:10,maxzoom:16.5},['interpolate',['linear'],['zoom'],10,['match',['get','class'],['village','suburb'],12,10],15,['match',['get','class'],['village','suburb'],16,13]],500);
 T('nville','place',{filter:cls('town','city'),minzoom:5,maxzoom:15.5,paint:{'text-color':C.town,'text-halo-width':2.2}},['interpolate',['linear'],['zoom'],5,['match',['get','class'],'city',13,9],12,['match',['get','class'],'city',23,18]]);
 T('npays','place',{filter:cls('country','state'),maxzoom:7,paint:{'text-color':C.town}},['interpolate',['linear'],['zoom'],2,10,6,17]);
 return{version:8,name:'Foulala',light:{anchor:'viewport',color:'#ffffff',intensity:nu?.2:.26,position:[1.3,210,30]},sources:{plan:tj?{type:'vector',tiles:['fou://'+tj],minzoom:0,maxzoom:14}:{type:'raster',tiles:['fou://ign/{z}/{x}/{y}'],tileSize:256,maxzoom:18}},layers:tj?L:[L[0],{id:'ign',type:'raster',source:'plan',paint:nu?{'raster-brightness-max':.55,'raster-saturation':-.3}:{'raster-opacity':.92}}]}}
/* largeur d'un bord : la route, plus un trait de chaque côté */
const wadd=(w,k)=>[w[0],w[1],w[2],...w.slice(3).map((v,i)=>i%2?(Array.isArray(v)?v:v+k*(v>12?1.5:1)):v)];

/* ---- morceaux de carte : pris dans le téléphone d'abord, puis sur internet ---- */
let TDB=null;const tdb=()=>TDB=TDB||new Promise(r=>{try{const q=indexedDB.open('foulala-carte',1);q.onupgradeneeded=()=>{q.result.createObjectStore('t');q.result.createObjectStore('v')};q.onsuccess=()=>r(q.result);q.onerror=q.onblocked=()=>r(null)}catch{r(null)}setTimeout(()=>r(null),2500)});
const tGet=async(s,k)=>{const d=await tdb();return d?new Promise(r=>{try{const q=d.transaction(s).objectStore(s).get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>r()}catch{r()}}):undefined};
const tPut=async(s,k,v)=>{const d=await tdb();if(d)try{d.transaction(s,'readwrite').objectStore(s).put(v,k)}catch{}};
/* on garde les 1 400 morceaux les plus récents, environ 60 Mo */
const tCut=async()=>{const d=await tdb();if(d)for(const[s,n]of[['t',1400],['v',260]])try{const L=[],o=d.transaction(s,'readwrite').objectStore(s),q=o.openCursor();q.onsuccess=()=>{const c=q.result;if(c){L.push([c.value.t||0,c.key]);return c.continue()}L.sort((a,b)=>b[0]-a[0]).slice(n).forEach(x=>o.delete(x[1]))}}catch{}};
const JOUR=864e5,wtime=(p,ms)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(Error('lent')),ms))]);
/* adresse des morceaux : elle change chaque semaine, on la redemande */
const tjGet=async force=>{let o=null;try{o=JSON.parse(localStorage.getItem('foulala-plan')||'null')}catch{}if(o&&!force&&Date.now()-o.t<2*JOUR)return o.u;try{const r=await wtime(fetch(OFM),7e3),j=await r.json(),u=j.tiles?.[0];if(u&&/^https:\/\/tiles\.openfreemap\.org\//.test(u)){try{localStorage.setItem('foulala-plan',JSON.stringify({u,t:Date.now()}))}catch{}return u}}catch{}return o?.u||null};
async function tLoad(u,sig){const k=u.replace(/^.*?(\d+\/\d+\/\d+)[^/]*$/,'$1'),ign=u.startsWith('fou://ign/'),K=(ign?'i':'')+k,c=await tGet('t',K);if(c&&Date.now()-c.t<40*JOUR)return c.d;const[z,x,y]=k.split('/');
 const get=async a=>{const r=await wtime(fetch(a,{signal:sig}),15e3);if(r.status===204||r.status===404&&!ign&&GL.neuf)return new ArrayBuffer(0);if(!r.ok)throw Error(r.status);return r.arrayBuffer()};
 try{let d;try{d=await get(ign?TU(z,x,y):u.replace('fou://',''))}catch(e){if(ign||!/^(404|410)$/.test(e.message))throw e;const n=await tjGet(1);GL.neuf=1;d=await get(n.replace('{z}',z).replace('{x}',x).replace('{y}',y))}tPut('t',K,{d,t:Date.now()});return d}catch(e){if(c)return c.d;throw e}}

/* ---- mise en route : le moteur pèse 1,5 Mo, on le charge au premier besoin ---- */
const glGo=()=>GL.go=GL.go||(async()=>{try{const t=document.createElement('canvas');if(!t.getContext('webgl2'))throw Error('sans relief');
  await new Promise((r,j)=>{const s=document.createElement('script');s.src='moteur.js';s.onload=r;s.onerror=()=>j(Error('moteur'));document.head.append(s)});
  maplibregl.setWorkerUrl(new URL('moteur-w.js',location.href).href);maplibregl.setWorkerCount?.(1);maplibregl.addProtocol('fou',async(p,a)=>({data:await tLoad(p.url,a?.signal)}));
  GL.tj=await tjGet();try{await Promise.all([document.fonts.load('700 20px "Archivo Bold"'),document.fonts.load('500 20px "Archivo Medium"')])}catch{}GL.ok=1;setTimeout(tCut,2e4);return 1}catch(e){GL.ko=1;console.warn('carte simple',e?.message);return 0}})();
const glNu=()=>dark()?1:0;
/* petites images : eau, toilettes, point de vue, flèche */
const glImg=(m,e)=>{const n=e.id,D=3,s=n==='fleche'?44:26,c=document.createElement('canvas');c.width=c.height=s*D;const g=c.getContext('2d');g.scale(D,D);if(n==='fleche'){g.translate(22,22);g.beginPath();g.moveTo(0,-21.500);g.lineTo(9,-11);g.quadraticCurveTo(0,-15,-9,-11);g.closePath();g.fillStyle='#241c4a';g.fill();g.lineWidth=2;g.strokeStyle='#fff';g.lineJoin='round';g.stroke()}else{g.beginPath();g.arc(13,13,11.5,0,7);g.fillStyle='#fff';g.fill();g.beginPath();g.arc(13,13,10,0,7);g.fillStyle={eau:'#2590dc',wc:'#7a5bd0',vue:'#e0761f'}[n]||'#888';g.fill();g.fillStyle='#fff';if(n==='eau'){g.beginPath();g.moveTo(13,6.5);g.bezierCurveTo(18,12.5,18,14.5,17.6,15.6);g.arc(13,15,4.7,.1,Math.PI-.1);g.bezierCurveTo(8,14.5,8,12.5,13,6.5);g.fill()}else if(n==='wc'){g.font='800 8.500px Archivo,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('WC',13,13.6)}else{g.beginPath();g.moveTo(6.5,17.5);g.lineTo(11,9.5);g.lineTo(13.800,14);g.lineTo(15.500,11.500);g.lineTo(19.500,17.500);g.closePath();g.fill()}}if(!m.hasImage(n))m.addImage(n,g.getImageData(0,0,s*D,s*D),{pixelRatio:D})};
const glMap=(el,o={})=>{const m=new maplibregl.Map({container:el,style:glSty(glNu(),GL.tj),center:[-4.2226,47.8672],zoom:14,attributionControl:false,maxPitch:68,minZoom:1.5,maxZoom:19,fadeDuration:120,pitchWithRotate:false,dragRotate:true,touchPitch:true,pixelRatio:Math.min(2,devicePixelRatio||1),localIdeographFontFamily:'sans-serif',validateStyle:false,...o});if(m.setMissingStyleImageResolver)m.setMissingStyleImageResolver(id=>glImg(m,{id}));else m.on('styleimagemissing',e=>glImg(m,e));m.on('error',e=>{GL.err=e?.error?.message});
 /* une vue impossible (écran de taille nulle, calcul sans résultat) ferait planter le moteur et figerait la carte : on garde la vue d'avant */
 const bon=o=>{const c=o?.center;return[c?.lng??c?.[0],c?.lat??c?.[1],o?.zoom,o?.bearing,o?.pitch].every(v=>v===undefined||v===null||Number.isFinite(v))};for(const k of['jumpTo','easeTo']){const f=m[k].bind(m);m[k]=(o,...r)=>{if(bon(o))return f(o,...r);console.warn('vue refusée',k,JSON.stringify(o));return m}}
 {const f=m.resize.bind(m);m.resize=(...r)=>{const b=m.getContainer();if(b.clientWidth>1&&b.clientHeight>1)return f(...r);/* page quittée : sans ça, le moteur plantait parfois juste après */return m}}
 return m};

/* ---- du plan de l'appli (mètres autour d'un point) au zoom de la carte ---- */
const CT=2*Math.PI*R0,s2z=(s,o)=>Math.log2(s*CT*Math.cos(o[0]*RAD)/512),z2s=(z,o)=>512*2**z/CT/Math.cos(o[0]*RAD),xyll=(o,x,y)=>{const[a,b]=toLL(o,x,y);return[b,a]};
const gj=(c,p={})=>({type:'Feature',properties:p,geometry:{type:'LineString',coordinates:c.length>1?c:[]}}),pt=(c,p={})=>({type:'Feature',properties:p,geometry:{type:'Point',coordinates:c}}),fc=L=>({type:'FeatureCollection',features:L});
const pts=(t,o)=>{const L=[];for(let i=0;i<t.length;i+=2)L.push(xyll(o,t[i],t[i+1]));return L};

/* ---- la carte vivante ---- */
class Monde{constructor(h){this.el=h;const d=this.d=document.createElement('div');d.className='gl';const cr=document.createElement('button');cr.type='button';cr.className='ign os';cr.dataset.a='osm';cr.textContent=GL.tj?'© OpenStreetMap':'© IGN';h.append(d,cr);this.follow=1;this.dirty=0;this.nu=glNu();this.lib=0;
  const m=this.m=glMap(d);m.on('dragstart',e=>{if(e.originalEvent)this.lache()});const mv=e=>{if(e.originalEvent)this.lib=1},fin=e=>{if(e.originalEvent){this.lib=0;if(U.g&&U.v==='live')U.g.gz=m.getZoom()}};m.on('zoomstart',mv);m.on('zoomend',fin);m.on('rotatestart',e=>{if(e.originalEvent){this.lib=1;if(this.follow)this.lache()}});m.on('rotateend',fin);m.on('pitchstart',mv);m.on('pitchend',fin);
  m.on('style.load',()=>this.couches());
  /* le coureur : ton personnage, avec ton maillot */
  const c=this.c=document.createElement('canvas');c.className='cour';this.g=c.getContext('2d');this.mk=new maplibregl.Marker({element:c,anchor:'bottom',offset:[0,9],opacityWhenCovered:'1'})}
 lache(){if(this.follow){this.follow=0;this.onfree?.()}}
 /* nos couches, par-dessus le plan : tracé à suivre, trace, précision, bornes */
 couches(){const m=this.m,v=fc([]),src=(i,o={})=>m.getSource(i)||m.addSource(i,{type:'geojson',data:this.D?.[i]||v,...o}),ad=(l,b)=>m.getLayer(l.id)||m.addLayer(l,b),bas=GL.tj&&m.getLayer('nville')?'nrue2':undefined,rd={'line-cap':'round','line-join':'round'};
  src('prec');src('suivre');src('trace',{lineMetrics:true,tolerance:.2});src('bout');src('bornes');src('ici');
  ad({id:'prec',type:'fill',source:'prec',paint:{'fill-color':'#1f7bff','fill-opacity':.12}});
  ad({id:'suivre0',type:'line',source:'suivre',layout:rd,paint:{'line-color':glNu()?'#17122f':'#ffffff','line-width':zw(12,6,17,13),'line-opacity':.9}},bas);ad({id:'suivre',type:'line',source:'suivre',layout:rd,paint:{'line-color':glNu()?'#b7abf0':'#7565c4','line-width':zw(12,3.4,17,7),'line-dasharray':[.1,1.8]}},bas);
  for(const s of['trace','bout'])ad({id:s+'0',type:'line',source:s,layout:rd,paint:{'line-color':'#ffffff','line-width':zw(12,8,17,17)}},bas);
  ad({id:'trace',type:'line',source:'trace',layout:rd,paint:{'line-color':this.col||'#f4502f','line-width':zw(12,5,17,11)}},bas);ad({id:'bout',type:'line',source:'bout',layout:rd,paint:{'line-color':this.col||'#f4502f','line-width':zw(12,5,17,11)}},bas);
  ad({id:'ici0',type:'circle',source:'ici',paint:{'circle-radius':26,'circle-color':GC[0].me,'circle-opacity':.38,'circle-pitch-alignment':'map'}});ad({id:'ici1',type:'circle',source:'ici',paint:{'circle-radius':14,'circle-color':GC[0].me,'circle-stroke-color':'#fff','circle-stroke-width':3,'circle-pitch-alignment':'map'}});
  ad({id:'cap',type:'symbol',source:'ici',filter:['has','h'],layout:{'icon-image':'fleche','icon-rotate':['get','h'],'icon-rotation-alignment':'map','icon-pitch-alignment':'map','icon-allow-overlap':true,'icon-ignore-placement':true}});
  ad({id:'bornes0',type:'circle',source:'bornes',paint:{'circle-radius':['match',['get','k'],'km',10,8],'circle-color':['match',['get','k'],'d','#12a35f','f','#241c4a','#ffffff'],'circle-stroke-color':['match',['get','k'],'km','#241c4a','#ffffff'],'circle-stroke-width':['match',['get','k'],'km',1.6,3]}});ad({id:'bornes1',type:'symbol',source:'bornes',filter:['==',['get','k'],'km'],layout:{'text-field':['get','n'],'text-font':['Archivo Bold'],'text-size':11.5,'text-allow-overlap':true,'text-ignore-placement':true},paint:{'text-color':'#241c4a'}});
  this.pret=1;this.relief(this.v3);if(this.gr)this.grad(this.gr)}
 data(i,d){(this.D=this.D||{})[i]=d;this.m.getSource(i)?.setData(d)}
 vide(){for(const i of['prec','suivre','trace','bout','bornes','ici'])this.data(i,fc([]));this.grad(null);this.mk.remove()}
 couleur(c){this.col=c;if(this.pret)for(const l of['trace','bout'])if(this.m.getLayer(l))this.m.setPaintProperty(l,'line-color',c)}
 grad(g){this.gr=g;if(!this.pret||!this.m.getLayer('trace'))return;this.m.setPaintProperty('trace','line-gradient',g||undefined)}
 relief(on){this.v3=on;const m=this.m;if(m.getLayer?.('bat3'))m.setLayoutProperty('bat3','visibility',on?'visible':'none')}
 theme(){const n=glNu();if(n===this.nu)return;this.nu=n;this.pret=0;this.m.setStyle(glSty(n,GL.tj),{diff:false})}
 size(){const w=this.d.clientWidth,h=this.d.clientHeight;if(w&&(w!==this.w||h!==this.h)){this.w=w;this.h=h;this.m.resize()}}
 /* place prise en bas par le panneau : le coureur reste au milieu de ce qu'on voit */
 pad(b=PAN(),t=0){this.m.setPadding({top:t,bottom:b,left:0,right:0})}
 cadre(b,o,mg=44,top=96){this.size();const h=PAN(),A=xyll(o,b[0],b[3]),B=xyll(o,b[2],b[1]);this.follow=0;this.m.setPadding({top:0,bottom:0,left:0,right:0});this.m.jumpTo({bearing:0,pitch:0});this.m.fitBounds([A,B],{padding:{left:mg,right:mg,top:top+mg*.5,bottom:h+mg*.6},maxZoom:17,animate:false})}
 cour(ll,o){const c=this.c,H=86,w=o.sp==='bike'?112:84,D=Math.min(2,devicePixelRatio||1);if(c.width!==w*D){c.width=w*D;c.height=104*D;c.style.width=w+'px';c.style.height='104px'}const g=this.g;g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,w,104);perso(g,w/2,99,H,{sp:o.sp==='gym'?'run':o.sp,ph:o.ph||0,wh:(o.ph||0)*9,t:performance.now()/1e3,dir:o.dir||1,look:look(),n:bib(),run:o.run?1:0,wave:o.wave});this.mk.setLngLat(ll);if(!this.mk._map)this.mk.addTo(this.m)}}
A.osm=()=>sheet(`<h2>La carte</h2><p>${GL.tj?'Les plans viennent d\'OpenStreetMap, dessinés par des volontaires du monde entier. Ils sont servis gratuitement par OpenFreeMap, avec le format d\'OpenMapTiles.':'Fond de carte : Plan IGN, Institut national de l\'information géographique et forestière.'}</p>${GL.tj?srcU('openstreetmap.org','https://www.openstreetmap.org/copyright')+srcU('openfreemap.org','https://openfreemap.org')+srcU('openmaptiles.org','https://openmaptiles.org'):''}<p class="mut">Un chemin manque ou a changé ? Tu peux le corriger toi-même sur OpenStreetMap, il arrivera ici.</p><button type="button" class="b w" data-a="close">Compris</button>`);

/* ---- les écrans qui ont une carte ---- */
let GM=null;const glOn=()=>GL.ok&&!GL.ko;
const mapIn0=mapIn;mapIn=function(){const s=document.querySelector('[data-map]');if(!s)return;if(!glOn()){if(!GL.ko)glGo().then(ok=>{if(ok&&['demarrer','live','carte'].includes(U.v))P[U.v]()});return mapIn0()}
 if(LM?.el?.isConnected)LM.el.remove();LM=null;try{if(!GM){const h=document.createElement('div');h.className='mapx';s.prepend(h);GM=new Monde(h);GM.onfree=()=>$('loc')?.classList.add('on')}else{s.prepend(GM.el);GM.w=0;GM.theme()}GM.size();return GM}catch(e){console.warn('carte simple',e);GL.ko=1;GM=null;return mapIn0()}};
const glBtn=()=>{const l=$('loc');if(l&&!$('v3d')){const b=document.createElement('button');b.type='button';b.id='v3d';b.className='ic fl loc v3';b.dataset.a='v3d';b.style.bottom=(parseInt(l.style.bottom)||260)+($('lkb')?108:54)+'px';l.after(b)}const b=$('v3d');if(b){b.textContent=S.m3===0?'3D':'2D';b.setAttribute('aria-label',S.m3===0?'3D, vue en relief':'2D, vue à plat, nord en haut')}};
A.v3d=()=>{S.m3=S.m3===0?1:0;save();snd('tick');if(GM){GM.follow=1;$('loc')?.classList.remove('on');GM.relief(S.m3!==0);if(U.v==='demarrer')P.demarrer();else GM.cam=null}glBtn()};

/* écran Démarrer */
const PD=P.demarrer;P.demarrer=()=>{if(!glOn())return PD();if(!SPS().includes(U.sp)&&!U.goal?.pl){U.sp=SPS()[0];return draw()}if(U.sp==='gym')return;gpsOn();const g=mapIn();if(!g||g!==GM)return PD();g.vide();$('loc')?.classList.remove('on');g.pad();g.relief(S.m3!==0);glBtn();const rt=U.rt?.sp===U.sp&&MAP?.tr[U.rt.r];if(rt&&rt.free?.o)g.data('suivre',gj(pts(rt.p,rt.free.o)));sPos();gpsUi();glIci()};
const glIci=()=>{const f=GP.f;if(!GM||U.v!=='demarrer')return;if(!f)return;const ll=[f.lo,f.la],C=[];for(let i=0;i<=40;i++){const a=i/40*2*Math.PI,r=Math.min(300,f.ac);C.push([f.lo+r*Math.cos(a)/(111320*Math.cos(f.la*RAD)),f.la+r*Math.sin(a)/111200])}GM.data('prec',f.ac>12?{type:'Feature',properties:{},geometry:{type:'Polygon',coordinates:[C]}}:fc([]));GM.data('ici',pt(ll));GM.ll=ll};
const sP0=sPos;sPos=()=>{if(!GM||!glOn())return sP0();const rt=U.rt?.sp===U.sp&&MAP?.tr[U.rt.r],f=GP.f,o=f?[f.la,f.lo]:S.lp;if(rt&&rt.free?.o)return GM.cadre(rt.b,rt.free.o);if(!o)return GM.m.jumpTo({center:[2.4,46.6],zoom:4.6,pitch:0,bearing:0});GM.follow=1;const v={center:[o[1],o[0]],zoom:U.sp==='bike'?15:16,pitch:S.m3===0?0:48,bearing:0};if(GM.vu===U.sp&&f)GM.m.easeTo({...v,duration:700});else GM.m.jumpTo(v);if(f)GM.vu=U.sp;glIci()};

/* pendant la sortie : la carte avance et tourne avec toi, le coureur court */
const PL=P.live;P.live=()=>{const G=U.g;if(!glOn()||!G)return PL();const g=mapIn();if(!g||g!==GM)return PL();g.vide();GP.o=G.o;gpsOn();wlOn();g.pad();g.relief(S.m3!==0);g.couleur(SP[G.sp].c);g.follow=1;g.cam=null;g.nq=-1;glBtn();const rt=U.rt&&MAP?.tr[U.rt.r];if(rt&&rt.free?.o)g.data('suivre',gj(pts(rt.p,rt.free.o)));const p=G.k||GP.f||{x:0,y:0};DP.x=p.x;DP.y=p.y;glLive(1)};
const glFin=G=>G.k?[G.k.x,G.k.y]:G.q.length>1?G.q.slice(-2):null;
function glLive(now){const G=U.g,g=GM;if(!G||!g?.pret&&!now)return;const t=performance.now();if(!now&&t-(g.t0||0)<(g.lent||28))return;const dt=Math.min(.2,(t-(g.t0||t))/1e3);if(g.t0&&t-g.t0>400&&!document.hidden)g.lent=Math.min(180,(g.lent||28)*1.3);g.t0=t;
 const p=glFin(G)||(GP.f&&G.o?toXY(G.o,GP.f.la,GP.f.lo):null);if(!p)return;const dx=p[0]-DP.x,dy=p[1]-DP.y,far=Math.hypot(dx,dy);if(far>200||now){DP.x=p[0];DP.y=p[1]}else{const k=1-Math.exp(-dt*3.2);DP.x+=dx*k;DP.y+=dy*k}
 const q=G.q,n=q.length;if(n>=6){const a=Math.atan2(DP.y-q[n-5],DP.x-q[n-6]);if(G.hd===undefined)G.hd=a;let d=a-G.hd;d=Math.atan2(Math.sin(d),Math.cos(d));G.hd+=d*(1-Math.exp(-dt*2.2))}
 const ll=xyll(G.o,DP.x,DP.y),h=G.hd!==undefined&&G.km>.02?(G.hd/RAD+90+360)%360:null;
 if(n!==g.nq){g.nq=n;if(!g.lg||n-g.lg>40||now||n<g.lg){g.lg=n;g.data('trace',gj(pts(slim(q,1),G.o)))}g.t1=0}
 if(t-(g.t1||0)>(calme()>15e3?480:180)){g.t1=t;const a=Math.max(0,(g.lg||0)-2);g.data('bout',gj([...pts(q.slice(a),G.o),ll]));g.data('ici',pt(ll,h===null?{}:{h}))}
 /* sans fondu des noms, la carte ne se redessine pas entre deux images */g.m._fadeDuration=calme()>4e3?0:120;
 const run=G.st==='run'&&!G.ap&&!U.cd,v=G.pv?1000/G.pv:2.5;if(run)g.ph=(g.ph||0)+dt*(G.sp==='bike'?1.3:G.sp==='walk'?.95:1.36)*cl(v/({run:2.9,bike:6,walk:1.4}[G.sp]),.7,1.35);else g.ph=Math.round((g.ph||0)*2)/2;
 const br=g.m.getBearing(),dir=h===null?1:Math.sin((h-br)*RAD)<-.25?-1:g.dir||1;g.dir=h===null?1:Math.sin((h-br)*RAD)>.25?1:dir;g.cour(ll,{sp:G.sp,ph:g.ph,run,dir:g.dir});
 if(g.follow&&!g.lib){const d3=S.m3!==0,z=G.gz||(G.sp==='bike'?15.6:16.6)+(d3?.35:0),B=d3&&h!==null?h:0,C=g.cam||(g.cam={b:B,z,p:d3?56:0}),e=1-Math.exp(-dt*1.6);let db=((B-C.b+540)%360)-180;C.b+=db*(now?1:e);C.z=z;C.p+=((d3?56:0)-C.p)*(now?1:e*1.6);g.m.jumpTo({center:ll,bearing:C.b,pitch:C.p,zoom:C.z})}}
const lm0_=lmv;lmv=()=>{if(U.v==='live'&&U.g?.lk&&U.g.st==='run')return;/* écran noir : la carte se repose, la batterie aussi */if(GM&&glOn()&&U.v==='live')return glLive();lm0_()};

/* une sortie en grand : l'allure en couleurs, un rond par kilomètre */
const PK=P.carte;P.carte=()=>{if(!glOn())return PK();const g=mapIn();if(!g||g!==GM)return PK();const l=U.bl?.l.id===U.a?U.bl.l:actOf(U.a),t=MAP?.tr[l.r];g.vide();if(!t?.free?.o)return;g.relief(0);const[a,b]=span(l,t),k=kp(l),q=[],N=Math.min(1500,Math.ceil((b-a)/8)),st=[];for(let i=0;i<=N;i++){const p=ptAt(t,Math.min(t.l-.01,a+(b-a)*i/N));q.push(xyll(t.free.o,p.x,p.y))}for(let i=0;i<=80;i++)st.push(i/80,pcol(k(a+(b-a)*i/80)));g.data('trace',gj(q));g.grad(['interpolate',['linear'],['line-progress'],...st]);
 const u=l.sp==='bike'?(b>38000?10:5):b>21000?5:b>11000?2:1,B=[];for(let m=u;m*1000<b-120;m+=u)if(m*1000>=a){const p=ptAt(t,m*1000);B.push(pt(xyll(t.free.o,p.x,p.y),{k:'km',n:String(m)}))}B.push(pt(q[0],{k:'d'}),pt(q.at(-1),{k:'f'}));g.data('bornes',fc(B));g.cadre(part(t,a,b),t.free.o,42,70)};

/* boutons et événements de la carte */
const zi0=A.zi,zo0=A.zo_,lo0=A.loc;
A.zi=()=>GM&&glOn()?GM.m.zoomIn():zi0();A.zo_=()=>GM&&glOn()?GM.m.zoomOut():zo0();
A.loc=()=>{if(!GM||!glOn())return lo0();GM.follow=1;$('loc')?.classList.remove('on');snd('tick');if(U.v==='demarrer')sPos();else if(U.g){U.g.gz=0;GM.cam=null}};

/* le plan autour de toi, et le long du tracé choisi, est gardé d'avance : il reste là sans réseau. 3 Mo par jour au plus. */
const lo2t=(la,lo,z)=>{const n=2**z;return[Math.floor((lo+180)/360*n),Math.floor((1-Math.asinh(Math.tan(la*RAD))/Math.PI)/2*n)]};
const avance=async()=>{const f=GP.f;if(GL.av||!GL.tj||!f||f.ac>80||!navigator.onLine||navigator.connection?.saveData||document.hidden)return;const ici=lo2t(f.la,f.lo,14),K=ici+'|'+U.sp+(U.rt?.sp===U.sp?U.rt.r:'');if(GL.avk===K)return;GL.av=1;
 try{await new Promise(r=>setTimeout(r,2500));const L=new Set,rt=U.rt?.sp===U.sp&&MAP?.tr[U.rt.r];if(rt?.free?.o)for(const[lo,la]of pts(rt.p,rt.free.o))L.add('14/'+lo2t(la,lo,14).join('/'));
  for(const[z,r]of[[14,1],[13,1],[12,1],[14,U.sp==='bike'?3:2]]){const[x,y]=lo2t(f.la,f.lo,z);for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)L.add([z,(x+i+2**z)%2**z,y+j].join('/'))}
  let q={};try{q=JSON.parse(localStorage.getItem('foulala-av')||'{}')}catch{}if(q.j!==day0(Date.now()))q={j:day0(Date.now()),o:0};
  for(const k of L){if(q.o>3e6||!navigator.onLine||document.hidden||!['demarrer','live'].includes(U.v))break;const c=await tGet('t',k);if(c&&Date.now()-c.t<30*JOUR)continue;const[z,x,y]=k.split('/'),d=await tLoad('fou://'+GL.tj.replace('{z}',z).replace('{x}',x).replace('{y}',y));q.o+=d.byteLength}
  try{localStorage.setItem('foulala-av',JSON.stringify(q))}catch{}GL.avk=K}catch{}finally{GL.av=0}};
/* sans réseau, on rassure : la sortie n'en a pas besoin */
const resUi=()=>{const s=U.v==='demarrer'&&U.sp!=='gym'&&!navigator.onLine&&document.querySelector('.mtop');let e=$('hrl');if(!s)return void e?.remove();if(!e){e=document.createElement('p');e.id='hrl';e.className='hrl';e.setAttribute('role','status');e.textContent='Pas de réseau. Ta sortie s\'enregistre quand même.';s.after(e)}};
addEventListener('online',resUi);addEventListener('offline',resUi);
const gui1=gpsUi;gpsUi=()=>{gui1();resUi();if(GM&&U.v==='demarrer'&&GP.f){avance();glIci();const o=GP.f;if(GM.follow&&GM.vu!==U.sp&&!(U.rt?.sp===U.sp))sPos();else if(GM.follow&&!(U.rt?.sp===U.sp)&&!GM.lib&&GM.m.isMoving&&!GM.m.isMoving())GM.m.easeTo({center:[o.lo,o.la],duration:500})}};
setInterval(()=>{if(GM&&U.v==='demarrer'&&GM.ll&&GM.el.isConnected&&!document.hidden){GM.wv=((GM.wv||0)+1)%60;if(GM.wv<17||GM.wv%3===0||GM.ll!==GM.lc)GM.lc=GM.ll,GM.cour(GM.ll,{sp:U.sp,ph:0,run:0,wave:GM.wv<16})}},90);


/* ---- images fixes : vignettes, résumé d'une sortie, image à partager ---- */
const SNP=new Map(),SQ=[];let SB=0;
const snK=(o,cx,cy,s,w,h,mini)=>[o.map(v=>v.toFixed(5)),cx.toFixed(0),cy.toFixed(0),s.toFixed(5),Math.round(w),Math.round(h),glNu(),mini?1:0].join('|');
async function snRun(){if(SB)return;SB=1;while(SQ.length){const j=SQ.shift();try{const b=await tGet('v',j.k);if(b?.b){j.r(await snPut(j.k,b.b));continue}if(!await glGo()){j.r(null);continue}if(U.v==='live'){SQ.unshift(j);break}
   if(!GL.s){const d=GL.sd=document.createElement('div');d.style.cssText='position:fixed;left:-3000px;top:0;width:200px;height:200px;visibility:hidden';document.body.append(d);GL.s=glMap(d,{interactive:false,fadeDuration:0,canvasContextAttributes:{preserveDrawingBuffer:true,antialias:true},pixelRatio:2});GL.sn=glNu();await wtime(new Promise(r=>GL.s.once('load',r)),12e3)}
   const m=GL.s;if(GL.sn!==glNu()){GL.sn=glNu();m.setStyle(glSty(GL.sn,GL.tj),{diff:false});await wtime(new Promise(r=>m.once('style.load',r)),9e3)}
   const w=Math.round(j.w),h=Math.round(j.h),q=Math.max(1,w/1080*1.6,1);GL.sd.style.width=w/q+'px';GL.sd.style.height=h/q+'px';m.resize();m.setPixelRatio?.(w>700?q:2);for(const l of['nrue','nrue2','ncoin','poi','neau'])if(m.getLayer(l))m.setLayoutProperty(l,'visibility',j.mini?'none':'visible');const[lo,la]=xyll(j.o,j.cx,j.cy);m.jumpTo({center:[lo,la],zoom:s2z(j.s/q,j.o),bearing:0,pitch:0});
   const ok=await wtime(new Promise(r=>{m.once('idle',()=>r(m.areTilesLoaded()))}),14e3).catch(()=>0);const c=document.createElement('canvas'),D=w>700?1:2;c.width=w*D;c.height=h*D;c.getContext('2d').drawImage(m.getCanvas(),0,0,c.width,c.height);if(ok&&w<=700)c.toBlob(b=>b&&tPut('v',j.k,{b,t:Date.now()}),'image/webp',.86);SNP.set(j.k,c);if(SNP.size>70)SNP.delete(SNP.keys().next().value);j.r(c)}catch(e){console.warn('image de carte',e?.message);j.r(null)}}SB=0}
const snPut=async(k,b)=>{const i=await createImageBitmap(b);SNP.set(k,i);return i};
const snap=(o,cx,cy,s,w,h,mini)=>{if(!(w>1&&h>1&&s>0&&Number.isFinite(cx+cy+s)))return Promise.resolve(null);const k=snK(o,cx,cy,s,w,h,mini),j=SQ.find(j=>j.k===k);if(j)return j.p;const n={k,o,cx,cy,s,w,h,mini};n.p=new Promise(r=>n.r=r).then(c=>{if(c)refresh();return c});w>700?SQ.unshift(n):SQ.push(n);snRun();return n.p};
const base9=base;base=function(g,cx,cy,s,w,h,o={}){const O=o.free?.o;if(!O||o.lm||GL.ko)return base9(g,cx,cy,s,w,h,o);const c=SNP.get(snK(O,cx,cy,s,w,h,o.mini));if(c){g.drawImage(c,0,0,w,h);if(!o.mini){const f=w>700?22:10.5;g.save();g.font=`600 ${f}px Archivo,sans-serif`;g.textAlign='right';g.lineWidth=f*.3;g.strokeStyle='rgba(255,255,255,.8)';g.lineJoin='round';const t=GL.tj?'© OpenStreetMap':'© IGN',x=w-f*.7,y=h-f*.7;g.strokeText(t,x,y);g.fillStyle='#4b4468';g.fillText(t,x,y);g.restore()}return[]}
 g.fillStyle=GC[glNu()].land;g.fillRect(0,0,w,h);return[snap(O,cx,cy,s,w,h,o.mini)]};
/* la première carte est prête avant qu'on la demande */
setTimeout(()=>{if(S.on&&!document.hidden)glGo()},4e3);
