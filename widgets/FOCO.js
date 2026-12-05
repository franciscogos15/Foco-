// FOCO — widget da tela inicial (Scriptable)
// Mostra a grade PLANEJADA (plan.json). Não lê o que você marca no app.
// https://franciscogos15.github.io/Foco-/

const FOCO_URL = "https://franciscogos15.github.io/Foco-/";
const PLAN_URL = FOCO_URL + "plan.json";
const CACHE_NAME = "foco-plan.json";
const TZ = "America/Sao_Paulo";

const HEX = {
  bg: "#09090a",
  s1: "#131315",
  s2: "#1b1b1e",
  s3: "#242428",
  line: "#2a2a2f",
  tx: "#f5f3f0",
  mu: "#9a968f",
  mu2: "#6d6a65",
  red: "#ec3013",
  red2: "#ff5638",
  redd: "#7d1a0b",
  ok: "#3ecf8e",
  jiu: "#e8e2d8",
  white: "#ffffff",
};

const WORKOUTS = {
  A: { letter: "A", name: "Peito, ombro e tríceps", short: "Peito", label: "TREINO A · PEITO" },
  B: { letter: "B", name: "Pernas e abdômen", short: "Pernas", label: "TREINO B · PERNAS" },
  C: { letter: "C", name: "Costas, bíceps e antebraço", short: "Costas", label: "TREINO C · COSTAS" },
  F: { letter: "F", name: "Força · corpo todo", short: "Força", label: "TREINO FORÇA", optional: true },
};

const PHASES = [
  { id: 1, from: "2026-11-23", to: "2026-12-20", short: "Base", name: "Fase 1 · Base e hipertrofia" },
  { id: 2, from: "2026-12-21", to: "2027-01-10", short: "Manutenção", name: "Fase 2 · Manutenção (possível viagem BA)" },
  { id: 3, from: "2027-01-11", to: "2027-01-31", short: "Intensificação", name: "Fase 3 · Intensificação" },
  { id: 4, from: "2027-02-01", to: "2027-02-08", short: "Deload", name: "Fase 4 · Deload e re-teste" },
];

const INICIO_FERIAS = "2026-11-23";
const FIM_SEMANA1 = "2026-11-29";
const FIM_FERIAS = "2027-02-08";
const TRIP_INI = "2026-12-20";
const TRIP_FIM = "2027-01-08";
const WD = ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"];
const WD_FULL = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"];

function col(hex, a) {
  if (typeof Color === "undefined") return hex;
  return a == null ? new Color(hex) : new Color(hex, a);
}

function fontHeavy(s) {
  return typeof Font !== "undefined" ? Font.heavySystemFont(s) : { name: "heavy", size: s };
}
function fontBold(s) {
  return typeof Font !== "undefined" ? Font.boldSystemFont(s) : { name: "bold", size: s };
}
function fontSemi(s) {
  return typeof Font !== "undefined" ? Font.semiboldSystemFont(s) : { name: "semibold", size: s };
}
function fontMed(s) {
  return typeof Font !== "undefined" ? Font.mediumSystemFont(s) : { name: "medium", size: s };
}
function fontReg(s) {
  return typeof Font !== "undefined" ? Font.regularSystemFont(s) : { name: "regular", size: s };
}

function pad2(n) { return String(n).padStart(2, "0"); }

function ymd(d) {
  return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
}

function parseKey(k) {
  const p = String(k).split("-").map(Number);
  return new Date(p[0], p[1] - 1, p[2]);
}

function addDays(d, n) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

function mondayOf(d) {
  return addDays(d, -((d.getDay() + 6) % 7));
}

function wdIndex(d) { return (d.getDay() + 6) % 7; }

function daysBetween(a, b) {
  const ms = parseKey(b) - parseKey(a);
  return Math.round(ms / 86400000);
}

function gym(letter, time, optional) {
  const w = Object.assign({}, WORKOUTS[letter]);
  w.time = time;
  w.optional = !!(optional || w.optional);
  return w;
}

