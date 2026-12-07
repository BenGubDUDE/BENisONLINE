const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const DEFAULT_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Bangkok";
const state = { timezone: localStorage.getItem("ben-zone") || DEFAULT_ZONE, theme: localStorage.getItem("ben-theme") || "dark", sound: localStorage.getItem("ben-sound") === "true", boot: localStorage.getItem("ben-boot") !== "false", history: [], historyIndex: 0, notifications: [] };

function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function fmtTime(zone){try{return new Intl.DateTimeFormat(undefined,{timeZone:zone,hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false}).format(new Date())}catch{return "--:--:--"}}
function fmtDate(zone){try{return new Intl.DateTimeFormat(undefined,{timeZone:zone,weekday:"long",year:"numeric",month:"long",day:"numeric"}).format(new Date())}catch{return "Date unavailable"}}
function zoneOffset(zone){try{return new Intl.DateTimeFormat("en-US",{timeZone:zone,timeZoneName:"short"}).formatToParts(new Date()).find(x=>x.type==="timeZoneName")?.value || ""}catch{return ""}}
function tick(){
  const t=fmtTime(state.timezone), d=fmtDate(state.timezone);
  ["#top-time","#hero-time","#world-clock","#time-page-clock"].forEach(s=>{const el=$(s);if(el)el.textContent=t});
  ["#world-date","#time-page-date","#date-label"].forEach(s=>{const el=$(s);if(el)el.textContent=d});
  $("#day-label").textContent=new Intl.DateTimeFormat(undefined,{timeZone:state.timezone,weekday:"long"}).format(new Date()).toUpperCase();
  $("#top-zone").textContent=zoneOffset(state.timezone).toUpperCase();
  $("#hero-zone").textContent=state.timezone;
  $("#world-timezone").textContent=state.timezone.toUpperCase();
  renderWorldClocks();
}
function renderWorldClocks(){
  const zones=[["Bangkok","Asia/Bangkok"],["Tokyo","Asia/Tokyo"],["London","Europe/London"],["New York","America/New_York"],["Los Angeles","America/Los_Angeles"],["Paris","Europe/Paris"],["Seoul","Asia/Seoul"],["Sydney","Australia/Sydney"]];
  const grid=$("#world-time-grid"); if(!grid)return;
  grid.innerHTML=zones.map(([name,zone])=>`<article class="world-time-card"><small>${name.toUpperCase()} · ${zoneOffset(zone)}</small><strong>${fmtTime(zone)}</strong><span>${fmtDate(zone)}</span></article>`).join("");
}
function setZone(zone){state.timezone=zone;localStorage.setItem("ben-zone",zone);$("#timezone-select").value=zone;$("#timezone-select-2").value=zone;tick();toast("Time zone changed to "+zone);playTone(520,.045)}
function setTheme(theme){state.theme=theme;document.body.classList.toggle("light",theme==="light");localStorage.setItem("ben-theme",theme);$("#theme-toggle").textContent=theme==="light"?"☀":"☾";$("#settings-theme").value=theme;toast("Theme set to "+theme);playTone(440,.04)}
function playTone(freq=540,duration=.05){if(!state.sound)return;try{const ctx=new (window.AudioContext||window.webkitAudioContext)();const osc=ctx.createOscillator(),gain=ctx.createGain();osc.frequency.value=freq;osc.type="sine";gain.gain.setValueAtTime(.035,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+duration);osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+duration);osc.onended=()=>ctx.close()}catch{}}
function toast(message){const el=document.createElement("div");el.className="toast";el.textContent=message;$("#toast-region").append(el);setTimeout(()=>el.remove(),3000)}
function addNotification(title,message){state.notifications.unshift({title,message,time:new Date()});renderNotifications();$("#notification-drawer").classList.add("open");playTone(700,.07)}
function renderNotifications(){const list=$("#notification-list");list.innerHTML=state.notifications.length?state.notifications.map(n=>`<div class="notification-item"><strong>${escapeHTML(n.title)}</strong><p>${escapeHTML(n.message)}</p><small>${n.time.toLocaleTimeString()}</small></div>`).join(""):'<div class="empty-state">No notifications yet.</div>';$("#notification-count").textContent=state.notifications.length}
function navigate(page){const target=$("#page-"+page);if(!target)return;$$(".page").forEach(p=>p.classList.toggle("active",p===target));$$(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===page));$("#page-crumb").textContent=page.replace("-"," ").toUpperCase();history.replaceState(null,"","#"+page);window.scrollTo({top:0,behavior:"smooth"});playTone(420,.035)}
function safeCommand(raw, output){
  const input=raw.trim();if(!input)return;state.history.push(input);state.historyIndex=state.history.length;
  const parts=input.split(/\s+/),cmd=parts[0].toLowerCase(),arg=parts.slice(1).join(" ").toLowerCase();
  const line=document.createElement("div");line.innerHTML=`<span class="green-text">operator@benos:~$</span> ${escapeHTML(input)}`;output.append(line);
  const write=(s,cls="")=>{const d=document.createElement("div");if(cls)d.className=cls;d.textContent=s;output.append(d)};
  switch(cmd){
    case "help": write("AVAILABLE COMMANDS","terminal-muted");write("help                 Show this command list");write("time                 Display selected local time");write("zone [IANA zone]     Change timezone");write("status               Show application status");write("weather              Open weather module");write("youtube              Open YouTube Studio");write("map                  Open Global Map");write("compass              Open Navigation");write("open [module]        Navigate to a module");write("theme [dark|light]   Change appearance");write("notify               Create a test notification");write("clear                Clear this terminal");write("about                About BENisONLINE");break;
    case "time":write(fmtTime(state.timezone)+" · "+state.timezone,"green-text");write(fmtDate(state.timezone));break;
    case "zone":if(arg){try{new Intl.DateTimeFormat("en",{timeZone:arg});setZone(arg);write("Timezone changed: "+arg,"green-text")}catch{write("Unknown IANA timezone. Example: Asia/Bangkok","terminal-muted")}}else write("Current timezone: "+state.timezone);break;
    case "status":write("INTERFACE: OPERATIONAL");write("NETWORK: "+(navigator.onLine?"ONLINE":"OFFLINE"));write("WEATHER API: NOT CONFIGURED");write("YOUTUBE API: NOT CONFIGURED");write("TERMINAL: SAFE BROWSER SIMULATOR");break;
    case "weather":case "youtube":case "map":case "compass":case "utilities":case "settings":case "monitor":case "time":navigate(cmd==="compass"?"navigation":cmd);write("Opened "+cmd+" module.","green-text");break;
    case "open":if(["overview","time","weather","youtube","map","navigation","compass","monitor","terminal","utilities","settings"].includes(arg)){navigate(arg==="compass"?"navigation":arg);write("Module opened: "+arg,"green-text")}else write("Unknown module. Type help for supported modules.","terminal-muted");break;
    case "theme":if(["dark","light"].includes(arg)){setTheme(arg);write("Theme changed to "+arg,"green-text")}else write("Usage: theme dark | theme light","terminal-muted");break;
    case "notify":addNotification("Terminal notification","Test notification generated by BENisONLINE.");write("Notification created.","green-text");break;
    case "clear":output.innerHTML="";return;
    case "about":write("BENisONLINE — Personal Command Center");write("Version 1.0.0 · Built for BEN_GUB");write("Static web application designed for GitHub Pages.");break;
    default:write("Command not found: "+cmd+". Type help.","terminal-muted");
  }
  output.scrollTop=output.scrollHeight;
}
function bindTerminal(formId,inputId,outputId){const form=$(formId),input=$(inputId),out=$(outputId);form.addEventListener("submit",e=>{e.preventDefault();safeCommand(input.value,out);input.value="";});input.addEventListener("keydown",e=>{if(e.key==="ArrowUp"){e.preventDefault();state.historyIndex=Math.max(0,state.historyIndex-1);input.value=state.history[state.historyIndex]||""}if(e.key==="ArrowDown"){e.preventDefault();state.historyIndex=Math.min(state.history.length,state.historyIndex+1);input.value=state.history[state.historyIndex]||""}})}
function startup(){
 const screen=$("#boot-screen"),shell=$("#app-shell");
 if(!state.boot){screen.remove();shell.classList.add("ready");return}
 const progress=$("#boot-progress"),status=$("#boot-status");const messages=["INITIALIZING PERSONAL COMMAND CENTER...","LOADING INTERFACE MODULES...","CHECKING LOCAL SERVICES...","SYSTEM READY."];
 let p=0;const timer=setInterval(()=>{p=Math.min(100,p+4);progress.style.width=p+"%";status.textContent=messages[Math.min(3,Math.floor(p/26))];if(p>=100){clearInterval(timer);setTimeout(()=>{screen.classList.add("done");shell.classList.add("ready");setTimeout(()=>screen.remove(),600)},250)}},35);
}
function init(){
 startup();setTheme(state.theme);$("#settings-sound").checked=state.sound;$("#settings-boot").checked=state.boot;$("#sound-toggle").textContent=state.sound?"♫":"♩";
 $("#timezone-select").value=state.timezone;$("#timezone-select-2").value=state.timezone;tick();setInterval(tick,1000);$("#footer-year").textContent=new Date().getFullYear();
 $$("[data-page]").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.page)));$$("[data-open]").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.open)));
 $("#timezone-select").addEventListener("change",e=>setZone(e.target.value));$("#timezone-select-2").addEventListener("change",e=>setZone(e.target.value));
 $("#theme-toggle").addEventListener("click",()=>setTheme(state.theme==="dark"?"light":"dark"));
 $("#settings-theme").addEventListener("change",e=>setTheme(e.target.value));
 $("#sound-toggle").addEventListener("click",()=>{state.sound=!state.sound;localStorage.setItem("ben-sound",state.sound);$("#settings-sound").checked=state.sound;$("#sound-toggle").textContent=state.sound?"♫":"♩";toast("Sound "+(state.sound?"enabled":"disabled"));if(state.sound)playTone()});
 $("#settings-sound").addEventListener("change",e=>{state.sound=e.target.checked;localStorage.setItem("ben-sound",state.sound);$("#sound-toggle").textContent=state.sound?"♫":"♩";if(state.sound)playTone()});
 $("#settings-boot").addEventListener("change",e=>{state.boot=e.target.checked;localStorage.setItem("ben-boot",state.boot);toast("Boot animation preference saved")});
 $("#notification-toggle").addEventListener("click",()=>$("#notification-drawer").classList.toggle("open"));$("#close-notifications").addEventListener("click",()=>$("#notification-drawer").classList.remove("open"));$("#clear-notifications").addEventListener("click",()=>{state.notifications=[];renderNotifications()});renderNotifications();
 bindTerminal("#mini-terminal-form","#mini-terminal-input","#mini-output");bindTerminal("#full-terminal-form","#full-terminal-input","#full-output");
 $("#clear-terminal").addEventListener("click",()=>{$("#full-output").innerHTML="";toast("Terminal cleared")});
 $("#reset-settings").addEventListener("click",()=>{localStorage.removeItem("ben-theme");localStorage.removeItem("ben-sound");localStorage.removeItem("ben-boot");state.sound=false;state.boot=true;setTheme("dark");$("#settings-sound").checked=false;$("#settings-boot").checked=true;$("#sound-toggle").textContent="♩";toast("Preferences restored")});
 $("#location-button").addEventListener("click",()=>{const result=$("#location-result");if(!navigator.geolocation){result.textContent="Geolocation is not supported by this browser.";return}result.textContent="Waiting for permission...";navigator.geolocation.getCurrentPosition(pos=>{result.textContent=`Latitude ${pos.coords.latitude.toFixed(5)} · Longitude ${pos.coords.longitude.toFixed(5)} · Accuracy ${Math.round(pos.coords.accuracy)}m`;},err=>{result.textContent=err.message;},{enableHighAccuracy:true,timeout:10000})});
 $("#network-state").textContent=navigator.onLine?"ONLINE":"OFFLINE";$("#browser-language").textContent=navigator.language||"—";$("#browser-platform").textContent=navigator.platform||"—";
 const updateScreen=()=>$("#screen-size").textContent=window.innerWidth+" × "+window.innerHeight;updateScreen();window.addEventListener("resize",updateScreen);window.addEventListener("online",()=>{$("#network-state").textContent="ONLINE";addNotification("Network restored","Browser reports an online connection.")});window.addEventListener("offline",()=>{$("#network-state").textContent="OFFLINE";addNotification("Network unavailable","Some features may not be available.")});
 try{localStorage.setItem("ben-test","1");localStorage.removeItem("ben-test");$("#storage-state").textContent="AVAILABLE"}catch{$("#storage-state").textContent="UNAVAILABLE"}
 if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").then(()=>$("#sw-state").textContent="REGISTERED").catch(()=>$("#sw-state").textContent="UNAVAILABLE");else $("#sw-state").textContent="REQUIRES HTTPS";
 $("#base64-encode").addEventListener("click",()=>{try{$("#encode-output").value=btoa(unescape(encodeURIComponent($("#encode-input").value)))}catch{$("#encode-output").value="Unable to encode input"}});
 $("#base64-decode").addEventListener("click",()=>{try{$("#encode-output").value=decodeURIComponent(escape(atob($("#encode-input").value.trim())))}catch{$("#encode-output").value="Invalid Base64 input"}});
 $("#hash-button").addEventListener("click",async()=>{if(!crypto.subtle){$("#hash-output").textContent="Web Crypto requires HTTPS or localhost.";return}const data=new TextEncoder().encode($("#hash-input").value);const hash=await crypto.subtle.digest("SHA-256",data);$("#hash-output").textContent=[...new Uint8Array(hash)].map(b=>b.toString(16).padStart(2,"0")).join("")});
 $("#password-button").addEventListener("click",()=>{const len=Math.max(8,Math.min(64,Number($("#password-length").value)||20));const chars="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*+-_";const bytes=new Uint32Array(len);crypto.getRandomValues(bytes);$("#password-output").textContent=[...bytes].map(n=>chars[n%chars.length]).join("")});
 $("#qr-button").addEventListener("click",()=>{const text=$("#qr-text").value.trim(),result=$("#qr-result");result.innerHTML="";if(!text){toast("Enter text or a URL first");return}const img=document.createElement("img");img.alt="QR code";img.src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data="+encodeURIComponent(text);result.append(img);const note=document.createElement("small");note.className="hint";note.textContent="QR generation uses an external service; do not encode sensitive information.";result.append(note)});
 const hash=location.hash.slice(1);if(hash&&$("#page-"+hash))navigate(hash);
}
document.addEventListener("DOMContentLoaded",init);

function directionName(deg) {
  const dirs = [
    "N", "NE", "E", "SE",
    "S", "SW", "W", "NW"
  ];
  return dirs[Math.round(deg / 45) % 8];
}

async function startCompass() {
  const heading = document.querySelector("#compass-heading");
  const direction = document.querySelector("#compass-direction");

  if (!window.DeviceOrientationEvent) {
    heading.textContent = "SENSOR UNAVAILABLE";
    return;
  }

  if (typeof DeviceOrientationEvent.requestPermission === "function") {
    const permission =
      await DeviceOrientationEvent.requestPermission(true);

    if (permission !== "granted") {
      heading.textContent = "PERMISSION DENIED";
      return;
    }
  }

  window.addEventListener("deviceorientation", event => {
    let deg = event.webkitCompassHeading;

    if (deg == null && event.absolute && event.alpha != null) {
      deg = (360 - event.alpha) % 360;
    }

    if (deg == null) {
      heading.textContent = "COMPASS UNAVAILABLE";
      return;
    }

    deg = Math.round(deg);

    heading.textContent = `HEADING: ${deg}°`;
    direction.textContent =
      `DIRECTION: ${directionName(deg)}`;

    document.querySelector(".compass-ring").style.transform =
      `rotate(${-deg}deg)`;
  });
}

document.querySelector("#start-compass")
  .addEventListener("click", startCompass);

let globalMap;

function initGlobalMap() {
  if (globalMap) return;

  globalMap = L.map("global-map").setView(
    [15, 101],
    5
  );

  L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap contributors"
    }
  ).addTo(globalMap);

  L.marker([15, 101])
    .addTo(globalMap)
    .bindPopup("BENisONLINE");
}

document.querySelector('[data-page="map"]')
  .addEventListener("click", () => {
    setTimeout(() => {
      initGlobalMap();
      globalMap.invalidateSize();
    }, 100);
  });

document.querySelector("#map-my-location")
  .addEventListener("click", () => {
    navigator.geolocation.getCurrentPosition(
      position => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        globalMap.setView([lat, lon], 15);

        L.marker([lat, lon])
          .addTo(globalMap)
          .bindPopup("Your current location")
          .openPopup();
      },
      error => alert(error.message),
      { enableHighAccuracy: true }
    );
  });
