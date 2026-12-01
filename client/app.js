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
const answerDraftKey = () => {
  let owner = 2166136261;
  for (const c of TOKEN) owner = Math.imul(owner ^ c.charCodeAt(0), 16777619);
  const question = S.q.id || encodeURIComponent(S.q.prompt);
  return `pm_answer_draft:${(owner >>> 0).toString(36)}:${S.today}:${ME}:${question}`;
};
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
function say(t, duration = 3000) {
  $("#say").textContent = t;
  hold = Date.now() + duration;
}
function toast(t) {
  const e = $("#toast");
  e.textContent = t;
  e.classList.add("show");
  setTimeout(() => e.classList.remove("show"), 2200);
}

const lastWarmMoment = {};
function showWarmMoment(kind) {
  const text = window.PawmiseMoments?.messageFor(
    kind,
    Math.random,
    lastWarmMoment[kind],
  );
  if (!text) return;
  lastWarmMoment[kind] = text;
  say(text, 5200);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = $("#pet").getBoundingClientRect();
  if (!r.width || !r.height) return;
  fl("♥", r.left + r.width * 0.38, r.top + r.height * 0.38);
  fl("✦", r.left + r.width * 0.62, r.top + r.height * 0.34);
}

function connectionState(state) {
  const banner = $("#connection");
  if (!banner) return;
  if (!TOKEN) {
    banner.classList.add("hidden");
    return;
  }
  const text = $("#connection-text"),
    retry = $("#connection-retry");
  banner.classList.toggle("hidden", state === "online");
  banner.dataset.state = state;
  retry.disabled = state === "connecting";
  text.textContent =
    state === "connecting"
      ? "Checking the connection…"
      : navigator.onLine
        ? "We cannot reach Pawmise right now. Your last saved view is still here. Retry; if it keeps failing, check that the API is awake and allows this site in CORS."
        : "You are offline. Your saved view stays here and queued actions will retry when you reconnect.";
}