function jiu(name, time) {
  return { yes: true, time: time, name: name };
}

function weekAfter(wd) {
  if (wd === 0) return { workout: gym("B", "10h–11h15"), jiu: null, pump: null, rest: false };
  if (wd === 1) return { workout: gym("A", "10h–11h15"), jiu: jiu("Jiu-jitsu · Adulto", "21h"), pump: null, rest: false };
  if (wd === 2) return {
    workout: null,
    jiu: jiu("Jiu-jitsu · No-Gi", "11h"),
    pump: { name: "Pump extra · braço e ombro", short: "Pump", label: "PUMP EXTRA", time: "17h–18h", optional: true },
    rest: false,
  };
  if (wd === 3) return { workout: gym("C", "9h–10h15"), jiu: jiu("Jiu-jitsu · Adulto", "21h"), pump: null, rest: false };
  if (wd === 4) return { workout: gym("A", "10h–11h15"), jiu: jiu("Jiu-jitsu · Adulto", "19h"), pump: null, rest: false };
  if (wd === 5) return { workout: gym("F", "9h–10h", true), jiu: jiu("Jiu-jitsu · Adulto", "7h"), pump: null, rest: false };
  return { workout: null, jiu: null, pump: null, rest: true };
}

function weekFirst(wd) {
  if (wd === 0) return { workout: gym("C", "10h–11h15"), jiu: null, pump: null, rest: false };
  if (wd === 3) {
    const base = weekAfter(3);
    base.workout = gym("B", "9h–10h15");
    return base;
  }
  return weekAfter(wd);
}

function phaseOf(key) {
  for (let i = 0; i < PHASES.length; i++) {
    const p = PHASES[i];
    if (key >= p.from && key <= p.to) return { id: p.id, short: p.short, name: p.name };
  }
  return null;
}

function fallbackDay(key) {
  const d = parseKey(key);
  const wd = wdIndex(d);
  let slot;
  if (key >= INICIO_FERIAS && key <= FIM_SEMANA1) slot = weekFirst(wd);
  else if (key >= INICIO_FERIAS && key <= FIM_FERIAS) slot = weekAfter(wd);
  else slot = { workout: null, jiu: null, pump: null, rest: true };
  const ph = phaseOf(key);
  const j = slot.jiu;
  return {
    wd: WD[wd],
    wdFull: WD_FULL[wd],
    phase: ph ? ph.short : null,
    phaseId: ph ? ph.id : null,
    phaseName: ph ? ph.name : null,
    workout: slot.workout,
    pump: slot.pump,
    jiu: j ? j : { yes: false },
    rest: !!slot.rest,
    notes: (key >= TRIP_INI && key <= TRIP_FIM) ? "viagem" : null,
  };
}

function dayOf(plan, key) {
  if (plan && plan.days && plan.days[key]) return plan.days[key];
  return fallbackDay(key);
}

function emptyPlan() {
  return {
    version: 1,
    url: FOCO_URL,
    meta: { musculacao: 4, jiu: 5 },
    trip: { from: TRIP_INI, to: TRIP_FIM },
    vacation: { from: INICIO_FERIAS, to: FIM_FERIAS },
    days: {},
    fallback: true,
  };
}

async function loadPlan() {
  const plan = emptyPlan();
  let fm = null, path = null;
  try {
    if (typeof FileManager !== "undefined") {
      fm = FileManager.local();
      path = fm.joinPath(fm.documentsDirectory(), CACHE_NAME);
    }
  } catch (e) { fm = null; }

  const take = (data) => {
    if (data && typeof data === "object" && data.days && typeof data.days === "object") {
      if (data.meta) plan.meta = data.meta;
      if (data.trip) plan.trip = data.trip;
      if (data.vacation) plan.vacation = data.vacation;
      if (data.url) plan.url = data.url;
      plan.days = data.days;
      plan.fallback = false;
      return true;
    }
    return false;
  };

  try {
    if (typeof Request !== "undefined") {
      const req = new Request(PLAN_URL);
      req.timeoutInterval = 8;
      const data = await req.loadJSON();
      if (take(data) && fm && path) {
        try { fm.writeString(path, JSON.stringify(data)); } catch (e2) {}
      }
    }
  } catch (e) {}

  if (plan.fallback && fm && path) {
    try {
      if (fm.fileExists(path)) take(JSON.parse(fm.readString(path)));
    } catch (e) {}
  }
  return plan;
}

