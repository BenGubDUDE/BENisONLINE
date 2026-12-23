(() => {
  const W = 72, H = 96, SPEED = 70; // ขนาดตัว และความเร็วเดิน (px/วินาที)
  const art = `<svg viewBox="0 0 72 96" width="72" height="96">
    <g class="leg a"><rect x="23" y="72" width="11" height="20" rx="4" fill="#1d3023"/></g>
    <g class="leg b"><rect x="38" y="72" width="11" height="20" rx="4" fill="#1d3023"/></g>
    <rect x="16" y="42" width="40" height="36" rx="14" fill="#1f9d55"/>
    <circle cx="36" cy="28" r="22" fill="#f2c9a0"/>
    <path d="M14 28Q12 3 37 5Q62 6 58 30Q50 15 38 18Q26 22 14 28Z" fill="#2b1d16"/>
    <g class="eyes" fill="#111"><circle cx="29" cy="31" r="3"/><circle cx="45" cy="31" r="3"/></g>
    <path d="M31 40q6 5 12 0" stroke="#111" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;

  const css = `
  #pet{position:fixed;left:0;top:0;width:${W}px;height:${H}px;z-index:90;cursor:grab;touch-action:none;user-select:none}
  #pet .body{width:100%;height:100%}
  #pet img{width:100%;height:100%;object-fit:contain;pointer-events:none}
  #pet.walk .body{animation:bob .35s infinite alternate}
  #pet.walk .leg.a{animation:step .35s infinite alternate}
  #pet.walk .leg.b{animation:step .35s infinite alternate-reverse}
  #pet.jump .body{animation:jump .5s}
  #pet.sleep .eyes{transform:scaleY(.15);transform-origin:36px 31px}
  #pet .say{position:absolute;bottom:100%;left:50%;transform:translateX(-50%);width:max-content;max-width:180px;background:var(--panel,#101812);color:var(--text,#e1ebe4);border:1px solid var(--green,#39ff85);border-radius:8px;padding:6px 9px;font-size:12px;pointer-events:none}
  #pet .say:empty{display:none}
  @keyframes bob{to{translate:0 -3px}}
  @keyframes step{from{translate:0 -4px}to{translate:0 1px}}
  @keyframes jump{50%{translate:0 -28px}}`;
  document.head.insertAdjacentHTML("beforeend", `<style>${css}</style>`);

  // ติดกับ body ไม่ได้อยู่ในหน้าใดหน้าหนึ่ง จึงอยู่ที่เดิมเมื่อสลับหน้า
  const pet = document.createElement("div");
  pet.id = "pet";
  pet.innerHTML = `<div class="say" aria-live="polite"></div><div class="body">${art}</div>`;
  document.body.appendChild(pet);
  const say = pet.querySelector(".say"), body = pet.querySelector(".body");

  // ถ้ามีไฟล์ pet.png จะใช้รูปนั้นแทนตัววาด
  const img = new Image();
  img.onload = () => body.replaceChildren(img);
  img.src = "pet.png";

  const clampX = v => Math.max(0, Math.min(v, innerWidth - W));
  const clampY = v => Math.max(0, Math.min(v, innerHeight - H));
  let x = clampX(innerWidth - 120), y = clampY(innerHeight - 120);
  let target = null, rest = 2, idle = 0, drag = null, last = performance.now(), timer;

  function talk(text, ms = 3000) {
    say.textContent = text;
    clearTimeout(timer);
    timer = setTimeout(() => say.textContent = "", ms);
  }
  const lines = [
    () => "หวัดดี! มีอะไรให้ช่วยมั้ย",
    () => document.querySelector("#tt p")?.textContent || "วันนี้สู้ๆ นะ",
    () => "ตอนนี้ " + new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" }),
    () => "พักสายตาบ้างนะ"
  ];
  let n = 0;

  function wake() { idle = 0; pet.classList.remove("sleep"); }
  pet.addEventListener("pointerdown", e => {
    wake(); target = null;
    drag = { dx: e.clientX - x, dy: e.clientY - y, sx: e.clientX, sy: e.clientY, moved: false };
    pet.setPointerCapture(e.pointerId);
  });
  pet.addEventListener("pointermove", e => {
    if (!drag) return;
    if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) drag.moved = true;
    if (drag.moved) { x = clampX(e.clientX - drag.dx); y = clampY(e.clientY - drag.dy); }
  });
  function release() {
    if (!drag) return;
    if (drag.moved) talk("วางตรงนี้ก็ได้");
    else {
      talk(lines[n++ % lines.length]());
      pet.classList.remove("jump"); void pet.offsetWidth; pet.classList.add("jump");
    }
    drag = null; rest = 3;
  }
  pet.addEventListener("pointerup", release);
  pet.addEventListener("pointercancel", release);
  // ดับเบิลคลิกที่ว่าง = เรียกให้เดินมาหา
  document.addEventListener("dblclick", e => {
    if (pet.contains(e.target) || e.target.closest("button,a,input,select,textarea,#global-map")) return;
    wake(); target = { x: clampX(e.clientX - W / 2), y: clampY(e.clientY - H / 2) };
    talk("มาแล้วๆ");
  });

  function frame(now) {
    const dt = Math.min((now - last) / 1000, .05); last = now;
    let walking = false;
    if (!drag) {
      idle += dt;
      if (target) {
        const dx = target.x - x, dy = target.y - y, d = Math.hypot(dx, dy), s = SPEED * dt;
        if (d <= s) { x = target.x; y = target.y; target = null; rest = 2 + Math.random() * 4; }
        else { x += dx / d * s; y += dy / d * s; walking = true; body.style.scale = dx < 0 ? "-1 1" : "1 1"; }
      } else if (idle > 60) {
        if (!pet.classList.contains("sleep")) { pet.classList.add("sleep"); talk("Zzz...", 4000); }
      } else if ((rest -= dt) <= 0) {
        target = { x: clampX(x + (Math.random() - .5) * 500), y: clampY(y + (Math.random() - .5) * 250) };
      }
    }
    x = clampX(x); y = clampY(y);
    pet.classList.toggle("walk", walking);
    pet.style.transform = `translate(${x}px,${y}px)`;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
