// FOCO: widget da Tela de Início e da Tela Bloqueada, pelo Scriptable. Visual da v7.
// Mostra a grade planejada (plan.json). Não lê o que você marca no app.
// https://franciscogos15.github.io/Foco-/

const FOCO_URL = "https://franciscogos15.github.io/Foco-/";
const PLAN_URL = FOCO_URL + "plan.json";
const CACHE_NAME = "foco-plan.json";

const HEX = {
  bg: "#000000",
  s1: "#141517",
  s2: "#1e2023",
  line: "#3a3c42",
  bar: "#6b6c71",
  tx: "#f4f3ef",
  t2: "#b4b3ae",
  t3: "#8f8e89",
  red: "#e8391f",
  redbg: "#df2a10",
  jiu: "#3d7bff",
  jiubg: "#2f66e8",
  jiut: "#9dbcff",
  white: "#ffffff",
};

const WORKOUTS = {
  A: { letter: "A", name: "Peito, ombro e tríceps", short: "Peito", rest: "ombro e tríceps" },
  B: { letter: "B", name: "Pernas e abdômen", short: "Pernas", rest: "e abdômen" },
  C: { letter: "C", name: "Costas, bíceps e antebraço", short: "Costas", rest: "bíceps e antebraço" },
  F: { letter: "F", name: "Força · corpo todo", short: "Força", rest: "corpo todo, opcional", optional: true },
};

const PHASES = [
  { id: 1, from: "2026-11-23", to: "2026-12-20", short: "Base" },
  { id: 2, from: "2026-12-21", to: "2027-01-10", short: "Manutenção" },
  { id: 3, from: "2027-01-11", to: "2027-01-31", short: "Intensificação" },
  { id: 4, from: "2027-02-01", to: "2027-02-08", short: "Deload" },
];

const INICIO_FERIAS = "2026-11-23";
const FIM_SEMANA1 = "2026-11-29";
const FIM_FERIAS = "2027-02-08";
const TRIP_INI = "2026-12-20";
const TRIP_FIM = "2027-01-08";
const WD = ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"];
const MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

// ───────── datas ─────────
function pad2(n) { return String(n).padStart(2, "0"); }
function ymd(d) { return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }
function parseKey(k) { const p = String(k).split("-").map(Number); return new Date(p[0], p[1] - 1, p[2]); }
function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
function wdIndex(d) { return (d.getDay() + 6) % 7; }
function mondayOf(d) { return addDays(d, -wdIndex(d)); }
function daysBetween(a, b) { return Math.round((parseKey(b) - parseKey(a)) / 86400000); }

// ───────── a grade, para quando o site não responde ─────────
function gym(letter, time, optional) { return Object.assign({}, WORKOUTS[letter], { time: time, optional: !!(optional || WORKOUTS[letter].optional) }); }
function academia(time, optional) { return { letter: null, name: "Academia", short: "Academia", time: time, optional: !!optional }; }
function jiu(time, name) { return { yes: true, time: time, name: name || "Jiu-jitsu" }; }

const NADA = { workout: null, jiu: null, pump: null, rest: true };
const FERIAS = [
  { workout: gym("B", "10h–11h15") },
  { workout: gym("A", "10h–11h15"), jiu: jiu("21h", "Jiu-jitsu · Adulto") },
  { jiu: jiu("11h", "Jiu-jitsu · No-Gi"), pump: { name: "Pump extra · braço e ombro", short: "Pump", time: "17h–18h", optional: true } },
  { workout: gym("C", "9h–10h15"), jiu: jiu("21h", "Jiu-jitsu · Adulto") },
  { workout: gym("A", "10h–11h15"), jiu: jiu("19h", "Jiu-jitsu · Adulto") },
  { workout: gym("F", "9h–10h", true), jiu: jiu("7h", "Jiu-jitsu · Adulto") },
  NADA,
];
// Semana do semestre, a mesma do app. A letra sai da rotação, lá dentro.
const SEMESTRE = [
  NADA,
  { jiu: jiu("21h") },
  { jiu: jiu("21h") },
  { workout: academia("manhã") },
  { workout: academia("19h30") },
  { workout: academia("8h", true), jiu: jiu("7h") },
  { workout: academia("manhã") },
];