function weekGoals(plan, now) {
  const m0 = mondayOf(now);
  let musc = 0, jiuN = 0;
  for (let i = 0; i < 7; i++) {
    const day = dayOf(plan, ymd(addDays(m0, i)));
    const w = day.workout;
    if (w && w.letter && !w.optional) musc++;
    if (day.jiu && day.jiu.yes) jiuN++;
  }
  const meta = (plan && plan.meta) || {};
  return {
    musc: musc,
    jiu: jiuN,
    muscTarget: meta.musculacao || 4,
    jiuTarget: meta.jiu || 5,
  };
}

function countdown(plan, key) {
  const trip = (plan && plan.trip) || { from: TRIP_INI, to: TRIP_FIM };
  const vac = (plan && plan.vacation) || { from: INICIO_FERIAS, to: FIM_FERIAS };
  if (key < trip.from) {
    const n = daysBetween(key, trip.from);
    if (n <= 0) return "Viagem começa hoje";
    return n === 1 ? "Amanhã começa a viagem" : ("Faltam " + n + " dias pra Argentina");
  }
  if (key <= trip.to) {
    const n = daysBetween(key, trip.to);
    if (n <= 0) return "Último dia da viagem";
    return n === 1 ? "A viagem acaba amanhã" : ("Viagem · faltam " + n + " dias pra voltar");
  }
  if (key <= vac.to) {
    const n = daysBetween(key, vac.to);
    if (n <= 0) return "Último dia das férias";
    return n === 1 ? "Amanhã acabam as férias" : ("Faltam " + n + " dias pro fim das férias");
  }
  return "Férias encerradas";
}

function workoutTitle(day) {
  if (!day) return "FOCO";
  if (day.rest) return "DESCANSO";
  if (day.workout && day.workout.label) return day.workout.label;
  if (day.jiu && day.jiu.yes) {
    const n = day.jiu.name || "";
    if (/no-?gi/i.test(n)) return "JIU · NO-GI";
    return "JIU-JITSU";
  }
  return "FOCO";
}

function workoutSub(day) {
  if (!day) return "";
  const bits = [];
  if (day.workout && day.workout.time) {
    bits.push(day.workout.time + (day.workout.optional ? " · opcional" : ""));
  } else if (day.rest) {
    bits.push("Recuperar");
  }
  if (day.pump && day.pump.time) bits.push("pump " + day.pump.time);
  if (day.notes === "viagem") bits.push("viagem");
  return bits.join("  ·  ");
}

function jiuLabel(day) {
  if (!day || !day.jiu || !day.jiu.yes) return null;
  return "JIU " + (day.jiu.time || "");
}

function styleText(t, font, color, lines) {
  if (!t) return t;
  try {
    t.font = font;
    t.textColor = color;
    if (lines) t.lineLimit = lines;
    t.minimumScaleFactor = 0.7;
  } catch (e) {}
  return t;
}

function logoImage() {
  try {
    if (typeof DrawContext === "undefined") return null;
    const c = new DrawContext();
    c.size = new Size(68, 68);
    c.opaque = false;
    c.respectScreenScale = true;
    const path = new Path();
    path.addRoundedRect(new Rect(2, 2, 64, 64), 16, 16);
    c.setFillColor(col(HEX.red));
    c.addPath(path);
    c.fillPath();
    c.setFont(fontHeavy(46));
    c.setTextColor(col(HEX.white));
    c.setTextAlignedCenter();
    c.drawTextInRect("F", new Rect(0, 6, 68, 62));
    return c.getImage();
  } catch (e) {
    return null;
  }
}

