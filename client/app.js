<<<<<<< HEAD
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const esc = (s) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const API = (window.PAWMISE_API || "").replace(/\/$/, "");
let S,
  hold = 0,
  ME =
    localStorage.getItem("pm_me") === null
      ? null
      : +localStorage.getItem("pm_me"),
  TOKEN = localStorage.getItem("pm_token") || "";
function petSVG() {
  const st = Pet3D.stageOf(S.pet.level),
    dn = S.tasks.filter((t) => t.done).length,
    mood = S.away >= 3 && !dn ? 3 : dn ? (dn === S.tasks.length ? 2 : 1) : 0,
    size = [0.86, 0.94, 1, 1.04][st],
    head = [1.12, 1.06, 1, 1][st],
    mouth =
      mood === 2
        ? '<path d="M123 129 Q130 139 137 129 Q137 146 130 146 Q123 143 123 129" fill="#D66B65" stroke="#382519" stroke-width="2"/>'
        : mood === 3
          ? '<path d="M120 138 Q130 128 140 138" fill="none" stroke="#382519" stroke-width="3" stroke-linecap="round"/>'
          : mood === 1
            ? '<path d="M120 132 Q130 143 140 132" fill="none" stroke="#382519" stroke-width="3" stroke-linecap="round"/>'
            : '<path d="M124 137h12" fill="none" stroke="#382519" stroke-width="3" stroke-linecap="round"/>';
  return `<svg viewBox="0 0 260 250" class="pet-svg" role="img" aria-label="Your golden retriever companion">
    <defs>
      <linearGradient id="retriever-coat" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#F5C975"/><stop offset="1" stop-color="#D89135"/></linearGradient>
      <linearGradient id="retriever-light" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#FFE7AE"/><stop offset="1" stop-color="#F4C66F"/></linearGradient>
    </defs>
    <ellipse class="dog-ground-shadow" cx="130" cy="225" rx="58" ry="10"/>
    <g class="dog-shape${mood === 3 ? " wistful" : ""}" transform="translate(130 150) scale(${size}) translate(-130 -150)">
      <g class="dog-tail"><path d="M182 151 Q205 153 212 133 Q218 119 208 112 Q232 119 231 139 Q230 160 208 166 Q193 169 182 160Z" fill="url(#retriever-coat)" stroke="#75431F" stroke-width="4" stroke-linejoin="round"/></g>
      <path d="M91 165 Q84 181 87 209 Q89 222 104 222 Q119 222 118 207 L121 168Z" fill="url(#retriever-coat)" stroke="#75431F" stroke-width="4"/>
      <path d="M141 167 L145 207 Q144 222 160 222 Q176 222 174 207 L169 164Z" fill="url(#retriever-coat)" stroke="#75431F" stroke-width="4"/>
      <ellipse cx="130" cy="157" rx="64" ry="47" fill="url(#retriever-coat)" stroke="#75431F" stroke-width="4"/>
      <ellipse cx="130" cy="165" rx="28" ry="37" fill="url(#retriever-light)"/>
      <path d="M82 89 Q64 91 70 127 Q74 147 94 143 L106 113Z" fill="#B87533" stroke="#75431F" stroke-width="4"/>
      <path d="M178 89 Q196 91 190 127 Q186 147 166 143 L154 113Z" fill="#B87533" stroke="#75431F" stroke-width="4"/>
      <g class="dog-head" transform="translate(130 105) scale(${head}) translate(-130 -105)">
        <ellipse cx="130" cy="104" rx="51" ry="50" fill="url(#retriever-coat)" stroke="#75431F" stroke-width="4"/>
        <path d="M95 78 Q111 64 126 80 Q110 84 100 91Z M135 80 Q151 64 166 78 L160 91 Q148 84 135 80Z" fill="#FFE9B7" opacity=".8"/>
        <g class="dog-eye"><ellipse cx="111" cy="101" rx="7" ry="9" fill="#FFF9EC"/><ellipse cx="113" cy="102" rx="4" ry="6" fill="#382519"/><circle cx="112" cy="100" r="1.7" fill="#fff"/></g>
        <g class="dog-eye"><ellipse cx="149" cy="101" rx="7" ry="9" fill="#FFF9EC"/><ellipse cx="147" cy="102" rx="4" ry="6" fill="#382519"/><circle cx="148" cy="100" r="1.7" fill="#fff"/></g>
        <ellipse cx="130" cy="122" rx="27" ry="20" fill="#FFE7B2"/>
        <ellipse cx="118" cy="123" rx="14" ry="12" fill="#FFF0D0"/><ellipse cx="142" cy="123" rx="14" ry="12" fill="#FFF0D0"/>
        <path d="M121 113 Q130 105 139 113 Q138 123 130 124 Q122 123 121 113Z" fill="#382519"/>
        <ellipse cx="127" cy="112" rx="3" ry="1.8" fill="#fff" opacity=".75"/>
        ${mouth}
      </g>
      <path d="M93 151 Q130 166 167 151 L164 162 Q130 176 96 162Z" fill="#3886C8" stroke="#382519" stroke-width="3"/>
      <path d="M130 160 L136 166 L130 174 L124 166Z" fill="#F4C84C" stroke="#75431F" stroke-width="2"/>
      ${st === 3 ? '<path d="M130 169 L132 173 L137 173 L133 176 L134 181 L130 178 L126 181 L127 176 L123 173 L128 173Z" fill="#FFF0B7" stroke="#75431F" stroke-width="1"/>' : ""}
      <path d="M86 218 Q101 213 117 218 Q119 228 102 230 L88 227Z M143 218 Q160 213 175 218 L173 227 Q157 231 145 228Z" fill="#F2BD62" stroke="#75431F" stroke-width="3"/>
    </g>
  </svg>`;
}

function fl(t, x, y) {
  const e = document.createElement("span");
  e.className = "fl";
  e.textContent = t;
  e.style.cssText = `left:${x}px;top:${y}px;color:#FFE590;font-size:22px`;
  document.body.appendChild(e);
  setTimeout(() => e.remove(), 1000);
}
function burst() {
  const r = $("#pet").getBoundingClientRect(),
    cx = r.left + r.width / 2,
    cy = r.top + r.height / 2;
  for (let i = 0; i < 26; i++) {
    const e = document.createElement("i");
    e.className = "cf";
    e.style.cssText = `left:${cx}px;top:${cy}px;background:hsl(${195 + Math.random() * 50} 85% ${55 + Math.random() * 30}%);--dx:${Math.random() * 300 - 150}px;--dy:${-20 - Math.random() * 260}px;--r:${Math.random() * 720}deg`;
    document.body.appendChild(e);
    setTimeout(() => e.remove(), 1300);
  }
}
function say(t) {
  $("#say").textContent = t;
  hold = Date.now() + 3000;
}
function toast(t) {
  const e = $("#toast");
  e.textContent = t;
  e.classList.add("show");
  setTimeout(() => e.classList.remove("show"), 2200);
}

async function call(path, method = "POST", body) {
  const r = await fetch(API + "/api/v1" + path, {
    method,
    headers: {
      "content-type": "application/json",
      authorization: "Bearer " + TOKEN,
    },
    body: body ? JSON.stringify(body) : undefined,
  }).catch(() => {
    throw new Error("offline");
  });
  if (r.status === 401) {
    localStorage.removeItem("pm_token");
    TOKEN = "";
    gate();
    throw 0;
  }
  if (r.status === 402) {
    toast("not enough exp yet");
    throw 0;
  }
  if (!r.ok) {
    const e = await r.json().catch(() => ({}));
    toast(e.error || "server hiccup");
    throw 0;
  }
  const j = await r.json();
  if (j && j.pet)
    try {
      localStorage.setItem("pm_state", JSON.stringify(j));
    } catch (e) {} // last good view, for offline starts
  return j;
}
let busy = 0;
async function act(path, method, body) {
  busy = 1;
  try {
    const lv = S?.pet.level;
    S = await call(path, method, body);
    ME = S.me;
    render();
    if (S.pet.level > lv) {
      burst();
      sfx("up");
      navigator.vibrate?.([30, 40, 30]);
      const ev = [3, 6, 10].includes(S.pet.level);
      toast(ev ? `${S.pet.name} evolved!` : `level ${S.pet.level}`);
      say(ev ? "whoa. new body." : "stronger. rounder.");
    }
    return true;
  } catch (e) {
    if (e && e.message === "offline") enqueue(path, method, body);
    return false;
  } finally {
    busy = 0;
  }
}
function rq() {
  const q = S.q;
  $("#qp").textContent = q.prompt;
  $("#sw").textContent = ME == null ? "" : "you: " + S.names[ME];
  $("#slots").innerHTML = [0, 1]
    .map((k) => {
      let b;
      const mine = k === ME;
      if (q.rev)
        b = `<p class="hand text-2xl leading-6 mt-2 flip">${esc(q.s[k])}</p>${gj(k)}`;
      else if (q.l[k])
        b = `<svg viewBox="0 0 120 70" class="w-24 mx-auto mt-2"><rect x="2" y="2" width="116" height="66" rx="6" fill="#F4DFAE" stroke="#382519" stroke-width="3"/><path d="M4 6l56 36 56-36" fill="none" stroke="#382519" stroke-width="3"/><circle cx="60" cy="42" r="12" fill="#5F9E52" stroke="#382519" stroke-width="3"/><text x="60" y="47" text-anchor="middle" font-size="14" font-weight="800" fill="#FFF3D6">${esc(S.names[k][0] || "?")}</text></svg>`;
      else if (mine)
        b = `<textarea id="ta${k}" rows="2" maxlength="280" placeholder="write it, then seal it" class="w-full mt-2 bg-white/60 border-2 border-ink rounded-xl p-2 text-sm outline-none"></textarea><textarea id="tg${k}" rows="1" maxlength="280" placeholder="bonus: guess what they will say" class="w-full mt-2 bg-white/60 border-2 border-ink rounded-xl p-2 text-sm outline-none"></textarea><button data-seal="${k}" class="hand text-xl text-ocean">seal it ↴</button>`;
      else b = `<p class="hand text-xl text-ocean mt-2">still writing…</p>`;
      return `<div class="card px-4 py-3 ${k ? "tilt-a" : "tilt-b"}"><span class="hand text-lg"><b data-ren="${k}" class="underline decoration-dotted decoration-ocean">${esc(S.names[k])}</b>${q.l[k] && !q.rev ? " · sealed" : ""}${mine ? " (you)" : ""}</span>${b}</div>`;
    })
    .join("");
  $("#brk").classList.toggle("hidden", !(q.l[0] && q.l[1]) || !!q.rev);
  $("#nxt").classList.toggle("hidden", !q.rev);
}
function render() {
  const p = S.pet,
    dn = S.tasks.filter((t) => t.done).length;
  if (window.Pet3D && Pet3D.on)
    Pet3D.set(
      p.level,
      p.seed,
      dn ? (dn === S.tasks.length ? 2 : 1) : S.away >= 3 ? 3 : 0,
      S.worn,
      S.branch,
    );
  else $("#pet").innerHTML = petSVG();
  $("#nm").textContent = p.name;
  $("#lv").textContent = "lv " + p.level;
  $("#xp").textContent = `${p.exp} / ${p.next}`;
  $("#fill").style.width = (p.exp / p.next) * 100 + "%";
  $("#streak").textContent = S.streak;
  if (Date.now() > hold) $("#say").textContent = speech(dn);
  $("#cnt").textContent = `${dn}/${S.tasks.length}`;
  $("#tasks").innerHTML = S.tasks
    .map(
      (t, i) =>
        `<div data-i="${i}" role="button" tabindex="0" aria-pressed="${!!t.done}" class="card relative px-4 py-3 flex items-center gap-3 cursor-pointer ${i % 2 ? "tilt-a" : "tilt-b"} ${t.done ? "opacity-75" : ""}"><span class="w-6 h-6 rounded-full border-[3px] border-ink grid place-items-center text-sm ${t.done ? "bg-ocean text-paper" : ""}">${t.done ? "✓" : ""}</span><span class="font-semibold flex-1 ${t.done ? "line-through" : ""}">${esc(t.label)}</span>${t.done ? "" : `<span data-edit="${i}" role="button" tabindex="0" aria-label="edit task" class="px-1 opacity-50">✎</span><span data-del="${i}" role="button" tabindex="0" aria-label="delete task" class="px-1 font-bold opacity-50">×</span>`}${t.done && t.by >= 0 ? `<span class="hand text-base opacity-60">${esc(S.names[t.by][0])}</span>` : ""}<span class="hand text-xl text-ocean">+${t.exp}</span>${t.done ? '<span class="stamp">DONE</span>' : ""}</div>`,
    )
    .join("");
  rs();
  rq();
  rp();
  nd();
  rst();
  rwd();
  rgd();
  rqc();
  rbk();
  rmood();
  rcap();
  document.documentElement.dataset.off = (S.off || []).join(" ");
  rer();
  rpr();
  rnp();
  ron();
}

