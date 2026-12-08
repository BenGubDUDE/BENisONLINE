const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const DEFAULT_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Bangkok";
const state = { timezone: localStorage.getItem("ben-zone") || DEFAULT_ZONE, theme: localStorage.getItem("ben-theme") || "dark", sound: localStorage.getItem("ben-sound") === "true", boot: localStorage.getItem("ben-boot") !== "false", history: [], historyIndex: 0, notifications: [] };

function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function fmtTime(zone){try{return new Intl.DateTimeFormat("en-GB",{timeZone:zone,hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}).format(new Date())}catch{return "--:--:--"}}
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
  if($("#page-time").classList.contains("active"))renderWorldClocks();
}
function renderWorldClocks(){
  const zones=[["Bangkok","Asia/Bangkok"],["Tokyo","Asia/Tokyo"],["London","Europe/London"],["New York","America/New_York"],["Los Angeles","America/Los_Angeles"],["Paris","Europe/Paris"],["Seoul","Asia/Seoul"],["Sydney","Australia/Sydney"]];
  const grid=$("#world-time-grid"); if(!grid)return;
  grid.innerHTML=zones.map(([name,zone])=>`<article class="world-time-card"><small>${name.toUpperCase()} · ${zoneOffset(zone)}</small><strong>${fmtTime(zone)}</strong><span>${fmtDate(zone)}</span></article>`).join("");
}
function setZone(zone){state.timezone=zone;localStorage.setItem("ben-zone",zone);$("#timezone-select").value=zone;$("#timezone-select-2").value=zone;tick();toast("Time zone changed to "+zone);playTone(520,.045)}
function setTheme(theme,silent){state.theme=theme;document.body.classList.toggle("light",theme==="light");localStorage.setItem("ben-theme",theme);$("#theme-toggle").textContent=theme==="light"?"☀":"☾";$("#settings-theme").value=theme;if(!silent){toast("Theme set to "+theme);playTone(440,.04)}document.querySelector('meta[name="theme-color"]').content=theme==="light"?"#f0f4f1":"#080d0a"}
function playTone(freq=540,duration=.05){if(!state.sound)return;try{const ctx=new (window.AudioContext||window.webkitAudioContext)();const osc=ctx.createOscillator(),gain=ctx.createGain();osc.frequency.value=freq;osc.type="sine";gain.gain.setValueAtTime(.035,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+duration);osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+duration);osc.onended=()=>ctx.close()}catch{}}
function toast(message){const el=document.createElement("div");el.className="toast";el.textContent=message;$("#toast-region").append(el);setTimeout(()=>el.remove(),3000)}
function addNotification(title,message,open=true){state.notifications.unshift({title,message,time:new Date()});renderNotifications();if(open)$("#notification-drawer").classList.add("open");else toast(title);playTone(700,.07)}
function renderNotifications(){const list=$("#notification-list");list.innerHTML=state.notifications.length?state.notifications.map(n=>`<div class="notification-item"><strong>${escapeHTML(n.title)}</strong><p>${escapeHTML(n.message)}</p><small>${n.time.toLocaleTimeString()}</small></div>`).join(""):'<div class="empty-state">No notifications yet.</div>';$("#notification-count").textContent=state.notifications.length}
function navigate(page){
  const target=$("#page-"+page); if(!target)return;
  $$(".page").forEach(p=>p.classList.toggle("active",p===target));
  $$(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
  $("#page-crumb").textContent=page.replace("-"," ").toUpperCase();
  history.replaceState(null,"","#"+page);
  window.scrollTo({top:0,behavior:"smooth"});
  if(page==="time")renderWorldClocks();
  if(page==="map") setTimeout(()=>{initGlobalMap(); if(globalMap)globalMap.invalidateSize();},120);
  playTone(420,.035);
}
function safeCommand(raw, output){
  const input=raw.trim();if(!input)return;state.history.push(input);state.historyIndex=state.history.length;
  const parts=input.split(/\s+/),cmd=parts[0].toLowerCase(),arg=parts.slice(1).join(" ").toLowerCase();
  const line=document.createElement("div");line.innerHTML=`<span class="green-text">operator@benos:~$</span> ${escapeHTML(input)}`;output.append(line);
  const write=(s,cls="")=>{const d=document.createElement("div");if(cls)d.className=cls;d.textContent=s;output.append(d)};
  switch(cmd){
    case "help": write("AVAILABLE COMMANDS","terminal-muted");write("help                 Show this command list");write("time                 Display selected local time");write("zone [IANA zone]     Change timezone");write("status               Show application status");write("weather              Open weather module");write("map                  Open Global Map");write("compass              Open Navigation");write("open [module]        Navigate to a module");write("theme [dark|light]   Change appearance");write("notify               Create a test notification");write("clear                Clear this terminal");write("about                About BENisONLINE");break;
    case "time":write(fmtTime(state.timezone)+" · "+state.timezone,"green-text");write(fmtDate(state.timezone));break;
    case "zone":if(arg){try{new Intl.DateTimeFormat("en",{timeZone:arg});setZone(arg);write("Timezone changed: "+arg,"green-text")}catch{write("Unknown IANA timezone. Example: Asia/Bangkok","terminal-muted")}}else write("Current timezone: "+state.timezone);break;
    case "status":write("INTERFACE: OPERATIONAL");write("NETWORK: "+(navigator.onLine?"ONLINE":"OFFLINE"));write("WEATHER API: OPEN-METEO");write("TERMINAL: SAFE BROWSER SIMULATOR");break;
    case "weather":case "map":case "compass":case "utilities":case "settings":case "monitor":case "time":navigate(cmd==="compass"?"navigation":cmd);write("Opened "+cmd+" module.","green-text");break;
    case "open":if(["overview","time","weather","map","navigation","compass","monitor","terminal","utilities","settings"].includes(arg)){navigate(arg==="compass"?"navigation":arg);write("Module opened: "+arg,"green-text")}else write("Unknown module. Type help for supported modules.","terminal-muted");break;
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

let globalMap = null, userMarker = null, smooth = null, compassGot = false;
let compassHandler = null;

let mapLoading=false;
const MAP_LAYERS={
  dark:{url:"https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",opt:{subdomains:"abcd",maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'}},
  street:{url:"https://tile.openstreetmap.org/{z}/{x}/{y}.png",opt:{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}},
  satellite:{url:"https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",opt:{maxZoom:18,attribution:"Tiles &copy; Esri"}}
};
function addAsset(tag,attrs){return new Promise((res,rej)=>{const e=document.createElement(tag);Object.assign(e,attrs);e.onload=res;e.onerror=()=>rej(new Error("load failed"));document.head.append(e)})}
async function ensureLeaflet(){
  if(typeof L!=="undefined")return true;
  for(const base of ["https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/","https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/"]){
    try{addAsset("link",{rel:"stylesheet",href:base+"leaflet.css"}).catch(()=>{});await addAsset("script",{src:base+"leaflet.js"});if(typeof L!=="undefined")return true}catch{}
  }
  return false;
}
async function initGlobalMap(){
  const el=$("#global-map");
  if(!el||globalMap||mapLoading)return;
  mapLoading=true;
  const status=$("#map-status");status.textContent="Loading map engine...";
  if(!(await ensureLeaflet())){
    mapLoading=false;status.textContent="Could not load the map library. Check your internet connection and reopen this page.";
    el.innerHTML='<div class="empty-state">Map unavailable (offline or CDN blocked).</div>';return;
  }
  el.innerHTML="";
  globalMap=L.map(el,{zoomControl:true,worldCopyJump:true,minZoom:2,zoomSnap:.5,zoomDelta:.5,wheelPxPerZoomLevel:110,wheelDebounceTime:30,inertiaDeceleration:2400}).setView([15,101],4);
  // if Leaflet's stylesheet failed to load, panes are not positioned: pull the fallback CSS
  if(getComputedStyle(el.querySelector(".leaflet-pane")).position!=="absolute")addAsset("link",{rel:"stylesheet",href:"https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css"}).catch(()=>{});
  L.control.scale({imperial:false}).addTo(globalMap);
  let layer=null,loaded=0,failed=0;
  const select=$("#map-layer");
  const setLayer=(name,quiet)=>{
    if(!MAP_LAYERS[name])name="dark";
    if(layer)layer.remove();loaded=0;failed=0;
    layer=L.tileLayer(MAP_LAYERS[name].url,{...MAP_LAYERS[name].opt,updateWhenIdle:false,updateWhenZooming:false,keepBuffer:4,updateInterval:100}).addTo(globalMap);
    el.classList.toggle("map-dark",name==="dark");select.value=name;
    try{localStorage.setItem("ben-map-layer",name)}catch{}
    layer.on("tileload",()=>{loaded++});
    layer.on("tileerror",()=>{failed++;
      if(failed>=4&&loaded===0&&name!=="street"){status.textContent="This tile provider is unreachable. Switched to OpenStreetMap.";setLayer("street",true)}
      else if(failed>=4&&loaded===0)status.textContent="Map tiles cannot be loaded. Check your internet connection."});
    if(!quiet)status.textContent="Layer: "+name;
  };
  let saved="dark";try{saved=localStorage.getItem("ben-map-layer")||"dark"}catch{}
  setLayer(saved,true);
  status.textContent="Map ready. Click the map to read coordinates, search a place, or use My location.";
  select.addEventListener("change",()=>setLayer(select.value));
  const home=L.marker([15,101]).addTo(globalMap).bindPopup("<b>BENisONLINE</b><br>Map starting view");
  globalMap.on("click",e=>{status.textContent=`Clicked · ${e.latlng.lat.toFixed(5)}, ${e.latlng.lng.toFixed(5)}`});
  $("#map-home").addEventListener("click",()=>{globalMap.setView([15,101],4);home.openPopup()});
  let accuracyCircle=null;
  $("#map-locate").addEventListener("click",()=>{
    if(!navigator.geolocation){status.textContent="Geolocation is not supported by this browser.";return}
    status.textContent="Waiting for location permission...";
    navigator.geolocation.getCurrentPosition(pos=>{
      const lat=pos.coords.latitude,lon=pos.coords.longitude,acc=pos.coords.accuracy;
      globalMap.setView([lat,lon],15);
      if(userMarker)userMarker.remove();if(accuracyCircle)accuracyCircle.remove();
      userMarker=L.marker([lat,lon]).addTo(globalMap).bindPopup("Your current location").openPopup();
      accuracyCircle=L.circle([lat,lon],{radius:acc,color:"#39ff85",weight:1,fillOpacity:.1}).addTo(globalMap);
      status.textContent=`Location found · ${lat.toFixed(5)}, ${lon.toFixed(5)} · accuracy ${Math.round(acc)} m`;
    },err=>{status.textContent="Could not get location: "+err.message},{enableHighAccuracy:true,timeout:12000});
  });
  let searchMarker=null;
  $("#map-search-form").addEventListener("submit",async e=>{
    e.preventDefault();const q=$("#map-search").value.trim();if(!q)return;
    status.textContent="Searching...";
    try{
      const r=await fetch("https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q="+encodeURIComponent(q));
      if(!r.ok)throw new Error("HTTP "+r.status);
      const hit=(await r.json())[0];
      if(!hit){status.textContent="No results for “"+q+"”.";return}
      const lat=+hit.lat,lon=+hit.lon;
      if(hit.boundingbox){const b=hit.boundingbox.map(Number);globalMap.fitBounds([[b[0],b[2]],[b[1],b[3]]],{maxZoom:16})}else globalMap.setView([lat,lon],12);
      if(searchMarker)searchMarker.remove();
      searchMarker=L.marker([lat,lon]).addTo(globalMap).bindPopup(escapeHTML(hit.display_name)).openPopup();
      status.textContent=`Found · ${hit.display_name}`;
    }catch(err){status.textContent="Search failed: "+err.message}
  });
  // ---- live GPS tracking ----
  const actions=document.querySelector(".map-actions"),trackBtn=document.createElement("button"),followBtn=document.createElement("button");
  trackBtn.className=followBtn.className="outline-button";trackBtn.textContent="TRACK LIVE";followBtn.textContent="FOLLOW: ON";actions.append(trackBtn,followBtn);
  let watchId=null,follow=true,trail=null,dot=null,ring=null,lock=null;
  followBtn.onclick=()=>{follow=!follow;followBtn.textContent="FOLLOW: "+(follow?"ON":"OFF")};
  globalMap.on("dragstart",()=>{if(watchId!==null&&follow){follow=false;followBtn.textContent="FOLLOW: OFF"}});
  const stopTrack=msg=>{if(watchId!==null)navigator.geolocation.clearWatch(watchId);watchId=null;if(lock){lock.release().catch(()=>{});lock=null}trackBtn.textContent="TRACK LIVE";trackBtn.classList.remove("live");if(msg)status.textContent=msg};
  trackBtn.onclick=async()=>{
    if(watchId!==null){stopTrack("Live tracking stopped.");return}
    if(!navigator.geolocation){status.textContent="Geolocation is not supported by this browser.";return}
    trail=trail||L.polyline([],{color:"#39ff85",weight:3,opacity:.85}).addTo(globalMap);trail.setLatLngs([]);
    follow=true;followBtn.textContent="FOLLOW: ON";trackBtn.textContent="STOP TRACKING";trackBtn.classList.add("live");status.textContent="Acquiring GPS signal...";
    try{lock=await navigator.wakeLock?.request("screen")}catch{}
    watchId=navigator.geolocation.watchPosition(p=>{
      const {latitude:lat,longitude:lon,accuracy:acc,speed,heading,altitude}=p.coords,ll=[lat,lon];
      if(!dot){dot=L.circleMarker(ll,{radius:8,color:"#39ff85",fillColor:"#39ff85",fillOpacity:.9,className:"live-dot"}).addTo(globalMap);ring=L.circle(ll,{radius:acc,color:"#39ff85",weight:1,fillOpacity:.08}).addTo(globalMap);globalMap.setView(ll,17)}
      else{dot.setLatLng(ll);ring.setLatLng(ll).setRadius(acc);if(follow)globalMap.panTo(ll,{animate:true,duration:.8})}
      trail.addLatLng(ll);
      status.textContent=`LIVE · ${lat.toFixed(5)}, ${lon.toFixed(5)} · ±${Math.round(acc)} m`+(speed!=null?` · ${(speed*3.6).toFixed(1)} km/h`:"")+(heading!=null&&!isNaN(heading)?` · ${Math.round(heading)}°`:"")+(altitude!=null?` · alt ${Math.round(altitude)} m`:"")+` · ${trail.getLatLngs().length} pts`;
    },err=>stopTrack("Tracking error: "+err.message),{enableHighAccuracy:true,maximumAge:1000,timeout:20000});
  };
  document.addEventListener("visibilitychange",async()=>{if(!document.hidden&&watchId!==null&&!lock){try{lock=await navigator.wakeLock?.request("screen")}catch{}}});
  // keep the map correctly sized when the page becomes visible or the window changes
  if("ResizeObserver" in window)new ResizeObserver(()=>globalMap&&globalMap.invalidateSize()).observe(el);
  setTimeout(()=>globalMap.invalidateSize(),50);setTimeout(()=>globalMap.invalidateSize(),400);
  mapLoading=false;
}
function compassDirection(degrees){
  return ["N","NE","E","SE","S","SW","W","NW"][Math.round(degrees/45)%8];
}
function updateCompass(degrees){
  const heading=(degrees+360)%360;
  $("#compass-needle").style.transform=`rotate(${-heading}deg)`;
  $("#compass-heading").textContent=`${Math.round(heading)}°`;
  $("#compass-direction").textContent=compassDirection(heading);
  $("#compass-status").textContent="Compass sensor active. Keep the device away from magnetic interference.";
}
async function startCompass(){
  const status=$("#compass-status");
  if(!("DeviceOrientationEvent" in window)){status.textContent="This browser/device does not provide an orientation sensor.";return;}
  try{
    if(typeof DeviceOrientationEvent.requestPermission==="function"){
      const permission=await DeviceOrientationEvent.requestPermission();
      if(permission!=="granted"){status.textContent="Motion/orientation permission was not granted.";return;}
    }
    compassHandler=(event)=>{
      let heading=null;
      if(typeof event.webkitCompassHeading==="number") heading=event.webkitCompassHeading;
      else if((event.absolute===true||event.type==="deviceorientationabsolute") && typeof event.alpha==="number") heading=(360-event.alpha+(screen.orientation?.angle||0)+360)%360;
      if(heading!==null && Number.isFinite(heading)){
        compassGot=true;
        if(smooth===null)smooth=heading;else{const d=((heading-smooth+540)%360)-180;smooth=(smooth+d*.25+360)%360}
        updateCompass(smooth);
      }
    };
    compassGot=false;smooth=null;
    setTimeout(()=>{if(compassHandler&&!compassGot)status.textContent="No compass heading received. This device/browser may not expose one (common on desktops)."},3000);
    window.addEventListener("deviceorientationabsolute",compassHandler,true);
    window.addEventListener("deviceorientation",compassHandler,true);
    status.textContent="Listening for device orientation...";
  }catch(error){status.textContent="Unable to start compass: "+error.message;}
}
function stopCompass(){
  if(compassHandler){
    window.removeEventListener("deviceorientationabsolute",compassHandler,true);
    window.removeEventListener("deviceorientation",compassHandler,true);
    compassHandler=null;
  }
  $("#compass-status").textContent="Compass sensor stopped.";
}

function init(){
 startup();setTheme(state.theme,true);$("#settings-sound").checked=state.sound;$("#settings-boot").checked=state.boot;$("#sound-toggle").textContent=state.sound?"♫":"♩";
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
 $("#location-button").addEventListener("click",()=>{
   const result=$("#location-result");
   if(!navigator.geolocation){result.textContent="Geolocation is not supported by this browser.";return;}
   result.textContent="Waiting for location permission...";
   navigator.geolocation.getCurrentPosition(pos=>{
     result.textContent=`Latitude ${pos.coords.latitude.toFixed(5)} · Longitude ${pos.coords.longitude.toFixed(5)} · Accuracy ${Math.round(pos.coords.accuracy)} m`;
   },err=>{result.textContent="Could not get location: "+err.message;},{enableHighAccuracy:true,timeout:12000});
 });
 $("#start-compass").addEventListener("click",startCompass);
 $("#stop-compass").addEventListener("click",stopCompass);
 if(location.hash==="#map") setTimeout(()=>{initGlobalMap();if(globalMap)globalMap.invalidateSize();},150);
 $("#network-state").textContent=navigator.onLine?"ONLINE":"OFFLINE";$("#browser-language").textContent=navigator.language||"—";$("#browser-platform").textContent=navigator.platform||"—";
 const updateScreen=()=>$("#screen-size").textContent=window.innerWidth+" × "+window.innerHeight;updateScreen();window.addEventListener("resize",updateScreen);window.addEventListener("online",()=>{$("#network-state").textContent="ONLINE";addNotification("Network restored","Browser reports an online connection.",false)});window.addEventListener("offline",()=>{$("#network-state").textContent="OFFLINE";addNotification("Network unavailable","Some features may not be available.",false)});
 try{localStorage.setItem("ben-test","1");localStorage.removeItem("ben-test");$("#storage-state").textContent="AVAILABLE"}catch{$("#storage-state").textContent="UNAVAILABLE"}
 if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").then(()=>$("#sw-state").textContent="REGISTERED").catch(()=>$("#sw-state").textContent="UNAVAILABLE");else $("#sw-state").textContent="REQUIRES HTTPS";
 $("#base64-encode").addEventListener("click",()=>{try{$("#encode-output").value=btoa(unescape(encodeURIComponent($("#encode-input").value)))}catch{$("#encode-output").value="Unable to encode input"}});
 $("#base64-decode").addEventListener("click",()=>{try{$("#encode-output").value=decodeURIComponent(escape(atob($("#encode-input").value.trim())))}catch{$("#encode-output").value="Invalid Base64 input"}});
 $("#hash-button").addEventListener("click",async()=>{if(!crypto.subtle){$("#hash-output").textContent="Web Crypto requires HTTPS or localhost.";return}const data=new TextEncoder().encode($("#hash-input").value);const hash=await crypto.subtle.digest("SHA-256",data);$("#hash-output").textContent=[...new Uint8Array(hash)].map(b=>b.toString(16).padStart(2,"0")).join("")});
 $("#password-button").addEventListener("click",()=>{const len=Math.max(8,Math.min(64,Number($("#password-length").value)||20));const chars="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*+-_";const bytes=new Uint32Array(len);crypto.getRandomValues(bytes);$("#password-output").textContent=[...bytes].map(n=>chars[n%chars.length]).join("")});
 $("#qr-button").addEventListener("click",()=>{const text=$("#qr-text").value.trim(),result=$("#qr-result");result.innerHTML="";if(!text){toast("Enter text or a URL first");return}const img=document.createElement("img");img.alt="QR code";img.src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data="+encodeURIComponent(text);result.append(img);const note=document.createElement("small");note.className="hint";note.textContent="QR generation uses an external service; do not encode sensitive information.";result.append(note)});
 extras();const hash=location.hash.slice(1);if(hash&&$("#page-"+hash))navigate(hash);
}
let weatherPlace={lat:13.7563,lon:100.5018,name:"Bangkok"};
const WCODES={0:["Clear sky","☀"],1:["Mainly clear","🌤"],2:["Partly cloudy","⛅"],3:["Overcast","☁"],45:["Fog","🌫"],48:["Rime fog","🌫"],51:["Light drizzle","🌦"],53:["Drizzle","🌦"],55:["Heavy drizzle","🌧"],61:["Light rain","🌦"],63:["Rain","🌧"],65:["Heavy rain","🌧"],71:["Light snow","🌨"],73:["Snow","🌨"],75:["Heavy snow","❄"],80:["Rain showers","🌦"],81:["Rain showers","🌧"],82:["Violent showers","⛈"],95:["Thunderstorm","⛈"],96:["Thunderstorm, hail","⛈"],99:["Thunderstorm, hail","⛈"]};
async function loadWeather(){
  const set=(id,v)=>{const e=$(id);if(e)e.textContent=v};
  set("#w-pill","LOADING");set("#weather-status","Fetching live data from Open-Meteo...");
  try{
    const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${weatherPlace.lat}&longitude=${weatherPlace.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&timezone=auto`);
    if(!r.ok)throw new Error("HTTP "+r.status);
    const c=(await r.json()).current,[desc,icon]=WCODES[c.weather_code]||["Unknown","☁"],t=Math.round(c.temperature_2m),feels=Math.round(c.apparent_temperature);
    set("#w-temp-mini",t);set("#w-desc-mini",desc.toUpperCase());set("#w-place-mini",weatherPlace.name.toUpperCase());
    set("#w-symbol",icon);set("#w-title",`${t}°C · ${desc}`);set("#w-sub",`${weatherPlace.name} · feels like ${feels}°C`);set("#w-pill","LIVE");
    set("#w-temp",t+" °C");set("#w-hum",c.relative_humidity_2m+" %");set("#w-wind",Math.round(c.wind_speed_10m)+" km/h");set("#w-rain",c.precipitation+" mm");
    set("#weather-status",`${weatherPlace.name} · ${desc} · feels like ${feels}°C · updated ${new Date().toLocaleTimeString()}`);
  }catch(e){set("#w-pill","OFFLINE");set("#w-desc-mini","UNAVAILABLE");set("#w-title","Weather unavailable");set("#w-sub","Check your internet connection.");set("#weather-status","Could not load weather: "+e.message)}
}
function extras(){
  $("#weather-refresh").addEventListener("click",loadWeather);
  $("#weather-locate").addEventListener("click",()=>{if(!navigator.geolocation)return toast("Geolocation is not supported");navigator.geolocation.getCurrentPosition(p=>{weatherPlace={lat:p.coords.latitude,lon:p.coords.longitude,name:"Your location"};loadWeather()},e=>toast("Location error: "+e.message),{timeout:12000})});
  loadWeather();setInterval(loadWeather,600000);
  $("#cpu-cores").textContent=navigator.hardwareConcurrency||"—";
  $("#device-memory").textContent=navigator.deviceMemory?navigator.deviceMemory+" GB":"N/A";
  $("#conn-type").textContent=navigator.connection?(navigator.connection.effectiveType||"—").toUpperCase():"N/A";
  const t0=Date.now();setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000);$("#uptime").textContent=String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")},1000);
  let saved={};try{saved=JSON.parse(localStorage.getItem("ben-widgets")||"{}")}catch{}
  [["map","Global Map"],["navigation","Compass"],["utilities","Utilities"],["monitor","System Monitor"]].forEach(([id,label])=>{
    const row=document.createElement("label");row.className="setting-row";row.innerHTML=`<span>${label} shortcut</span><input type="checkbox">`;
    const cb=row.querySelector("input");cb.checked=saved[id]!==false;
    const apply=()=>{const q=$(`.quick-widget[data-open="${id}"]`);if(q)q.style.display=cb.checked?"":"none"};
    cb.addEventListener("change",()=>{saved[id]=cb.checked;localStorage.setItem("ben-widgets",JSON.stringify(saved));apply()});apply();$("#widget-toggles").append(row);
  });
  const order=["overview","time","map","navigation","weather","monitor","terminal","utilities"];
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape")$("#notification-drawer").classList.remove("open");
    if(e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;
    const i=Number(e.key)-1;if(i>=0&&i<order.length)navigate(order[i]);
  });
  window.addEventListener("hashchange",()=>{const h=location.hash.slice(1),p=$("#page-"+h);if(p&&!p.classList.contains("active"))navigate(h)});
}
document.addEventListener("DOMContentLoaded",init);