function addLogo(stack, size) {
  const img = logoImage();
  if (img) {
    const im = stack.addImage(img);
    im.imageSize = new Size(size, size);
    im.cornerRadius = Math.round(size * 0.26);
    return im;
  }
  const t = stack.addText("F");
  styleText(t, fontHeavy(size + 2), col(HEX.red), 1);
  return t;
}

function addBadge(stack, text, bg, fg) {
  const b = stack.addStack();
  b.layoutHorizontally();
  b.backgroundColor = bg;
  b.cornerRadius = 8;
  b.setPadding(3, 7, 3, 7);
  const t = b.addText(text);
  styleText(t, fontBold(10), fg, 1);
  return b;
}

function applyChrome(w) {
  w.backgroundColor = col(HEX.bg);
  w.url = FOCO_URL;
  try {
    const nxt = new Date();
    nxt.setMinutes(0, 0, 0);
    nxt.setHours(nxt.getHours() + 1);
    w.refreshAfterDate = nxt;
  } catch (e) {}
}

function buildSmall(w, day) {
  w.setPadding(12, 12, 12, 12);
  const top = w.addStack();
  top.layoutHorizontally();
  top.centerAlignContent();
  addLogo(top, 22);
  top.addSpacer(6);
  const brand = top.addText("FOCO");
  styleText(brand, fontHeavy(13), col(HEX.mu), 1);
  top.addSpacer();
  if (day && day.phase) {
    const ph = top.addText(String(day.phase).toUpperCase());
    styleText(ph, fontBold(9), col(HEX.mu2), 1);
  }

  w.addSpacer();

  const title = w.addText(workoutTitle(day));
  styleText(title, fontHeavy(20), col(HEX.tx), 2);

  const sub = workoutSub(day);
  if (sub) {
    w.addSpacer(4);
    const st = w.addText(sub);
    styleText(st, fontMed(11), col(HEX.mu), 2);
  }

  w.addSpacer();

  const jl = jiuLabel(day);
  if (jl) {
    const row = w.addStack();
    row.layoutHorizontally();
    addBadge(row, jl.trim(), col(HEX.jiu), col(HEX.bg));
    row.addSpacer();
  } else if (day && day.rest) {
    const st = w.addText("Sem treino hoje");
    styleText(st, fontMed(10), col(HEX.mu2), 1);
  }
}

function addDayCol(parent, label, day, width) {
  const colSt = parent.addStack();
  colSt.layoutVertically();
  colSt.topAlignContent();
  if (width) colSt.size = new Size(width, 0);
  const k = colSt.addText(label);
  styleText(k, fontBold(10), col(HEX.mu2), 1);
  colSt.addSpacer(4);
  const t = colSt.addText(workoutTitle(day));
  styleText(t, fontHeavy(15), col(HEX.tx), 2);
  const sub = workoutSub(day);
  if (sub) {
    colSt.addSpacer(3);
    const s = colSt.addText(sub);
    styleText(s, fontMed(11), col(HEX.mu), 2);
  }
  const jl = jiuLabel(day);
  if (jl) {
    colSt.addSpacer(6);
    addBadge(colSt, jl.trim(), col(HEX.jiu), col(HEX.bg));
  }
  return colSt;
}

