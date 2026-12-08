/* BENisONLINE · hacker-green visual effects */
(function(){
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
let on=localStorage.getItem("ben-fx")!=="off"&&!reduce;
const mk=(tag,cls,id)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(id)e.id=id;return e};
const cv=mk("canvas","","matrix-rain"),ctx=cv.getContext("2d");document.body.prepend(cv);
const scan=mk("div","scanlines");scan.setAttribute("aria-hidden","true");document.body.append(scan);
const chars="アカサタナハマヤラワ0123456789ABCDEF<>/\\{}[]#$%&*+=".split(""),fs=16;let cols=0,drops=[],last=0;
const size=()=>{cv.width=innerWidth;cv.height=innerHeight;cols=Math.ceil(cv.width/fs);drops=Array.from({length:cols},()=>Math.random()*-40)};size();addEventListener("resize",size);
const frame=t=>{requestAnimationFrame(frame);if(!on||document.hidden||t-last<55)return;last=t;
  ctx.fillStyle="rgba(8,13,10,.13)";ctx.fillRect(0,0,cv.width,cv.height);ctx.font=fs+"px 'DM Mono',monospace";
  for(let i=0;i<cols;i++){const y=drops[i]*fs;ctx.fillStyle=Math.random()>.975?"#d8ffe6":"#39ff85";ctx.fillText(chars[Math.random()*chars.length|0],i*fs,y);if(y>cv.height&&Math.random()>.975)drops[i]=0;drops[i]++}};
requestAnimationFrame(frame);
const setFx=v=>{on=v&&!reduce;document.body.classList.toggle("fx-off",!v);localStorage.setItem("ben-fx",v?"on":"off");if(!on)ctx.clearRect(0,0,cv.width,cv.height)};
document.body.classList.toggle("fx-off",!on);
// bottom HUD ticker
const hud=mk("div","hud-ticker");hud.innerHTML='<span class="hud-live"><i></i><b id="hud-clock">--:--:--</b></span><div class="hud-track"><span>SYSTEM OPERATIONAL &nbsp;//&nbsp; BENisONLINE COMMAND CENTER &nbsp;//&nbsp; ACCESS GRANTED &nbsp;//&nbsp; WELCOME, OPERATOR &nbsp;//&nbsp; ALL MODULES ONLINE &nbsp;//&nbsp; KEYS 1–9 SWITCH MODULES &nbsp;//&nbsp; </span><span aria-hidden="true">SYSTEM OPERATIONAL &nbsp;//&nbsp; BENisONLINE COMMAND CENTER &nbsp;//&nbsp; ACCESS GRANTED &nbsp;//&nbsp; WELCOME, OPERATOR &nbsp;//&nbsp; ALL MODULES ONLINE &nbsp;//&nbsp; KEYS 1–9 SWITCH MODULES &nbsp;//&nbsp; </span></div>';
document.body.append(hud);setInterval(()=>{const c=document.getElementById("hud-clock");if(c)c.textContent=fmtTime(state.timezone)},1000);
// text "decrypt" effect on page titles
const G="01#$%&*<>/\\|{}[]";
function scramble(root){if(root._t)clearInterval(root._t);const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[];while(w.nextNode())nodes.push(w.currentNode);
  const orig=nodes.map(n=>n.nodeValue);let f=0;root._t=setInterval(()=>{f++;nodes.forEach((n,i)=>{n.nodeValue=orig[i].replace(/\S/g,(c,k)=>k<f*1.3?c:G[Math.random()*G.length|0])});if(f>28){clearInterval(root._t);nodes.forEach((n,i)=>n.nodeValue=orig[i])}},35)}
const _nav=navigate;navigate=function(){_nav.apply(this,arguments);const h=document.querySelector(".page.active .page-heading h1");if(h&&on)scramble(h)};
// settings toggle
const panel=document.querySelector(".settings-panel");
if(panel){const row=mk("div","setting-row");row.innerHTML='<div><strong>Matrix rain &amp; scanlines</strong><small>Animated hacker background effects (auto-off with reduced motion)</small></div><label class="switch"><input type="checkbox" id="settings-fx"><span></span></label>';panel.append(row);
  const cb=row.querySelector("input");cb.checked=!document.body.classList.contains("fx-off");cb.addEventListener("change",()=>setFx(cb.checked))}
})();
