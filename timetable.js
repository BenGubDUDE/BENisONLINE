(() => {
  const times = ["8:30","9:25","10:20","11:15","12:10","13:05","14:00","14:55","15:50"];
  // [คาบเริ่ม, จำนวนคาบ, รหัสวิชา, ครู, ห้อง]
  const days = [
    ["จ", [[1,1,"ค32912","อ.ขวัญใจ (ว.) / อ.ไหม","337"],[2,1,"ศ32102","อ.วัลลิา","นาฏศิลป์"],[3,1,"ส32102","อ.ประภัสรา","232"],[4,1,"ค32102","อ.จิรา","332"],[6,2,"ว30261","อ.บัณฑิต","355"],[8,1,"ส32104","อ.ทักษยศ","242"]]],
    ["อ", [[1,1,"อ32102","อ.อารีรัตน์","138"],[2,1,"ค32102","อ.จิรา","332"],[3,2,"ว30284","อ.วิทยา / อ.ภาวรณ / อ.ดวงนภา","คอม 2, 346"],[6,2,"ว30224","อ.ศศิประภา","354"],[8,1,"ท32102","อ.ดารณี","141"]]],
    ["พ", [[1,1,"ค32204","อ.สุเมธ","334"],[2,2,"I30202","อ.ศศิประภา","354"],[4,1,"ว30203","อ.ดวงนภา","352"],[6,1,"ส32102","อ.ประภัสรา","232"],[7,1,"อ32203","อ.อารยา","132"]]],
    ["พฤ", [[1,2,"ว30243","อ.เบญจวรรณ","352"],[3,1,"ค32204","อ.สุเมธ","334"],[4,1,"อ32203","อ.อารยา","131"],[6,2,"ว30212","อ.จีรภา","คอม 2"],[8,1,"กิจกรรมชุมนุม","อ.ที่ปรึกษาชุมนุม","ตามห้องชุมนุม"]]],
    ["ศ", [[1,1,"อ32102","อ.อารีรัตน์","138"],[2,1,"ค32204","อ.สุเมธ","334"],[3,1,"ท32102","อ.ดารณี","141"],[4,1,"พ32102","อ.ชลิตา","สนามกีฬา"],[6,2,"ว30203","อ.ดวงนภา","352"],[8,1,"ง32102","อ.ดาวใจ","ประดิษฐ์ 1"]]]
  ];
  const min = t => { const [h,m] = t.split(":").map(Number); return h*60+m; };

  // เวลาไทยเสมอ ไม่ขึ้นกับโซนเวลาของเครื่อง
  function thaiNow(date = new Date()) {
    const d = new Date(date.getTime() + 7*3600e3);
    return { day: d.getUTCDay() - 1, minutes: d.getUTCHours()*60 + d.getUTCMinutes() };
  }
  function status(date) {
    const { day, minutes } = thaiNow(date);
    if (!days[day]) return { day, text: "วันนี้ไม่มีเรียน" };
    const i = times.findIndex((t, k) => k < 8 && minutes >= min(t) && minutes < min(times[k+1]));
    if (i < 0) return { day, text: minutes < min(times[0]) ? "ยังไม่ถึงคาบแรก" : "เลิกเรียนแล้ว" };
    const p = i + 1;
    if (p === 5) return { day, p, text: "พักกลางวัน ถึง 13:05" };
    const c = days[day][1].find(c => p >= c[0] && p < c[0] + c[1]);
    if (!c) return { day, p, text: "คาบว่าง" };
    const left = min(times[c[0] + c[1] - 1]) - minutes;
    return { day, p, cls: c, text: `ตอนนี้: ${c[2]} ${c[3]} ห้อง ${c[4]} (เหลือ ${left} นาที)` };
  }
  if (typeof module !== "undefined") module.exports = { status };
  if (typeof document === "undefined") return;

  const box = document.getElementById("timetable") || document.body.appendChild(document.createElement("div"));
  box.innerHTML = `<section class="panel" id="tt"><div class="panel-heading"><div><span class="eyebrow">WEEKLY TIMETABLE</span><h2>ตารางเรียน</h2></div></div><p></p><div class="wrap"><table></table></div></section>`;

  function render() {
    const s = status(new Date());
    let html = "<tr><th>วัน</th>" + times.slice(0,8).map((t,i) => `<th>${i+1}<small>${t}–${times[i+1]}</small></th>`).join("") + "</tr>";
    days.forEach(([name, list], d) => {
      html += `<tr><th class="${d === s.day ? "today" : ""}">${name}</th>`;
      for (let p = 1; p <= 8; ) {
        const c = list.find(c => c[0] === p);
        const span = c ? c[1] : 1;
        const on = d === s.day && s.p >= p && s.p < p + span;
        const body = c ? `<small>${c[3]}</small><b>${c[2]}</b><small>${c[4]}</small>` : p === 5 ? "พัก" : "";
        html += `<td colspan="${span}" class="${on ? "now" : d === s.day ? "today" : ""}">${body}</td>`;
        p += span;
      }
      html += "</tr>";
    });
    box.querySelector("table").innerHTML = html;
    box.querySelector("p").textContent = s.text;
  }
  render();
  setInterval(render, 15000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) render(); });
})();