$("#tasks").onclick = (e) => {
  const ed = e.target.closest("[data-edit]");
  if (ed) {
    const t = S.tasks[+ed.dataset.edit],
      l = prompt("task", t.label);
    if (!l) return;
    const x = prompt("exp (5-100)", t.exp);
    return act("/tasks/" + t.id, "PATCH", { label: l, exp: x });
  }
  const d = e.target.closest("[data-del]");
  if (d) return act("/tasks/" + S.tasks[+d.dataset.del].id, "DELETE");
  const c = e.target.closest("[data-i]");
  if (!c) return;
  const t = S.tasks[+c.dataset.i];
  if (t.done) return;
  const r = c.getBoundingClientRect();
  fl("+" + t.exp + " exp", r.right - 90, r.top);
  sfx("tick");
  navigator.vibrate?.(12);
  act("/tasks/" + t.id + "/complete", "POST", { slot: ME });
};
$("#addf").onsubmit = (e) => {
  e.preventDefault();
  const v = $("#ni").value.trim();
  if (!v) return;
  $("#ni").value = "";
  act("/tasks", "POST", { label: v, exp: +$("#ne").value });
};
$("#slots").onclick = (e) => {
  const j = e.target.dataset.judge;
  if (j != null) return act("/question/judge", "POST", { v: +j });
  const s = e.target.dataset.seal,
    r = e.target.dataset.ren;
  if (s != null) {
    const v = $("#ta" + s).value.trim();
    if (!v) return $("#ta" + s).focus();
    navigator.vibrate?.(20);
    act("/question/answer", "POST", {
      slot: +s,
      text: v,
      guess: ($("#tg" + s) || {}).value,
    });
  }
  if (r != null && +r === ME) {
    const n = prompt("name", S.names[r]);
    if (n && n.trim()) act("/profile", "POST", { slot: +r, name: n.trim() });
  }
};
$("#brk").onclick = (e) => {
  const r = e.target.getBoundingClientRect();
  fl("+25 exp", r.left + r.width / 2 - 40, r.top);
  act("/question/reveal");
};
$("#nxt").onclick = () => act("/question/next");
$("#nm").onclick = () => {
  const n = prompt("name your pet", S.pet.name);
  if (n && n.trim()) act("/profile", "POST", { petName: n.trim() });
};
$("#rr").onclick = () => {
  act("/profile", "POST", { reroll: true });
  say("fresh look.");
};
$("#pet").onclick = (e) => {
  sfx("boop");
  const p = $("#pet");
  p.classList.remove("sq");
  void p.offsetWidth;
  p.classList.add("sq");
  if (window.Pet3D && Pet3D.on) Pet3D.boop();
  fl("♥", e.clientX - 8, e.clientY - 20);
  say(
    ["boop!", "hehe", "again. again.", "you two are cute"][
      (Math.random() * 4) | 0
    ],
  );
  navigator.vibrate?.(10);
};
$$("[data-t]").forEach(
  (b) =>
    (b.onclick = () => {
      $$("[data-t]").forEach((x) => x.classList.toggle("on", x === b));
      $$(".pn").forEach((p) =>
        p.classList.toggle("hidden", p.id !== "p-" + b.dataset.t),
      );
    }),
);
function rs() {
  $("#wal").textContent = S.wallet;
  $("#spk").textContent = S.sparks;
  $("#rw").innerHTML = S.coupons
    .map((c, i) => {
      const own = c.from === ME,
        ok = S.wallet >= c.cost && !own;
      return `<div class="card px-4 py-3 flex items-center gap-3 ${i % 2 ? "tilt-a" : "tilt-b"}" style="border-left:6px dashed #5F9E52"><b class="flex-1">${esc(c.label)}${c.from >= 0 ? `<span class="hand text-base opacity-60"> · from ${esc(S.names[c.from])}</span>` : ""}</b>${c.custom && own ? `<span data-cdel="${c.id}" class="px-1 font-bold opacity-50">×</span>` : ""}<button data-buy="${c.id}" ${ok ? "" : "disabled"} class="hand text-xl px-3 rounded-lg ${ok ? "bg-ocean text-paper" : "bg-ink/10 text-ink/40"}">${own ? "you give this" : c.cost + " exp"}</button></div>`;
    })
    .join("");
  $("#st").innerHTML = S.stash.length
    ? S.stash
        .map(
          (s) =>
            `<div class="card px-4 py-3 flex items-center gap-3 ${s.used ? "opacity-50" : ""}"><b class="flex-1 ${s.used ? "line-through" : ""}">${esc(s.label)}</b>${s.used ? '<span class="hand text-lg">used</span>' : `<button data-use="${s.id}" class="hand text-xl text-ocean">use it →</button>`}</div>`,
        )
        .join("")
    : '<p class="hand text-xl text-sky">nothing yet. earn, then spend.</p>';
}
$("#rw").onclick = (e) => {
  const b = e.target.closest("[data-buy]"),
    d = e.target.closest("[data-cdel]");
  if (d) return act("/coupons/" + d.dataset.cdel, "DELETE");
  if (b && !b.disabled) {
    burst();
    toast("stashed!");
    navigator.vibrate?.(20);
    act("/coupons/" + b.dataset.buy + "/redeem");
  }
};
$("#st").onclick = (e) => {
  const b = e.target.closest("[data-use]");
  if (b) act("/stash/" + b.dataset.use + "/use");
};
$("#cf").onsubmit = (e) => {
  e.preventDefault();
  const l = $("#cl").value.trim();
  if (!l) return;
  $("#cl").value = "";
  act("/coupons", "POST", { label: l, cost: +$("#cc").value });
};
if (window.Pet3D && Pet3D.init($("#pet"))) $("#port").classList.add("gl"); // real WebGL pet; SVG stays as the fallback
addEventListener("pet3d-off", () => {
  $("#port").classList.remove("gl");
  if (S) render();
});
$("#say").textContent = "waking the server… (free hosts nap)";
(TOKEN
  ? call("/state", "GET").then((s) => {
      S = s;
      ME = s.me;
      render();
    })
  : Promise.resolve(gate())
).catch(() => {
  const c = localStorage.getItem("pm_state");
  if (c) {
    S = JSON.parse(c);
    ME = S.me;
    render();
    $("#say").textContent = "offline: showing your last view";
  } else $("#say").textContent = "cannot reach the server";
});

function who() {
  if (ME !== null || document.getElementById("who")) return;
  const o = document.createElement("div");
  o.id = "who";
  o.className = "fixed inset-0 z-[90] bg-ink/95 grid place-items-center p-6";
  o.innerHTML = `<div class="card tape px-6 py-6 text-center max-w-xs w-full"><p class="hand text-3xl mb-1">who's holding this phone?</p><p class="text-sm opacity-70 mb-4">answers stay sealed until you both open them.</p><div class="flex gap-3">${[0, 1].map((k) => `<button data-me="${k}" class="flex-1 bg-ocean text-paper font-extrabold py-3 rounded-xl">${esc(S.names[k])}</button>`).join("")}</div></div>`;
  o.onclick = (e) => {
    const k = e.target.dataset.me;
    if (k == null) return;
    ME = +k;
    localStorage.setItem("pm_me", k);
    o.remove();
    render();
  };
  document.body.appendChild(o);
}

$("#hb").onclick = async () => {
  const b = $("#book");
  if (!b.classList.contains("hidden")) {
    b.classList.add("hidden");
    b.classList.remove("flex");
    return;
  }
  const h = await call("/history", "GET");
  b.innerHTML = h.length
    ? h
        .map(
          (x, i) =>
            `<div class="card px-4 py-3 ${i % 2 ? "tilt-a" : "tilt-b"}"><p class="hand text-lg opacity-70">${esc(x.day)}</p><p class="font-semibold text-sm mb-2">${esc(x.prompt)}</p>${x.a.map((t, k) => `<p class="hand text-xl leading-5"><b>${esc(S.names[k])}:</b> ${esc(t)}</p>${x.g && x.g[1 - k] ? `<p class="text-xs opacity-70">${esc(S.names[1 - k])} guessed: ${esc(x.g[1 - k])}${x.v[k] === 2 ? " · nailed it" : ""}</p>` : ""}`).join("")}</div>`,
        )
        .join("")
    : '<p class="hand text-xl text-sky">no memories yet. break some seals.</p>';
  b.classList.remove("hidden");
  b.classList.add("flex");
};
// live sync between your two phones; never re-render while someone is typing an answer
const sync = () => {
  flush();
  if (busy || document.hidden || !S) return;
  const ta = $("#slots textarea");
  if (ta && (ta.value || document.activeElement === ta)) return;
  call("/state", "GET")
    .then((s) => {
      if (JSON.stringify(s) === JSON.stringify(S)) return;
      S = s;
      ME = s.me;
      render();
    })
    .catch(() => {});
};
setInterval(sync, 15000);
document.addEventListener("visibilitychange", sync);

const b64 = (s) =>
  Uint8Array.from(
    atob(
      (s + "=".repeat((4 - (s.length % 4)) % 4))
        .replace(/-/g, "+")
        .replace(/_/g, "/"),
    ),
    (c) => c.charCodeAt(0),
  );
$("#bell").onclick = async () => {
  try {
    if (!("serviceWorker" in navigator && "PushManager" in window))
      return toast("add to home screen first");
    if ((await Notification.requestPermission()) !== "granted")
      return toast("notifications blocked");
    const { key } = await call("/push/key", "GET");
    if (!key) return toast("push not set up on server");
    const reg = await navigator.serviceWorker.ready,
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: b64(key),
      });
    await call("/push/subscribe", "POST", { sub: sub.toJSON() });
    toast("you will be pinged");
  } catch (e) {
    toast("could not enable");
  }
};

// 3D: the habitat tilts with your pointer, or your phone's gyro after the first tap
(() => {
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const port = $("#port"),
    sc = $("#scene"),
    set = (rx, ry) => {
      sc.style.setProperty("--rx", rx + "deg");
      sc.style.setProperty("--ry", ry + "deg");
    },
    cl = (v, m) => Math.max(-m, Math.min(m, v));
  port.addEventListener("pointermove", (e) => {
    const r = port.getBoundingClientRect();
    set(
      -((e.clientY - r.top) / r.height - 0.5) * 22,
      ((e.clientX - r.left) / r.width - 0.5) * 30,
    );
  });
  port.addEventListener("pointerleave", () => set(0, 0));
  let on = 0;
  port.addEventListener("pointerdown", async () => {
    if (on) return;
    on = 1;
    try {
      if (
        typeof DeviceOrientationEvent !== "undefined" &&
        DeviceOrientationEvent.requestPermission &&
        (await DeviceOrientationEvent.requestPermission()) !== "granted"
      )
        return;
      addEventListener("deviceorientation", (e) => {
        if (e.gamma != null)
          set(cl((e.beta - 50) / 3, 14), cl(e.gamma / 2.5, 18));
      });
    } catch (e) {}
  });
})();
// keyboard access for task rows and their edit/delete controls
$("#tasks").onkeydown = (e) => {
  if (
    (e.key === "Enter" || e.key === " ") &&
    e.target.matches("[data-i],[data-edit],[data-del]")
  ) {
    e.preventDefault();
    e.target.click();
  }
};
$("#exp").onclick = async () => {
  const d = await call("/export", "GET"),
    a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(d, null, 2)], { type: "application/json" }),
  );
  a.download =
    "pawmise-backup-" + new Date().toISOString().slice(0, 10) + ".json";
  a.click();
};

