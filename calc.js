/* BENisONLINE · Scientific calculator + formula lab (no eval: safe recursive-descent parser) */
(function(){
let deg=true,ans=0,hist=[];try{hist=JSON.parse(localStorage.getItem("ben-calc-hist")||"[]")}catch{}
const fact=n=>{if(n<0||n!==Math.floor(n)||n>170)throw Error("n! needs an integer 0–170");let r=1;for(let k=2;k<=n;k++)r*=k;return r};
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a),lcm=(a,b)=>Math.abs(a*b)/gcd(a,b);
const fmt=v=>{if(typeof v!=="number"||!isFinite(v))throw Error("Result is not a finite number");return Number.isInteger(v)&&Math.abs(v)<1e15?String(v):String(+v.toPrecision(12))};
function calcEval(src,vars={}){
  let i=0;const s=src.replace(/\s+/g,"").replace(/×/g,"*").replace(/÷/g,"/").replace(/π/g,"pi").replace(/√/g,"sqrt").replace(/−/g,"-").toLowerCase();
  const R=x=>deg?x*Math.PI/180:x,D=x=>deg?x*180/Math.PI:x;
  const F={sin:x=>Math.sin(R(x)),cos:x=>Math.cos(R(x)),tan:x=>Math.tan(R(x)),asin:x=>D(Math.asin(x)),acos:x=>D(Math.acos(x)),atan:x=>D(Math.atan(x)),sinh:Math.sinh,cosh:Math.cosh,tanh:Math.tanh,ln:Math.log,log:Math.log10,log2:Math.log2,sqrt:Math.sqrt,cbrt:Math.cbrt,abs:Math.abs,exp:Math.exp,floor:Math.floor,ceil:Math.ceil,round:Math.round,fact,ncr:(n,r)=>fact(n)/(fact(r)*fact(n-r)),npr:(n,r)=>fact(n)/fact(n-r),gcd,lcm,pow:Math.pow,mod:(a,b)=>a%b,max:Math.max,min:Math.min,atan2:(y,x)=>D(Math.atan2(y,x))};
  const C={pi:Math.PI,e:Math.E,phi:(1+Math.sqrt(5))/2,ans};
  const expr=()=>{let v=term();while(s[i]==="+"||s[i]==="-"){const o=s[i++];const t=term();v=o==="+"?v+t:v-t}return v};
  const term=()=>{let v=factor();for(;;){const c=s[i];if(c==="*"||c==="/"||c==="%"){i++;const t=factor();v=c==="*"?v*t:c==="/"?v/t:v%t}else if(c==="("||(c&&/[a-z0-9.]/.test(c)))v*=factor();else return v}};
  const factor=()=>{if(s[i]==="-"){i++;return -factor()}if(s[i]==="+"){i++;return factor()}let b=prim();if(s[i]==="^"){i++;b=Math.pow(b,factor())}return b};
  const prim=()=>{let v;
    if(s[i]==="("){i++;v=expr();if(s[i]!==")")throw Error("Missing )");i++}
    else{const m=/^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/.exec(s.slice(i));
      if(m){i+=m[0].length;v=parseFloat(m[0])}
      else{const n=/^[a-z][a-z0-9]*/.exec(s.slice(i));if(!n)throw Error("Unexpected "+(s[i]?"'"+s[i]+"'":"end of input"));const id=n[0];i+=id.length;
        if(s[i]==="("){i++;const a=[];if(s[i]!==")"){do{a.push(expr())}while(s[i]===","&&++i)}if(s[i]!==")")throw Error("Missing )");i++;if(!F[id])throw Error("Unknown function "+id);v=F[id](...a)}
        else if(id in vars)v=vars[id];else if(id in C)v=C[id];else throw Error("Unknown name "+id)}}
    while(s[i]==="!"){i++;v=fact(v)}return v};
  if(!s)throw Error("Empty");const out=expr();if(i<s.length)throw Error("Unexpected '"+s[i]+"'");return out;
}
const nums=v=>v.split(/[,\s;]+/).filter(Boolean).map(t=>calcEval(t));
const TOOLS={
  quad:["Quadratic  ax²+bx+c=0","a, b, c    e.g. 1, -3, 2",v=>{const[a,b,c]=nums(v),d=b*b-4*a*c;if(a===0)return "Linear: x = "+fmt(-c/b);if(d>=0)return`x₁ = ${fmt((-b+Math.sqrt(d))/(2*a))}\nx₂ = ${fmt((-b-Math.sqrt(d))/(2*a))}\nΔ = ${fmt(d)}`;return`x = ${fmt(-b/(2*a))} ± ${fmt(Math.sqrt(-d)/Math.abs(2*a))}i\nΔ = ${fmt(d)}`}],
  diff:["Derivative  f′(x₀)","f(x) ; x0    e.g. x^3+2x ; 2",v=>{const[f,p]=v.split(";"),x=calcEval(p),h=1e-5*Math.max(1,Math.abs(x)),g=t=>calcEval(f,{x:t});return`f′(${fmt(x)}) ≈ ${fmt((g(x+h)-g(x-h))/(2*h))}`}],
  int:["Definite integral  ∫f(x)dx","f(x) ; a ; b    e.g. sin(x) ; 0 ; pi",v=>{const[f,a,b]=v.split(";"),A=calcEval(a),B=calcEval(b),n=2000,h=(B-A)/n;let t=0;for(let k=0;k<=n;k++)t+=(k===0||k===n?1:k%2?4:2)*calcEval(f,{x:A+k*h});return`∫ ≈ ${fmt(t*h/3)}   (Simpson, n=${n})`}],
  root:["Solve f(x)=0  (Newton)","f(x) ; guess    e.g. x^2-2 ; 1",v=>{const[f,g0]=v.split(";");let x=calcEval(g0);const g=t=>calcEval(f,{x:t});for(let k=0;k<60;k++){const h=1e-6,d=(g(x+h)-g(x-h))/(2*h);if(!d)break;const nx=x-g(x)/d;if(Math.abs(nx-x)<1e-13){x=nx;break}x=nx}return`x ≈ ${fmt(x)}\nf(x) ≈ ${g(x).toExponential(2)}`}],
  stat:["Statistics","numbers   e.g. 4, 8, 15, 16, 23, 42",v=>{const a=nums(v).sort((p,q)=>p-q),n=a.length,m=a.reduce((p,q)=>p+q,0)/n,ss=a.reduce((p,q)=>p+(q-m)**2,0),med=n%2?a[(n-1)/2]:(a[n/2-1]+a[n/2])/2;return`n = ${n}   sum = ${fmt(m*n)}\nmean = ${fmt(m)}   median = ${fmt(med)}\nmin = ${fmt(a[0])}   max = ${fmt(a[n-1])}\nvariance (pop) = ${fmt(ss/n)}   σ = ${fmt(Math.sqrt(ss/n))}\nvariance (sample) = ${n>1?fmt(ss/(n-1)):"—"}   s = ${n>1?fmt(Math.sqrt(ss/(n-1))):"—"}`}],
  sys:["Linear system 2×2","a,b,c ; d,e,f   (ax+by=c, dx+ey=f)",v=>{const[[a,b,c],[d,e,f]]=v.split(";").map(nums),D=a*e-b*d;if(!D)return"No unique solution (det = 0)";return`x = ${fmt((c*e-b*f)/D)}\ny = ${fmt((a*f-c*d)/D)}\ndet = ${fmt(D)}`}],
  base:["Base converter","255   |   0xFF   |   0b1010",v=>{v=v.trim().toLowerCase();const n=parseInt(v.replace(/^0[xb]/,""),v.startsWith("0x")?16:v.startsWith("0b")?2:10);if(isNaN(n))throw Error("Invalid number");return`DEC ${n}\nBIN ${n.toString(2)}\nOCT ${n.toString(8)}\nHEX ${n.toString(16).toUpperCase()}`}]
};
const PAD=[["sin(","cos(","tan(","ln(","log("],["asin(","acos(","atan(","√(","^"],["7","8","9","÷","("],["4","5","6","×",")"],["1","2","3","-","!"],["0",".","pi","+","e"],["MODE","AC","⌫","ans","="]];
function build(){
  if(document.getElementById("page-calc"))return;
  const sec=document.createElement("section");sec.className="page";sec.id="page-calc";
  sec.innerHTML=`<div class="page-heading"><div><span class="eyebrow">MODULE 09 · COMPUTE</span><h1>Scientific <span>Calculator</span></h1><p>Arithmetic up to university-level math. Type an expression or use the keypad.</p></div></div>
  <div class="calc-grid"><div class="panel"><input id="calc-input" class="text-control calc-display mono" placeholder="sin(30)+2^10/ln(5)" autocomplete="off" spellcheck="false" aria-label="Expression"><div id="calc-result" class="calc-result">0</div><div id="calc-pad" class="calc-pad"></div><p class="hint">sin cos tan asin acos atan sinh cosh tanh ln log log2 sqrt cbrt abs exp floor ceil round fact ncr(n,r) npr(n,r) gcd lcm max min mod atan2 · constants pi e phi ans · operators + − × ÷ ^ % !</p></div>
  <div class="panel"><div class="panel-heading"><div><span class="eyebrow">FORMULA LAB</span><h2>University tools</h2></div></div><select id="tool-select" class="select-control"></select><textarea id="tool-input" class="text-control" rows="2" spellcheck="false"></textarea><div class="button-row"><button class="outline-button" id="tool-run">RUN</button></div><pre id="tool-output" class="hash-output"></pre>
  <div class="section-title">HISTORY <button class="text-button" id="calc-clear">CLEAR</button></div><div id="calc-history" class="calc-hist"></div></div></div>`;
  const host=document.querySelector(".app-footer");host?host.before(sec):document.querySelector(".main-area").append(sec);
  const nav=document.querySelector(".nav-list"),b=document.createElement("button");b.className="nav-item";b.dataset.page="calc";b.innerHTML="<span>∑</span>Calculator<kbd>09</kbd>";b.onclick=()=>navigate("calc");
  const st=nav.querySelector('[data-page="settings"]');st?st.before(b):nav.append(b);
  const $=s=>sec.querySelector(s),inp=$("#calc-input"),res=$("#calc-result");
  const ins=t=>{inp.setRangeText(t,inp.selectionStart,inp.selectionEnd,"end");inp.focus();preview()};
  const preview=()=>{if(!inp.value.trim()){res.textContent="0";res.classList.remove("err");return}try{res.textContent="= "+fmt(calcEval(inp.value));res.classList.remove("err")}catch(e){res.textContent=e.message;res.classList.add("err")}};
  const drawHist=()=>{$("#calc-history").innerHTML=hist.length?hist.map((h,k)=>`<div data-k="${k}"><span>${escapeHTML(h[0])}</span><b>${escapeHTML(h[1])}</b></div>`).join(""):'<div class="empty-state">No calculations yet.</div>'};
  const equals=()=>{try{const v=calcEval(inp.value),t=fmt(v);ans=v;hist.unshift([inp.value,t]);hist=hist.slice(0,30);localStorage.setItem("ben-calc-hist",JSON.stringify(hist));inp.value=t;res.textContent="= "+t;res.classList.remove("err");drawHist();playTone(620,.04)}catch(e){res.textContent=e.message;res.classList.add("err")}};
  const pad=$("#calc-pad");
  PAD.flat().forEach(k=>{const el=document.createElement("button");el.className="calc-key"+(/^\d$|^\.$/.test(k)?"":/^(AC|⌫|MODE)$/.test(k)?" ctl":k==="="?" eq":/^[÷×\-+^!()]$/.test(k)?" op":" fn");el.textContent=k==="MODE"?"DEG":k;if(k==="MODE")el.id="calc-mode";
    el.onclick=()=>{if(k==="AC"){inp.value="";preview()}else if(k==="⌫"){inp.value=inp.value.slice(0,-1);preview()}else if(k==="="){equals()}else if(k==="MODE"){deg=!deg;el.textContent=deg?"DEG":"RAD";preview()}else ins(k)};pad.append(el)});
  inp.addEventListener("input",preview);inp.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();equals()}});
  $("#calc-history").addEventListener("click",e=>{const d=e.target.closest("[data-k]");if(d){inp.value=hist[+d.dataset.k][0];preview();inp.focus()}});
  $("#calc-clear").onclick=()=>{hist=[];localStorage.removeItem("ben-calc-hist");drawHist()};
  const sel=$("#tool-select"),tin=$("#tool-input"),tout=$("#tool-output");
  sel.innerHTML=Object.entries(TOOLS).map(([k,t])=>`<option value="${k}">${t[0]}</option>`).join("");
  const ph=()=>{tin.placeholder=TOOLS[sel.value][1]};ph();sel.onchange=()=>{ph();tout.textContent=""};
  const run=()=>{try{tout.textContent=TOOLS[sel.value][2](tin.value)}catch(e){tout.textContent="Error: "+e.message}};
  $("#tool-run").onclick=run;tin.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();run()}});
  drawHist();
  const _n=navigate;navigate=function(p){_n.apply(this,arguments);if(p==="calc")setTimeout(()=>inp.focus(),120)};
  document.addEventListener("keydown",e=>{if(e.key==="9"&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))navigate("calc")});
  if(location.hash==="#calc")navigate("calc");
}
document.readyState==="loading"?document.addEventListener("DOMContentLoaded",build):build();
})();