function buildMedium(w, plan, now, today, tomorrow) {
  w.setPadding(12, 14, 12, 14);
  const top = w.addStack();
  top.layoutHorizontally();
  top.centerAlignContent();
  addLogo(top, 20);
  top.addSpacer(6);
  const brand = top.addText("FOCO");
  styleText(brand, fontHeavy(13), col(HEX.tx), 1);
  top.addSpacer();
  const cd = top.addText(countdown(plan, ymd(now)));
  styleText(cd, fontMed(10), col(HEX.mu), 1);

  w.addSpacer(8);

  const mid = w.addStack();
  mid.layoutHorizontally();
  mid.topAlignContent();
  addDayCol(mid, "HOJE", today);
  mid.addSpacer(12);
  const div = mid.addStack();
  div.size = new Size(1, 72);
  div.backgroundColor = col(HEX.line);
  mid.addSpacer(12);
  addDayCol(mid, "AMANHÃ", tomorrow);

  w.addSpacer();

  const goals = weekGoals(plan, now);
  const foot = w.addStack();
  foot.layoutHorizontally();
  foot.centerAlignContent();
  const g1 = foot.addText("Musculação " + goals.muscTarget);
  styleText(g1, fontBold(11), col(HEX.red2), 1);
  foot.addSpacer(12);
  const g2 = foot.addText("Jiu " + goals.jiuTarget);
  styleText(g2, fontBold(11), col(HEX.jiu), 1);
  foot.addSpacer();
  if (today && today.phase) {
    const ph = foot.addText(today.phase);
    styleText(ph, fontMed(10), col(HEX.mu2), 1);
  }
}

function fmtDayNum(d) {
  return String(d.getDate());
}

function buildLarge(w, plan, now) {
  w.setPadding(14, 14, 12, 14);
  const top = w.addStack();
  top.layoutHorizontally();
  top.centerAlignContent();
  addLogo(top, 22);
  top.addSpacer(6);
  const left = top.addStack();
  left.layoutVertically();
  const brand = left.addText("FOCO · SEMANA");
  styleText(brand, fontHeavy(16), col(HEX.tx), 1);
  const m0 = mondayOf(now);
  const sun = addDays(m0, 6);
  const range = fmtDayNum(m0) + "–" + fmtDayNum(sun) + " " + mesCurto(m0);
  const rg = left.addText(range);
  styleText(rg, fontMed(11), col(HEX.mu), 1);
  top.addSpacer();
  const cdWrap = top.addStack();
  cdWrap.layoutVertically();
  const cd = cdWrap.addText(countdown(plan, ymd(now)));
  styleText(cd, fontMed(10), col(HEX.mu), 2);
  cd.rightAlignText();

  w.addSpacer(8);

  const todayKey = ymd(now);
  for (let i = 0; i < 7; i++) {
    const d = addDays(m0, i);
    const key = ymd(d);
    const day = dayOf(plan, key);
    const isToday = key === todayKey;
    const row = w.addStack();
    row.layoutHorizontally();
    row.centerAlignContent();
    row.cornerRadius = 8;
    if (isToday) row.backgroundColor = col(HEX.red, 0.22);
    row.setPadding(isToday ? 5 : 4, isToday ? 8 : 6, isToday ? 5 : 4, 6);

    const wdT = row.addText(WD[i].toUpperCase());
    styleText(wdT, fontBold(11), isToday ? col(HEX.white) : col(HEX.mu2), 1);
    try { wdT.size = new Size(32, 14); } catch (e) {}

    row.addSpacer(8);
    const name = row.addText(shortRowTitle(day));
    styleText(name, fontHeavy(13), isToday ? col(HEX.white) : col(HEX.tx), 1);

    row.addSpacer();
    if (day.workout && day.workout.time) {
      const tm = row.addText(day.workout.time.split("–")[0]);
      styleText(tm, fontMed(11), isToday ? col(HEX.jiu) : col(HEX.mu), 1);
      row.addSpacer(6);
    }
    if (day.jiu && day.jiu.yes) {
      addBadge(row, "JIU " + (day.jiu.time || ""), col(HEX.jiu), col(HEX.bg));
    }
    if (i < 6) w.addSpacer(3);
  }

  w.addSpacer(8);
  const goals = weekGoals(plan, now);
  const foot = w.addStack();
  foot.layoutHorizontally();
  const g = foot.addText("Meta · musculação " + goals.muscTarget + "  ·  jiu " + goals.jiuTarget);
  styleText(g, fontMed(11), col(HEX.mu), 1);
  foot.addSpacer();
  const today = dayOf(plan, todayKey);
  if (today && today.phase) {
    const ph = foot.addText(today.phase);
    styleText(ph, fontBold(11), col(HEX.red2), 1);
  }
}