// ---- local ID/password accounts, then pair with a one-time code
function gate() {
  if ($("#gate")) return;
  const o = document.createElement("div");
  o.id = "gate";
  o.className = "fixed inset-0 z-[90] bg-ink grid place-items-center p-6";
  o.innerHTML = `<div class="card tape px-6 py-8 text-center max-w-sm w-full"><h2 class="hand text-5xl mb-1">Pawmise</h2><p class="text-sm opacity-70 mb-5">create an ID and password, then invite your person. No email needed. Testing is limited to 50 accounts.</p><form id="authf" class="flex flex-col gap-3 text-left"><label id="auth-name-wrap" class="text-sm">Your name<input id="auth-name" maxlength="30" autocomplete="name" required class="w-full mt-1 bg-white/60 border-2 border-ink rounded-xl px-3 py-2 outline-none"></label><label class="text-sm">Preferred ID<input id="auth-id" minlength="3" maxlength="24" autocomplete="username" required pattern="[A-Za-z0-9][A-Za-z0-9._-]{2,23}" placeholder="letters, numbers, . _ -" class="w-full mt-1 bg-white/60 border-2 border-ink rounded-xl px-3 py-2 outline-none"></label><label class="text-sm">Password<input id="auth-password" type="password" minlength="8" maxlength="128" autocomplete="new-password" required class="w-full mt-1 bg-white/60 border-2 border-ink rounded-xl px-3 py-2 outline-none"></label><p id="auth-error" class="text-sm text-red-700" role="alert"></p><button id="auth-submit" class="bg-ocean text-paper font-extrabold py-3 rounded-xl">create account</button></form><button id="auth-toggle" type="button" class="hand text-lg text-ocean underline mt-4">Already have an ID? Sign in</button></div>`;
  document.body.appendChild(o);
  let registering = true;
  const setMode = () => {
    $("#auth-name-wrap").classList.toggle("hidden", !registering);
    $("#auth-name").required = registering;
    $("#auth-password").autocomplete = registering
      ? "new-password"
      : "current-password";
    $("#auth-submit").textContent = registering ? "create account" : "sign in";
    $("#auth-toggle").textContent = registering
      ? "Already have an ID? Sign in"
      : "New here? Create an account";
  };
  $("#auth-toggle").onclick = () => {
    registering = !registering;
    $("#auth-error").textContent = "";
    setMode();
  };
  $("#authf").onsubmit = async (e) => {
    e.preventDefault();
    const submit = $("#auth-submit"),
      error = $("#auth-error");
    submit.disabled = true;
    error.textContent = "";
    try {
      const r = await fetch(
        API + "/api/v1/auth/" + (registering ? "register" : "login"),
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            name: registering ? $("#auth-name").value : undefined,
            loginId: $("#auth-id").value,
            password: $("#auth-password").value,
            tz: TZ,
          }),
        },
      );
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        error.textContent = j.error || "Could not sign in. Please try again.";
        return;
      }
      TOKEN = j.token;
      try {
        S = await call("/state", "GET");
        ME = S.me;
        localStorage.setItem("pm_token", TOKEN);
        o.remove();
        render();
      } catch (err) {
        TOKEN = "";
        localStorage.removeItem("pm_token");
        error.textContent =
          "Could not load your account. Check the API and try again.";
      }
    } catch (err) {
      error.textContent =
        "Cannot reach the server. Check that the API is running.";
    } finally {
      submit.disabled = false;
    }
  };
  setMode();
}
function rp() {
  const b = $("#pair");
  b.classList.toggle("hidden", !S.solo);
  if (!S.solo) {
    if (location.search.includes("invite="))
      history.replaceState(null, "", location.pathname);
    return;
  }
  b.innerHTML =
    (S.invite
      ? `<p class="hand text-2xl leading-6">your person's code</p><p class="font-extrabold text-3xl tracking-[.25em] my-2 select-all">${esc(S.invite.code)}</p><p class="text-xs opacity-70">works once, expires ${esc(new Date(S.invite.exp).toLocaleString())}. they create an account or sign in with their ID, then enter it below.</p><button data-share class="hand text-xl text-ocean mt-2">share the invite ↴</button>`
      : `<p class="hand text-2xl leading-6">it's just you for now</p><button data-inv class="hand text-xl text-ocean">invite your person ↴</button>`) +
    `<form class="flex gap-2 mt-3"><input id="jc" maxlength="9" placeholder="have a code?" class="flex-1 min-w-0 bg-white/60 border-2 border-ink rounded-xl px-3 py-2 text-sm uppercase outline-none"><button class="bg-ocean text-paper font-extrabold px-4 rounded-xl">join</button></form>`;
  const inv = new URLSearchParams(location.search).get("invite") || ""; // an invite link only PRE-FILLS the code, you still tap join
  if (inv && $("#jc")) $("#jc").value = inv;
}
$("#pair").onclick = (e) => {
  if (e.target.closest("[data-inv]")) return act("/invite");
  if (e.target.closest("[data-share]")) {
    const t = `Join me on Pawmise: ${location.origin}/?invite=${S.invite.code} (create an account or sign in with your ID; your code is ${S.invite.code})`;
    return navigator.share
      ? navigator.share({ text: t }).catch(() => {})
      : navigator.clipboard.writeText(t).then(() => toast("copied"));
  }
};
$("#pair").onsubmit = (e) => {
  e.preventDefault();
  const c = $("#jc").value.trim();
  if (c) act("/join", "POST", { code: c });
};
$("#out").onclick = () => {
  clearCapsulePhotos();
  ["pm_token", "pm_state", "pm_queue"].forEach((k) =>
    localStorage.removeItem(k),
  );
  location.reload();
};
$("#del").onclick = async () => {
  if (
    !confirm(
      "Delete your account? Your partner keeps the shared pet; if you are the last one, everything is erased.",
    )
  )
    return;
  try {
    await call("/account", "DELETE");
    localStorage.removeItem("pm_token");
    location.reload();
  } catch (e) {}
};

// ---- guess-my-answer: the partner's guess about MY answer, judged by me
function gj(k) {
  const q = S.q,
    g = q.g[1 - k];
  if (!g) return "";
  const v = q.v[k],
    lab = ["missed", "close", "nailed it"];
  return (
    `<p class="text-sm mt-2 opacity-80">${esc(S.names[1 - k])} guessed: <i>${esc(g)}</i></p>` +
    (v >= 0
      ? `<p class="hand text-xl text-ocean">${lab[v]}${v === 2 ? " · +10 exp" : ""}</p>`
      : k === ME
        ? `<div class="flex gap-4 mt-1">${[2, 1, 0].map((x) => `<button data-judge="${x}" class="hand text-xl text-ocean underline">${lab[x]}</button>`).join("")}</div>`
        : `<p class="hand text-lg opacity-60">waiting for ${esc(S.names[k])} to judge</p>`)
  );
}
// ---- thinking-of-you: play the boop once, and only if it is fresh
function nd() {
  const n = S.nudge;
  if (!n || String(n.at) === localStorage.getItem("pm_nudge")) return;
  localStorage.setItem("pm_nudge", String(n.at));
  if (Date.now() - new Date(n.at) > 6e5) return;
  if (window.Pet3D && Pet3D.on) Pet3D.boop();
  burst();
  say(S.names[n.from] + " is thinking of you ♥");
  navigator.vibrate?.([20, 40, 20]);
}
$("#hug").onclick = (e) => {
  const r = e.currentTarget.getBoundingClientRect();
  fl("♥", r.left, r.top);
  act("/nudge", "POST");
};
$("#unp").onclick = () => {
  if (S.solo) return toast("you are not paired");
  if (
    confirm(
      "Leave this pairing? Download a backup first if you want your history. Your partner keeps the shared pet; you start fresh with a new one.",
    )
  )
    act("/unpair", "POST");
};

// ---- little settings: evening streak reminder + the couple's timezone
const TZ = Intl.DateTimeFormat().resolvedOptions().timeZone;
$("#rh").innerHTML = [...Array(24).keys()]
  .map((h) => `<option value="${h}">${String(h).padStart(2, "0")}:00</option>`)
  .join("");
function rst() {
  const r = S.settings.remind;
  $("#rm").textContent = "streak reminder: " + (r.on ? "on" : "off");
  $("#rh").value = r.hour;
  $("#tzl").textContent = "your shared day resets at midnight in " + S.tz;
  $("#tzb").textContent = "switch to my timezone (" + TZ + ")";
  $("#tzb").classList.toggle("hidden", S.tz === TZ);
}
$("#rm").onclick = async () => {
  const on = !S.settings.remind.on;
  if (on) await $("#bell").onclick();
  act("/settings", "POST", { remind: { on, hour: +$("#rh").value } });
};
$("#rh").onchange = () =>
  act("/settings", "POST", {
    remind: { on: S.settings.remind.on, hour: +$("#rh").value },
  });
$("#tzb").onclick = () => act("/settings", "POST", { tz: TZ });

// ---- wardrobe: shared EXP wallet buys it, the WebGL pet wears it
function rwd() {
  $("#wd").innerHTML = S.cosmetics
    .map((c, i) => {
      const on = S.worn[c.slot] === c.id,
        ok = (c.cur === "sparks" ? S.sparks : S.wallet) >= c.cost;
      return (
        `<div class="card px-4 py-3 flex items-center gap-3 ${i % 2 ? "tilt-a" : "tilt-b"}"><b class="flex-1">${esc(c.label)}<span class="hand text-base opacity-60"> · ${c.slot}${c.season ? " · limited" : ""}</span></b>` +
        (c.owned
          ? `<button data-wear="${c.id}" data-slot="${c.slot}" data-on="${on ? 1 : 0}" class="hand text-xl text-ocean underline">${on ? "take off" : "put on"}</button>`
          : `<button data-buy-c="${c.id}" ${ok ? "" : "disabled"} class="hand text-xl px-3 rounded-lg ${ok ? "bg-ocean text-paper" : "bg-ink/10 text-ink/40"}">${c.cost} ${c.cur === "sparks" ? "sparks" : "exp"}</button>`) +
        `</div>`
      );
    })
    .join("");
}
$("#wd").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b || b.disabled) return;
  if (b.dataset.buyC) {
    burst();
    toast("new look!");
    return act("/cosmetics/" + b.dataset.buyC + "/buy");
  }
  if (b.dataset.wear)
    act("/cosmetics/wear", "POST", {
      slot: b.dataset.slot,
      id: b.dataset.on === "1" ? null : b.dataset.wear,
    });
};