async function call(path, method = "POST", body) {
  let r;
  try {
    r = await fetch(API + "/api/v1" + path, {
      method,
      headers: {
        "content-type": "application/json",
        authorization: "Bearer " + TOKEN,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    connectionState(r.status >= 500 ? "offline" : "online");
  } catch {
    connectionState("offline");
    throw new Error("offline");
  }
  if (r.status === 401) {
    localStorage.removeItem("pm_token");
    TOKEN = "";
    closeLiveUpdates();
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
  const undoToken = r.headers.get("x-undo-token");
  if (undoToken && j && typeof j === "object")
    Object.defineProperty(j, "_undoToken", { value: undoToken });
  return j;
}
let pendingUndos = [],
  undoTimer = null;
function refreshUndoToast() {
  pendingUndos = pendingUndos.filter((item) => item.expires > Date.now());
  const panel = $("#undo-toast");
  if (!pendingUndos.length) {
    panel.classList.add("hidden");
    clearTimeout(undoTimer);
    undoTimer = null;
    return;
  }
  panel.classList.remove("hidden");
  $("#undo-text").textContent =
    pendingUndos.length > 1
      ? "Deleted. You can undo the latest change."
      : "Deleted. You can bring it back for a few seconds.";
  clearTimeout(undoTimer);
  undoTimer = setTimeout(
    refreshUndoToast,
    Math.max(0, pendingUndos[0].expires - Date.now()),
  );
}
function showUndo(token) {
  pendingUndos.push({ token, expires: Date.now() + 10000 });
  refreshUndoToast();
}
$("#undo-action").onclick = async () => {
  refreshUndoToast();
  const item = pendingUndos[pendingUndos.length - 1],
    button = $("#undo-action");
  if (!item || busy) return;
  busy = 1;
  button.disabled = true;
  try {
    S = await call("/undo", "POST", { token: item.token });
    ME = S.me;
    pendingUndos.pop();
    render();
    refreshUndoToast();
    toast("brought it back");
  } catch {
    $("#undo-text").textContent =
      "Could not undo that yet. Check the connection and try again.";
  } finally {
    busy = 0;
    button.disabled = false;
  }
};
async function retryConnection() {
  if (!TOKEN) return;
  connectionState("connecting");
  try {
    S = await call("/state", "GET");
    ME = S.me;
    render();
    openLiveUpdates();
  } catch {
    connectionState("offline");
  }
}
$("#connection-retry").onclick = retryConnection;
let liveController = null,
  liveRetryTimer = null;
function closeLiveUpdates() {
  clearTimeout(liveRetryTimer);
  liveRetryTimer = null;
  if (liveController) liveController.abort();
  liveController = null;
}
function openLiveUpdates() {
  closeLiveUpdates();
  if (!TOKEN || !S || !window.ReadableStream) return;
  const controller = new AbortController();
  liveController = controller;
  const listen = async () => {
    let delay = 5000;
    try {
      const response = await fetch(API + "/api/v1/events", {
        headers: { authorization: "Bearer " + TOKEN },
        signal: controller.signal,
      });
      if (response.status === 401) {
        await call("/state", "GET");
        return;
      }
      if (response.status === 429) delay = 15000;
      if (!response.ok || !response.body) throw new Error("live stream unavailable");
      const reader = response.body.getReader(),
        decoder = new TextDecoder();
      let buffer = "";
      while (!controller.signal.aborted) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const blocks = buffer.split(/\r?\n\r?\n/);
        buffer = blocks.pop() || "";
        if (blocks.some((block) => /^event:\s*changed\s*$/m.test(block)))
          sync();
      }
    } catch (e) {
      if (controller.signal.aborted) return;
    }
    if (liveController === controller && !controller.signal.aborted) {
      liveRetryTimer = setTimeout(openLiveUpdates, delay);
    }
  };
  listen();
}
let busy = 0;
async function act(path, method, body) {
  busy = 1;
  try {
    const previous = S,
      lv = S?.pet.level;
    S = await call(path, method, body);
    const undoToken = S._undoToken;
    ME = S.me;
    const moment = window.PawmiseMoments?.detect(previous, S);
    render();
    if (S.pet.level > lv) {
      burst();
      sfx("up");
      haptic([30, 40, 30]);
      const ev = [3, 6, 10].includes(S.pet.level);
      toast(ev ? `${S.pet.name} evolved!` : `level ${S.pet.level}`);
      say(ev ? "whoa. new body." : "stronger. rounder.");
    } else if (moment) showWarmMoment(moment);
    if (previous?.solo !== S.solo) openLiveUpdates();
    if (undoToken) showUndo(undoToken);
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
  if (q.l[ME]) localStorage.removeItem(answerDraftKey());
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
      else if (mine) {
        const draft = localStorage.getItem(answerDraftKey());
        let text = "",
          guess = "";
        try {
          if (draft) {
            const saved = JSON.parse(draft);
            text = typeof saved.text === "string" ? saved.text : "";
            guess = typeof saved.guess === "string" ? saved.guess : "";
          }
        } catch {
          localStorage.removeItem(answerDraftKey());
        }
        b = `<textarea id="ta${k}" rows="2" maxlength="280" placeholder="write it, then seal it" aria-label="Your answer" class="w-full mt-2 bg-white/60 border-2 border-ink rounded-xl p-2 text-sm outline-none">${esc(text)}</textarea><textarea id="tg${k}" rows="1" maxlength="280" placeholder="bonus: guess what they will say" aria-label="Optional guess" class="w-full mt-2 bg-white/60 border-2 border-ink rounded-xl p-2 text-sm outline-none">${esc(guess)}</textarea><div class="flex items-center justify-between gap-2 mt-2"><button data-seal="${k}" class="hand text-xl text-ocean">seal it ↴</button><button type="button" data-clear-draft class="hand text-base opacity-70 underline">clear draft</button></div>`;
      }
      else b = `<p class="hand text-xl text-ocean mt-2">still writing…</p>`;
      return `<div class="card px-4 py-3 ${k ? "tilt-a" : "tilt-b"}"><span class="hand text-lg"><b data-ren="${k}" class="underline decoration-dotted decoration-ocean">${esc(S.names[k])}</b>${q.l[k] && !q.rev ? " · sealed" : ""}${mine ? " (you)" : ""}</span>${b}</div>`;
    })
    .join("");
  $("#brk").classList.toggle("hidden", !(q.l[0] && q.l[1]) || !!q.rev);
  $("#nxt").classList.toggle("hidden", !q.rev);
}
function rhome() {
  const task = S.tasks.find((item) => !item.done),
    date = S.dates.find((item) => item.days != null),
    mood = S.mood,
    sealed = S.q.l.filter(Boolean).length,
    ready = S.capsules.filter((item) => item.open).length,
    waiting = S.capsules.find((item) => !item.open),
    dateText = date
      ? `${date.label} · ${date.days === 0 ? "today" : date.days === 1 ? "tomorrow" : `in ${date.days} days`}`
      : "Nothing on the calendar yet. Add a day to look forward to.",
    capsuleText = ready
      ? `${ready} ${ready === 1 ? "note is" : "notes are"} ready to open.`
      : waiting
        ? `Your next note opens ${waiting.days === 0 ? "today" : `in ${waiting.days} ${waiting.days === 1 ? "day" : "days"}`}.`
        : "Leave a little note for a future day.";
  const moodText = mood.rev
    ? "Both check-ins are in."
    : mood.set[ME]
      ? "Your check-in is in; the other person can add theirs."
      : "A gentle check-in is waiting.";
  const questionText = S.q.rev
    ? "You have opened today's question."
    : sealed === 2
      ? "Both answers are tucked away and ready to reveal."
      : `${sealed} of 2 answers sealed so far.`;
  $("#today-summary").innerHTML = `
    <article class="home-tile card px-3 py-3">
      <p class="eyebrow">ONE NEXT STEP</p>
      <p class="font-semibold">${task ? esc(task.label) : "All today's promises are done."}</p>
      <button type="button" data-home="tasks" class="hand text-ocean underline mt-2">${task ? "see the promises" : "add a little promise"}</button>
    </article>
    <article class="home-tile card px-3 py-3">
      <p class="eyebrow">TODAY'S QUESTION</p>
      <p class="font-semibold">${esc(S.q.prompt)}</p>
      <p class="text-xs opacity-70 mt-1">${esc(questionText)} ${esc(moodText)}</p>
      <button type="button" data-home="ask" class="hand text-ocean underline mt-2">open today's check-in</button>
    </article>
    <article class="home-tile card px-3 py-3">
      <p class="eyebrow">NEXT IMPORTANT DAY</p>
      <p class="font-semibold">${esc(dateText)}</p>
      <button type="button" data-home="date" class="hand text-ocean underline mt-2">see our dates</button>
    </article>
    <article class="home-tile card px-3 py-3">
      <p class="eyebrow">TIME CAPSULES</p>
      <p class="font-semibold">${esc(capsuleText)}</p>
      <button type="button" data-home="capsules" class="hand text-ocean underline mt-2">visit our notes</button>
    </article>`;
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
  rhome();
  $("#tasks").innerHTML = S.tasks
    .map(
      (t, i) =>
        `<div data-i="${i}" class="card relative px-4 py-3 flex flex-wrap items-center gap-3 cursor-pointer ${i % 2 ? "tilt-a" : "tilt-b"} ${t.done ? "opacity-75" : ""}"><button type="button" data-complete="${i}" aria-label="complete ${esc(t.label)}" ${t.done ? "disabled" : ""} class="w-6 h-6 shrink-0 rounded-full border-[3px] border-ink grid place-items-center text-sm ${t.done ? "bg-ocean text-paper" : ""}">${t.done ? "✓" : ""}</button><span class="min-w-0 flex-1 break-words font-semibold ${t.done ? "line-through" : ""}">${esc(t.label)}</span>${t.done ? "" : `<button type="button" data-edit="${i}" class="hand shrink-0 text-base text-ocean underline">edit</button><button type="button" data-del="${i}" class="hand shrink-0 text-base text-ocean underline">delete</button>`}${t.done && t.by >= 0 ? `<span class="hand text-base opacity-60">${esc(S.names[t.by][0])}</span>` : ""}<span class="hand shrink-0 text-xl text-ocean">+${t.exp}</span>${t.done ? '<span class="stamp">DONE</span>' : ""}</div>`,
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
  $("#admin-tools").classList.toggle("hidden", S.admin !== true);
}

$("#today-summary").onclick = (e) => {
  const action = e.target.closest("[data-home]")?.dataset.home;
  if (!action) return;
  const targets = {
    tasks: $("#tasks"),
    date: $("#dates"),
    ask: $("#mood"),
    capsules: $("#caps"),
  };
  if (action === "ask" || action === "capsules")
    document.querySelector('[data-t="q"]').click();
  const target = targets[action];
  if (target)
    setTimeout(() => {
      target.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "start",
      });
      if (action === "tasks" && !S.tasks.some((item) => !item.done))
        $("#ni").focus({ preventScroll: true });
      if (action === "date") $("#dl").focus({ preventScroll: true });
    }, action === "ask" || action === "capsules" ? 280 : 0);
};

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
  haptic(12);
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
  if (e.target.closest("[data-clear-draft]")) {
    localStorage.removeItem(answerDraftKey());
    $("#ta" + ME).value = "";
    $("#tg" + ME).value = "";
    toast("draft cleared");
    return;
  }
  const j = e.target.dataset.judge;
  if (j != null) return act("/question/judge", "POST", { v: +j });
  const s = e.target.dataset.seal,
    r = e.target.dataset.ren;
  if (s != null) {
    const v = $("#ta" + s).value.trim();
    if (!v) return $("#ta" + s).focus();
    haptic(20);
    act("/question/answer", "POST", {
      slot: +s,
      text: v,
      guess: ($("#tg" + s) || {}).value,
    }).then((saved) => {
      if (saved) localStorage.removeItem(answerDraftKey());
    });
  }
  if (r != null && +r === ME) {
    const n = prompt("name", S.names[r]);
    if (n && n.trim()) act("/profile", "POST", { slot: +r, name: n.trim() });
  }
};
$("#slots").oninput = () => {
  if (ME === null || !$("#ta" + ME)) return;
  localStorage.setItem(
    answerDraftKey(),
    JSON.stringify({
      text: $("#ta" + ME).value,
      guess: $("#tg" + ME).value,
    }),
  );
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
function boopPet(e) {
  sfx("boop");
  const p = $("#pet");
  p.classList.remove("sq");
  void p.offsetWidth;
  p.classList.add("sq");
  if (window.Pet3D && Pet3D.on) Pet3D.boop();
  const r = p.getBoundingClientRect(),
    x = e.clientX || r.left + r.width / 2,
    y = e.clientY || r.top + r.height / 2;
  fl("♥", x - 8, y - 20);
  say(
    ["boop!", "hehe", "again. again.", "you two are cute"][
      (Math.random() * 4) | 0
    ],
  );
  haptic(10);
}
$("#pet").setAttribute("role", "button");
$("#pet").setAttribute("tabindex", "0");
$("#pet").setAttribute("aria-label", "Boop your golden retriever companion");
$("#pet").onclick = boopPet;
$("#pet").onkeydown = (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    boopPet(e);
  }
};
$$("[data-t]").forEach(
  (b) =>
    (b.onclick = () => {
      if (b.classList.contains("on")) return;
      const activate = () => {
        $$("[data-t]").forEach((x) => {
          x.classList.toggle("on", x === b);
          if (x === b) x.setAttribute("aria-current", "page");
          else x.removeAttribute("aria-current");
        });
        $$(".pn").forEach((p) =>
          p.classList.toggle("hidden", p.id !== "p-" + b.dataset.t),
        );
      };
      if (
        document.startViewTransition &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        document.startViewTransition(activate);
      else activate();
    }),
);
function rs() {
  $("#wal").textContent = S.wallet;
  $("#spk").textContent = S.sparks;
  $("#rw").innerHTML = S.coupons
    .map((c, i) => {
      const own = c.from === ME,
        ok = S.wallet >= c.cost && !own;
      return `<div class="card px-4 py-3 flex flex-wrap items-center gap-3 ${i % 2 ? "tilt-a" : "tilt-b"}" style="border-left:6px dashed #5F9E52"><b class="min-w-0 flex-1 break-words">${esc(c.label)}${c.from >= 0 ? `<span class="hand text-base opacity-60"> · from ${esc(S.names[c.from])}</span>` : ""}</b>${c.custom && own && !c.redeemed ? `<button type="button" data-cedit="${c.id}" class="hand shrink-0 text-base text-ocean underline">edit</button><button type="button" data-cdel="${c.id}" class="hand shrink-0 text-base text-ocean underline">delete</button>` : ""}<button data-buy="${c.id}" ${ok ? "" : "disabled"} class="hand shrink-0 text-xl px-3 rounded-lg ${ok ? "bg-ocean text-paper" : "bg-ink/10 text-ink/40"}">${own ? "you give this" : c.cost + " exp"}</button></div>`;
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
    d = e.target.closest("[data-cdel]"),
    edit = e.target.closest("[data-cedit]");
  if (edit) {
    const coupon = S.coupons.find((c) => c.id === edit.dataset.cedit);
    if (!coupon) return;
    const label = prompt("coupon", coupon.label);
    if (label === null) return;
    const cost = prompt("cost (10-1000 exp)", coupon.cost);
    if (cost === null) return;
    return act("/coupons/" + coupon.id, "PATCH", { label, cost: +cost });
  }
  if (d) return act("/coupons/" + d.dataset.cdel, "DELETE");
  if (b && !b.disabled) {
    burst();
    toast("stashed!");
    haptic(20);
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
$("#say").textContent = "connecting to your little world…";
if (TOKEN) connectionState("connecting");
(TOKEN
  ? call("/state", "GET").then((s) => {
      S = s;
      ME = s.me;
      render();
      openLiveUpdates();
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
addEventListener("offline", () => connectionState("offline"));
addEventListener("online", () => {
  if (!TOKEN) return;
  connectionState("connecting");
  flush();
  retryConnection();
});

function who() {
  if (ME !== null || document.getElementById("who")) return;
  const o = document.createElement("div");
  o.id = "who";
  o.className = "fixed inset-0 z-[90] bg-ink/95 grid place-items-center p-6";
  o.setAttribute("role", "dialog");
  o.setAttribute("aria-modal", "true");
  o.setAttribute("aria-labelledby", "who-title");
  o.innerHTML = `<div class="card tape px-6 py-6 text-center max-w-xs w-full"><h2 id="who-title" class="hand text-3xl mb-1">who's holding this phone?</h2><p class="text-sm opacity-70 mb-4">answers stay sealed until you both open them.</p><div class="flex gap-3">${[0, 1].map((k) => `<button data-me="${k}" class="flex-1 bg-ocean text-paper font-extrabold py-3 rounded-xl">${esc(S.names[k])}</button>`).join("")}</div></div>`;
  o.onclick = (e) => {
    const k = e.target.dataset.me;
    if (k == null) return;
    ME = +k;
    localStorage.setItem("pm_me", k);
    o.remove();
    render();
  };
  document.body.appendChild(o);
  o.querySelector("[data-me]").focus();
  o.onkeydown = (e) => {
    if (e.key !== "Tab") return;
    const buttons = [...o.querySelectorAll("button")];
    if (e.shiftKey && document.activeElement === buttons[0]) {
      e.preventDefault();
      buttons[buttons.length - 1].focus();
    } else if (!e.shiftKey && document.activeElement === buttons[buttons.length - 1]) {
      e.preventDefault();
      buttons[0].focus();
    }
  };
}

let storyOffset = 0,
  storySearchTimer = null;
async function loadStory(append = false) {
  const status = $("#story-status"),
    button = $("#story-more"),
    query = new URLSearchParams({
      type: $("#story-type").value,
      q: $("#story-search").value.trim(),
      offset: String(append ? storyOffset : 0),
      limit: "40",
    });
  if ($("#story-pinned").checked) query.set("pinned", "1");
  if (!append) {
    storyOffset = 0;
    $("#story-list").innerHTML = "";
    button.classList.add("hidden");
  }
  status.textContent = "Gathering your shared memories…";
  try {
    const result = await call("/story?" + query, "GET"),
      items = Array.isArray(result.items) ? result.items : [];
    $("#story-list").insertAdjacentHTML(
      "beforeend",
      items
        .map(
          (item, index) =>
            `<article class="card px-4 py-3 ${index % 2 ? "tilt-a" : "tilt-b"}"><div class="flex items-start justify-between gap-3"><div class="min-w-0"><p class="eyebrow">${esc(item.type)}</p><h3 class="font-semibold break-words">${esc(item.title)}</h3></div><button type="button" data-story-pin="${esc(item.key)}" aria-pressed="${item.pinned ? "true" : "false"}" aria-label="${item.pinned ? "Remove favorite" : "Save as favorite"}" class="hand text-2xl text-ocean">${item.pinned ? "★" : "☆"}</button></div><p class="hand text-lg opacity-70 mt-1">${esc(item.date)}</p><p class="text-sm break-words whitespace-pre-line mt-2">${esc(item.body)}</p></article>`,
        )
        .join(""),
    );
    storyOffset = Number.isInteger(result.nextOffset) ? result.nextOffset : 0;
    button.classList.toggle("hidden", !Number.isInteger(result.nextOffset));
    const shown = $("#story-list").children.length;
    status.textContent = shown
      ? `Showing ${shown} ${shown === 1 ? "memory" : "memories"}${Number.isInteger(result.nextOffset) ? ". More are available." : "."}`
      : "No memories match those filters yet.";
  } catch {
    status.textContent = "Could not load your story. Check the connection and try again.";
  }
}
$("#hb").onclick = () => {
  const book = $("#book"),
    opening = book.classList.contains("hidden");
  book.classList.toggle("hidden", !opening);
  book.classList.toggle("flex", opening);
  $("#hb").setAttribute("aria-expanded", String(opening));
  if (opening) loadStory();
};
$("#story-filter").onsubmit = (e) => {
  e.preventDefault();
  loadStory();
};
$("#story-type").onchange = () => loadStory();
$("#story-pinned").onchange = () => loadStory();
$("#story-search").oninput = () => {
  clearTimeout(storySearchTimer);
  storySearchTimer = setTimeout(() => loadStory(), 250);
};
$("#story-more").onclick = () => loadStory(true);
$("#story-list").onclick = async (e) => {
  const button = e.target.closest("[data-story-pin]");
  if (!button) return;
  button.disabled = true;
  try {
    await call("/story/" + encodeURIComponent(button.dataset.storyPin) + "/pin", "POST", {
      pinned: button.getAttribute("aria-pressed") !== "true",
    });
    await loadStory();
  } catch {
    button.disabled = false;
  }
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
      const previous = S,
        moment = window.PawmiseMoments?.detect(previous, s);
      S = s;
      ME = s.me;
      render();
      if (moment) showWarmMoment(moment);
      if (previous.solo !== S.solo) openLiveUpdates();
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
  o.className = "auth-gate fixed inset-0 z-[90] grid place-items-center p-6";
  o.setAttribute("role", "dialog");
  o.setAttribute("aria-modal", "true");
  o.setAttribute("aria-labelledby", "auth-title");
  o.tabIndex = -1;
  o.innerHTML = `
    <div class="auth-dialog card tape px-6 py-8 text-center max-w-sm w-full">
      <div class="auth-brand">
        <img src="icon.svg" alt="" class="auth-mark">
        <div>
          <h2 id="auth-title" class="hand text-5xl mb-1"><span class="brand-paw">Paw</span>mise</h2>
          <p class="auth-tagline">little promises, big love</p>
        </div>
      </div>
      <p class="text-sm opacity-70 mb-5">create an ID and password, then invite your person. No email needed. Testing is limited to 50 accounts.</p>
      <div class="flex items-start justify-between gap-3 mb-4">
        <p id="auth-connection" class="text-sm text-left opacity-80" role="status" aria-live="polite">Checking the server…</p>
        <button id="auth-retry" type="button" class="hand text-lg text-ocean underline shrink-0">retry</button>
      </div>
      <form id="authf" class="flex flex-col gap-3 text-left">
        <label id="auth-name-wrap" class="text-sm">Your name<input id="auth-name" maxlength="30" autocomplete="name" required class="w-full mt-1 bg-white/60 border-2 border-ink rounded-xl px-3 py-2 outline-none"></label>
        <label class="text-sm">Preferred ID<input id="auth-id" minlength="3" maxlength="24" autocomplete="username" required pattern="[A-Za-z0-9][A-Za-z0-9._\\x2d]{2,23}" placeholder="letters, numbers, . _ -" class="w-full mt-1 bg-white/60 border-2 border-ink rounded-xl px-3 py-2 outline-none"></label>
        <label class="text-sm">Password<input id="auth-password" type="password" minlength="8" maxlength="128" autocomplete="new-password" required class="w-full mt-1 bg-white/60 border-2 border-ink rounded-xl px-3 py-2 outline-none"></label>
        <p id="auth-error" class="text-sm text-red-700" role="alert"></p>
        <button id="auth-submit" class="bg-ocean text-paper font-extrabold py-3 rounded-xl">create account</button>
      </form>
      <button id="auth-toggle" type="button" class="hand text-lg text-ocean underline mt-4">Already have an ID? Sign in</button>
    </div>`;
  document.documentElement.classList.add("auth-open");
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
  const checkAuthConnection = async () => {
    const status = $("#auth-connection"),
      retry = $("#auth-retry"),
      controller = new AbortController(),
      timer = setTimeout(() => controller.abort(), 8000);
    retry.disabled = true;
    status.textContent = "Checking the server…";
    try {
      const response = await fetch(API + "/health", { signal: controller.signal }),
        health = await response.json().catch(() => ({}));
      status.textContent =
        response.ok && health.ok && health.db
          ? "Pawmise is ready. Sign in whenever you are."
          : response.ok && health.ok
            ? "Pawmise is awake; its storage is still getting ready."
            : "The server responded, but is not ready yet. Try again in a moment.";
    } catch {
      status.textContent =
        "Pawmise cannot reach its server right now. Check your connection and retry; if it keeps failing, ask the server admin to check the API and CORS settings.";
    } finally {
      clearTimeout(timer);
      retry.disabled = false;
    }
  };
  $("#auth-retry").onclick = checkAuthConnection;
  checkAuthConnection();
  $("#auth-toggle").onclick = () => {
    registering = !registering;
    $("#auth-error").textContent = "";
    setMode();
    $("#auth-id").focus();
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
        document.documentElement.classList.remove("auth-open");
        render();
        openLiveUpdates();
      } catch (err) {
        TOKEN = "";
        localStorage.removeItem("pm_token");
        error.textContent =
          "Could not load your account. Check the API and try again.";
      }
    } catch (err) {
      error.textContent =
        "Cannot reach the server right now. Check your connection and retry; if it keeps failing, ask the server admin to check the API and CORS settings.";
      checkAuthConnection();
    } finally {
      submit.disabled = false;
    }
  };
  setMode();
  $("#auth-name").focus({ preventScroll: true });
  o.onkeydown = (e) => {
    if (e.key === "Escape") e.preventDefault();
    if (e.key !== "Tab") return;
    const controls = [...o.querySelectorAll("input,button")].filter(
      (control) => control.offsetParent !== null,
    );
    if (e.shiftKey && document.activeElement === controls[0]) {
      e.preventDefault();
      controls[controls.length - 1].focus();
    } else if (!e.shiftKey && document.activeElement === controls[controls.length - 1]) {
      e.preventDefault();
      controls[0].focus();
    }
  };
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
    `<form class="flex gap-2 mt-3"><input id="jc" maxlength="9" placeholder="have a code?" aria-label="Pairing code" class="flex-1 min-w-0 bg-white/60 border-2 border-ink rounded-xl px-3 py-2 text-sm uppercase outline-none"><button class="bg-ocean text-paper font-extrabold px-4 rounded-xl">join</button></form>`;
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
      "Delete your account? The other person keeps the shared pet; if you are the last one, everything is erased.",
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
  haptic([20, 40, 20]);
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
      "Leave this pairing? Download a backup first if you want your history. The other person keeps the shared pet; you start fresh with a new one.",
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
let deferredInstallPrompt = null,
  installInProgress = false;
const isAppInstalled = () =>
  matchMedia("(display-mode: standalone)").matches ||
  navigator.standalone === true ||
  localStorage.getItem("pm_installed") === "1";
function updateInstallUI() {
  const installed = isAppInstalled();
  const unavailable = installed || installInProgress;
  $("#install-app").classList.toggle("hidden", unavailable);
  $("#install-help-link").classList.toggle("hidden", unavailable);
  $("#install-status").textContent = installed
    ? "Pawmise is installed on this device."
    : installInProgress
      ? "Pawmise is installing..."
    : deferredInstallPrompt
      ? "Install Pawmise on this device for a quicker, app-style visit."
      : "If Chrome doesn't offer the install button, use its menu and choose Install Pawmise or Add to Home screen.";
}
addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  localStorage.removeItem("pm_installed");
  deferredInstallPrompt = e;
  updateInstallUI();
});
addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  installInProgress = false;
  localStorage.setItem("pm_installed", "1");
  updateInstallUI();
  toast("Pawmise is installed!");
});
$("#install-app").onclick = async () => {
  if (!deferredInstallPrompt) {
    toast("In Chrome, open ⋮ and choose Install Pawmise or Add to Home screen.");
    return;
  }
  const prompt = deferredInstallPrompt;
  deferredInstallPrompt = null;
  try {
    await prompt.prompt();
    const choice = await prompt.userChoice;
    installInProgress = choice.outcome === "accepted";
    toast(
      installInProgress
        ? "Pawmise is installing!"
        : "You can install Pawmise later from Chrome's menu.",
    );
  } catch (e) {
    toast("Chrome couldn't open the install prompt. Use the Chrome menu instead.");
  }
  updateInstallUI();
};
updateInstallUI();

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
    hasTogether = S.dates.some((x) => x.kind === "together"),
    pct = Math.min(100, Math.round((g.done / g.target) * 100));
  $("#goal").innerHTML =
    `<div class="flex items-baseline justify-between"><span class="hand text-2xl">this week, together</span><span class="hand text-xl text-ocean">${Math.min(g.done, g.target)} / ${g.target} tasks</span></div><div class="track mt-2" style="background:#E9D7AC;border-color:#382519"><div class="fill" style="width:${pct}%"></div></div><div class="flex items-center justify-between mt-2 text-sm"><span>${g.claimed ? "done! +" + g.bonus + " exp earned" : "finish it for +" + g.bonus + " exp"}</span><span class="hand text-xl"><button data-gt="-1" aria-label="fewer tasks" class="px-2">−</button>${g.target}<button data-gt="1" aria-label="more tasks" class="px-2">+</button></span></div>`;
  if (g.claimed && localStorage.getItem("pm_goal") !== g.week) {
    localStorage.setItem("pm_goal", g.week);
    burst();
    toast("weekly goal done!");
  }
  const row = (x, i) =>
    `<div class="card px-4 py-3 flex flex-wrap items-center gap-3 ${i % 2 ? "tilt-a" : "tilt-b"}"><b class="min-w-0 flex-1 break-words">${esc(x.label)}<span class="hand text-base opacity-60">${x.kind === "together" ? " · anniversary " + x.years : x.yearly ? " · yearly" : ""}</span></b><span class="hand shrink-0 text-xl text-ocean">${x.passed ? "passed" : x.days === 0 ? "today ♥" : x.days + " days"}</span><button type="button" data-de="${esc(x.id)}" data-kind="${x.kind}" class="hand shrink-0 text-base text-ocean underline">edit</button><button type="button" data-dx="${esc(x.id)}" data-kind="${x.kind}" class="hand shrink-0 text-base text-ocean underline">delete</button></div>`;
  $("#dates").innerHTML =
    S.dates.map(row).join("") +
    (hasTogether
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
let dateEdit = null;
function resetDateEditor() {
  dateEdit = null;
  $("#dl").readOnly = false;
  $("#dl").value = "";
  $("#dd").value = "";
  $("#dd").removeAttribute("max");
  $("#dy").checked = false;
  $("#df-status").classList.add("hidden");
  $("#df-cancel").classList.add("hidden");
  $("#df-submit").textContent = "+";
}
$("#dates").onclick = (e) => {
  const edit = e.target.closest("[data-de]");
  if (edit) {
    const x = S.dates.find((d) => d.id === edit.dataset.de);
    if (!x) return;
    dateEdit = { id: x.id, together: x.kind === "together" };
    $("#dl").value = x.label;
    $("#dl").readOnly = dateEdit.together;
    $("#dd").value = x.date;
    if (dateEdit.together) $("#dd").max = S.today;
    $("#dy").checked = x.yearly;
    $("#df-status").textContent = `Editing ${x.label}`;
    $("#df-status").classList.remove("hidden");
    $("#df-cancel").classList.remove("hidden");
    $("#df-submit").textContent = "save";
    $("#df").scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  const x = e.target.closest("[data-dx]");
  if (!x) return;
  const request = x.dataset.kind === "together"
    ? act("/together", "POST", { date: null })
    : act("/milestones/" + x.dataset.dx, "DELETE");
  if (dateEdit && dateEdit.id === x.dataset.dx)
    request.then((ok) => { if (ok) resetDateEditor(); });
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
  if (dateEdit) {
    if (!d || (!dateEdit.together && !l)) return toast("add a name and a date");
    const request = dateEdit.together
      ? act("/together", "POST", { date: d })
      : act("/milestones/" + dateEdit.id, "PATCH", {
          label: l,
          date: d,
          yearly: $("#dy").checked,
        });
    request.then((ok) => { if (ok) resetDateEditor(); });
    return;
  }
  if (!l || !d) return toast("add a name and a date");
  $("#dl").value = "";
  act("/milestones", "POST", { label: l, date: d, yearly: $("#dy").checked });
};
$("#df-cancel").onclick = resetDateEditor;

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
        `<div class="card px-4 py-3 flex flex-wrap items-center gap-3 ${i % 2 ? "tilt-a" : "tilt-b"} ${b.done ? "opacity-70" : ""}"><button type="button" data-bk="${esc(b.id)}" ${b.done ? "disabled" : ""} aria-label="tick off ${esc(b.label)}" class="w-6 h-6 shrink-0 rounded-full border-[3px] border-ink grid place-items-center text-sm ${b.done ? "bg-ocean text-paper" : ""}">${b.done ? "✓" : ""}</button><span class="min-w-0 flex-1 break-words ${b.done ? "line-through" : ""}">${esc(b.label)}</span>${b.done ? `<span class="hand text-base opacity-60">${b.by >= 0 ? esc(S.names[b.by][0]) : ""}</span>` : `<span class="hand shrink-0 text-xl text-ocean">+20</span><button type="button" data-be="${esc(b.id)}" class="hand shrink-0 text-base text-ocean underline">edit</button><button type="button" data-bx="${esc(b.id)}" class="hand shrink-0 text-base text-ocean underline">delete</button>`}</div>`,
      )
      .join("") ||
    '<p class="hand text-xl text-sky">nothing yet. dream a little.</p>';
}
$("#bucket").onclick = (e) => {
  const edit = e.target.closest("[data-be]");
  if (edit) {
    const item = S.bucket.find((b) => b.id === edit.dataset.be);
    if (!item) return;
    const label = prompt("bucket item", item.label);
    if (label === null) return;
    return act("/bucket/" + item.id, "PATCH", { label });
  }
  const t = e.target.closest("[data-bk],[data-bx]");
  if (!t || t.disabled) return;
  t.dataset.bx
    ? act("/bucket/" + t.dataset.bx, "DELETE")
    : act("/bucket/" + t.dataset.bk + "/done", "POST");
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
function haptic(pattern) {
  if (localStorage.getItem("pm_haptics") === "1")
    navigator.vibrate?.(pattern);
}
function rsd() {
  $("#sd").textContent =
    "sound: " + (localStorage.getItem("pm_sound") === "1" ? "on" : "off");
}
function rhap() {
  $("#hap").textContent =
    "haptics: " + (localStorage.getItem("pm_haptics") === "1" ? "on" : "off");
}
$("#sd").onclick = () => {
  localStorage.setItem(
    "pm_sound",
    localStorage.getItem("pm_sound") === "1" ? "0" : "1",
  );
  rsd();
  sfx("boop");
};
$("#hap").onclick = () => {
  const enabled = localStorage.getItem("pm_haptics") !== "1";
  localStorage.setItem("pm_haptics", enabled ? "1" : "0");
  rhap();
  if (enabled) haptic(10);
};
rsd();
rhap();

// ---- mood check-in (sealed until both are in)
let editingMood = false;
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
  else if (mine && m.canEdit && editingMood)
    h += `<p class="hand text-lg opacity-70">edit your private check-in</p><input id="mn" maxlength="60" value="${esc(m.mine.note)}" placeholder="one line, optional" class="w-full bg-white/60 border-2 border-ink rounded-xl px-3 py-1 text-sm my-2 outline-none"><div class="flex flex-wrap gap-2">${S.moods.map((v) => `<button data-mood="${esc(v)}" class="hand text-xl px-3 rounded-lg ${v === m.mine.v ? "bg-ocean text-paper" : "bg-ocean/20"}">${esc(v)}</button>`).join("")}<button type="button" data-mood-cancel class="hand text-base text-ocean underline">cancel</button></div>`;
  else if (mine)
    h += `<p class="hand text-lg">your check-in: <b class="text-ocean">${esc(m.mine.v)}</b>${m.mine.note ? " · " + esc(m.mine.note) : ""}</p><p class="hand text-base opacity-70">${m.set[1 - ME] ? "sealed." : "waiting for " + esc(S.names[1 - ME]) + "…"}</p>${m.canEdit ? `<div class="flex gap-4 mt-2"><button type="button" data-mood-edit class="hand text-base text-ocean underline">edit</button><button type="button" data-mood-clear class="hand text-base text-ocean underline">clear</button></div>` : ""}`;
  else
    h +=
      (m.set[1 - ME]
        ? `<p class="hand text-lg opacity-70">${esc(S.names[1 - ME])} has checked in.</p>`
        : "") +
      `<input id="mn" maxlength="60" placeholder="one line, optional" class="w-full bg-white/60 border-2 border-ink rounded-xl px-3 py-1 text-sm my-2 outline-none"><div class="flex flex-wrap gap-2">${S.moods.map((v) => `<button data-mood="${esc(v)}" class="hand text-xl px-3 rounded-lg bg-ocean text-paper">${esc(v)}</button>`).join("")}</div>`;
  $("#mood").innerHTML = h;
}
$("#mood").onclick = (e) => {
  if (e.target.closest("[data-mood-edit]")) {
    editingMood = true;
    return rmood();
  }
  if (e.target.closest("[data-mood-cancel]")) {
    editingMood = false;
    return rmood();
  }
  if (e.target.closest("[data-mood-clear]")) {
    if (!confirm("Clear your mood check-in?"))
      return;
    editingMood = false;
    return act("/mood", "DELETE");
  }
  const b = e.target.closest("[data-mood]");
  if (b) {
    const editing = S.mood.set[ME];
    editingMood = false;
    act("/mood", editing ? "PATCH" : "POST", {
      v: b.dataset.mood,
      note: ($("#mn") || {}).value,
    });
  }
};
// ---- time capsules
const capsulePhotoUrls = new Map(),
  capsulePhotoLoads = new Map(),
  capsulePhotoFailures = new Map();
let capsulePhotoGeneration = 0,
  editingCapsuleId = "";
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
  if (!S || !S.capsules || $("#p-q").classList.contains("hidden")) return;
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
          return `<div class="card capsule-card px-4 py-3 ${i % 2 ? "tilt-a" : "tilt-b"}"><div class="flex items-center justify-between gap-2"><span class="hand text-lg opacity-70">${x.from === ME ? "you wrote this" : esc(S.names[x.from]) + " wrote this"} · ${x.open ? "opened " + esc(x.date) : "opens " + esc(x.date) + " (" + x.days + " days)"}</span>${x.from === ME && !x.open ? `<span class="flex items-center gap-2"><button type="button" data-ce="${esc(x.id)}" class="hand text-base text-ocean underline">edit</button><button type="button" data-cx="${esc(x.id)}" aria-label="delete note" class="font-bold text-red-700 px-1">×</button></span>` : ""}</div>${x.text != null && x.text ? `<p class="hand text-2xl leading-6 mt-1">${esc(x.text)}</p>` : x.text == null ? '<p class="hand text-xl text-ocean mt-1">sealed until then ♥</p>' : ""}${x.image ? `<img data-photo="${esc(x.id)}" ${photo ? `src="${esc(photo)}"` : ""} alt="Photo from a shared memory" loading="lazy" class="capsule-photo">` : ""}</div>`;
        },
      )
      .join("") ||
    '<p class="hand text-xl text-sky">no notes yet. write one to your future selves.</p>';
  loadCapsulePhotos();
}
$("#caps").onclick = (e) => {
  const edit = e.target.closest("[data-ce]");
  if (edit) {
    const capsule = S.capsules.find((x) => x.id === edit.dataset.ce);
    if (!capsule || capsule.open || capsule.from !== ME) return;
    clearCapsulePhotoSelection();
    editingCapsuleId = capsule.id;
    $("#ct").value = capsule.text || "";
    $("#cd").value = capsule.date;
    $("#cap-remove-saved").checked = false;
    $("#cap-remove-saved-wrap").classList.toggle("hidden", !capsule.image);
    $("#cap-edit-note").classList.remove("hidden");
    $("#cap-submit-label").textContent = "save changes";
    $("#cap-cancel").classList.remove("hidden");
    $("#capf").scrollIntoView({ behavior: "smooth", block: "center" });
    $("#ct").focus({ preventScroll: true });
    return;
  }
  const remove = e.target.closest("[data-cx]");
  if (remove && confirm("Delete this unopened note?"))
    act("/capsules/" + encodeURIComponent(remove.dataset.cx), "DELETE");
};
let capsulePreviewUrl = "";
function resetCapsuleForm() {
  editingCapsuleId = "";
  $("#ct").value = "";
  $("#cd").value = "";
  $("#cap-remove-saved").checked = false;
  $("#cap-remove-saved-wrap").classList.add("hidden");
  $("#cap-edit-note").classList.add("hidden");
  $("#cap-submit-label").textContent = "seal";
  $("#cap-cancel").classList.add("hidden");
  clearCapsulePhotoSelection();
}
$("#cap-cancel").onclick = resetCapsuleForm;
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
    file = $("#cap-photo").files[0],
    current = S.capsules.find((x) => x.id === editingCapsuleId),
    keepSavedImage =
      current &&
      current.image &&
      !$("#cap-remove-saved").checked &&
      !file;
  if ((!t && !file && !keepSavedImage) || !d)
    return toast("write a note or add a photo, and pick a date");
  const submit = $("#capf button[type=submit]") || $("#capf button");
  submit.disabled = true;
  try {
    const body = { text: t, date: d };
    if (file) body.image = await prepareCapsulePhoto(file);
    else if (editingCapsuleId && $("#cap-remove-saved").checked)
      body.image = null;
    const path = editingCapsuleId
      ? "/capsules/" + encodeURIComponent(editingCapsuleId)
      : "/capsules";
    if (await act(path, editingCapsuleId ? "PATCH" : "POST", body)) {
      if (editingCapsuleId) {
        clearCapsulePhotos();
        render();
      }
      resetCapsuleForm();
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
$("#admin-refresh").onclick = async () => {
  if (S.admin !== true) return;
  const button = $("#admin-refresh"),
    status = $("#admin-status");
  button.disabled = true;
  status.textContent = "Loading anonymous counts…";
  try {
    const result = await call("/admin/metrics", "GET"),
      metrics = result.metrics || {},
      labels = {
        users: "accounts",
        pairs: "active pairs",
        tasks: "tasks",
        capsules: "capsules",
        feedback: "problem reports",
      },
      rows = Object.entries(labels).filter(
        ([key]) => Number.isSafeInteger(metrics[key]) && metrics[key] >= 0,
      );
    $("#admin-metrics").innerHTML = rows
      .map(
        ([key, label]) =>
          `<div class="card px-3 py-2"><b class="hand text-2xl">${metrics[key]}</b><div class="text-xs opacity-70">${label}</div></div>`,
      )
      .join("");
    status.textContent = rows.length
      ? "Only aggregate counts are shown; no names or couple details."
      : "No aggregate counts were returned.";
  } catch {
    status.textContent = "Could not load anonymous counts. Try again when the server is available.";
  } finally {
    button.disabled = false;
  }
};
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
      if (Date.now() - it.ts >= 432e5) {
        q.shift();
        localStorage.setItem("pm_queue", JSON.stringify(q));
        toast("An old offline change expired. Please check your list.");
        continue;
      } else {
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
          connectionState("offline");
          break;
        }
        connectionState(r.status >= 500 ? "offline" : "online");
        if (r.status === 401) break;
        if (r.status === 429 || r.status >= 500) break;
        if (!r.ok) toast("An offline change could not be saved. Please check your list.");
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
  o.setAttribute("role", "dialog");
  o.setAttribute("aria-modal", "true");
  o.setAttribute("aria-labelledby", "onb-title");
  o.setAttribute("aria-describedby", "onb-description");
  o.innerHTML = `<div class="max-w-md mx-auto"><h2 id="onb-title" class="hand text-4xl mt-6">welcome ♥</h2><p id="onb-description" class="text-sm opacity-80 mb-4">name your companion and pick the daily tasks that fit you two. you can change every task later.</p><label for="onn" class="sr-only">Pet name</label><input id="onn" maxlength="14" value="${esc(S.pet.name)}" aria-label="pet name" class="w-full bg-deep border-2 border-sky rounded-xl px-3 py-2 mb-4 outline-none"><div class="flex flex-col gap-3">${S.packs.map((p, i) => `<button type="button" data-pack="${esc(p.id)}" class="card text-left px-4 py-3 ${i % 2 ? "tilt-a" : "tilt-b"}"><b class="hand text-2xl">${esc(p.label)}</b><div class="text-xs opacity-70">${p.tasks.map(esc).join(" · ")}</div></button>`).join("")}</div></div>`;
  o.onclick = (e) => {
    const b = e.target.closest("[data-pack]");
    if (b)
      act("/pack", "POST", {
        id: b.dataset.pack,
        petName: $("#onn").value.trim(),
      });
  };
  document.body.appendChild(o);
  $("#onn").focus({ preventScroll: true });
  o.onkeydown = (e) => {
    if (e.key === "Escape") e.preventDefault();
    if (e.key !== "Tab") return;
    const controls = [...o.querySelectorAll("input,button")];
    if (e.shiftKey && document.activeElement === controls[0]) {
      e.preventDefault();
      controls[controls.length - 1].focus();
    } else if (!e.shiftKey && document.activeElement === controls[controls.length - 1]) {
      e.preventDefault();
      controls[0].focus();
    }
  };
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