function mesCurto(d) {
  return ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"][d.getMonth()];
}

function shortRowTitle(day) {
  if (!day) return "—";
  if (day.rest) return "Descanso";
  if (day.workout && day.workout.label) {
    let s = day.workout.label;
    if (day.workout.optional) s += " · opcional";
    return s;
  }
  if (day.jiu && day.jiu.yes) {
    const n = day.jiu.name || "";
    if (/no-?gi/i.test(n)) return "Jiu · No-Gi";
    return "Jiu-jitsu";
  }
  return "—";
}

function familyFromParam(param, fallback) {
  const p = String(param || "").trim().toLowerCase();
  if (p === "hoje" || p === "small" || p === "pequeno") return "small";
  if (p === "semana" || p === "large" || p === "grande" || p === "grade") return "large";
  if (p === "medio" || p === "médio" || p === "medium" || p === "amanha" || p === "amanhã") return "medium";
  return fallback || "medium";
}

function buildWidget(family, plan, now) {
  const w = new ListWidget();
  applyChrome(w);
  try {
    const today = dayOf(plan, ymd(now));
    const tomorrow = dayOf(plan, ymd(addDays(now, 1)));
    if (family === "small") buildSmall(w, today);
    else if (family === "large") buildLarge(w, plan, now);
    else buildMedium(w, plan, now, today, tomorrow);
  } catch (e) {
    try {
      w.addSpacer();
      const t = w.addText("FOCO");
      styleText(t, fontHeavy(22), col(HEX.tx), 1);
      const s = w.addText("Abre o app pra ver o treino");
      styleText(s, fontMed(12), col(HEX.mu), 2);
      w.addSpacer();
    } catch (e2) {}
  }
  return w;
}

async function createWidget(opts) {
  opts = opts || {};
  const param = opts.param != null ? opts.param : (typeof args !== "undefined" ? args.widgetParameter : "");
  const famGuess = (typeof config !== "undefined" && config.widgetFamily) || "medium";
  const family = opts.family || familyFromParam(param, famGuess);
  const now = opts.now || new Date();
  let plan = opts.plan;
  if (!plan) {
    try { plan = await loadPlan(); } catch (e) { plan = emptyPlan(); }
  }
  return buildWidget(family, plan, now);
}

async function main() {
  const param = (typeof args !== "undefined" && args.widgetParameter) || "";
  const inWidget = typeof config !== "undefined" && config.runsInWidget;
  const family = inWidget
    ? (config.widgetFamily || familyFromParam(param, "medium"))
    : familyFromParam(param, "medium");
  const w = await createWidget({ family: family, param: param });
  if (inWidget) {
    Script.setWidget(w);
  } else if (family === "small" && w.presentSmall) {
    await w.presentSmall();
  } else if (family === "large" && w.presentLarge) {
    await w.presentLarge();
  } else if (w.presentMedium) {
    await w.presentMedium();
  }
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    createWidget,
    buildWidget,
    loadPlan,
    dayOf,
    fallbackDay,
    ymd,
    addDays,
    mondayOf,
    weekGoals,
    countdown,
    workoutTitle,
    familyFromParam,
    FOCO_URL,
    PLAN_URL,
  };
} else {
  main()
    .catch(() => {
      try {
        const w = new ListWidget();
        w.backgroundColor = col(HEX.bg);
        w.url = FOCO_URL;
        const t = w.addText("FOCO");
        styleText(t, fontHeavy(22), col(HEX.tx), 1);
        if (typeof Script !== "undefined") Script.setWidget(w);
      } catch (e) {}
    })
    .then(() => {
      if (typeof Script !== "undefined") Script.complete();
    });
}