// ---- weekly shared goal + our dates (countdowns; the pet celebrates on the day)
function rgd() {
  const g = S.goal,
    pct = Math.min(100, Math.round((g.done / g.target) * 100));
  $("#goal").innerHTML =
    `<div class="flex items-baseline justify-between"><span class="hand text-2xl">this week, together</span><span class="hand text-xl text-ocean">${Math.min(g.done, g.target)} / ${g.target} tasks</span></div><div class="track mt-2" style="background:#E9D7AC;border-color:#382519"><div class="fill" style="width:${pct}%"></div></div><div class="flex items-center justify-between mt-2 text-sm"><span>${g.claimed ? "done! +" + g.bonus + " exp earned" : "finish it for +" + g.bonus + " exp"}</span><span class="hand text-xl"><button data-gt="-1" aria-label="fewer tasks" class="px-2">−</button>${g.target}<button data-gt="1" aria-label="more tasks" class="px-2">+</button></span></div>`;
  if (g.claimed && localStorage.getItem("pm_goal") !== g.week) {
    localStorage.setItem("pm_goal", g.week);
    burst();
    toast("weekly goal done!");
  }
  const row = (x, i) =>
    `<div class="card px-4 py-3 flex items-center gap-3 ${i % 2 ? "tilt-a" : "tilt-b"}"><b class="flex-1">${esc(x.label)}<span class="hand text-base opacity-60">${x.kind === "together" ? " · anniversary " + x.years : x.yearly ? " · yearly" : ""}</span></b><span class="hand text-xl text-ocean">${x.days === 0 ? "today ♥" : x.days + " days"}</span><span data-dx="${esc(x.id)}" data-kind="${x.kind}" role="button" tabindex="0" aria-label="remove" class="px-1 font-bold opacity-50">×</span></div>`;
  $("#dates").innerHTML =
    S.dates.map(row).join("") +
    (S.together
      ? ""
      : `<form data-tg class="card px-4 py-3 flex gap-2 items-center"><span class="hand text-xl flex-1">together since</span><input type="date" id="tgd" max="${esc(S.today)}" aria-label="together since" class="bg-white/60 border-2 border-ink rounded-lg px-2 py-1 text-sm"><button class="hand text-xl text-ocean">set</button></form>`);
  const hit = S.dates.find((x) => x.days === 0);
  if (hit && localStorage.getItem("pm_party") !== S.today) {
    localStorage.setItem("pm_party", S.today);
    if (window.Pet3D && Pet3D.on) Pet3D.boop();
    burst();
    say("today: " + hit.label + " ♥");
  }
}
$("#goal").onclick = (e) => {
  const b = e.target.closest("[data-gt]");
  if (b) act("/goal", "POST", { target: S.goal.target + +b.dataset.gt });
};
$("#dates").onclick = (e) => {
  const x = e.target.closest("[data-dx]");
  if (!x) return;
  x.dataset.kind === "together"
    ? act("/together", "POST", { date: null })
    : act("/milestones/" + x.dataset.dx, "DELETE");
};
$("#dates").onsubmit = (e) => {
  e.preventDefault();
  const v = $("#tgd").value;
  if (v) act("/together", "POST", { date: v });
};
$("#df").onsubmit = (e) => {
  e.preventDefault();
  const l = $("#dl").value.trim(),
    d = $("#dd").value;
  if (!l || !d) return toast("add a name and a date");
  $("#dl").value = "";
  act("/milestones", "POST", { label: l, date: d, yearly: $("#dy").checked });
};
$("#dates").onkeydown = (e) => {
  if ((e.key === "Enter" || e.key === " ") && e.target.matches("[data-dx]")) {
    e.preventDefault();
    e.target.click();
  }
};

// ---- recap + trophies (loaded when the Stash tab opens)
let RC = null;
async function loadRecap() {
  try {
    RC = await call("/recap", "GET");
  } catch (e) {
    return;
  }
  if (RC.sparksGained) {
    toast("trophy bonus: +" + RC.sparksGained + " sparks");
    S.sparks = (S.sparks || 0) + RC.sparksGained;
    $("#spk").textContent = S.sparks;
  }
  const w = RC.week;
  $("#recap").innerHTML = `<div class="grid grid-cols-2 gap-3 text-center">${[
    ["tasks done", w.tasks],
    ["questions opened", w.questions],
    ["guesses nailed", w.nailed],
    ["streak", w.streak + " (best " + w.best + ")"],
  ]
    .map(
      ([l, v]) =>
        `<div><div class="hand text-3xl text-ocean">${esc(String(v))}</div><div class="text-xs opacity-70">${l}</div></div>`,
    )
    .join("")}</div>`;
  $("#trophies").innerHTML = RC.achievements
    .map(
      (a) =>
        `<div class="card px-3 py-2 ${a.done ? "" : "opacity-50"}"><b class="text-sm">${a.done ? "★ " : "☆ "}${esc(a.label)}</b><div class="text-xs opacity-70">${esc(a.hint)}</div></div>`,
    )
    .join("");
  let seen = null;
  try {
    seen = JSON.parse(localStorage.getItem("pm_trophies"));
  } catch (e) {}
  const got = RC.achievements.filter((a) => a.done).map((a) => a.id),
    fresh = got.filter((i) => !(seen || []).includes(i));
  localStorage.setItem("pm_trophies", JSON.stringify(got));
  if (seen && fresh.length) {
    burst();
    toast(
      "new trophy: " + RC.achievements.find((a) => a.id === fresh[0]).label,
    );
  } // the very first load only records what you already had
}
$$("[data-t]").forEach((b) =>
  b.addEventListener("click", () => {
    if (b.dataset.t === "rw") loadRecap();
    if (b.dataset.t === "q") loadCapsulePhotos();
  }),
);
$("#share").onclick = () => {
  if (!RC) return toast("open the stash tab first");
  const w = RC.week,
    t = `Our Pawmise week: ${w.tasks} tasks, ${w.questions} questions, ${w.nailed} guesses nailed, ${w.streak}-day streak ♥`;
  navigator.share
    ? navigator.share({ text: t }).catch(() => {})
    : navigator.clipboard.writeText(t).then(() => toast("copied"));
};

// ---- question settings: category for the NEXT questions, thumbs, skip
function rqc() {
  const q = S.q,
    r = q.rate[ME] || 0;
  $("#qctl").innerHTML =
    `<span class="hand text-lg text-sky">${["light", "mixed", "deep"].map((m) => `<button data-qm="${m}" class="px-1 ${S.qmode === m ? "underline text-paper" : ""}">${m}</button>`).join(" · ")}</span><span class="hand text-lg text-sky"><button data-rate="1" aria-label="like this question" class="${r > 0 ? "text-paper underline" : ""}">like</button> · <button data-rate="-1" aria-label="meh, not a good question" class="${r < 0 ? "text-paper underline" : ""}">meh</button>${q.canSkip ? " · <button data-skip>skip this one</button>" : ""}</span>`;
}
$("#qctl").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.qm) return act("/settings", "POST", { qmode: b.dataset.qm });
  if (b.dataset.rate) {
    const v = +b.dataset.rate;
    return act("/question/rate", "POST", {
      v: (S.q.rate[ME] || 0) === v ? 0 : v,
    });
  }
  if ("skip" in b.dataset) act("/question/skip", "POST");
};
// ---- bucket list
function rbk() {
  $("#bucket").innerHTML =
    S.bucket
      .map(
        (b, i) =>
          `<div class="card px-4 py-3 flex items-center gap-3 ${i % 2 ? "tilt-a" : "tilt-b"} ${b.done ? "opacity-70" : ""}"><button data-bk="${esc(b.id)}" ${b.done ? "disabled" : ""} aria-label="tick off ${esc(b.label)}" class="w-6 h-6 rounded-full border-[3px] border-ink grid place-items-center text-sm ${b.done ? "bg-ocean text-paper" : ""}">${b.done ? "✓" : ""}</button><span class="flex-1 ${b.done ? "line-through" : ""}">${esc(b.label)}</span>${b.done ? `<span class="hand text-base opacity-60">${b.by >= 0 ? esc(S.names[b.by][0]) : ""}</span>` : `<span class="hand text-xl text-ocean">+20</span><span data-bx="${esc(b.id)}" role="button" tabindex="0" aria-label="remove" class="px-1 font-bold opacity-50">×</span>`}</div>`,
      )
      .join("") ||
    '<p class="hand text-xl text-sky">nothing yet. dream a little.</p>';
}
$("#bucket").onclick = (e) => {
  const t = e.target.closest("[data-bk],[data-bx]");
  if (!t || t.disabled) return;
  t.dataset.bx
    ? act("/bucket/" + t.dataset.bx, "DELETE")
    : act("/bucket/" + t.dataset.bk + "/done", "POST");
};
$("#bucket").onkeydown = (e) => {
  if ((e.key === "Enter" || e.key === " ") && e.target.matches("[data-bx]")) {
    e.preventDefault();
    e.target.click();
  }
};
$("#bf").onsubmit = (e) => {
  e.preventDefault();
  const v = $("#bi").value.trim();
  if (!v) return;
  $("#bi").value = "";
  act("/bucket", "POST", { label: v });
};
// ---- sound (off by default): soft WebAudio chimes, no audio files
let AC = null;
function sfx(k) {
  if (localStorage.getItem("pm_sound") !== "1") return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = AC.currentTime;
    (
      ({ tick: [660], boop: [440, 660], up: [523, 659, 784, 1047] })[k] || []
    ).forEach((f, i) => {
      const o = AC.createOscillator(),
        g = AC.createGain(),
        s = t0 + i * 0.09;
      o.type = "sine";
      o.frequency.value = f;
      g.gain.setValueAtTime(0, s);
      g.gain.linearRampToValueAtTime(0.12, s + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, s + 0.25);
      o.connect(g);
      g.connect(AC.destination);
      o.start(s);
      o.stop(s + 0.3);
    });
  } catch (e) {}
}
function rsd() {
  $("#sd").textContent =
    "sound: " + (localStorage.getItem("pm_sound") === "1" ? "on" : "off");
}
$("#sd").onclick = () => {
  localStorage.setItem(
    "pm_sound",
    localStorage.getItem("pm_sound") === "1" ? "0" : "1",
  );
  rsd();
  sfx("boop");
};
rsd();

// ---- mood check-in (sealed until both are in)
function rmood() {
  const m = S.mood,
    mine = m.set[ME];
  let h = `<div class="hand text-2xl mb-1">how are you, really?</div>`;
  if (m.rev)
    h += m.m
      .map(
        (x, k) =>
          `<p class="text-sm"><b>${esc(S.names[k])}</b>: <span class="hand text-xl text-ocean">${esc(x.v)}</span>${x.note ? " · " + esc(x.note) : ""}</p>`,
      )
      .join("");
  else if (mine)
    h += `<p class="hand text-lg opacity-70">sealed. ${m.set[1 - ME] ? "" : "waiting for " + esc(S.names[1 - ME]) + "…"}</p>`;
  else
    h +=
      (m.set[1 - ME]
        ? `<p class="hand text-lg opacity-70">${esc(S.names[1 - ME])} has checked in.</p>`
        : "") +
      `<input id="mn" maxlength="60" placeholder="one line, optional" class="w-full bg-white/60 border-2 border-ink rounded-xl px-3 py-1 text-sm my-2 outline-none"><div class="flex flex-wrap gap-2">${S.moods.map((v) => `<button data-mood="${esc(v)}" class="hand text-xl px-3 rounded-lg bg-ocean text-paper">${esc(v)}</button>`).join("")}</div>`;
  $("#mood").innerHTML = h;
}
$("#mood").onclick = (e) => {
  const b = e.target.closest("[data-mood]");
  if (b)
    act("/mood", "POST", { v: b.dataset.mood, note: ($("#mn") || {}).value });
};
// ---- time capsules
const capsulePhotoUrls = new Map(),
  capsulePhotoLoads = new Map(),
  capsulePhotoFailures = new Map();