function phaseOf(key) {
  const p = PHASES.find((x) => key >= x.from && key <= x.to);
  return p ? p.short : key > FIM_FERIAS ? "Semestre" : null;
}

function fallbackDay(key) {
  const wd = wdIndex(parseKey(key));
  let slot = key < INICIO_FERIAS ? NADA : key > FIM_FERIAS ? SEMESTRE[wd] : FERIAS[wd];
  if (key >= INICIO_FERIAS && key <= FIM_SEMANA1) {
    if (wd === 0) slot = { workout: gym("C", "10h–11h15") };
    if (wd === 3) slot = { workout: gym("B", "9h–10h15"), jiu: jiu("21h", "Jiu-jitsu · Adulto") };
  }
  return { workout: slot.workout || null, pump: slot.pump || null, jiu: slot.jiu || { yes: false }, rest: !!slot.rest, phase: phaseOf(key), notes: key >= TRIP_INI && key <= TRIP_FIM ? "viagem" : null };
}

function dayOf(plan, key) { return plan && plan.days && plan.days[key] ? plan.days[key] : fallbackDay(key); }

function emptyPlan() {
  return { url: FOCO_URL, meta: { musculacao: 4, jiu: 3 }, trip: { from: TRIP_INI, to: TRIP_FIM }, vacation: { from: INICIO_FERIAS, to: FIM_FERIAS }, days: {}, fallback: true };
}

// Lê o plano do site e guarda uma cópia, que vale quando o iPhone está sem sinal.
async function loadPlan() {
  const plan = emptyPlan();
  let fm = null, path = null;
  try {
    fm = FileManager.local();
    path = fm.joinPath(fm.documentsDirectory(), CACHE_NAME);
  } catch (e) { fm = null; }
  const take = (data) => {
    if (!data || typeof data !== "object" || !data.days || typeof data.days !== "object") return false;
    for (const k of ["meta", "trip", "vacation", "days"]) if (data[k]) plan[k] = data[k];
    plan.fallback = false;
    return true;
  };
  try {
    const req = new Request(PLAN_URL);
    req.timeoutInterval = 8;
    const data = await req.loadJSON();
    if (take(data) && fm) { try { fm.writeString(path, JSON.stringify(data)); } catch (e) {} }
  } catch (e) {}
  if (plan.fallback && fm) { try { if (fm.fileExists(path)) take(JSON.parse(fm.readString(path))); } catch (e) {} }
  return plan;
}

// ───────── o que dizer de cada dia ─────────
function startOf(time) { return String(time || "").split("–")[0]; }
function onTrip(plan, key) { const t = (plan && plan.trip) || {}; return !!(t.from && key >= t.from && key <= t.to); }

function read(plan, d) {
  const key = ymd(d), day = dayOf(plan, key), w = day.workout, p = day.pump, trip = onTrip(plan, key);
  const j = day.jiu && day.jiu.yes && !trip ? { time: startOf(day.jiu.time), kind: String(day.jiu.name || "").split(" · ")[1] || "" } : null;
  const known = w && w.letter ? WORKOUTS[w.letter] : null;
  const out = { key: key, date: d, jiu: j, trip: trip, phase: day.phase || null, letter: (w && w.letter) || null, train: !!(w || p), optional: !!((w && w.optional) || (!w && p)) };
  if (w) Object.assign(out, { tag: w.letter ? "Treino " + w.letter : w.short || "Treino", title: w.letter ? w.short : startOf(w.time), sub: known ? known.rest : w.optional ? "opcional" : "treino da vez", time: startOf(w.time) });
  else if (p) Object.assign(out, { tag: "Pump", title: "Braço", sub: "e ombro, opcional", time: startOf(p.time) });
  else if (j) Object.assign(out, { tag: "Jiu-jitsu", title: "Jiu " + j.time, sub: j.kind || "sem musculação", time: j.time, only: true });
  else Object.assign(out, { tag: "Treino", title: "Descanso", sub: "", time: "" });
  if (w && !w.letter) out.title = out.title.charAt(0).toUpperCase() + out.title.slice(1);
  out.row = w ? w.short : p ? "Braço e ombro" : j ? "Só jiu" : "Descanso";
  return out;
}

function weekOf(plan, now) { const m0 = mondayOf(now); return WD.map((_, i) => read(plan, addDays(m0, i))); }

