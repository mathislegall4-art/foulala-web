/* Sons courts et discrets, fabriqués ici, et la voix de chaque kilomètre */
let AC,MX,RV,NB;
function ac(){if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
   const c=AC.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=4;c.attack.value=.003;c.release.value=.16;MX=AC.createGain();MX.gain.value=.95;MX.connect(c).connect(AC.destination);
   NB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
   const n=AC.sampleRate*1.5|0,ir=AC.createBuffer(2,n,AC.sampleRate);for(let ch=0;ch<2;ch++){const q=ir.getChannelData(ch);for(let i=0;i<n;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.2)}RV=AC.createConvolver();RV.buffer=ir;const g=AC.createGain();g.gain.value=.34;RV.connect(g).connect(MX)}
  if(AC.state==='suspended')AC.resume?.();return AC}
/* note : fréquence, départ, durée, volume, {type, glisse, réverb, filtre, attaque} */
function nt(f,at,l,v,o={}){const t=AC.currentTime+at,s=AC.createOscillator(),g=AC.createGain();s.type=o.w||'sine';s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,t+(o.gl||l));if(o.dt)s.detune.value=o.dt;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(o.a||.003));g.gain.exponentialRampToValueAtTime(.0004,t+l);let n=s;if(o.lp){const q=AC.createBiquadFilter();q.type='lowpass';q.frequency.setValueAtTime(o.lp,t);if(o.lpt)q.frequency.exponentialRampToValueAtTime(o.lpt,t+l);n.connect(q);n=q}n.connect(g);g.connect(MX);if(o.r){const r=AC.createGain();r.gain.value=o.r;g.connect(r).connect(RV)}s.start(t);s.stop(t+l+.03)}
/* souffle filtré : clics, air, chocs */
function ns(at,l,v,f,o={}){const t=AC.currentTime+at,s=AC.createBufferSource(),q=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;s.loop=true;q.type=o.ty||'bandpass';q.frequency.setValueAtTime(f,t);if(o.to)q.frequency.exponentialRampToValueAtTime(o.to,t+l);q.Q.value=o.q||1.2;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(o.a||.002));g.gain.exponentialRampToValueAtTime(.0004,t+l);s.connect(q).connect(g);g.connect(MX);if(o.r){const r=AC.createGain();r.gain.value=o.r;g.connect(r).connect(RV)}s.start(t,Math.random());s.stop(t+l+.03)}
const bell=(f,at,v,l=.7,r=.5)=>{nt(f,at,l,v,{r});nt(f*2.76,at,l*.5,v*.32,{r});nt(f*5.4,at,l*.22,v*.16,{r})};
const SN={
 press(){nt(260,0,.055,.34,{to:170,w:'triangle'});ns(0,.014,.30,3200,{q:.7})},
 tick(){nt(720,0,.045,.24,{to:860,w:'triangle'});ns(0,.010,.12,5200)},
 ok(){bell(784,0,.20,.35,.3);bell(1175,.08,.20,.5,.4)},
 like(){nt(620,0,.10,.32,{to:930,w:'triangle'});nt(1240,.06,.18,.18,{r:.3})},
 no(){nt(196,0,.12,.30,{w:'triangle'});nt(165,.09,.18,.28,{w:'triangle'})},
 go(){for(const t of[0,.6,1.2])nt(520,t,.14,.40,{w:'triangle',r:.2});nt(1040,1.8,.45,.44,{w:'triangle',r:.4})},
 win(){[[659,0],[784,.11],[1047,.22]].forEach(([f,t])=>bell(f,t,.24,.7,.5));bell(1319,.36,.18,1,.6)}};
function snd(k){if(!S.snd)return;try{ac();SN[k]?.()}catch{}}
function say(t){if(!S.vox)return;try{const u=new SpeechSynthesisUtterance(t);u.lang='fr-FR';u.rate=1.03;const v=speechSynthesis.getVoices().find(v=>/^fr/i.test(v.lang));if(v)u.voice=v;speechSynthesis.cancel();speechSynthesis.speak(u)}catch{}}
document.addEventListener('pointerdown',e=>{const b=e.target.closest?.('button,label.b,label.phl');if(b&&!b.disabled)snd('press')},{passive:true});
document.addEventListener('click',()=>{if(S.snd&&(!AC||AC.state!=='running'))try{ac()}catch{}},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)AC?.suspend?.();else AC?.resume?.()});