let capsulePhotoGeneration = 0;
function clearCapsulePhotos() {
  capsulePhotoGeneration++;
  for (const url of capsulePhotoUrls.values()) URL.revokeObjectURL(url);
  capsulePhotoUrls.clear();
  capsulePhotoLoads.clear();
  capsulePhotoFailures.clear();
}
async function loadCapsulePhoto(id) {
  if (capsulePhotoUrls.has(id) || capsulePhotoLoads.has(id)) return;
  if ((capsulePhotoFailures.get(id) || 0) > Date.now()) return;
  capsulePhotoFailures.delete(id);
  const generation = capsulePhotoGeneration,
    token = TOKEN;
  const pending = (async () => {
    const r = await fetch(
      API + "/api/v1/capsules/" + encodeURIComponent(id) + "/image",
      { headers: { authorization: "Bearer " + token } },
    );
    if (generation !== capsulePhotoGeneration || token !== TOKEN) return;
    if (r.status === 401) {
      localStorage.removeItem("pm_token");
      TOKEN = "";
      clearCapsulePhotos();
      gate();
      throw new Error("session expired");
    }
    if (!r.ok) throw new Error("photo request failed");
    const url = URL.createObjectURL(await r.blob());
    if (generation !== capsulePhotoGeneration || token !== TOKEN) {
      URL.revokeObjectURL(url);
      return;
    }
    capsulePhotoUrls.set(id, url);
  })();
  capsulePhotoLoads.set(id, pending);
  try {
    await pending;
  } catch (e) {
    if (generation === capsulePhotoGeneration && token === TOKEN) {
      capsulePhotoFailures.set(id, Date.now() + 30_000);
      toast("Could not load a capsule photo.");
    }
  } finally {
    if (capsulePhotoLoads.get(id) === pending) capsulePhotoLoads.delete(id);
    if (generation === capsulePhotoGeneration && token === TOKEN) {
      const image = $("#caps [data-photo='" + id + "']");
      if (image && capsulePhotoUrls.has(id)) image.src = capsulePhotoUrls.get(id);
    }
  }
}
function loadCapsulePhotos() {
  if ($("#p-q").classList.contains("hidden")) return;
  for (const x of S.capsules) {
    if (!x.image) continue;
    const image = $("#caps [data-photo='" + x.id + "']");
    if (!image) continue;
    if (capsulePhotoUrls.has(x.id)) image.src = capsulePhotoUrls.get(x.id);
    else loadCapsulePhoto(x.id);
  }
}
function rcap() {
  $("#caps").innerHTML =
    S.capsules
      .map(
        (x, i) => {
          const photo = capsulePhotoUrls.get(x.id);
          return `<div class="card px-4 py-3 ${i % 2 ? "tilt-a" : "tilt-b"}"><div class="flex items-center justify-between"><span class="hand text-lg opacity-70">${x.from === ME ? "you wrote this" : esc(S.names[x.from]) + " wrote this"} · ${x.open ? "opened " + esc(x.date) : "opens " + esc(x.date) + " (" + x.days + " days)"}</span>${x.from === ME ? `<span data-cx="${esc(x.id)}" role="button" tabindex="0" aria-label="delete note" class="px-1 font-bold opacity-50">×</span>` : ""}</div>${x.text != null && x.text ? `<p class="hand text-2xl leading-6 mt-1">${esc(x.text)}</p>` : x.text == null ? '<p class="hand text-xl text-ocean mt-1">sealed until then ♥</p>' : ""}${x.image ? `<img data-photo="${esc(x.id)}" ${photo ? `src="${esc(photo)}"` : ""} alt="Photo from a shared memory" loading="lazy" class="capsule-photo">` : ""}</div>`;
        },
      )
      .join("") ||
    '<p class="hand text-xl text-sky">no notes yet. write one to your future selves.</p>';
  loadCapsulePhotos();
}
$("#caps").onclick = (e) => {
  const x = e.target.closest("[data-cx]");
  if (x && confirm("Delete this note?"))
    act("/capsules/" + x.dataset.cx, "DELETE");
};
$("#caps").onkeydown = (e) => {
  if ((e.key === "Enter" || e.key === " ") && e.target.matches("[data-cx]")) {
    e.preventDefault();
    e.target.click();
  }
};
let capsulePreviewUrl = "";
function clearCapsulePhotoSelection() {
  if (capsulePreviewUrl) URL.revokeObjectURL(capsulePreviewUrl);
  capsulePreviewUrl = "";
  $("#cap-photo").value = "";
  $("#cap-photo-thumb").removeAttribute("src");
  $("#cap-photo-preview").classList.add("hidden");
}
$("#cap-photo").onchange = () => {
  const file = $("#cap-photo").files[0];
  if (!file) return;
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    clearCapsulePhotoSelection();
    return toast("Choose a JPEG, PNG or WebP photo.");
  }
  if (!file.size || file.size > 15 * 1024 * 1024) {
    clearCapsulePhotoSelection();
    return toast("Choose an image 15 MB or smaller.");
  }
  if (capsulePreviewUrl) URL.revokeObjectURL(capsulePreviewUrl);
  capsulePreviewUrl = URL.createObjectURL(file);
  $("#cap-photo-thumb").src = capsulePreviewUrl;
  $("#cap-photo-preview").classList.remove("hidden");
  $("#cap-photo-preview").classList.add("flex");
};
$("#cap-photo-remove").onclick = clearCapsulePhotoSelection;
async function prepareCapsulePhoto(file) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
    throw new Error("Choose a JPEG, PNG or WebP photo.");
  if (!file.size || file.size > 15 * 1024 * 1024)
    throw new Error("Choose an image 15 MB or smaller.");
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("That image could not be opened.");
  }
  if (
    bitmap.width > 10000 ||
    bitmap.height > 10000 ||
    bitmap.width * bitmap.height > 16_000_000
  ) {
    bitmap.close();
    throw new Error("That image's dimensions are too large.");
  }
  const canvas = document.createElement("canvas"),
    ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) {
    bitmap.close();
    throw new Error("Could not prepare that photo.");
  }
  let scale = Math.min(1, 1280 / Math.max(bitmap.width, bitmap.height)),
    result = null;
  try {
    ctx.imageSmoothingQuality = "high";
    for (let sizePass = 0; sizePass < 6 && !result; sizePass++) {
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      for (const quality of [0.84, 0.72, 0.6, 0.48]) {
        const blob = await new Promise((resolve) =>
          canvas.toBlob(resolve, "image/jpeg", quality),
        );
        if (!blob) break;
        if (blob.size <= 250 * 1024) {
          result = blob;
          break;
        }
      }
      scale *= 0.82;
    }
  } finally {
    bitmap.close();
    canvas.width = 0;
    canvas.height = 0;
  }
  if (!result) throw new Error("Could not compress that photo below 250 KB.");
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not prepare that photo."));
    reader.readAsDataURL(result);
  });
}
$("#capf").onsubmit = async (e) => {
  e.preventDefault();
  const t = $("#ct").value.trim(),
    d = $("#cd").value,
    file = $("#cap-photo").files[0];
  if ((!t && !file) || !d)
    return toast("write a note or add a photo, and pick a date");
  const submit = $("#capf button[type=submit]") || $("#capf button");
  submit.disabled = true;
  try {
    const image = file ? await prepareCapsulePhoto(file) : undefined;
    if (await act("/capsules", "POST", { text: t, date: d, image })) {
      $("#ct").value = "";
      $("#cd").value = "";
      clearCapsulePhotoSelection();
    }
  } catch (error) {
    toast(error.message || "Could not prepare that photo.");
  } finally {
    submit.disabled = false;
  }
};

// ---- pet speech: context-aware, stable within a day (no flicker on re-render)
function speech(dn) {
  const n = S.names[ME] || "you",
    all = dn && dn === S.tasks.length,
    h = new Date().getHours(),
    pick = (a) => a[(+S.today.slice(-2) + dn + S.streak) % a.length];
  if (S.away >= 3 && !dn) return "i missed you, " + n + ". no rush.";
  if (S.event && !dn && +S.today.slice(-2) % 2 === 0) return S.event.line;
  if (all)
    return pick([
      "that is the good stuff.",
      "all done. we are unstoppable.",
      "look at us.",
      "a perfect day, " + n + ".",
    ]);
  if (dn)
    return pick([
      "okay, we are getting somewhere.",
      "one down. i believe in us.",
      "nice. keep going, " + n + ".",
    ]);
  if (S.streak >= 7)
    return pick([
      "day " + S.streak + ". do not let it slip.",
      "i am very proud of this streak.",
    ]);
  if (h < 10)
    return pick(["good morning, " + n + ".", "a small task before breakfast?"]);
  if (h >= 21)
    return pick([
      "sleepy… one tiny task?",
      "late already. we can still make today count.",
    ]);
  return pick([
    "psst… feed me tasks.",
    "i am hungry for exp.",
    S.branch ? "we are the " + S.branch + " kind." : "what shall we do today?",
  ]);
}
// ---- erase with consent
function rer() {
  const e = S.erase,
    b = $("#erase");
  b.classList.toggle("hidden", !e);
  if (!e) return;
  b.innerHTML =
    e.by === ME
      ? `<p class="hand text-xl">waiting for ${esc(S.names[1 - ME])} to agree to erase${e.leave ? " (and for you to leave)" : ""}.</p><button data-ec class="hand text-xl text-ocean underline">cancel the request</button>`
      : `<p class="hand text-xl">${esc(S.names[e.by])} asked to erase everything you share${e.leave ? " and then leave" : ""}: pet, history, answers, notes.</p><div class="flex gap-5 mt-1"><button data-ea class="hand text-xl text-ocean underline">agree, erase it</button><button data-ec class="hand text-xl text-ocean underline">not now</button></div>`;
}
$("#erase").onclick = (e) => {
  if (e.target.closest("[data-ea]")) {
    if (confirm("Erase everything you share? This cannot be undone."))
      act("/erase/agree", "POST");
  } else if (e.target.closest("[data-ec]")) act("/erase/cancel", "POST");
};
$("#ers").onclick = () => {
  if (S.solo) {
    if (
      confirm(
        "Erase your pet, history, notes and answers? This cannot be undone.",
      )
    )
      act("/erase/request", "POST", { leave: false });
    return;
  }
  if (
    !confirm(
      "Ask " +
        S.names[1 - ME] +
        " to erase everything you share? Nothing is erased unless they agree.",
    )
  )
    return;
  act("/erase/request", "POST", {
    leave: confirm(
      "Should you also leave this pairing once it is erased? (OK = leave, Cancel = stay paired)",
    ),
  });
};
// ---- presence (opt-in, and only shown when BOTH of you turn it on)
const ago = (t) => {
  const m = Math.round((Date.now() - new Date(t)) / 6e4);
  return m < 60
    ? m + " min ago"
    : m < 1440
      ? Math.round(m / 60) + " h ago"
      : Math.round(m / 1440) + " d ago";
};
function rpr() {
  const p = S.presence;
  $("#pres").textContent = p.partner
    ? Date.now() - new Date(p.partner) < 12e4
      ? S.names[1 - ME] + " is here now"
      : S.names[1 - ME] + " was here " + ago(p.partner)
    : "";
  $("#pt").textContent = "show when I am around: " + (p.on ? "on" : "off");
}
$("#pt").onclick = () => act("/settings", "POST", { presence: !S.presence.on });
// ---- error reports to our own server log (max 5 per page load; intentional "throw 0" is ignored)
let sent = 0;
const rep = (msg, where) => {
  if (!TOKEN || sent++ >= 5) return;
  fetch(API + "/api/v1/log", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: "Bearer " + TOKEN,
    },
    body: JSON.stringify({ msg: String(msg), where: String(where) }),
  }).catch(() => {});
};
addEventListener("error", (e) => rep(e.message, e.filename + ":" + e.lineno));
addEventListener("unhandledrejection", (e) => {
  if (e.reason !== 0)
    rep((e.reason && e.reason.message) || e.reason, "promise");
});