function goals(plan, now) {
  const w = weekOf(plan, now);
  return { musc: w.filter((x) => x.train && !x.optional).length, jiu: Math.min(3, w.filter((x) => x.jiu).length) };
}

function countdown(plan, key) {
  const trip = (plan && plan.trip) || {}, vac = (plan && plan.vacation) || {};
  if (trip.from && key < trip.from) { const n = daysBetween(key, trip.from); return n === 1 ? "Viagem amanhã" : "Viagem em " + n + " dias"; }
  if (trip.to && key <= trip.to) { const n = daysBetween(key, trip.to); return n === 0 ? "Volta hoje" : n === 1 ? "Volta amanhã" : "Volta em " + n + " dias"; }
  if (vac.to && key <= vac.to) { const n = daysBetween(key, vac.to); return n === 0 ? "Último dia de férias" : n === 1 ? "Mais 1 dia de férias" : "Mais " + n + " dias de férias"; }
  return "";
}

// ───────── desenho ─────────
function col(hex, a) { return a == null ? new Color(hex) : new Color(hex, a); }
const F = { heavy: (s) => Font.heavySystemFont(s), bold: (s) => Font.boldSystemFont(s), semi: (s) => Font.semiboldSystemFont(s), reg: (s) => Font.regularSystemFont(s) };

function put(stack, text, font, color, lines) {
  const t = stack.addText(String(text));
  t.font = font;
  t.textColor = col(color);
  t.lineLimit = lines || 1;
  t.minimumScaleFactor = 0.7;
  return t;
}

function hstack(parent, gap) { const s = parent.addStack(); s.layoutHorizontally(); s.centerAlignContent(); if (gap) s.spacing = gap; return s; }
function vstack(parent) { const s = parent.addStack(); s.layoutVertically(); return s; }

function tag(stack, text, bg, fg) {
  const b = stack.addStack();
  b.backgroundColor = col(bg);
  b.cornerRadius = 4;
  b.setPadding(2, 7, 2, 7);
  put(b, text, F.bold(12), fg);
  return b;
}

function rounded(c, x, y, w, h, r, fill, stroke) {
  const p = new Path();
  p.addRoundedRect(new Rect(x, y, w, h), r, r);
  if (fill) { c.addPath(p); c.setFillColor(col(fill)); c.fillPath(); }
  if (stroke) { c.addPath(p); c.setStrokeColor(col(stroke)); c.setLineWidth(1.5); c.strokePath(); }
}

// A barra da semana: uma anilha por treino obrigatório. A cheia é a de hoje.
function barbell(week, todayKey, w, h) {
  const c = new DrawContext(), mid = h / 2, pw = Math.round(h * 0.92), must = week.filter((x) => x.train && !x.optional);
  c.size = new Size(w, h);
  c.opaque = false;
  c.respectScreenScale = true;
  rounded(c, 0, mid - 1.5, w, 3, 1.5, HEX.line);
  rounded(c, 12, mid - h * 0.26, 4, h * 0.52, 1.5, HEX.t2);
  must.forEach((x, i) => {
    const on = x.key === todayKey, left = 20 + i * (pw + 4);
    rounded(c, left, 1, pw, h - 2, 5, on ? HEX.red : HEX.s2, on ? null : HEX.line);
    if (x.letter) {
      const size = Math.round(h * 0.54);
      c.setFont(F.heavy(size));
      c.setTextColor(col(on ? HEX.white : HEX.t2));
      c.setTextAlignedCenter();
      c.drawTextInRect(x.letter, new Rect(left, (h - size * 1.2) / 2, pw, size * 1.25));
    }
  });
  return c.getImage();
}

function addBarbell(stack, plan, now, w, h) {
  const im = stack.addImage(barbell(weekOf(plan, now), ymd(now), w, h));
  im.imageSize = new Size(w, h);
  return im;
}

function jiuLine(stack, day, size) {
  const s = hstack(stack, 6), b = s.addStack();
  b.size = new Size(4, size + 3);
  b.cornerRadius = 2;
  b.backgroundColor = col(HEX.jiu);
  put(s, "Jiu-jitsu " + day.jiu.time, F.semi(size), HEX.jiut);
  return s;
}