// ---- offline action queue: only idempotent actions are held; the server stays the source of truth
const Q_OK = [
  /^\/tasks\/[^/]+\/complete$/,
  /^\/question\/answer$/,
  /^\/mood$/,
  /^\/bucket\/[^/]+\/done$/,
];
function enqueue(path, method, body) {
  if (!Q_OK.some((r) => r.test(path))) return toast("you are offline");
  const q = JSON.parse(localStorage.getItem("pm_queue") || "[]");
  if (q.length >= 50) return toast("too many waiting actions");
  q.push({ path, method: method || "POST", body, ts: Date.now() });
  localStorage.setItem("pm_queue", JSON.stringify(q));
  const m = /^\/tasks\/([^/]+)\/complete$/.exec(path),
    t = m && S.tasks.find((x) => x.id === m[1]);
  if (t) {
    t.done = true;
    render();
  } // show it right away
  toast("offline: saved, will send when you are back");
}
let flushing = 0;
async function flush() {
  if (flushing || !TOKEN || !navigator.onLine) return;
  flushing = 1;
  try {
    const q = JSON.parse(localStorage.getItem("pm_queue") || "[]");
    if (!q.length) return;
    while (q.length) {
      const it = q[0];
      if (Date.now() - it.ts < 432e5) {
        // older than 12h: drop, the day has moved on
        let r;
        try {
          r = await fetch(API + "/api/v1" + it.path, {
            method: it.method,
            headers: {
              "content-type": "application/json",
              authorization: "Bearer " + TOKEN,
            },
            body: it.body ? JSON.stringify(it.body) : void 0,
          });
        } catch (e) {
          break;
        }
        if (r.status === 401) break;
      }
      q.shift();
      localStorage.setItem("pm_queue", JSON.stringify(q)); // sent, or rejected for good (already done): either way it is finished
    }
    if (!q.length) {
      S = await call("/state", "GET").catch(() => S);
      render();
    }
  } finally {
    flushing = 0;
  }
}
addEventListener("online", flush);

// ---- notification preferences (which pings, and quiet hours in your couple's timezone)
const NLAB = {
  task: "a task is finished",
  seal: "an answer is sealed or opened",
  boop: "a boop",
  mood: "a mood check-in",
  goal: "the weekly goal is done",
  coupon: "a coupon is cashed in",
  bucket: "a bucket item is ticked",
  shop: "a wardrobe purchase",
};
function rnp() {
  if (
    document.activeElement &&
    document.activeElement.tagName === "SELECT" &&
    $("#np").contains(document.activeElement)
  )
    return; // don't yank a dropdown while it is open
  const n = S.settings.notify,
    hrs = [...Array(24).keys()]
      .map(
        (h) => `<option value="${h}">${String(h).padStart(2, "0")}:00</option>`,
      )
      .join("");
  $("#np").innerHTML =
    `<p class="font-semibold">ping me when…</p>` +
    n.types
      .map(
        (t) =>
          `<label class="flex items-center gap-2 py-0.5"><input type="checkbox" data-nt="${t}" ${n.off.includes(t) ? "" : "checked"}> ${NLAB[t]}</label>`,
      )
      .join("") +
    `<label class="flex items-center gap-2 mt-2 flex-wrap"><input type="checkbox" id="qon" ${n.quiet.on ? "checked" : ""}> quiet hours <select id="qf">${hrs}</select> to <select id="qt">${hrs}</select></label><p class="text-xs opacity-70 mt-1">requests to erase your shared history always come through.</p>`;
  $("#qf").value = n.quiet.from;
  $("#qt").value = n.quiet.to;
}
$("#np").onchange = () =>
  act("/settings", "POST", {
    notify: {
      off: $$("#np [data-nt]")
        .filter((x) => !x.checked)
        .map((x) => x.dataset.nt),
      quiet: {
        on: $("#qon").checked,
        from: +$("#qf").value,
        to: +$("#qt").value,
      },
    },
  });
$("#lo").onclick = async () => {
  if (!confirm("Sign out on every device you are signed in on?")) return;
  try {
    await call("/logout-all", "POST");
  } catch (e) {}
  clearCapsulePhotos();
  ["pm_token", "pm_state", "pm_queue"].forEach((k) =>
    localStorage.removeItem(k),
  );
  location.reload();
};

// ---- first run: name the pet and pick a task pack
function ron() {
  const has = $("#onb");
  if (S.onboarded) {
    if (has) has.remove();
    return;
  }
  if (has) return;
  const o = document.createElement("div");
  o.id = "onb";
  o.className = "fixed inset-0 z-[85] bg-ink/95 overflow-y-auto p-5";
  o.innerHTML = `<div class="max-w-md mx-auto"><h2 class="hand text-4xl mt-6">welcome ♥</h2><p class="text-sm opacity-80 mb-4">name your pet and pick the daily tasks that fit you two. you can change every task later.</p><input id="onn" maxlength="14" value="${esc(S.pet.name)}" aria-label="pet name" class="w-full bg-deep border-2 border-sky rounded-xl px-3 py-2 mb-4 outline-none"><div class="flex flex-col gap-3">${S.packs.map((p, i) => `<button data-pack="${esc(p.id)}" class="card text-left px-4 py-3 ${i % 2 ? "tilt-a" : "tilt-b"}"><b class="hand text-2xl">${esc(p.label)}</b><div class="text-xs opacity-70">${p.tasks.map(esc).join(" · ")}</div></button>`).join("")}</div></div>`;
  o.onclick = (e) => {
    const b = e.target.closest("[data-pack]");
    if (b)
      act("/pack", "POST", {
        id: b.dataset.pack,
        petName: $("#onn").value.trim(),
      });
  };
  document.body.appendChild(o);
}
// ---- report a problem (stored for the person running the server)
$("#fb").onclick = async () => {
  const t = prompt(
    "What went wrong, or what would help? A few words is plenty.",
  );
  if (!t || t.trim().length < 5) return;
  try {
    await call("/feedback", "POST", { text: t.trim() });
    toast("thank you, that reached us");
  } catch (e) {}
};
// ---- accessibility: text size + plainer font, remembered on this device
const TX = ["", "lg", "xl"],
  TXN = { "": "normal text", lg: "large text", xl: "extra large text" };
function rax() {
  const t = localStorage.getItem("pm_text") || "",
    f = localStorage.getItem("pm_font") || "";
  document.documentElement.dataset.text = t;
  document.documentElement.dataset.font = f;
  $("#tx").textContent = "text size: " + TXN[t];
  $("#ft").textContent = "font: " + (f === "plain" ? "plain" : "handwriting");
}
$("#tx").onclick = () => {
  localStorage.setItem(
    "pm_text",
    TX[(TX.indexOf(localStorage.getItem("pm_text") || "") + 1) % 3],
  );
  rax();
};
$("#ft").onclick = () => {
  localStorage.setItem(
    "pm_font",
    localStorage.getItem("pm_font") === "plain" ? "" : "plain",
  );
  rax();
};
$("#say").setAttribute("aria-live", "polite");
$("#toast").setAttribute("role", "status");
rax();
=======
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const API=(window.PAWMISE_API||'').replace(/\/$/,'');
let S,hold=0,ME=localStorage.getItem('pm_me')===null?null:+localStorage.getItem('pm_me'),KEY=localStorage.getItem('pm_key')||'';
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const dogScenes=new WeakMap();

function petSVG(levelOverride){
  const level=levelOverride??S?.pet?.level??1;
  return `<canvas class="dog-canvas" data-dog-level="${level}" aria-label="3D Golden Retriever, level ${level}"></canvas>`;
}