function chrome(w, now) {
  w.backgroundColor = col(HEX.bg);
  w.url = FOCO_URL;
  const midnight = addDays(now, 1), soon = new Date(now.getTime() + 3 * 3600000);
  midnight.setMinutes(1);
  w.refreshAfterDate = midnight < soon ? midnight : soon;
}

function restNext(plan, d) { const n = read(plan, addDays(d, 1)); return n.train ? "amanhã, " + (n.letter ? n.title : n.row) : ""; }

function buildSmall(w, plan, now) {
  const day = read(plan, now);
  w.setPadding(14, 14, 14, 14);
  const top = hstack(w);
  tag(top, day.tag, day.train ? HEX.redbg : day.only ? HEX.jiubg : HEX.s2, day.train || day.only ? HEX.white : HEX.t2);
  top.addSpacer();
  if (day.letter || day.tag === "Pump") put(top, day.time, F.semi(13), HEX.t2);
  w.addSpacer(8);
  put(w, day.title, F.heavy(28), HEX.tx);
  const sub = day.train || day.only ? day.sub : restNext(plan, now);
  if (sub) put(w, sub, F.reg(12), HEX.t2);
  w.addSpacer();
  if (goals(plan, now).musc) { addBarbell(w, plan, now, 126, 22); w.addSpacer(8); }
  if (day.jiu && !day.only) jiuLine(w, day, 12);
  else put(w, countdown(plan, day.key) || day.phase || " ", F.reg(12), HEX.t3);
}

function dayColumn(parent, label, plan, d, width, big) {
  const day = read(plan, d), s = vstack(parent);
  s.size = new Size(width, 0);
  const pump = day.tag === "Pump";
  put(s, label + (day.letter || pump ? ", " + day.time : ""), F.semi(12), HEX.t2);
  s.addSpacer(2);
  put(s, day.title, F.heavy(big ? 26 : 20), big ? HEX.tx : HEX.t2);
  const sub = day.only ? day.sub : !day.train ? restNext(plan, d) : pump ? day.sub : (day.letter ? day.tag : day.row) + (day.optional ? ", opcional" : "");
  if (sub) put(s, sub, F.reg(12), day.train && big ? HEX.tx : HEX.t2);
  if (day.jiu && !day.only) { s.addSpacer(5); jiuLine(s, day, 12); }
  return s;
}

function buildMedium(w, plan, now) {
  w.setPadding(14, 16, 14, 16);
  const mid = hstack(w);
  mid.topAlignContent();
  dayColumn(mid, "Hoje", plan, now, 150, true);
  mid.addSpacer();
  dayColumn(mid, "Amanhã", plan, addDays(now, 1), 126, false);
  w.addSpacer();
  const foot = hstack(w);
  if (goals(plan, now).musc) addBarbell(foot, plan, now, 150, 24);
  foot.addSpacer();
  put(foot, countdown(plan, ymd(now)) || read(plan, now).phase || " ", F.reg(12), HEX.t3);
}

function buildLarge(w, plan, now) {
  const week = weekOf(plan, now), a = week[0].date, b = week[6].date, g = goals(plan, now), today = ymd(now);
  w.setPadding(16, 16, 14, 16);
  const top = hstack(w);
  put(top, a.getDate() + (a.getMonth() === b.getMonth() ? "" : " de " + MES[a.getMonth()]) + " a " + b.getDate() + " de " + MES[b.getMonth()], F.heavy(20), HEX.tx);
  top.addSpacer();
  put(top, read(plan, now).phase || "", F.reg(13), HEX.t2);
  w.addSpacer(10);
  const line = hstack(w);
  if (g.musc) addBarbell(line, plan, now, 156, 28);
  line.addSpacer();
  put(line, countdown(plan, today), F.reg(12), HEX.t3);
  w.addSpacer(8);
  week.forEach((day) => {
    const on = day.key === today, row = hstack(w, 0);
    row.size = new Size(0, 32);
    row.cornerRadius = 8;
    row.setPadding(0, 8, 0, 8);
    if (on) row.backgroundColor = col(HEX.s2);
    const lab = hstack(row);
    lab.size = new Size(52, 20);
    put(lab, WD[wdIndex(day.date)] + " " + day.date.getDate(), on ? F.bold(13) : F.reg(13), on ? HEX.tx : HEX.t2);
    lab.addSpacer();
    const box = hstack(row);
    box.size = new Size(22, 20);
    box.cornerRadius = 5;
    box.backgroundColor = col(day.train ? (on ? HEX.red : HEX.s2) : HEX.bg, day.train ? 1 : 0);
    box.addSpacer();
    put(box, day.train ? day.letter || (day.tag === "Pump" ? "+" : "•") : " ", F.heavy(12), on ? HEX.white : HEX.t2);
    box.addSpacer();
    row.addSpacer(9);
    put(row, day.row + (day.time && day.train ? " " + day.time : ""), F.semi(14), day.train ? HEX.tx : HEX.t3);
    row.addSpacer();
    if (day.jiu) put(row, "Jiu " + day.jiu.time, F.semi(13), HEX.jiut);
  });
  w.addSpacer();
  put(w, "Meta: " + g.musc + " de musculação" + (g.jiu ? " e " + g.jiu + " de jiu" : ""), F.reg(12), HEX.t3);
}