function drawFallbackDog(canvas,level){
  canvas.width=220;canvas.height=220;
  const ctx=canvas.getContext('2d'),s=canvas.width/220;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.scale(s,s);
  ctx.fillStyle='rgba(11,26,51,.16)';
  ctx.beginPath();ctx.ellipse(110,190,72,12,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#C98943';
  ctx.beginPath();ctx.ellipse(110,145,58,38,0,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.ellipse(110,92,48,45,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#E6B86A';
  ctx.beginPath();ctx.ellipse(110,112,29,20,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#A96A32';
  ctx.beginPath();ctx.ellipse(64,82,15,38,-0.42,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.ellipse(156,82,15,38,0.42,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#0B1A33';
  ctx.beginPath();ctx.arc(92,88,5,0,Math.PI*2);ctx.arc(128,88,5,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.ellipse(110,108,8,6,0,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#0B1A33';ctx.lineWidth=3;
  ctx.beginPath();ctx.arc(110,116,17,0.15*Math.PI,0.85*Math.PI);ctx.stroke();
  ctx.fillStyle='#C98943';
  ctx.fillRect(66,158,18,34);ctx.fillRect(136,158,18,34);
  ctx.save();ctx.translate(166,135);ctx.rotate(-0.65);ctx.fillRect(0,-6,55,12);ctx.restore();
  ctx.setTransform(1,0,0,1,0,0);
  if(level>=10){ctx.fillStyle='#FFE18A';ctx.beginPath();ctx.moveTo(76,42);ctx.lineTo(88,20);ctx.lineTo(102,38);ctx.lineTo(110,12);ctx.lineTo(118,38);ctx.lineTo(132,20);ctx.lineTo(144,42);ctx.closePath();ctx.fill();}
}

function createDogScene(canvas){
  if(!window.THREE||typeof window.THREE.Scene!=='function')return null;
  const level=+canvas.dataset.dogLevel||1;
  const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  renderer.setSize(canvas.clientWidth||220,canvas.clientHeight||220,false);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(28,1,0.1,100);camera.position.set(0,1.0,9.8);camera.lookAt(0,.05,0);
  scene.add(new THREE.HemisphereLight(0xE6F0FB,0x12305A,1.35));
  const key=new THREE.DirectionalLight(0xFFF1D2,1.8);key.position.set(-4,6,5);scene.add(key);
  const rim=new THREE.DirectionalLight(0x71B6FF,.8);rim.position.set(5,2,-3);scene.add(rim);
  const gold=0xC99045,lightGold=0xE0B66B,darkGold=0x9A602D,ink=0x0B1A33;
  const mat=(color,rough=.72)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:0});
  const dog=new THREE.Group();scene.add(dog);
  const sph=(name,radius,color,x,y,z,sx=1,sy=1,sz=1)=>{
    const mesh=new THREE.Mesh(new THREE.SphereGeometry(radius,32,20),mat(color));
    mesh.name=name;mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);mesh.castShadow=true;mesh.receiveShadow=true;dog.add(mesh);return mesh;
  };
  const size=.82+(level>=3?0.05:0)+(level>=6?.08:0)+(level>=10?.12:0);
  dog.scale.setScalar(size);
  sph('body',1.55,gold,0,-.35,.15,1.15,.82,.7);
  sph('chest',.95,lightGold,-.05,-.65,1.05,.95,.85,.58);
  sph('head',1.02,gold,0,.72,.95,.9,.82,.82);
  sph('muzzle',.58,lightGold,0,.28,1.62,.95,.62,.75);
  sph('nose',.18,ink,0,.40,2.09,.95,.62,.55);
  const earGeo=new THREE.SphereGeometry(.62,24,16);
  [-1,1].forEach(side=>{
    const ear=new THREE.Mesh(earGeo,mat(darkGold));ear.position.set(side*.82,.55,1.05);ear.scale.set(.42,1.15,.38);ear.rotation.z=side*.13;ear.castShadow=true;dog.add(ear);
  });
  const eyes=[];
  [-1,1].forEach(side=>{
    eyes.push(sph('eye',.10,ink,side*.34,.84,1.79,.72,1,1));
    sph('brow',.23,lightGold,side*.34,1.24,1.58,.75,.25,.45);
  });
  sph('paw',.30,gold,-.78,-1.35,.95,.75,1.0,.75);sph('paw',.30,gold,.78,-1.35,.95,.75,1.0,.75);
  sph('paw',.28,gold,-.75,-1.48,-.35,.75,.65,.75);sph('paw',.28,gold,.75,-1.48,-.35,.75,.65,.75);
  const tail=new THREE.Mesh(new THREE.CylinderGeometry(.14,.21,1.35,16),mat(lightGold));tail.name='tail';tail.position.set(0,-.15,-1.45);tail.rotation.x=-.95;tail.rotation.z=.12;tail.castShadow=true;dog.add(tail);
  const accessory=S?.accessory||'none';
  if(accessory==='bow'){
    [-1,1].forEach(side=>{const b=new THREE.Mesh(new THREE.TorusGeometry(.28,.09,12,24),mat(0xFF86A8,.45));b.position.set(side*.28,.35,2.22);b.scale.set(1.1,.72,.35);b.rotation.y=side*.35;dog.add(b)});
  }
  if(accessory==='collar'){
    const collar=new THREE.Mesh(new THREE.TorusGeometry(.92,.09,16,32),mat(0xDFAF55,.5));collar.position.set(0,.05,1.15);collar.rotation.x=Math.PI/2;dog.add(collar);
  }
  if(accessory==='crown'){
    const crown=new THREE.Group();
    for(let i=-2;i<=2;i++){const spike=new THREE.Mesh(new THREE.ConeGeometry(.12,.55,12),mat(0xFFE18A,.35));spike.position.set(i*.24,.1,0);spike.rotation.z=i===0?0:i*.12;crown.add(spike)}
    crown.position.set(0,1.72,1.02);crown.rotation.x=.05;dog.add(crown);
  }
  const shadow=new THREE.Mesh(new THREE.CircleGeometry(1.7,32),new THREE.MeshBasicMaterial({color:0x06132A,transparent:true,opacity:.24,depthWrite:false}));
  shadow.rotation.x=-Math.PI/2;shadow.position.y=-1.68;shadow.scale.y=.42;scene.add(shadow);
  canvas.dataset.ready='true';
  dogScenes.set(canvas,{renderer,scene,camera,dog,tail,eyes,level,tiltX:0,tiltY:0,reaction:0});
  let started=false;
  const animate=(now)=>{
    if(!canvas.isConnected){dogScenes.delete(canvas);return;}
    const state=dogScenes.get(canvas);if(!state)return;
    const t=now*.001;
    state.dog.position.y=Math.sin(t*1.7)*.025;
    state.dog.rotation.y+=((state.tiltX||0)-state.dog.rotation.y)*.08;
    state.dog.rotation.x+=((state.tiltY||0)-state.dog.rotation.x)*.08;
    state.tail.rotation.z=.12+Math.sin(t*(level>=6?8:5))*((state.reaction||0)>0?.65:.28);
    const blinkPhase=t%4.8;
    const blink=blinkPhase>4.55&&blinkPhase<4.72?.12:1;
    state.eyes.forEach(eye=>eye.scale.y=blink);
    if(state.reaction>0)state.reaction--;
    state.renderer.render(state.scene,state.camera);
    requestAnimationFrame(animate);
  };
  if(!started){started=true;requestAnimationFrame(animate)}
  canvas.onpointermove=e=>{const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;const state=dogScenes.get(canvas);if(state){state.tiltX=x*.28;state.tiltY=-y*.12}};
  canvas.onpointerleave=()=>{const state=dogScenes.get(canvas);if(state){state.tiltX=0;state.tiltY=0}};
  canvas.onclick=()=>{const state=dogScenes.get(canvas);if(state)state.reaction=90};
  return {renderer,scene,camera,dog,tail};
}

function syncDogCanvases(){
  document.querySelectorAll('canvas.dog-canvas').forEach(canvas=>{
    if(canvas.dataset.ready)return;
    if(window.THREE){
      createDogScene(canvas);
    }else{
      drawFallbackDog(canvas,+canvas.dataset.dogLevel||1);
    }
  });
}

function fl(t,x,y){const e=document.createElement('span');e.className='fl';e.textContent=t;e.style.cssText=`left:${x}px;top:${y}px;color:#9CCBFF;font-size:22px`;document.body.appendChild(e);setTimeout(()=>e.remove(),1000)}
function burst(){const r=$('#pet').getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;for(let i=0;i<26;i++){const e=document.createElement('i');e.className='cf';e.style.cssText=`left:${cx}px;top:${cy}px;background:hsl(${195+Math.random()*50} 85% ${55+Math.random()*30}%);--dx:${Math.random()*300-150}px;--dy:${-20-Math.random()*260}px;--r:${Math.random()*720}deg`;document.body.appendChild(e);setTimeout(()=>e.remove(),1300)}}
function say(t){$('#say').textContent=t;hold=Date.now()+3000}
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('show');setTimeout(()=>e.classList.remove('show'),2200)}

async function call(path,method='POST',body){
  const r=await fetch(API+'/api'+path,{method,headers:{'content-type':'application/json','x-pawmise-key':KEY},body:body?JSON.stringify(body):undefined});
  if(r.status===401){localStorage.removeItem('pm_key');KEY='';showLock();throw 0}
  if(r.status===402){toast('not enough exp yet');throw 0}
  if(!r.ok){toast('server hiccup');throw 0}
  return r.json();
}
let busy=0;
async function act(path,method,body){
  busy=1;
  try{
    const lv=S?.pet.level;S=await call(path,method,body);render();
    if(S.cardPull?.length)showCardReveal(S.cardPull);
    if(S.pet.level>lv){burst();navigator.vibrate?.([30,40,30]);const ev=[3,6,10].includes(S.pet.level);toast(ev?`${S.pet.name} evolved!`:`level ${S.pet.level}`);say(ev?'whoa. new body.':'stronger. rounder.')}
  }catch(e){}finally{busy=0}
}
function rq(){const q=S.q;$('#qp').textContent=q.prompt;$('#sw').textContent=ME==null?'':'you: '+S.names[ME];
$('#slots').innerHTML=[0,1].map(k=>{let b;const mine=k===ME;
if(q.rev)b=`<p class="hand text-2xl leading-6 mt-2 flip">${esc(q.s[k])}</p>`;
else if(q.l[k])b=`<svg viewBox="0 0 120 70" class="w-24 mx-auto mt-2"><rect x="2" y="2" width="116" height="66" rx="6" fill="#BBD6F4" stroke="#0B1A33" stroke-width="3"/><path d="M4 6l56 36 56-36" fill="none" stroke="#0B1A33" stroke-width="3"/><circle cx="60" cy="42" r="12" fill="#2F80ED" stroke="#0B1A33" stroke-width="3"/><text x="60" y="47" text-anchor="middle" font-size="14" font-weight="800" fill="#E6F0FB">${esc(S.names[k][0]||'?')}</text></svg>`;
else if(mine)b=`<textarea id="ta${k}" rows="2" maxlength="280" placeholder="write it, then seal it" class="w-full mt-2 bg-white/60 border-2 border-ink rounded-xl p-2 text-sm outline-none"></textarea><button data-seal="${k}" class="hand text-xl text-ocean">seal it ↴</button>`;
else b=`<p class="hand text-xl text-ocean mt-2">still writing…</p>`;
return `<div class="card px-4 py-3 ${k?'tilt-a':'tilt-b'}"><span class="hand text-lg"><b data-ren="${k}" class="underline decoration-dotted decoration-ocean">${esc(S.names[k])}</b>${q.l[k]&&!q.rev?' · sealed':''}${mine?' (you)':''}</span>${b}</div>`}).join('');
$('#brk').classList.toggle('hidden',!(q.l[0]&&q.l[1])||!!q.rev);$('#nxt').classList.toggle('hidden',!q.rev)}
function render(){const p=S.pet,dn=S.tasks.filter(t=>t.done).length;
$('#pet').innerHTML=petSVG();$('#nm').textContent=p.name;$('#lv').textContent='lv '+p.level;
syncDogCanvases();
document.body.dataset.theme=S.theme||'ocean';
$('#xp').textContent=`${p.exp} / ${p.next}`;$('#fill').style.width=p.exp/p.next*100+'%';$('#streak').textContent=S.streak;
if(Date.now()>hold)$('#say').textContent=['psst… feed me tasks','okay, we are getting somewhere','that is the good stuff'][dn?dn===S.tasks.length?2:1:0];
$('#cnt').textContent=`${dn}/${S.tasks.length}`;
$('#tasks').innerHTML=S.tasks.map((t,i)=>`<div data-i="${i}" class="card relative px-4 py-3 flex items-center gap-3 cursor-pointer ${i%2?'tilt-a':'tilt-b'} ${t.done?'opacity-75':''}"><span class="w-6 h-6 rounded-full border-[3px] border-ink grid place-items-center text-sm ${t.done?'bg-ocean text-paper':''}">${t.done?'✓':''}</span><span class="flex-1"><b class="${t.done?'line-through':''}">${esc(t.label)}</b><span class="block hand text-base text-ocean">${esc(t.category)} · ${esc(t.schedule)}${t.approval?' · approval':''}</span></span>${t.done?t.approval&&t.approvedBy<0&&t.by!==ME?`<button data-approve="${i}" class="hand text-lg text-ocean">approve</button>`:'':`<span data-edit="${i}" class="px-1 opacity-50">✎</span><span data-del="${i}" class="px-1 font-bold opacity-50">×</span>`}${t.done&&t.by>=0?`<span class="hand text-base opacity-60">${esc(S.names[t.by][0])}</span>`:''}<span class="hand text-xl text-ocean">+${t.exp}</span>${t.done?'<span class="stamp">DONE</span>':''}</div>`).join('');
$('#weekly').innerHTML=`<div class="flex items-center justify-between"><span class="hand text-2xl">weekly goal</span><b class="hand text-2xl text-ocean">${S.weekly.progress}/${S.weekly.target}</b></div><div class="track mt-2"><div class="fill" style="width:${S.weekly.progress/S.weekly.target*100}%"></div></div><button id="freeze" class="hand text-lg text-ocean mt-2">${S.freezeTokens?'use a streak freeze':'freeze used'}</button>`;
renderMore();
rs();
rq()}


$('#tasks').onclick=e=>{const ap=e.target.closest('[data-approve]');if(ap){const t=S.tasks[+ap.dataset.approve];return act('/tasks/'+t.id+'/approve','POST')}const ed=e.target.closest('[data-edit]');if(ed){const t=S.tasks[+ed.dataset.edit],l=prompt('task',t.label);if(!l)return;const x=prompt('exp (5-100)',t.exp);return act('/tasks/'+t.id,'PATCH',{label:l,exp:x,category:t.category,schedule:t.schedule,dueDays:t.dueDays,approval:t.approval})}const d=e.target.closest('[data-del]');if(d)return act('/tasks/'+S.tasks[+d.dataset.del].id,'DELETE');const c=e.target.closest('[data-i]');if(!c)return;const t=S.tasks[+c.dataset.i];if(t.done)return;const r=c.getBoundingClientRect();fl('+'+t.exp+' exp',r.right-90,r.top);navigator.vibrate?.(12);act('/tasks/'+t.id+'/complete','POST',{slot:ME})};
$('#addf').onsubmit=e=>{e.preventDefault();const v=$('#ni').value.trim();if(!v)return;const due=[...$$('#customDays input:checked')].map(x=>+x.value);$('#ni').value='';act('/tasks','POST',{label:v,exp:+$('#ne').value,category:$('#nc').value,schedule:$('#ns').value,dueDays:due.length?due:[0,1,2,3,4,5,6],approval:$('#na').checked})};
$('#slots').onclick=e=>{const s=e.target.dataset.seal,r=e.target.dataset.ren;if(s!=null){const v=$('#ta'+s).value.trim();if(!v)return $('#ta'+s).focus();navigator.vibrate?.(20);act('/question/answer','POST',{slot:+s,text:v})}if(r!=null&&+r===ME){const n=prompt('name',S.names[r]);if(n&&n.trim())act('/profile','POST',{slot:+r,name:n.trim()})}};
$('#brk').onclick=e=>{const r=e.target.getBoundingClientRect();fl('+25 exp',r.left+r.width/2-40,r.top);act('/question/reveal')};
$('#nxt').onclick=()=>act('/question/next');
$('#nm').onclick=()=>{const n=prompt('name your pet',S.pet.name);if(n&&n.trim())act('/profile','POST',{petName:n.trim()})};
$('#rr').onclick=()=>{act('/profile','POST',{reroll:true});say('fresh look.')};
$('#pet').onclick=e=>{const p=$('#pet'),canvas=p.querySelector('canvas'),state=canvas&&dogScenes.get(canvas);if(state)state.reaction=120;p.classList.remove('sq');void p.offsetWidth;p.classList.add('sq');fl('♥',e.clientX-8,e.clientY-20);say(['boop!','good pup','wag wag','you two are cute'][Math.random()*4|0]);navigator.vibrate?.(10)};
$$('[data-t]').forEach(b=>b.onclick=()=>{$$('[data-t]').forEach(x=>x.classList.toggle('on',x===b));$$('.pn').forEach(p=>p.classList.toggle('hidden',p.id!=='p-'+b.dataset.t))});
for(let i=0;i<12;i++){const b=document.createElement('i'),s=6+Math.random()*16;b.className='bub';b.style.cssText=`left:${Math.random()*100}%;width:${s}px;height:${s}px;animation-duration:${5+Math.random()*7}s;animation-delay:-${Math.random()*8}s`;$('#port').prepend(b)}
function renderMore(){
  renderCards('all');
  $('#happy').textContent=S.petCare.happiness;$('#hungry').textContent=S.petCare.hunger;
  $('#happyFill').style.width=S.petCare.happiness+'%';$('#hungryFill').style.width=S.petCare.hunger+'%';
  $('#anni').value=S.anniversary||'';$('#theme').value=S.theme||'ocean';$('#accessory').value=S.accessory||'none';$('#qcat').value=S.questionCategory||'balanced';
  [0,1,2].forEach(i=>$('#pn'+i).checked=!!S.notificationPrefs[i]);
  $('#memories').innerHTML=(S.memories||[]).map(m=>`<div class="border-t-2 border-sky/40 pt-3">${m.photo?`<img src="${esc(m.photo)}" alt="Pawmise memory" class="w-full max-h-48 object-cover rounded-xl mb-2" onerror="this.remove()">`:''}<p class="hand text-lg">${esc(m.day)} · ${esc(m.mood)}</p>${m.note?`<p class="text-sm">${esc(m.note)}</p>`:''}</div>`).join('');
  syncDogCanvases();
}
function rs(){
  $('#wal').textContent=S.wallet;
  $('#packs').innerHTML=(S.cards?.packs||[]).map(p=>`<div class="card px-4 py-3 flex items-center gap-3"><div class="flex-1"><b class="hand text-2xl">${esc(p.name)}</b><span class="block text-sm opacity-70">${esc(p.guarantee)}</span></div><button data-pack="${p.id}" ${S.wallet>=p.cost?'':'disabled'} class="hand text-xl px-3 py-1 rounded-lg ${S.wallet>=p.cost?'bg-ocean text-paper':'bg-ink/10 text-ink/40'}">${p.cost} exp</button></div>`).join('');
  $('#rw').innerHTML=S.coupons.map((c,i)=>{const ok=S.wallet>=c.cost;return `<div class="card px-4 py-3 flex items-center gap-3 ${i%2?'tilt-a':'tilt-b'}" style="border-left:6px dashed #2F80ED"><b class="flex-1">${esc(c.label)}</b>${c.custom?`<span data-cdel="${c.id}" class="px-1 font-bold opacity-50">×</span>`:''}<button data-buy="${c.id}" ${ok?'':'disabled'} class="hand text-xl px-3 rounded-lg ${ok?'bg-ocean text-paper':'bg-ink/10 text-ink/40'}">${c.cost} exp</button></div>`}).join('');
  $('#st').innerHTML=S.stash.length?S.stash.map(s=>`<div class="card px-4 py-3 flex items-center gap-3 ${s.used?'opacity-50':''}"><b class="flex-1 ${s.used?'line-through':''}">${esc(s.label)}</b>${s.used?'<span class="hand text-lg">used</span>':`<button data-use="${s.id}" class="hand text-xl text-ocean">use it →</button>`}</div>`).join(''):'<p class="hand text-xl text-sky">nothing yet. earn, then spend.</p>';
}
const cardEmoji=set=>({'Everyday Paws':'🐾','Adventure Club':'🦮','Seasons':'🍂','Golden Style':'🎀','Pawmise Memories':'💙','Golden Legends':'👑'}[set]||'🐕');
const rarityRank={Common:1,Uncommon:2,Rare:3,Epic:4,Legendary:5,Mythic:6};
function cardMarkup(card,reveal=false){
  const rarity=card.rarity.toLowerCase();
  const stars='★'.repeat(card.rating);
  return `<article class="collect-card rarity-${rarity} ${reveal?'reveal-card':''}"><div class="paw-art">${cardEmoji(card.set)}</div><p class="hand text-lg leading-5">${esc(card.name)}</p><p class="text-xs opacity-70">${esc(card.rarity)} · ${stars}</p>${card.quantity?`<b class="absolute bottom-2 right-2 text-sm">×${card.quantity}</b>`:''}</article>`;
}
function renderCards(filter='all'){
  const all=S.cards?.collection||[];
  const rank={rare:3,epic:4,mythic:6}[filter];
  const visible=filter==='all'?all:rank?all.filter(c=>rarityRank[c.rarity]>=rank):all.filter(c=>c.rarity===filter);
  $('#cardCount').textContent=`${visible.length}/${S.cards?.total||60}`;
  $('#cards').innerHTML=visible.length?visible.map(c=>cardMarkup(c)).join(''):'<p class="hand text-xl text-sky col-span-2">cards are waiting to be drawn</p>';
}
function showCardReveal(cards){
  $('#revealTitle').textContent=cards.length>1?'new paw packs!':'new card!';
  $('#revealCards').innerHTML=cards.map(c=>cardMarkup(c,true)).join('');
  $('#cardReveal').classList.remove('hidden');$('#cardReveal').classList.add('grid');
}
$('#closeReveal').onclick=()=>{$('#cardReveal').classList.add('hidden');$('#cardReveal').classList.remove('grid')};
$('#packs').onclick=async e=>{
  const b=e.target.closest('[data-pack]');if(!b)return;
  if(S.wallet<({paw:150,golden:400,champion:800}[b.dataset.pack]))return;
  burst();await act('/cards/packs/'+b.dataset.pack+'/open','POST');
};
$('#collectionFilters').onclick=e=>{
  const b=e.target.closest('[data-filter]');if(!b)return;
  $$('[data-filter]').forEach(x=>x.classList.toggle('on',x===b));renderCards(b.dataset.filter);
};
$('#rw').onclick=e=>{const b=e.target.closest('[data-buy]'),d=e.target.closest('[data-cdel]');if(d)return act('/coupons/'+d.dataset.cdel,'DELETE');if(b&&!b.disabled){burst();toast('stashed!');navigator.vibrate?.(20);act('/coupons/'+b.dataset.buy+'/redeem')}};
$('#st').onclick=e=>{const b=e.target.closest('[data-use]');if(b)act('/stash/'+b.dataset.use+'/use')};
$('#cf').onsubmit=e=>{e.preventDefault();const l=$('#cl').value.trim();if(!l)return;$('#cl').value='';act('/coupons','POST',{label:l,cost:+$('#cc').value})};
const dayNames=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
$('#customDays').innerHTML=dayNames.map((n,i)=>`<label class="text-sm px-2 py-1 border border-sky rounded-lg"><input type="checkbox" value="${i}" checked> ${n}</label>`).join('');
$('#ns').onchange=()=>$('#customDays').classList.toggle('hidden',$('#ns').value!=='custom');
$('#evo').onclick=()=>{$$('[data-t]').forEach(x=>x.classList.toggle('on',x.dataset.t==='more'));$$('.pn').forEach(p=>p.classList.toggle('hidden',p.id!=='p-more'))};
$('#weekly').onclick=e=>{if(e.target.id==='freeze'&&S.freezeTokens)act('/streak/freeze','POST')};
$('#qcat').onchange=()=>act('/profile','POST',{questionCategory:$('#qcat').value});
$('#saveAnni').onclick=()=>act('/profile','POST',{anniversary:$('#anni').value});
$('#theme').onchange=()=>act('/profile','POST',{theme:$('#theme').value});
$('#accessory').onchange=()=>act('/profile','POST',{accessory:$('#accessory').value});
$('#savePrefs').onclick=()=>act('/profile','POST',{notificationPrefs:[$('#pn0').checked,$('#pn1').checked,$('#pn2').checked]});
$('#saveMem').onclick=()=>{const note=$('#memNote').value.trim();if(!note&&!$('#memPhoto').value.trim())return;act('/memory','POST',{prompt:S.q.prompt,mood:$('#memMood').value,photo:$('#memPhoto').value.trim(),note});$('#memNote').value='';$('#memPhoto').value=''};
function showLock(){
  $('#lock').classList.remove('hidden');$('#lock').classList.add('grid');
  setTimeout(()=>$('#lockkey').focus(),50);
}
function loadApp(){
  if(!KEY){showLock();return;}
  call('/state','GET').then(s=>{S=s;ME=s.me;$('#lock').classList.add('hidden');$('#lock').classList.remove('grid');render();who()}).catch(()=>{});
}
$('#lockf').onsubmit=e=>{e.preventDefault();const value=$('#lockkey').value.trim();if(!value)return $('#lockkey').focus();KEY=value;localStorage.setItem('pm_key',KEY);$('#lockkey').value='';loadApp()};
loadApp();

function who(){
  if(ME!==null||document.getElementById('who'))return;
  const o=document.createElement('div');o.id='who';o.className='fixed inset-0 z-[90] bg-ink/95 grid place-items-center p-6';
  o.innerHTML=`<div class="card tape px-6 py-6 text-center max-w-xs w-full"><p class="hand text-3xl mb-1">who's holding this phone?</p><p class="text-sm opacity-70 mb-4">answers stay sealed until you both open them.</p><div class="flex gap-3">${[0,1].map(k=>`<button data-me="${k}" class="flex-1 bg-ocean text-paper font-extrabold py-3 rounded-xl">${esc(S.names[k])}</button>`).join('')}</div></div>`;
  o.onclick=e=>{const k=e.target.dataset.me;if(k==null)return;ME=+k;localStorage.setItem('pm_me',k);o.remove();render()};
  document.body.appendChild(o);
}

$('#hb').onclick=async()=>{
  const b=$('#book');
  if(!b.classList.contains('hidden')){b.classList.add('hidden');b.classList.remove('flex');return}
  const h=await call('/history','GET');
  b.innerHTML=h.length?h.map((x,i)=>`<div class="card px-4 py-3 ${i%2?'tilt-a':'tilt-b'}"><p class="hand text-lg opacity-70">${esc(x.day)}</p><p class="font-semibold text-sm mb-2">${esc(x.prompt)}</p>${x.a.map((t,k)=>`<p class="hand text-xl leading-5"><b>${esc(S.names[k])}:</b> ${esc(t)}</p>`).join('')}</div>`).join(''):'<p class="hand text-xl text-sky">no memories yet. break some seals.</p>';
  b.classList.remove('hidden');b.classList.add('flex');
};
// live sync between your two phones; never re-render while someone is typing an answer
const sync=()=>{
  if(busy||document.hidden||!S)return;
  const ta=$('#slots textarea');if(ta&&(ta.value||document.activeElement===ta))return;
  call('/state','GET').then(s=>{S=s;ME=s.me;render()}).catch(()=>{});
};
setInterval(sync,15000);document.addEventListener('visibilitychange',sync);

const b64=s=>Uint8Array.from(atob((s+'='.repeat((4-s.length%4)%4)).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
$('#bell').onclick=async()=>{try{
  if(!('serviceWorker'in navigator&&'PushManager'in window))return toast('add to home screen first');
  if(await Notification.requestPermission()!=='granted')return toast('notifications blocked');
  const{key}=await call('/push/key','GET');if(!key)return toast('push not set up on server');
  const reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(key)});
  await call('/push/subscribe','POST',{sub:sub.toJSON()});toast('you will be pinged');
}catch(e){toast('could not enable')}};
>>>>>>> origin/main