// Tela Bloqueada. O iOS tira a cor, então é só texto.
function buildLock(w, family, plan, now) {
  const day = read(plan, now), first = day.train ? (day.letter ? day.title : day.row) + ", " + day.time : day.only ? "Jiu-jitsu, " + day.time : "Descanso";
  if (family === "accessoryInline") { put(w, first + (day.jiu && !day.only ? ", jiu " + day.jiu.time : ""), F.semi(13), HEX.white); return; }
  if (family === "accessoryCircular") {
    w.addAccessoryWidgetBackground = true;
    w.addSpacer();
    [[day.letter || (day.train ? "•" : day.only ? "J" : "–"), F.heavy(22)], [day.time || "folga", F.semi(11)]].forEach((x) => { const l = hstack(w); l.addSpacer(); put(l, x[0], x[1], HEX.white); l.addSpacer(); });
    w.addSpacer();
    return;
  }
  put(w, first, F.bold(15), HEX.white);
  put(w, day.jiu && !day.only ? "Jiu-jitsu " + day.jiu.time : day.train || day.only ? day.sub : restNext(plan, now) || " ", F.reg(14), HEX.white);
  put(w, countdown(plan, day.key) || day.phase || " ", F.reg(14), HEX.white);
}

function familyFromParam(param, fallback) {
  const p = String(param || "").trim().toLowerCase();
  if (["hoje", "small", "pequeno"].includes(p)) return "small";
  if (["semana", "large", "grande", "grade"].includes(p)) return "large";
  if (["medio", "médio", "medium", "amanha", "amanhã"].includes(p)) return "medium";
  return fallback || "medium";
}

function buildWidget(family, plan, now) {
  const w = new ListWidget();
  try {
    chrome(w, now);
    if (/^accessory/.test(family)) buildLock(w, family, plan, now);
    else if (family === "small") buildSmall(w, plan, now);
    else if (family === "large" || family === "extraLarge") buildLarge(w, plan, now);
    else buildMedium(w, plan, now);
    return w;
  } catch (e) {
    // Um erro aqui não pode deixar a tela em branco.
    const s = new ListWidget();
    s.backgroundColor = col(HEX.bg);
    s.url = FOCO_URL;
    put(s, "FOCO", F.heavy(22), HEX.tx);
    put(s, "Abre o app pra ver o treino", F.reg(12), HEX.t2, 2);
    return s;
  }
}

async function main() {
  const inWidget = config.runsInWidget;
  const param = args.widgetParameter || "";
  const family = inWidget ? config.widgetFamily || familyFromParam(param) : familyFromParam(param);
  const w = buildWidget(family, await loadPlan(), new Date());
  if (inWidget) Script.setWidget(w);
  else if (family === "small") await w.presentSmall();
  else if (family === "large") await w.presentLarge();
  else await w.presentMedium();
  Script.complete();
}

// No Scriptable, module.exports já nasce como objeto vazio, então ele não serve para saber onde o código está rodando.
if (typeof process !== "undefined" && process.versions && process.versions.node) module.exports = { buildWidget, loadPlan, emptyPlan, fallbackDay, dayOf, read, goals, countdown, familyFromParam, ymd, addDays };
else await main();
