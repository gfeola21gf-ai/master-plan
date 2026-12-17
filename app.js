/* app.js — Master Plan: la settimana a ore, la scheda evento, i gesti.
   Modello di aspetto e comportamento: la bozza approvata (Materiali/MasterPlan/anteprime/bozza.html).
   Dati: dati.js (cassetti su Supabase, tabella masterplan_dati):
     ev:<id>    → { t, k, d:'AAAA-MM-GG', a, b (ore decimali; b può passare le 24 = dopo mezzanotte),
                    ad (tutto il giorno), de (ultimo giorno se ad), ty ev|chk|todo, done, todo[{t,ok}],
                    st (★), inc (da confermare), note (html ridotto), cy [[n,minuti]], creato, cestino (ISO o assente) }
     categorie  → [{ id, n, c, off }]
   Niente emoji: solo icone SVG (oggetto I). */
import * as Dati from "./dati.js?v=20261217013106";
import * as Push from "./push.js?v=20261217013106";

// ---------- costanti ----------
const CAT0 = [{ id: "studio", n: "Studio", c: "#4a68e0" }, { id: "learnis", n: "LEARNIS", c: "#1f9a6a" }, { id: "allen", n: "Allenamento", c: "#ee7034" },
  { id: "svago", n: "Svago", c: "#e05a86" }, { id: "pers", n: "Personale", c: "#9256cf" }, { id: "imp", n: "Impegni", c: "#e9b21c" }];
const PAL = ["#1d4ed8", "#4a68e0", "#7b93f0", "#2b2f8f", "#4f46c8", "#7c6fe0", "#0e7490", "#0f9bb5", "#4cb8cc", "#0f766e", "#1f9a6a", "#4cc08f", "#3f6212", "#6b8e23", "#9db83e", "#a16207", "#e9b21c", "#f0c75a", "#c2410c", "#ee7034", "#f39a6e", "#b91c1c", "#d93a3a", "#ef7272", "#be185d", "#e05a86", "#ef93b6", "#6d28d9", "#9256cf", "#b78be6", "#5d4037", "#8d6e63", "#b89f92", "#334155", "#5f6b7a", "#94a3b8", "#1b2559", "#3b4556", "#98a2b3"];
const GG = ["lun", "mar", "mer", "gio", "ven", "sab", "dom"], GGL = ["lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato", "domenica"], GG1 = ["L", "M", "M", "G", "V", "S", "D"];
const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
const MESIc = MESI.map(m => m[0].toUpperCase() + m.slice(1));
const PAUSA = { 25: 5, 30: 10, 45: 15, 50: 10 };
const H0 = 0, H1 = 27, VIS0 = 6;     // la griglia va da 0 a 27 (= le 3 di notte del giorno dopo); all'apertura si vede 6-24
const MOTTO = "Che bella questa settimana! La sento sostenibile, arricchente e piacevole. Non farei a cambio con quella di nessuno!";

const I = {
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  dots: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
  sx: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>',
  dx: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>',
  giu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
  su: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg>',
  star: '<svg class="star" viewBox="0 0 12 12" aria-hidden="true"><path fill="currentColor" d="M6 .7l1.6 3.4 3.7.5-2.7 2.6.7 3.7L6 9.1 2.7 10.9l.7-3.7L.7 4.6l3.7-.5z"/></svg>',
  chk: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.6 6.3 5 8.6l4.4-5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  ev: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="3" width="12" height="10" rx="2.5" fill="currentColor" opacity=".8"/></svg>',
  circ: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5.6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
  lista: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1.5" y="2" width="5" height="5" rx="1"/><path d="m2.6 4.6 1 1 1.7-1.9"/><rect x="1.5" y="9" width="5" height="5" rx="1"/><path d="M9.2 4.5h5.3M9.2 11.5h5.3"/></svg>',
  luna: '<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M10.8 11.6A5.6 5.6 0 0 1 6.1 2.3a5.9 5.9 0 1 0 7.6 7.6 5.6 5.6 0 0 1-2.9 1.7z"/></svg>',
  nuvola: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 18h10a4 4 0 0 0 .6-8 6 6 0 0 0-11.3-1.5A4.8 4.8 0 0 0 7 18z"/><path d="m3 3 18 18"/></svg>',
  occhio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  occhioNo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-2.6 3.4M6.6 6.6C3.7 8.4 2 12 2 12s3.6 7 10 7a9.6 9.6 0 0 0 5.4-1.6"/><path d="m3 3 18 18"/></svg>',
};

// ---------- piccoli aiuti ----------
const pad = n => String(n).padStart(2, "0");
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dt = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const add = (s, n) => { const d = dt(s); d.setDate(d.getDate() + n); return iso(d); };
const dow = s => (dt(s).getDay() + 6) % 7;            // 0 = lunedì
const lunedi = s => add(s, -dow(s));
const oggi = () => iso(new Date());
const oraOra = () => { const n = new Date(); return n.getHours() + n.getMinutes() / 60; };
const diffG = (a, b) => Math.round((dt(b) - dt(a)) / 864e5);
function setISO(s) {   // numero della settimana (ISO 8601)
  const d = dt(s); d.setDate(d.getDate() + 3 - dow(s));
  const y1 = new Date(d.getFullYear(), 0, 4);
  return 1 + Math.round(((d - y1) / 864e5 - 3 + ((y1.getDay() + 6) % 7)) / 7);
}
const nomeGiorno = s => { const d = dt(s); return `${GGL[dow(s)]} ${d.getDate()} ${MESI[d.getMonth()]}${d.getFullYear() !== new Date().getFullYear() ? " " + d.getFullYear() : ""}`; };
const corto = s => `${GG[dow(s)]} ${dt(s).getDate()}`;
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const h2t = h => { const m = Math.round(h * 60); return Math.floor(m / 60) % 24 + ":" + pad(m % 60); };
const dur = h => { const m = Math.round(h * 60), H = Math.floor(m / 60), M = m % 60; return (H ? H + "h" : "") + (M ? (H ? " " : "") + M + "′" : ""); };
const f1 = v => String(Math.round(v * 10) / 10).replace(".", ",");
const clone = o => JSON.parse(JSON.stringify(o));
const cyList = cy => (cy || []).flatMap(([n, m]) => Array(n).fill(m));
const cyMin = cy => { const L = cyList(cy); return L.reduce((s, m, i) => s + m + (i < L.length - 1 ? PAUSA[m] : 0), 0); };
const cyTxt = cy => (cy || []).map(([n, m]) => `${n}×${m}′`).join(" + ");
const nuovoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// ---------- dati ----------
const evTutti = () => Dati.elenco("ev:").map(([k, v]) => ({ ...v, id: k.slice(3) }));
const evVivi = () => evTutti().filter(e => !e.cestino);
const evDi = id => { const v = Dati.leggi("ev:" + id); return v ? { ...v, id } : null; };
function scriviEv(id, v) { const { id: _x, ...resto } = v; Dati.scrivi("ev:" + id, resto); }
const cats = () => Dati.leggi("categorie") || CAT0;
// Eventi SENZA categoria (k vuoto: sveglia, pranzo, cena…): colore scelto nelle Impostazioni (impostazioni.nc), di partenza Nebbia.
const NC = { nebbia: { n: "Nebbia", c: "#98a2b3" }, ardesia: { n: "Ardesia", c: "#3b4556" }, notte: { n: "Blu notte tenue", c: "#1b2559" }, pieno: { n: "Blu notte pieno", c: "#1b2559" } };
const ncSc = () => NC[imp().nc] ? imp().nc : "nebbia";
const catDi = k => !k ? { id: "", n: "Senza categoria", c: NC[ncSc()].c } : cats().find(c => c.id === k) || { n: "?", c: "#5f6b7a" };
const visibile = e => !catDi(e.k).off;
const cv = k => { const c = catDi(k).c; return `--c:${c};--on:#fff;--c2:${c}${k ? "" : ";--nk:1"}`; };
const finito = (o, b) => dt(o).getTime() + b * 36e5 <= Date.now();

/* ---------- ripetizioni: una REGOLA dentro l'evento, mai copie ----------
   rr = { f: none|day|week|month|year|weekday|custom, n (ogni quanti), u (custom: day|week|month|year),
          days [0-6] (custom settimanale), end: never|date|count, until, count }
   ex = giorni tolti («solo questo»), fino = ultimo giorno valido («questo e i successivi»),
   fatti = giorni in cui l'evento con spunta è fatto, tdOk = { giorno: [indici spuntati] } per i blocchi to-do */
const NORR = () => ({ f: "none", n: 1, u: "week", days: [], end: "never", until: "", count: 10 });
const rip = e => !!(e && e.rr && e.rr.f && e.rr.f !== "none");
function occ(e, from, to) {   // i giorni in cui l'evento cade, tra from e to
  if (!rip(e)) return e.d >= from && e.d <= to ? [e.d] : [];
  const r = e.rr, out = [], ex = new Set(e.ex || []);
  const lim = [to, e.fino || "9999", r.end === "date" && r.until ? r.until : "9999"].sort()[0];
  const conta = r.end === "count";
  let n = 0;
  const ok = d => { n++; if (conta && n > r.count) return false; if (d >= from && !ex.has(d)) out.push(d); return true; };
  const f = r.f, u = f === "custom" ? r.u : f, N = f === "custom" ? Math.max(1, r.n || 1) : 1;
  if (f === "weekday") { for (let d = e.d; d <= lim; d = add(d, 1)) if (dow(d) < 5 && !ok(d)) break; return out; }
  if (u === "day") {
    let d = e.d;
    if (!conta && from > d) d = add(d, Math.floor(diffG(d, from) / N) * N);   // salto avanti senza contare
    for (; d <= lim; d = add(d, N)) if (!ok(d)) break;
    return out;
  }
  if (u === "week") {
    const giorni = (f === "custom" && r.days?.length ? r.days : [dow(e.d)]).slice().sort();
    let w = lunedi(e.d);
    if (!conta && from > w) w = add(w, Math.max(0, Math.floor(diffG(w, from) / (7 * N)) - 1) * 7 * N);
    for (; w <= lim; w = add(w, 7 * N)) for (const k of giorni) { const d = add(w, k); if (d < e.d) continue; if (d > lim || !ok(d)) return out; }
    return out;
  }
  if (u === "month" || u === "year") {
    const b = dt(e.d), g = b.getDate();
    for (let i = 0; i < 2400; i += N) {
      const x = u === "year" ? new Date(b.getFullYear() + i, b.getMonth(), g) : new Date(b.getFullYear(), b.getMonth() + i, g);
      if (x.getDate() !== g) continue;   // es. il 31 nei mesi da 30 giorni: salta
      const d = iso(x); if (d > lim || !ok(d)) break;
    }
  }
  return out;
}
const durata = e => e.ad ? diffG(e.d, e.de || e.d) : 0;
function istanza(e, o) {   // l'evento come appare nel giorno o
  const x = { ...e, d: o };
  if (e.ad) x.de = add(o, durata(e));
  if (rip(e)) {
    x.done = (e.fatti || []).includes(o) ? 1 : 0;
    if (e.todo) x.todo = e.todo.map((t, i) => ({ ...t, ok: (e.tdOk?.[o] || []).includes(i) ? 1 : 0 }));
  }
  return x;
}
function istanze(from, to) {   // tutte le apparizioni degli eventi tra from e to
  const out = [];
  evVivi().forEach(e => occ(e, add(from, -durata(e)), to).forEach(o => out.push(istanza(e, o))));
  return out;
}
function rrTxt(r, d) {
  const x = dt(d), days = r.days?.length ? r.days : [dow(d)];
  let t = { none: "Non si ripete", day: "Ogni giorno", week: `Ogni settimana di ${GGL[dow(d)]}`, month: `Ogni mese il giorno ${x.getDate()}`, year: `Ogni anno il ${x.getDate()} ${MESI[x.getMonth()]}`, weekday: "Tutti i giorni feriali (lun-ven)", custom: "" }[r.f];
  if (r.f === "custom") {
    const u = { day: ["giorno", "giorni"], week: ["settimana", "settimane"], month: ["mese", "mesi"], year: ["anno", "anni"] }[r.u];
    t = r.n > 1 ? `Ogni ${r.n} ${u[1]}` : `Ogni ${u[0]}`;
    if (r.u === "week") t += ` di ${days.slice().sort().map(k => GGL[k]).join(", ")}`;
  }
  if (r.f !== "none" && r.end === "date" && r.until) t += `, fino al ${r.until.split("-").reverse().join("/")}`;
  if (r.f !== "none" && r.end === "count") t += `, ${r.count} volte`;
  return t;
}

// preferenze di questo dispositivo (altezza delle ore, ultima categoria usata)
const PREF = "masterplan.pref";
let pref = {};
try { pref = JSON.parse(localStorage.getItem(PREF) || "{}"); } catch { /* niente */ }
const salvaPref = () => { try { localStorage.setItem(PREF, JSON.stringify(pref)); } catch { /* niente */ } };

// ---------- stato ----------
const root = document.getElementById("root");
const ov = document.getElementById("ov");
let attiva = false;                 // true quando si vede il calendario (dopo l'accesso)
let vista = "sett";                 // giorno | tre | sett | mese | anno (all'apertura la Settimana)
let cur = oggi();                   // il giorno di riferimento
let inizio = lunedi(cur);           // il primo giorno mostrato (lo calcola draw)
let mmMese = null;                  // mese del mini calendario a sinistra (Mac); null = quello della settimana
let FIT = 30;
let daRidisegnare = false;          // arrivano cambi da un altro dispositivo mentre la scheda è aperta
// «Mac»: schermo largo, OPPURE mouse/trackpad (anche a metà schermo, da 500 punti). Così sul Mac resta sempre la versione Mac.
// Il pannello di sinistra però compare solo se c'è spazio (900 punti). Stessa regola in styles.css (@media).
const MQ_MAC = matchMedia("(min-width:900px), (hover:hover) and (pointer:fine) and (min-width:500px)");
const big = () => MQ_MAC.matches;
// pannello di sinistra (Mac): pref.pan = "on" | "off" | assente (= automatico: c'è se la finestra è larga almeno 900).
// Il pulsante con le tre lineette lo chiude e lo riapre, come in Google Calendar. Sotto i 900 punti non ci sta: resta chiuso.
const conPannello = () => pref.pan !== "off" && (root.clientWidth || innerWidth) >= 900;
const PANN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
// altezza di un'ora: SEMPRE un numero intero multiplo di 4 (quarti d'ora interi). Con i decimali (es. 88,7) il browser
// arrotonda le righe di sfondo ora per ora e, dopo qualche ora, righe ed eventi non tornano più (14/12/2026).
const HH = () => Math.max(16, Math.round(((big() ? pref.hhMac : pref.hh) || FIT) / 4) * 4);
const minHH = g => Math.max(14, (g.clientHeight - 12) / 24);
// la fascia «tutto il giorno» non deve cambiare l'altezza delle ore da una settimana all'altra
const fitHH = g => { const al = root.querySelector(".allr"), extra = al ? al.offsetHeight - (big() ? 10 : 6) : 0; return Math.max(16, (g.clientHeight + extra - 12) / (24 - VIS0)); };

/* =========================================================
   LUOGHI, TEMPO IN AUTO, VINCENT LOMBARDI TIME (pezzo 7)
   luoghi       → [{ id, n (il mio nome, es. «Casa»), ind (indirizzo) }]
   tragitti     → { "idA|idB": { m (minuti in auto, già col margine per il traffico), man (corretto da me) } }
   impostazioni → { ant (minuti del Lombardi, 15), notif (notifica predefinita, -1 = nessuna), casa (da dove parto la mattina) }
   Evento: luogo (id), tm "auto"|"man"|"off" (spostamento), tr (minuti scritti a mano), lomb (Lombardi acceso),
           notif [minuti prima], esci (avviso «Esci ora»).
   ========================================================= */
const IMP0 = { ant: 15, notif: -1, casa: "" };
const imp = () => ({ ...IMP0, ...(Dati.leggi("impostazioni") || {}) });
const setImp = c => Dati.scrivi("impostazioni", { ...imp(), ...c });
const luoghi = () => Dati.leggi("luoghi") || [];
// un luogo è uno dei miei (id) oppure un indirizzo scritto al momento: "@via ..., città"
const luogoDi = id => typeof id === "string" && id[0] === "@" ? { id, n: id.slice(1).split(",")[0].trim() || "Altro indirizzo", ind: id.slice(1).trim() } : luoghi().find(l => l.id === id);
const chiaveTr = (a, b) => [a, b].sort().join("|");
// Tempi in auto (15/12/2026): per VERSO (a→b ≠ b→a) e per FASCIA d'orario, calcolati UNA volta con il traffico tipico
// (TomTom, nella funzione masterplan-strada) e poi ricordati: il numero non cambia ogni volta che apri l'agenda.
// Fasce: m = mattina di punta (6:30-10), g = giorno (10-16), s = sera di punta (16-20:30), n = sera/notte, w = sabato e domenica.
// Quelli scritti a mano nelle Impostazioni («idA|idB», man:1) valgono per tutti e due i versi e tutte le fasce, e vincono.
const fasciaDi = (d, ora) => { const g = dt(d).getDay(); if (g === 0 || g === 6) return "w"; return ora < 6.5 || ora >= 20.5 ? "n" : ora < 10 ? "m" : ora < 16 ? "g" : ora < 20.5 ? "s" : "n"; };
const chiaveDir = (a, b, f) => `${a}>${b}@${f}`;
const tragitto = (a, b, f) => { const T = Dati.leggi("tragitti") || {}, man = T[chiaveTr(a, b)]; return man?.man ? man : T[chiaveDir(a, b, f)] || null; };
// l'arrivo «di riferimento» per la fascia: il prossimo martedì (sabato per «w») all'ora tipica, con il fuso di Roma
function arrivoRif(f) {
  const ore = { m: [8, 30], g: [13, 0], s: [18, 0], n: [21, 30], w: [12, 0] }[f], x = new Date(), vuole = f === "w" ? 6 : 2;
  x.setDate(x.getDate() + (((vuole - x.getDay()) + 7) % 7 || 7)); x.setHours(ore[0], ore[1], 0, 0);
  const off = -x.getTimezoneOffset(), z = n => String(Math.abs(n)).padStart(2, "0");
  return `${iso(x)}T${z(ore[0])}:${z(ore[1])}:00${off >= 0 ? "+" : "-"}${z(Math.trunc(off / 60))}:${z(off % 60)}`;
}
const lombH = e => e.lomb && !e.ad ? imp().ant / 60 : 0;
/* il viaggio prima di un evento: dal luogo dell'evento precedente dello stesso giorno (o da casa) al suo luogo */
function viaggio(e, delGiorno) {
  if (e.ad || e.tm === "off") return null;
  if (e.tm === "man") return e.tr ? { m: +e.tr, man: 1 } : null;
  if (!e.luogo) return null;
  const prima = (delGiorno || []).filter(x => x.id !== e.id && !x.ad && x.luogo && x.d === e.d && x.b <= e.a + 1e-6).sort((x, y) => y.b - x.b)[0];
  const da = prima ? prima.luogo : imp().casa;
  if (!da || da === e.luogo || !luogoDi(da)) return null;
  const f = fasciaDi(e.d, e.a - lombH(e)), t = tragitto(da, e.luogo, f), k = chiaveDir(da, e.luogo, f);
  if (!t) { chiediTragitto(da, e.luogo, f); return { m: null, da, prima, k }; }
  if (!t.man && t.fonte !== "tomtom") chiediTragitto(da, e.luogo, f);   // calcolato col vecchio metodo: riprovo una volta con TomTom
  return { m: t.m, da, prima, k, stretto: prima && e.a - lombH(e) - t.m / 60 < prima.b - 1e-6 };
}
// la prima volta per ogni coppia di luoghi chiede il tempo alla funzione masterplan-strada (OpenRouteService)
const inCorsoTr = new Set(), fallitiTr = new Set();
let filaTr = Promise.resolve();   // una domanda alla volta (TomTom gratis non vuole raffiche)
async function chiediTragitto(a, b, f) {
  const k = chiaveDir(a, b, f);
  if (Dati.PROVA || inCorsoTr.has(k) || fallitiTr.has(k) || !navigator.onLine) return;
  const A = luogoDi(a), B = luogoDi(b); if (!A?.ind || !B?.ind) return;
  inCorsoTr.add(k);
  try {
    const r = await (filaTr = filaTr.catch(() => {}).then(() => Dati.funzione("masterplan-strada", { da: A.ind, a: B.ind, arrivo: arrivoRif(f) })));
    if (!r?.minuti) throw new Error(r?.errore || "senza risposta");
    const prima = (Dati.leggi("tragitti") || {})[k];
    if (r.fonte !== "tomtom") fallitiTr.add(k);   // niente TomTom (manca la chiave): non richiedo di nuovo in questa sessione
    if (!prima || prima.m !== r.minuti || prima.fonte !== r.fonte) { Dati.senzaRegistro(() => Dati.scrivi("tragitti", { ...(Dati.leggi("tragitti") || {}), [k]: { m: r.minuti, man: 0, fonte: r.fonte || "" } })); draw(); }
  } catch (err) { console.warn("Tempo in auto:", err.message || err); fallitiTr.add(k); }
  finally { inCorsoTr.delete(k); }
}
const AUTO_I = '<svg class="car" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.2 7.2 4.4 4.3c.2-.5.7-.8 1.2-.8h4.8c.5 0 1 .3 1.2.8l1.2 2.9M2.5 7.2h11a1 1 0 0 1 1 1v2.6a.7.7 0 0 1-.7.7H2.2a.7.7 0 0 1-.7-.7V8.2a1 1 0 0 1 1-1z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><circle cx="4.6" cy="11.6" r="1.3" fill="currentColor"/><circle cx="11.4" cy="11.6" r="1.3" fill="currentColor"/></svg>';
const NOTI = [[0, "All'ora dell'evento"], [5, "5 minuti prima"], [10, "10 minuti prima"], [15, "15 minuti prima"], [30, "30 minuti prima"], [60, "1 ora prima"], [120, "2 ore prima"], [1440, "1 giorno prima"]];
const NOTI_AD = [[-540, "Il giorno stesso alle 9"], [240, "Il giorno prima alle 20"], [1680, "Due giorni prima alle 20"], [10320, "Una settimana prima alle 20"]];

/* ---------- avvisi (pezzo 8): li calcola l'app, li manda la funzione masterplan-notifiche ---------- */
const quando = (d, h) => { const x = dt(d); return new Date(x.getTime() + h * 36e5); };
function calcolaAvvisi() {
  const ora = new Date(), da = oggi(), a = add(da, 45), out = [];
  const tutte = istanze(add(da, -1), a);
  const perGiorno = new Map(); tutte.forEach(e => { if (!perGiorno.has(e.d)) perGiorno.set(e.d, []); perGiorno.get(e.d).push(e); });
  for (const e of tutte) {
    const inizio = quando(e.d, e.ad ? 0 : e.a);
    for (const m of e.notif || []) {
      const t = new Date(inizio.getTime() - m * 6e4);
      if (t <= ora) continue;
      const testo = e.ad ? `${nomeGiorno(e.d)}${e.de > e.d ? ` → ${corto(e.de)}` : ""}` : `${m === 0 ? "Adesso" : m >= 1440 ? nomeGiorno(e.d) + ", alle" : "Alle"} ${h2t(e.a)}${e.luogo && luogoDi(e.luogo) ? " · " + luogoDi(e.luogo).n : ""}`;
      out.push({ chiave: `${e.id}:${e.d}:${m}`, invio_alle: t, titolo: e.t, testo });
    }
    if (e.esci && !e.ad) {
      const v = viaggio(e, perGiorno.get(e.d)); if (!v?.m) continue;
      const parti = e.a - lombH(e) - v.m / 60, t = quando(e.d, parti - 10 / 60);
      if (t > ora) out.push({ chiave: `${e.id}:${e.d}:esci`, invio_alle: t, titolo: `Esci alle ${h2t(parti)}`, testo: `${e.t}: ${v.m} min in auto${e.lomb ? `, arrivo alle ${h2t(e.a - lombH(e))}` : ""}` });
    }
  }
  return out.sort((x, y) => x.invio_alle - y.invio_alle).slice(0, 400);
}
let tAvv = null;
function aggiornaAvvisi() { clearTimeout(tAvv); tAvv = setTimeout(() => Push.programmaAvvisi(calcolaAvvisi()).catch(e => console.warn(e)), 3000); }

/* =========================================================
   DISEGNO
   ========================================================= */
const pos = (a, b, cut = 2) => `top:calc(var(--hh)*${a - H0});height:calc(var(--hh)*${b - a} - ${cut}px)`;
// eventi che si sovrappongono, come Google Calendar:
// - se iniziano quasi insieme (entro 30 minuti) stanno affiancati;
// - se uno inizia più tardi, quello prima resta largo e il nuovo gli si appoggia sopra dalla metà in poi (con un bordino bianco)
function lanes(list) {
  const s = [...list].sort((x, y) => x.a - y.a || y.b - x.b), out = new Map(), fatti = [];
  const sovr = (x, e) => x.a < e.b - 1e-6 && e.a < x.b - 1e-6;
  for (const e of s) {
    const vicini = fatti.filter(x => sovr(x, e) && Math.abs(x.a - e.a) < .5 - 1e-6);
    if (vicini.length) {   // si affianca al gruppo di chi è partito con lui
      const g = out.get(vicini[0]).g; g.m.push(e);
      const n = g.m.length; g.m.forEach((x, k) => Object.assign(out.get(x) || {}, { L: g.L + k * g.W / n, W: g.W / n }));
      out.set(e, { L: g.L + (n - 1) * g.W / n, W: g.W / n, z: out.get(vicini[0]).z, g, sopra: out.get(vicini[0]).sopra });
    } else {
      const pa = fatti.filter(x => sovr(x, e)).sort((x, y) => out.get(y).z - out.get(x).z || out.get(y).L - out.get(x).L || y.a - x.a)[0];
      const P = pa && out.get(pa);
      // sopra un evento largo parto da metà; sopra uno già stretto rientro solo un po' (resta leggibile)
      const L = P ? P.L + P.W * (P.W > .55 ? .5 : .2) : 0, W = P ? P.L + P.W - L : 1, z = P ? P.z + 1 : 0;
      const g = { L, W, m: [e] };
      out.set(e, { L, W, z, g, sopra: !!P });
    }
    fatti.push(e);
  }
  return out;
}

function evHtml(x, wide, ln, vg) {
  const e = x.e;
  const LS = ln && (ln.L > 1e-6 || ln.W < 1 - 1e-6 || ln.z) ? `left:calc(${(ln.L * 100).toFixed(3)}% + 1px);right:auto;width:calc(${(ln.W * 100).toFixed(3)}% - 3px);z-index:${1 + ln.z};` : "";
  const pa = finito(x.o, e.b) ? " pa" : "";
  const ID = `data-id="${e.id}" data-o="${x.o}" data-sh="${x.sh}"`;
  const ico = `${e.st ? I.star + " " : ""}${e.inc ? '<b class="q">?</b> ' : ""}`;
  const TY = e.ty || "ev", TD = e.todo || [], nOk = TD.filter(t => t.ok).length;
  const L = x.sh === 0 ? lombH(e) : 0, lg = e.luogo && luogoDi(e.luogo);
  let pre = "";
  if (L) pre += `<div class="lomb${pa}" style="${LS}${pos(x.a - L, x.a, 0)};${cv(e.k)}" title="Vincent Lombardi Time: arrivo alle ${h2t(x.a - L)}"><span class="lx">${wide ? "arrivo " + h2t(x.a - L) : h2t(x.a - L)}</span></div>`;
  if (vg?.m) pre += `<div class="trav${pa}${vg.stretto ? " stretto" : ""}" style="${LS}${pos(x.a - L - vg.m / 60, x.a - L, 1)};${cv(e.k)}" title="${vg.m} minuti in auto: parti alle ${h2t(x.a - L - vg.m / 60)}${vg.stretto ? ". Non c'è abbastanza tempo dopo l'evento prima" : ""}"><span class="lx">${AUTO_I}${wide ? `${vg.m} min – ${h2t(x.a - L - vg.m / 60)}${vg.stretto ? " · non ci stai" : ""}` : `${vg.m}′ – ${h2t(x.a - L - vg.m / 60)}`}</span></div>`;
  const ck = TY === "chk" ? `<button class="ckb" data-ck="${e.id}" data-o="${x.o}" aria-pressed="${!!e.done}" aria-label="${e.done ? "Fatto: togli la spunta" : "Segna come fatto"}">${I.chk}</button>` : "";
  return pre + `<div class="ev${pa}${vg?.stretto ? " stretto" : ""}${e.inc ? " inc" : ""}${x.sh < 0 ? " cont" : ""}${e.b > 24 && x.sh >= 0 ? " prol" : ""}${TY === "todo" ? " todo" : ""}${TY === "chk" && e.done ? " done" : ""}${ln?.sopra ? " sopra" : ""}" ${ID} style="${LS}${pos(x.a, x.b)};${cv(e.k)}">`
    + `<i class="rz"></i><span class="tt">${ck}${TY === "todo" && TD.length ? `<i class="tsq${nOk === TD.length ? " ok" : ""}" title="Lista: ${nOk} fatte su ${TD.length}"></i>` : ""}${ico}${esc(e.t)}</span>`
    + (TY === "todo" && TD.length ? `<button class="tdh" data-tdo="${e.id}" data-o="${x.o}" aria-label="Lista: ${nOk} fatte su ${TD.length}, apri"><b>${nOk}/${TD.length}</b>${wide ? `<i class="tdb"><i style="width:${nOk / TD.length * 100}%"></i></i>` : ""}</button>` : "")
    + (wide && !(TY === "todo" && TD.length) ? `<small>${h2t(e.a)}–${h2t(e.b)}${lg ? " · " + esc(lg.n) : ""}</small>` : "")
    + (TY === "todo" && TD.length && wide ? `<span class="tdl">${TD.map((t, i) => `<span class="tdi${t.ok ? " ok" : ""}"><button data-tdi="${e.id}:${i}:${x.o}" aria-pressed="${!!t.ok}" aria-label="${t.ok ? "Togli la spunta a" : "Spunta"} ${esc(t.t)}">${I.chk}</button><span>${esc(t.t)}</span></span>`).join("")}<span class="tdm" hidden></span></span>` : "")
    + (e.cy?.length ? `<span class="cyc">${wide ? cyTxt(e.cy) : cyList(e.cy).length + "c"}</span>` : "")
    + (wide ? `<span class="du">${dur(e.b - e.a)}</span>` : "")
    + `</div>`;
}

function week(start, n, bg) {
  const days = Array.from({ length: n }, (_, i) => add(start, i)), wide = bg || n <= 3, T = oggi(), ti = days.indexOf(T);
  const tint = "color-mix(in srgb,var(--red) 7%,#fff)";
  const allbg = ti >= 0 ? `background:linear-gradient(90deg,transparent calc(100%/${n}*${ti}),${tint} calc(100%/${n}*${ti}),${tint} calc(100%/${n}*${ti + 1}),transparent calc(100%/${n}*${ti + 1}))` : "";
  const vivi = istanze(add(start, -1), add(start, n)).filter(visibile);
  let h = `<div class="wk n-D${wide ? "" : " nar"}" style="--n:${n}"><div class="row"><span></span>${days.map(d => `<div class="dh${d === T ? " t" : ""}${dow(d) > 4 ? " we" : ""}">${GG[dow(d)]}<i>${dt(d).getDate()}</i></div>`).join("")}</div>`;

  // fascia in alto: tutto il giorno e più giorni, una corsia per riga
  const ad = vivi.filter(e => e.ad && e.d <= days[n - 1] && (e.de || e.d) >= days[0]).sort((x, y) => x.d.localeCompare(y.d) || (y.de || y.d).localeCompare(x.de || x.d));
  const corsie = [];
  ad.forEach(e => { let l = 0; while (corsie[l] && corsie[l].some(y => !((e.de || e.d) < y.d || e.d > (y.de || y.d)))) l++; (corsie[l] = corsie[l] || []).push(e); e._l = l; });
  const BH = bg ? 24 : 18;
  h += `<div class="row"><span></span><div class="allr" style="grid-column:2/-1;${allbg};--bh:${BH}px;height:${corsie.length ? corsie.length * (BH + 2) + 4 : BH + 4}px">`;
  ad.forEach(e => {
    const s = Math.max(0, diffG(start, e.d)), f = Math.min(n - 1, diffG(start, e.de || e.d));
    h += `<div class="bar${e.inc ? " inc" : ""}${finito(e.de || e.d, 24) ? " pa" : ""}" data-ad="${e.id}" data-o="${e.d}" style="top:${e._l * (BH + 2)}px;left:calc(${s / n * 100}% + 2px);width:calc(${(f - s + 1) / n * 100}% - 4px);${cv(e.k)}"><span class="tt">${e.st ? I.star + " " : ""}${e.inc ? '<b class="q">?</b> ' : ""}${esc(e.t)}</span></div>`;
  });
  h += `</div></div>`;
  // bandierine delle scadenze di Cattura
  const FL = scadPer(days[0], days[n - 1]);
  if (FL.size) h += `<div class="row"><span></span><div class="flg" style="grid-column:2/-1;grid-template-columns:repeat(${n},minmax(0,1fr));${allbg}">${days.map(d => `<div>${flagBtn(FL.get(d), d, wide)}</div>`).join("")}</div></div>`;

  // la griglia a ore
  h += `<div class="grid"><div class="row"><div class="ruler">${Array.from({ length: H1 - H0 }, (_, i) => `<div class="hl${H0 + i >= 24 ? " n" : ""}">${pad((H0 + i) % 24)}</div>`).join("")}</div>`;
  const per = new Map();
  vivi.filter(e => !e.ad).forEach(e => { if (!per.has(e.d)) per.set(e.d, []); per.get(e.d).push(e); });
  days.forEach(d => {
    h += `<div class="col${d === T ? " t" : ""}${d < T ? " pa" : ""}" data-d="${d}" style="height:calc(var(--hh)*${H1 - H0})">`;
    h += `<div class="notte" style="top:calc(var(--hh)*${24 - H0});height:calc(var(--hh)*${H1 - 24})"></div>`;
    const prima = add(d, -1), dopo = add(d, 1), it = [];
    (per.get(d) || []).forEach(e => it.push({ e, a: e.a, b: Math.min(e.b, H1), o: d, sh: 0 }));
    (per.get(prima) || []).filter(e => e.b > 24).forEach(e => it.push({ e, a: 0, b: Math.min(e.b - 24, 24), o: prima, sh: -24 }));
    (per.get(dopo) || []).filter(e => e.a < H1 - 24).forEach(e => it.push({ e, a: e.a + 24, b: Math.min(e.b + 24, H1), o: dopo, sh: 24 }));
    const LN = lanes(it);
    it.forEach(x => { h += evHtml(x, wide, LN.get(x), x.sh === 0 ? viaggio(x.e, per.get(d)) : null); });
    if (d === T) h += `<div class="now" style="top:calc(var(--hh)*${oraOra() - H0})"></div>`;
    h += `</div>`;
  });
  return h + `</div></div></div>`;
}

// pannello a sinistra (Mac e iPad)
function side(days) {
  const inizio = days[0], T = oggi(), vivi = istanze(days[0], days[6]);
  const m0 = mmMese || (dt(inizio).getMonth() === dt(days[6]).getMonth() ? inizio.slice(0, 8) + "01" : days[3].slice(0, 8) + "01");
  const md = dt(m0), ultimo = iso(new Date(md.getFullYear(), md.getMonth() + 1, 0));
  let mm = `<div class="mmh"><span>${MESIc[md.getMonth()]} ${md.getFullYear()}</span><span><button class="mmn" data-mm="-1" aria-label="Mese prima">${I.sx}</button><button class="mmn" data-mm="1" aria-label="Mese dopo">${I.dx}</button></span></div>`;
  mm += '<div class="mm"><span class="w wn"></span>' + GG.map(g => `<span class="w">${g[0].toUpperCase()}</span>`).join("");
  for (let s = lunedi(m0); s <= ultimo; s = add(s, 7)) {
    mm += `<button class="wn${s === inizio ? " on" : ""}" data-go="${s}" aria-label="Settimana ${setISO(s)}">${setISO(s)}</button>`;
    for (let i = 0; i < 7; i++) {
      const d = add(s, i), o = dt(d).getMonth() !== md.getMonth();
      mm += `<button class="${o ? "o" : ""}${s === inizio && d !== T ? " sw" : ""}${d === T ? " t" : ""}" data-go="${d}" aria-label="${nomeGiorno(d)}">${dt(d).getDate()}</button>`;
    }
  }
  mm += "</div>";
  // ore per categoria e cicli, calcolati dagli eventi della settimana (mai scritti a mano)
  const ore = {}, cic = [];
  vivi.filter(e => !e.ad && e.d >= days[0] && e.d <= days[6]).forEach(e => { ore[e.k] = (ore[e.k] || 0) + (e.b - e.a); cic.push(...cyList(e.cy)); });
  const cs = cats(), tot = cs.filter(c => !c.off).reduce((s, c) => s + (ore[c.id] || 0), 0);
  const stack = cs.filter(c => !c.off && ore[c.id]).map(c => `<i style="${cv(c.id)};flex:${ore[c.id]}"></i>`).join("");
  const bal = cs.map(c => `<button class="cb${c.off ? " no" : ""}" style="${cv(c.id)}" data-catoff="${c.id}" aria-pressed="${!c.off}" aria-label="${c.off ? "Mostra" : "Nascondi"} ${esc(c.n)}"></button><span class="${!ore[c.id] || c.off ? "off" : ""}">${esc(c.n)}</span><em>${f1(ore[c.id] || 0)} h</em>`).join("");
  const conto = Object.entries(cic.reduce((o, m) => (o[m] = (o[m] || 0) + 1, o), {})).sort((x, y) => y[0] - x[0]).map(([m, c]) => `${c} da ${m}′`).join(" · ");
  // prossimi importanti: ★ e tutto il giorno, nei prossimi 120 giorni
  const lim = add(T, 120);
  const imp = istanze(T, lim).filter(e => (e.ad || e.st) && visibile(e) && (e.de || e.d) >= T).sort((x, y) => x.d.localeCompare(y.d) || x.a - y.a).slice(0, 5);
  const sv = pref.sv === "catt" ? "catt" : "sett", nC = daSm().length;
  const svs = `<div class="svs"><button data-sv="sett" aria-pressed="${sv === "sett"}">Settimana</button><button data-sv="catt" aria-pressed="${sv === "catt"}">Da Cattura${nC ? ` <b>${nC}</b>` : ""}</button></div>`;
  if (sv === "catt") return `<aside class="side"><div class="logo"><i></i>Master Plan</div>${cartaHtml()}<div>${mm}</div>${svs}${cattPanel()}</aside>`;
  return `<aside class="side"><div class="logo"><i></i>Master Plan</div>${cartaHtml()}<div>${mm}</div>${svs}
  <div><h3>Questa settimana</h3><div class="tot"><b>${f1(tot)}</b><span>ore pianificate</span></div><div class="stack">${stack}</div><div class="bal">${bal}</div>
  ${cic.length ? `<div class="cic"><b>${cic.length}</b><span>${cic.length > 1 ? "cicli" : "ciclo"} di studio</span></div><div class="cicd">${conto}</div>` : ""}</div>
  ${imp.length ? `<div><h3>Prossimi importanti</h3>${imp.map(e => { const g = Math.max(0, diffG(T, e.d)); return `<button class="imp" data-apri="${e.id}" data-o="${e.d}"><b>${g ? `${g}<small>g</small>` : "oggi"}</b><span>${esc(e.t)}${e.st ? " " + I.star : ""}</span></button>`; }).join("")}</div>` : ""}</aside>`;
}

function titolo(days) {
  const a = dt(days[0]), b = dt(days[days.length - 1]), annoX = y => y !== new Date().getFullYear() ? " · " + y : "";
  if (vista === "anno") return `<div class="mese">${dt(cur).getFullYear()}</div>`;
  if (vista === "mese") return `<div class="mese">${MESIc[dt(cur).getMonth()]}<small>${dt(cur).getFullYear()}</small></div>`;
  if (vista === "giorno") return `<div class="mese">${MESIc[a.getMonth()]}<small>sett. ${setISO(days[0])}${annoX(a.getFullYear())}</small></div>`;
  const mese = a.getMonth() === b.getMonth() ? MESIc[a.getMonth()] : `${MESIc[a.getMonth()].slice(0, 3)} – ${MESIc[b.getMonth()].slice(0, 3)}`;
  return `<div class="mese">${mese}<small>sett. ${setISO(days[0])}${annoX(b.getFullYear())}</small></div>`;
}

/* ---------- Mese: come Google Calendar, ma solo tutto il giorno, più giorni e ★ ---------- */
function mese(bg) {
  const m0 = cur.slice(0, 8) + "01", md = dt(m0), mo = md.getMonth(), ultimo = iso(new Date(md.getFullYear(), mo + 1, 0)), T = oggi();
  const primo = lunedi(m0); let fine = add(lunedi(ultimo), 6);
  const righe = diffG(primo, fine) / 7 + 1 | 0;
  const tutte = istanze(primo, fine).filter(visibile);
  const SP = tutte.filter(e => e.ad), ST = tutte.filter(e => !e.ad && e.st), MFL = scadPer(primo, fine);
  let h = `<div class="mo gm"><div class="mwh">${GG.map(g => `<span>${bg ? g : g[0].toUpperCase()}</span>`).join("")}</div><div class="mg" style="grid-template-rows:repeat(${righe},minmax(0,1fr))">`;
  for (let w = 0; w < righe; w++) {
    const s0 = add(primo, w * 7), s6 = add(s0, 6);
    const ws = SP.filter(x => (x.de || x.d) >= s0 && x.d <= s6).sort((x, y) => x.d.localeCompare(y.d) || (y.de || y.d).localeCompare(x.de || x.d));
    const lane = [];
    ws.forEach(x => { let l = 0; while (lane[l] && lane[l].some(y => !((x.de || x.d) < y.d || x.d > (y.de || y.d)))) l++; (lane[l] = lane[l] || []).push(x); x._l = l; });
    for (let j = 0; j < 7; j++) {
      const d = add(s0, j), o = dt(d).getMonth() !== mo;
      h += `<div class="mc${o ? " o" : ""}${j > 4 ? " we" : ""}${d === T ? " t" : ""}" data-date="${d}"><span class="mn">${dt(d).getDate()}</span><div class="mcl">`;
      for (let l = 0; l < lane.length; l++) {
        const x = lane[l].find(y => d >= y.d && d <= (y.de || y.d));
        if (!x) { if (lane.slice(l).some(L => L.some(y => d >= y.d && d <= (y.de || y.d)))) h += `<i class="msp"></i>`; continue; }
        const st = d === x.d || j === 0, en = d === (x.de || x.d) || j === 6;
        h += `<div class="mt br${st ? " s" : ""}${en ? " e" : ""}${x.inc ? " inc" : ""}" style="${cv(x.k)}"><span class="tt">${st ? (x.st ? I.star + " " : "") + esc(x.t) : "&nbsp;"}</span></div>`;
      }
      const FLd = MFL.get(d);
      if (FLd) h += `<div class="mt flagm ${FLd.some(v => cSt(v) === "open") ? "open" : "ok"}"><span class="tt">${BAND} ${FLd.length > 1 ? FLd.length + " scadenze" : esc(FLd[0].testo)}</span></div>`;
      ST.filter(e => e.d === d).sort((x, y) => x.a - y.a).forEach(e => {
        const done = e.ty === "chk" && e.done;
        h += bg ? `<div class="mt ti${done ? " done" : ""}${e.inc ? " inc" : ""}" style="${cv(e.k)}"><i></i><span class="tt"><b>${h2t(e.a)}</b> ${esc(e.t)}</span></div>`
          : `<div class="mt${done ? " done" : ""}${e.inc ? " inc" : ""}" style="${cv(e.k)}"><span class="tt">${esc(e.t)}</span></div>`;
      });
      h += `</div></div>`;
    }
  }
  return h + `</div></div>`;
}
function fitMonth() {
  const mo = root.querySelector(".gm");
  if (mo) { mo.style.height = ""; mo.style.flex = ""; const top = mo.getBoundingClientRect().top; if (mo.getBoundingClientRect().bottom > innerHeight + 1) { mo.style.height = Math.max(300, innerHeight - top) + "px"; mo.style.flex = "none"; } }
  root.querySelectorAll(".gm .mcl").forEach(l => {
    l.querySelector(".mmore")?.remove();
    const it = [...l.children]; it.forEach(c => c.style.display = "");
    if (l.scrollHeight <= l.clientHeight + 1) return;
    let hid = 0;
    while (l.scrollHeight > l.clientHeight + 1 && it.length - hid > 0) {
      it[it.length - 1 - hid].style.display = "none"; hid++;
      if (!l.querySelector(".mmore")) { const m = document.createElement("div"); m.className = "mmore"; l.appendChild(m); }
      l.querySelector(".mmore").textContent = "+" + it.slice(it.length - hid).filter(c => !c.classList.contains("msp")).length;
    }
    const m = l.querySelector(".mmore"); if (m && m.textContent === "+0") m.remove();
  });
}

/* ---------- Anno: 12 mini mesi, segnati i giorni con eventi di tutto il giorno o ★ ---------- */
function annoV() {
  const y = dt(cur).getFullYear(), T = oggi(), segni = new Map();
  istanze(`${y}-01-01`, `${y}-12-31`).filter(e => visibile(e) && (e.ad || e.st)).forEach(e => {
    for (let d = e.d; d <= (e.de || e.d); d = add(d, 1)) { if (!segni.has(d)) segni.set(d, []); segni.get(d).push(e); }
  });
  let h = `<div class="yr">`;
  for (let m = 0; m < 12; m++) {
    const m0 = `${y}-${pad(m + 1)}-01`, ultimo = iso(new Date(y, m + 1, 0));
    h += `<div class="ym"><button class="ymt" data-mese="${m0}">${MESIc[m]}</button><div class="ymg">${GG1.map(g => `<span class="w">${g}</span>`).join("")}`;
    for (let i = 0; i < dow(m0); i++) h += "<span></span>";
    for (let d = m0; d <= ultimo; d = add(d, 1)) {
      const L = segni.get(d);
      h += `<button class="yd${d === T ? " t" : ""}${L ? " has" : ""}" data-date="${d}"${L ? ` style="${cv(L[0].k)}" title="${esc(L.map(e => e.t).join(" · "))}"` : ""}>${dt(d).getDate()}</button>`;
    }
    h += `</div></div>`;
  }
  return h + `</div>`;
}

/* ---------- l'elenco di un giorno (toccato nel Mese o nell'Anno) ---------- */
function openDay(d) {
  W = null; closeTdPop();
  const L = istanze(d, d).filter(visibile).sort((x, y) => (y.ad - x.ad) || x.a - y.a);
  ov.innerHTML = `<div class="sh day-sh" role="dialog" aria-modal="true" aria-label="${nomeGiorno(d)}"><div class="shh"><span></span><b>${nomeGiorno(d)}</b><button class="lk strong" data-act="chiudi">Fatto</button></div><div class="dyl">
  ${L.map(e => `<button class="dyr${e.ty === "chk" && e.done ? " done" : ""}" data-dev="${e.id}" data-o="${e.d}" style="${cv(e.k)}"><i></i><span><b>${e.st ? I.star + " " : ""}${esc(e.t)}</b><small>${e.ad ? "Tutto il giorno" + (e.de > e.d ? ` · fino a ${corto(e.de)}` : "") : `${h2t(e.a)}–${h2t(e.b)}`}${rip(e) ? " · si ripete" : ""}${e.ty === "todo" && e.todo?.length ? ` · ${e.todo.filter(x => x.ok).length}/${e.todo.length} fatte` : ""}</small></span></button>`).join("")}
  ${(scadPer(d, d).get(d) || []).map(v => { const st = cSt(v); return `<button class="dyr fl ${st}" data-fl="${v.id}"><i>${BAND}</i><span><b>${esc(v.testo)}</b><small>scadenza${st === "open" ? " · da mettere in agenda" : " · già in agenda"}</small></span></button>`; }).join("")}
  ${L.length || scadPer(d, d).size ? "" : '<p class="dye">Niente in programma.</p>'}</div>
  <div class="dyf"><button data-dweek="${d}">Apri la settimana</button><button data-dnewad="${d}">+ Tutto il giorno</button><button class="pri" data-dnew="${d}">+ Nuovo evento</button></div></div>`;
  show();
}

const VISTE = [["giorno", "Giorno", "G"], ["tre", "3 giorni", "3"], ["sett", "Settimana", "7"], ["mese", "Mese", "M"], ["anno", "Anno", "A"]];
function draw() {
  document.body.classList.toggle("ncp", ncSc() === "pieno");
  if (!attiva) return;
  const g = root.querySelector(".grid"), st = g ? g.scrollTop : null;
  const bg = big(), n = { giorno: 1, tre: 3 }[vista] || 7;
  inizio = vista === "giorno" || vista === "tre" ? cur : lunedi(cur);
  const days = Array.from({ length: n }, (_, i) => add(inizio, i)), sett = Array.from({ length: 7 }, (_, i) => add(lunedi(cur), i));
  const nav = `<button class="tb ico nav" data-act="prima" aria-label="Prima">${I.sx}</button><button class="tb ico nav" data-act="dopo" aria-label="Dopo">${I.dx}</button>`;
  const vs = `<div class="vs">${VISTE.map(([k, l, c]) => `<span role="button" tabindex="0" data-vista="${k}" class="${k === vista ? "on" : ""}" aria-label="${l}">${bg && (root.clientWidth || innerWidth) >= 1200 ? l : c}</span>`).join("")}</div>`;
  aggiornaDove();
  const corpo = vista === "mese" ? mese(bg) : vista === "anno" ? annoV() : week(inizio, n, bg), nCatt = bg && conPannello() ? 0 : daSm().length;
  root.innerHTML = `<div class="app${bg ? " big" : ""}${bg && !conPannello() ? " stretta" : ""}" style="--red:#1a66e0;--hh:${HH()}px">${bg && conPannello() ? side(sett) : ""}<div class="main"><div class="head">${bg && conPannello() ? `<p class="motto">${MOTTO}</p>` : ""}
  ${bg && (root.clientWidth || innerWidth) >= 900 ? `<div class="htit"><button class="tb ico pann" data-act="pannello" aria-label="${conPannello() ? "Nascondi" : "Mostra"} il pannello" aria-pressed="${conPannello()}" title="${conPannello() ? "Nascondi" : "Mostra"} il pannello">${PANN}</button>${titolo(days)}</div>` : titolo(days)}<div class="tools"><span class="sync" hidden title="Senza rete: salvo appena torna">${I.nuvola}</span>${nav}${vs}<button class="tb" data-act="oggi">Oggi</button><button class="tb ico" data-act="menu" aria-label="Impostazioni">${I.dots}</button>${bg ? `<button class="tb pri" data-act="nuovo">${I.plus}<span>Nuovo</span></button>` : ""}</div></div>
  <div class="body">${corpo}</div>${bg && conPannello() ? "" : `<button class="fab2" data-act="catt" aria-label="Da Cattura, ${nCatt} da smistare">${CASSETTO}${nCatt ? `<b>${nCatt}</b>` : ""}</button><button class="fab" data-act="nuovo" aria-label="Nuovo evento">${I.plus}</button>`}</div></div>`;
  const g2 = root.querySelector(".grid");
  if (g2) { FIT = fitHH(g2); root.querySelector(".app").style.setProperty("--hh", HH() + "px"); g2.scrollTop = st ?? (VIS0 - H0) * HH() + 1; }
  fitEv(); fitMonth();
  statoSync(Dati.stato_());
  aggiornaAvvisi();
}

// testo che non ci sta: si tolgono prima i dettagli, poi il titolo va su una riga e sfuma
function fitTd() {
  root.querySelectorAll(".ev .tdl").forEach(l => {
    const el = l.closest(".ev"), it = [...l.querySelectorAll(".tdi")], m = l.querySelector(".tdm"), over = () => el.scrollHeight > el.clientHeight + 1;
    l.style.display = ""; it.forEach(x => x.style.display = ""); m.hidden = true; let k = it.length;
    while (over() && k > 0) { it[--k].style.display = "none"; m.hidden = false; m.textContent = `+${it.length - k} ${it.length - k > 1 ? "altre" : "altra"}`; }
    if (over() && !m.hidden) m.hidden = true;
    if (k === 0) l.style.display = "none";
  });
}
// intestazione stretta: se i pulsanti non ci stanno, prima rimpicciolisco il titolo, poi tolgo «sett. 51»
function fitHead() {
  const h = root.querySelector(".head"); if (!h) return;
  const t = h.querySelector(".tools"), stanno = () => !t || ([t, ...t.children].every(x => x.scrollWidth <= x.clientWidth + 1) && t.getBoundingClientRect().right <= h.getBoundingClientRect().right + 1);
  h.classList.remove("c1", "c2");
  if (!stanno()) h.classList.add("c1");
  if (!stanno()) h.classList.add("c2");
}
// la sfumatura in fondo al titolo solo quando il titolo è davvero tagliato
function sfuma() { root.querySelectorAll(".tt").forEach(t => t.classList.toggle("tagl", t.scrollWidth > t.clientWidth + 1)); }
function fitEv() {
  fitHead();
  fitTd();
  root.querySelectorAll(".ev").forEach(el => {
    const over = () => el.scrollHeight > el.clientHeight + 1;
    // evento cortissimo (15-20 minuti): almeno una riga leggibile, sopra a quelli vicini (come Google)
    el.style.fontSize = ""; el.style.lineHeight = "";
    el.classList.remove("mini", "micro"); el.querySelectorAll(":scope>*:not(.tdl)").forEach(c => c.style.display = "");
    const du = el.querySelector(".du"); if (du && el.clientHeight < 48) du.style.display = "none";
    const tt = el.querySelector(".tt"); if (tt) tt.style.whiteSpace = "";
    if (!over()) return;
    const kids = [...el.children].filter(c => !["tt", "rz", "dragt", "tdl", "tdh"].some(k => c.classList.contains(k)));
    while (over() && kids.length) kids.pop().style.display = "none";
    if (el.closest(".nar")) { if (over()) el.querySelectorAll(":scope>.tdh").forEach(c => c.style.display = "none"); return; }
    if (tt && over()) tt.style.whiteSpace = "nowrap";
    // evento corto: una riga sola a grandezza leggibile (come Google); 9 punti solo se proprio non c'è posto
    if (over()) el.classList.add("mini");
    // ancora troppo basso: la scritta prende l'altezza dell'evento (fino a 6 punti), mai nascosta
    const troppoBasso = () => over() || parseFloat(getComputedStyle(el).fontSize) * 1.15 > el.clientHeight;
    if (troppoBasso()) { const h = el.clientHeight; el.style.setProperty("font-size", Math.max(6, Math.min(12, h - 1)) + "px", "important"); el.style.setProperty("line-height", "1", "important"); }
  });
  // to-do stretto: prima tolgo la barretta, poi (se proprio non c'è posto) il contatore: il titolo resta leggibile
  // to-do piccolo (basso o stretto): niente «0/3», solo il quadratino davanti al titolo; grande: il conteggio
  root.querySelectorAll(".ev.todo>.tdh").forEach(t => { const ev = t.closest(".ev"), b = t.querySelector(".tdb"), w = ev.clientWidth, poco = w < 95 || ev.classList.contains("mini") || !!ev.closest(".nar");
    ev.classList.toggle("poco", poco); if (poco) t.style.display = "none"; if (b) b.style.display = w < 190 ? "none" : ""; });
  sfuma();
  root.querySelectorAll(".ev .du").forEach(du => {
    if (du.style.display === "none") return;
    const a = du.getBoundingClientRect();
    if ([...du.parentElement.children].some(c => c !== du && !c.classList.contains("rz") && c.getClientRects().length && (() => { const b = c.getBoundingClientRect(); return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom; })())) du.style.display = "none";
  });
}

function statoSync(s) {
  const n = root.querySelector(".sync");
  if (n) n.hidden = s !== "offline";
}

function vaiA(d, verso = 0) {
  cur = d; mmMese = null;
  draw();
  if (verso) root.querySelector(".body")?.animate([{ transform: `translateX(${verso * 36}px)`, opacity: .35 }, { transform: "none", opacity: 1 }], { duration: 190, easing: "cubic-bezier(.2,.8,.2,1)" });
}
function sposta(v) {   // avanti o indietro di un giorno, 3 giorni, una settimana, un mese o un anno
  const x = dt(cur);
  if (vista === "mese") { x.setDate(1); x.setMonth(x.getMonth() + v); vaiA(iso(x), v); }
  else if (vista === "anno") { x.setMonth(0, 1); x.setFullYear(x.getFullYear() + v); vaiA(iso(x), v); }
  else vaiA(add(cur, ({ giorno: 1, tre: 3 }[vista] || 7) * v), v);
}
const settimana = sposta;
function vaiOggi() {
  cur = oggi(); mmMese = null; draw();
  const g = root.querySelector(".grid");
  g?.scrollTo({ top: Math.max(0, (oraOra() - H0) * HH() - g.clientHeight / 3), behavior: "smooth" });
}

/* =========================================================
   AVVISI
   ========================================================= */
let tT;
function toast(msg, annullabile) {
  document.querySelector(".toast")?.remove(); clearTimeout(tT);
  const d = document.createElement("div");
  d.className = "toast"; d.setAttribute("role", "status");
  d.innerHTML = `<span>${msg}</span>${annullabile ? '<button data-act="undo">Annulla</button>' : ""}`;
  document.body.appendChild(d);
  tT = setTimeout(() => { d.classList.add("out"); setTimeout(() => d.remove(), 200); }, annullabile ? 5000 : 2600);
}
function annulla() {
  document.querySelector(".toast")?.remove();
  if (Dati.annulla()) { draw(); toast("Annullato"); } else toast("Niente da annullare");
}
function ripeti() {
  if (Dati.ripeti()) { draw(); toast("Rifatto"); }
}

/* =========================================================
   SCHEDA EVENTO
   ========================================================= */
let W = null, ORIG = null, TP = "", MCO = false, SMC = null, GHOST = null;
let SX = 0, SY = 0, SD = null;   // finestra spostabile sul Mac
function show() { ov.hidden = false; if (!(big() && (SHM === "quick" || pref.shp === "pan"))) document.body.classList.add("lock"); if (big() && SHM !== "quick" && pref.shp === "pan" && !document.body.classList.contains("conpan")) { document.body.classList.add("conpan"); draw(); } requestAnimationFrame(() => ov.classList.add("in")); }
const ultimaCat = () => cats().some(c => c.id === pref.cat) ? pref.cat : cats()[0].id;
const nuovoW = (d, a, b) => ({ t: "", k: "", d, a, b, ad: 0, de: d, ty: "ev", done: 0, todo: [], st: 0, inc: 0, note: "", cy: [], rr: NORR(), luogo: "", tm: "auto", tr: 0, lomb: 0, notif: [], esci: 0 });

// apri(e, rett): sul Mac con un rettangolo = finestra rapida accanto; senza = scheda completa
function openQuick(e, r) {
  if (!big()) return openSheet(e);
  QR = r || null; openSheet(e, "quick");
  // nuovo evento: il blocco azzurro resta «vivo», si sposta e si allunga come su Google
  if (!e.id && !e.ad && GHOST?.isConnected) { GHOST.classList.add("viva"); if (!GHOST.querySelector(".rz")) GHOST.insertAdjacentHTML("beforeend", '<i class="rz"></i>'); ghostSet(GHOST, W.a, W.b); }
}
function openSheet(e, modo = "full") {
  SHM = modo; NOTA = false; CYO = false; QT = Date.now();
  TP = ""; MCO = false; closeTdPop();
  ORIG = e && e.id ? { id: e.id, o: e.d, rip: rip(e) } : null;
  W = clone({ ...nuovoW(oggi(), 17, 18), ...e });
  W.rr = { ...NORR(), ...(W.rr || {}) };
  W.notif = [...(W.notif || [])]; W.tm = W.tm || "auto";
  if (!ORIG && !W.notif.length && imp().notif >= 0 && !W.ad) W.notif = [imp().notif];
  delete W.ex; delete W.fino; delete W.fatti; delete W.tdOk;
  if (!W.de || W.de < W.d) W.de = W.d;
  if (W.ad) { W.a = 9; W.b = 10; }
  SMC = W.d.slice(0, 8) + "01";
  renderSheet(); show();
  if (SHM === "quick" && big()) requestAnimationFrame(() => { const q = ov.querySelector(".qwin"); if (q) posizionaQuick(q); });
  if (!ORIG && big()) setTimeout(() => ov.querySelector(".tin")?.focus(), 80);
}
function closeSheet() {
  const eraPan = document.body.classList.contains("conpan");
  dropGhost(); ov.classList.remove("in"); document.body.classList.remove("lock", "conpan");
  setTimeout(() => { if (!ov.classList.contains("in")) { ov.hidden = true; ov.innerHTML = ""; } }, 180);
  W = null;
  if (daRidisegnare || eraPan) { daRidisegnare = false; draw(); }
}

function miniCal() {
  const md = dt(SMC), mo = md.getMonth(), ultimo = iso(new Date(md.getFullYear(), mo + 1, 0)), T = oggi();
  let h = `<div class="mcal"><div class="mch"><button type="button" class="mcn" data-mcn="-1" aria-label="Mese prima">${I.sx}</button><span>${MESIc[mo]} ${md.getFullYear()}</span><button type="button" class="mcn" data-mcn="1" aria-label="Mese dopo">${I.dx}</button></div><div class="mcg"><span class="w"></span>${GG1.map(g => `<span class="w">${g}</span>`).join("")}`;
  for (let s = lunedi(SMC); s <= ultimo; s = add(s, 7)) {
    h += `<span class="wn">${setISO(s)}</span>`;
    for (let i = 0; i < 7; i++) {
      const d = add(s, i), o = dt(d).getMonth() !== mo;
      const on = W.ad ? (d >= W.d && d <= W.de) : W.d === d, edge = W.ad && (d === W.d || d === W.de);
      h += `<button type="button" ${W.ad ? `data-dr="${d}"` : `data-d="${d}"`} class="${o ? "x" : ""}${on ? (W.ad && !edge ? " in" : " on") : ""}${d === T ? " t" : ""}" aria-pressed="${on}" aria-label="${nomeGiorno(d)}">${dt(d).getDate()}</button>`;
    }
  }
  return h + "</div></div>";
}

// note: solo le 8 formattazioni approvate
const RTB = [["bold", "<b>B</b>", "Grassetto (⌘B)"], ["italic", "<i>I</i>", "Corsivo (⌘I)"], ["underline", "<u>U</u>", "Sottolineato (⌘U)"], ["strikeThrough", "<s>S</s>", "Barrato"], ["pop:hc", '<span class="hcA">A</span>', "Evidenzia"], ["|"],
  ["insertUnorderedList", '<svg viewBox="0 0 20 20"><circle cx="4" cy="5" r="1.6"/><circle cx="4" cy="10" r="1.6"/><circle cx="4" cy="15" r="1.6"/><path d="M8 5h9M8 10h9M8 15h9" stroke="currentColor" stroke-width="1.8" fill="none"/></svg>', "Elenco puntato"],
  ["insertOrderedList", '<svg viewBox="0 0 20 20"><text x="1" y="7" font-size="6" font-weight="700">1</text><text x="1" y="12.5" font-size="6" font-weight="700">2</text><text x="1" y="18" font-size="6" font-weight="700">3</text><path d="M8 5h9M8 10h9M8 15h9" stroke="currentColor" stroke-width="1.8" fill="none"/></svg>', "Elenco numerato"],
  ["chk", '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="2" y="2.5" width="6" height="6" rx="1.2"/><path d="m3.3 5.5 1.4 1.4 2.3-2.6"/><rect x="2" y="11.5" width="6" height="6" rx="1.2"/><path d="M11 5.5h7M11 14.5h7" stroke-width="1.8"/></svg>', "Lista di controllo"]];
const HC = ["transparent", "#fff3a3", "#ffd8b0", "#ffc9c9", "#c9f0d6", "#cfe3ff", "#e8d9ff"];
const rteHtml = () => `<div class="rte"><div class="rtb" role="toolbar" aria-label="Formattazione delle note">${RTB.map(([c, i, l]) => c === "|" ? '<i class="sep"></i>' : `<button type="button" data-x="${c}" title="${l}" aria-label="${l}">${i}</button>`).join("")}
  <div class="rpop" hidden></div></div><div class="rtx" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Note" data-ph="Scrivi qui le note…">${noteHtml(W.note)}</div></div>`;
// i caratteri scritti «in codice» (es. -&amp;gt; arrivato da Google) tornano normali: -&gt; diventa ->
function decodifica(t) { const x = document.createElement("textarea"); for (let i = 0; i < 3 && /&(#?\w+);?/.test(t); i++) { x.innerHTML = t; if (x.value === t) break; t = x.value; } return t; }
const noteHtml = n => !n ? "" : /<[a-z]/i.test(n) ? pulisci(n) : esc(decodifica(n)).replace(/\n/g, "<br>");
// tiene solo la formattazione che serve (anche incollando da Google Documenti)
function pulisci(html) {
  const src = new DOMParser().parseFromString(`<body>${html}</body>`, "text/html").body, out = document.createElement("div");
  const KEEP = { B: "b", STRONG: "b", I: "i", EM: "i", U: "u", S: "s", STRIKE: "s", DEL: "s", UL: "ul", OL: "ol", LI: "li", P: "p", DIV: "p", BR: "br", SPAN: "span", FONT: "span", MARK: "span" };
  const walk = (n, to) => {
    for (const c of [...n.childNodes]) {
      if (c.nodeType === 3) { to.appendChild(document.createTextNode(c.textContent)); continue; }
      if (c.nodeType !== 1) continue;
      const tag = c.tagName;
      if (/^(SCRIPT|STYLE|META|TITLE|LINK|IFRAME|OBJECT|SVG|IMG)$/.test(tag)) continue;
      const st = c.style || {}, fw = st.fontWeight, boldOff = tag === "B" && (fw === "normal" || fw === "400");
      let el = KEEP[tag] && !boldOff ? document.createElement(KEEP[tag]) : null, top = el;
      if (el && (tag === "UL" || tag === "LI") && /\b(chk|ok)\b/.test(c.className)) el.className = c.className.match(/\b(chk|ok)\b/g).join(" ");
      const wrap = w => { const x = document.createElement(w); if (el) el.appendChild(x); else top = x; el = x; };
      if (parseInt(fw) >= 600 || fw === "bold") wrap("b");
      if (st.fontStyle === "italic") wrap("i");
      const td = (st.textDecoration || "") + " " + (st.textDecorationLine || "");
      if (/underline/.test(td)) wrap("u");
      if (/line-through/.test(td)) wrap("s");
      const bgc = st.backgroundColor || (tag === "MARK" ? "#fff3a3" : "");
      if (bgc && !/transparent|rgba\(0, 0, 0, 0\)|inherit/.test(bgc)) { const x = document.createElement("span"); x.style.backgroundColor = bgc; if (el) el.appendChild(x); else top = x; el = x; }
      if (top) { to.appendChild(top); walk(c, el); } else walk(c, to);
    }
  };
  walk(src, out);
  out.querySelectorAll("span:not([style])").forEach(s => s.replaceWith(...s.childNodes));
  return out.innerHTML.trim();
}
let RNG = null;
const saveRng = () => { const s = getSelection(); if (s.rangeCount && ov.querySelector(".rtx")?.contains(s.anchorNode)) RNG = s.getRangeAt(0).cloneRange(); };
const backRng = () => { const x = ov.querySelector(".rtx"); x.focus(); if (RNG) { const s = getSelection(); s.removeAllRanges(); s.addRange(RNG); } };
const syncNote = () => { const x = ov.querySelector(".rtx"); if (x && W) W.note = x.innerHTML.replace(/^<br>$/, ""); };
document.addEventListener("selectionchange", saveRng);

const tg = (key, label, sub) => `<button class="tg" data-tg="${key}" aria-pressed="${!!W[key]}"><span>${label}${sub ? `<small>${sub}</small>` : ""}</span><i></i></button>`;
function tpHtml() {
  const box = k => `<div class="tpb${TP === k ? " on" : ""}" data-tp="${k}" role="button" tabindex="0" aria-expanded="${TP === k}"><small>${k === "a" ? "Inizio" : "Fine"}</small><b>${h2t(W[k])}</b>${TP === k ? `<div class="wp" data-wk="${k}"></div>` : ""}</div>`;
  return `<div class="tpr">${box("a")}<span class="tpar">→</span>${box("b")}<span class="tpdu">${dur(W.b - W.a)}</span></div>`;
}

// il campo Ripetizione, come Google Calendar
function rrHtml() {
  const r = W.rr, sel = (k, v) => k === v ? " selected" : "";
  const opz = ["none", "day", "week", "month", "year", "weekday", "custom"].map(k => `<option value="${k}"${sel(r.f, k)}>${k === "custom" ? "Personalizza…" : rrTxt({ ...r, f: k, end: "never" }, W.d)}</option>`).join("");
  const giorni = r.days?.length ? r.days : [dow(W.d)];
  const pers = r.f === "custom" ? `<div class="cust"><div class="row2 al"><span>Ogni</span><input type="number" min="1" max="99" value="${r.n}" data-r="n" aria-label="Ogni quanti" inputmode="numeric"><select data-r="u" aria-label="Unità">${[["day", "giorni"], ["week", "settimane"], ["month", "mesi"], ["year", "anni"]].map(([k, l]) => `<option value="${k}"${sel(r.u, k)}>${l}</option>`).join("")}</select></div>
    ${r.u === "week" ? `<span class="lb" style="margin-top:10px">Di</span><div class="wd">${GG1.map((l, i) => `<button type="button" data-rd="${i}" aria-pressed="${giorni.includes(i)}" aria-label="${GGL[i]}">${l}</button>`).join("")}</div>` : ""}</div>` : "";
  const fine = r.f !== "none" ? `<span class="lb" style="margin-top:12px">Fine</span><div class="ends">
    <label><input type="radio" name="end" value="never" data-r="end"${r.end === "never" ? " checked" : ""}> Mai</label>
    <label><input type="radio" name="end" value="date" data-r="end"${r.end === "date" ? " checked" : ""}> Il giorno <input type="date" value="${r.until || add(W.d, 90)}" data-r="until"${r.end === "date" ? "" : " disabled"}></label>
    <label><input type="radio" name="end" value="count" data-r="end"${r.end === "count" ? " checked" : ""}> Dopo <input type="number" min="1" max="999" value="${r.count}" data-r="count" inputmode="numeric"${r.end === "count" ? "" : " disabled"}> volte</label></div>` : "";
  return `<div class="fld"><label class="lb" for="rr">Ripetizione</label><select id="rr" data-r="f">${opz}</select>${pers}${fine}</div>`;
}
const viaggioW = () => { const w = { ...W, id: ORIG?.id || "_w", b: Math.min(W.b, W.a + 24) }; return viaggio(w, istanze(W.d, W.d).filter(x => x.id !== w.id)); };
function luogoHtml() {
  const L = luoghi(), ant = imp().ant, v = viaggioW(), tm = W.tm || "auto";
  const auto = W.luogo && tm === "auto" ? (v ? (v.m == null ? "calcolo…" : `${v.m} min${v.da && luogoDi(v.da) ? " da " + esc(luogoDi(v.da).n) : ""}`) : "") : "";
  return `<div class="fld"><label class="lb" for="luogo">Luogo</label>${L.length ? `<select id="luogo" data-f="luogo"><option value="">Nessuno</option>${L.map(l => `<option value="${l.id}"${W.luogo === l.id ? " selected" : ""}>${esc(l.n)}</option>`).join("")}</select>` : '<p class="hint" style="margin:0">Aggiungi i tuoi luoghi nelle Impostazioni (i tre puntini).</p>'}</div>
  <div class="fld"><span class="lb">Spostamento in auto</span><div class="chips"><button class="chip" data-tm="off" aria-pressed="${tm === "off"}">Nessuno</button><button class="chip" data-tm="auto" aria-pressed="${tm === "auto"}">Automatico${auto ? " · " + auto : ""}</button><button class="chip" data-tm="man" aria-pressed="${tm === "man"}">A mano</button></div>
  ${tm === "man" ? `<div class="row2 al trm"><input type="number" min="0" max="300" step="5" value="${W.tr || ""}" placeholder="15" data-f="trv" aria-label="Minuti in auto" inputmode="numeric"><span>minuti in auto</span></div>` : ""}
  <p class="hint">${tm === "auto" ? (W.luogo ? (v ? (v.stretto ? `<b class="warn">Non c'è abbastanza tempo dopo l'evento prima.</b> ` : "") + "Calcolato sul percorso, con un margine per il traffico: lo correggi nelle Impostazioni." : "Stesso luogo dell'evento prima (o niente da cui partire): niente auto.") : "Scegli un luogo: il tempo lo calcolo io dall'evento prima (o da casa).") : tm === "man" ? "Lo scrivi tu: vale anche senza luogo." : "Nessuna striscia dell'auto prima dell'evento."}</p></div>
  ${tg("lomb", "Vincent Lombardi Time", W.lomb ? `arrivo alle ${h2t(W.a - ant / 60)}, ${ant} minuti prima` : `arrivo ${ant} minuti prima`)}`;
}
function notifHtml() {
  const opz = W.ad ? NOTI_AD : NOTI, v = W.ad ? null : viaggioW();
  const part = v?.m ? W.a - (W.lomb ? imp().ant / 60 : 0) - v.m / 60 : null;
  const righe = (W.notif || []).map((m, i) => `<div class="nrow"><select data-ni="${i}" aria-label="Notifica">${opz.map(([x, l]) => `<option value="${x}"${+m === x ? " selected" : ""}>${l}</option>`).join("")}${opz.some(([x]) => x === +m) ? "" : `<option value="${m}" selected>${m} minuti prima</option>`}</select><button class="x" data-nx="${i}" aria-label="Togli la notifica">${I.x}</button></div>`).join("");
  return `<div class="fld"><span class="lb">Notifiche</span>${righe}<button class="lk add" data-act="addnoti">+ Aggiungi notifica</button>
  ${W.ad ? "" : `<label class="ck"><input type="checkbox" data-f="esci"${W.esci && part != null ? " checked" : ""}${part != null ? "" : " disabled"}><span>Avviso di partenza «Esci ora»<small>${part != null ? `parti alle ${h2t(part)} (${v.m} min in auto${W.lomb ? " + Lombardi" : ""}); l'avviso arriva alle ${h2t(part - 1 / 6)}` : "serve lo spostamento in auto"}</small></span></label>`}</div>`;
}
// ---------- SCHEDA EVENTO (nuova, 14/12/2026): righe con icona come Google, niente spiegazioni ----------
// iPhone: scheda dal basso. Mac: SHM "quick" = finestra rapida accanto all'evento (clic); "full" = finestra larga a due
// colonne oppure, se pref.shp === "pan", pannello a destra (doppio clic, «Altre opzioni»).
let SHM = "full", NOTA = false, CYO = false, QR = null, QT = 0;
const icn = p => `<svg class="ri" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const IC = {
  clock: icn('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  rep: icn('<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>'),
  pin: icn('<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'),
  bell: icn('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>'),
  note: icn('<path d="M4 6h16M4 12h16M4 18h10"/>'),
  copy: icn('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>'),
  hour: icn('<path d="M6 2h12M6 22h12M7 2c0 6 5 6 5 10s-5 4-5 10M17 2c0 6-5 6-5 10s5 4 5 10"/>'),
  star: icn('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'),
  q: icn('<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.8c0 1.7-2.4 2.2-2.4 3.6M12 17h.01"/>'),
  flag: icn('<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'),
  car: icn('<path d="M5 17h14v-5l-2-5H7l-2 5zM5 12h14"/><circle cx="8" cy="17" r="1.6"/><circle cx="16" cy="17" r="1.6"/>'),
  x: icn('<path d="M6 6l12 12M18 6 6 18"/>'),
  trash: icn('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
  ok: icn('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
};
const rw = (ico, body, cls = "") => `<div class="rw${cls ? " " + cls : ""}"><span class="ric">${ico}</span><div class="rb">${body}</div></div>`;
const giornoCorto = d => `${corto(d)} ${MESI[dt(d).getMonth()].slice(0, 3)}`;
function catHtml() {
  const sel = catDi(W.k), L = [{ id: "-", c: catDi("").c, n: "Senza categoria" }, ...cats().filter(c => !c.off || c.id === W.k)];
  return `<div class="cnm" style="--c:${sel.c}">${esc(sel.n)}</div><div class="cdots">${L.map(c => `<button type="button" data-k="${c.id}" style="--c:${c.c}" title="${esc(c.n)}" aria-label="${esc(c.n)}" aria-pressed="${(c.id === "-" ? "" : c.id) === (W.k || "")}"></button>`).join("")}</div>`;
}
function quandoHtml() {
  const g = W.ad ? (W.de > W.d ? `${giornoCorto(W.d)} → ${giornoCorto(W.de)}` : giornoCorto(W.d)) : giornoCorto(W.d);
  const notte = W.ad ? "" : W.a >= 24 ? `<div class="sub">${I.luna} notte: lo salvo su ${corto(add(W.d, 1))} alle ${h2t(W.a)}</div>` : W.b > 24 ? `<div class="sub">${I.luna} finisce ${corto(add(W.d, 1))} alle ${h2t(W.b)}</div>` : "";
  return `<div class="qd"><button type="button" class="dgb" data-mco aria-expanded="${MCO}">${g}</button>${W.ad ? "" : tpHtml()}</div>${notte}${MCO ? miniCal() : ""}`;
}
function luogoHtml2(corto2) {
  const L = luoghi(), v = viaggioW(), tm = W.tm || "auto";
  const altro = (W.luogo || "")[0] === "@", ind = altro ? W.luogo.slice(1) : "";
  const sel = `<select class="pls" id="luogo" data-f="luogo" aria-label="Luogo"><option value="">Nessun luogo</option>${L.map(l => `<option value="${l.id}"${W.luogo === l.id ? " selected" : ""}>${esc(l.n)}</option>`).join("")}<option value="@"${altro ? " selected" : ""}>Altro indirizzo…</option></select>`
    + (altro ? `<input class="pind" data-f="luogoind" value="${esc(ind)}" placeholder="Via, numero civico, città" autocomplete="street-address" enterkeyhint="done" aria-label="Indirizzo">${ind ? `<a class="rlk mapl" href="https://maps.apple.com/?q=${encodeURIComponent(ind)}" target="_blank" rel="noopener">Vedi sulla mappa</a>` : ""}` : "");
  if (!W.luogo || W.luogo === "@") return sel;
  const m = tm === "auto" ? v?.m : tm === "man" ? (+W.tr || 0) : null;
  const nonTrovato = tm === "auto" && v?.da && m == null && fallitiTr.has(v.k) && !tragitto(v.da, W.luogo, v.k.split("@")[1]);
  const txt = tm === "off" ? "senza auto" : tm === "auto" && !v ? "niente auto (stesso posto)" : nonTrovato ? '<b class="warn">indirizzo non trovato: controlla via e città</b>' : m == null ? "calcolo…" : `${m} min in auto${tm === "auto" && v?.da && luogoDi(v.da) ? " da " + esc(luogoDi(v.da).n) : ""}`;
  const parti = m ? ` · parti alle ${h2t(W.a - (W.lomb ? imp().ant / 60 : 0) - m / 60)}` : "";
  return sel + `<div class="sub">${txt}${parti}${v?.stretto ? ' · <b class="warn">non ci stai</b>' : ""}</div>` + (corto2 ? "" :
    `<div class="seg3">${[["auto", "Auto calcolata"], ["man", "A mano"], ["off", "Senza auto"]].map(([k, l]) => `<button type="button" data-tm="${k}" aria-pressed="${tm === k}">${l}</button>`).join("")}</div>${tm === "man" ? `<div class="trm2"><input type="number" min="0" max="300" step="5" value="${W.tr || ""}" placeholder="15" data-f="trv" aria-label="Minuti in auto" inputmode="numeric"> minuti</div>` : ""}`);
}
function notifHtml2() {
  const opz = W.ad ? NOTI_AD : NOTI, v = W.ad ? null : viaggioW();
  const part = v?.m ? W.a - (W.lomb ? imp().ant / 60 : 0) - v.m / 60 : null;
  const righe = (W.notif || []).map((m, i) => `<div class="nr2"><select data-ni="${i}" aria-label="Notifica">${opz.map(([x, l]) => `<option value="${x}"${+m === x ? " selected" : ""}>${l}</option>`).join("")}${opz.some(([x]) => x === +m) ? "" : `<option value="${m}" selected>${m} minuti prima</option>`}</select><button type="button" class="nx2" data-nx="${i}" aria-label="Togli la notifica">${IC.x}</button></div>`).join("");
  return `${righe}<button type="button" class="rlk" data-act="addnoti">${W.notif?.length ? "+ Altra notifica" : "Aggiungi una notifica"}</button>${part != null ? `<label class="ck2"><input type="checkbox" data-f="esci"${W.esci ? " checked" : ""}> Avviso «Esci ora» alle ${h2t(part - 1 / 6)}</label>` : ""}`;
}
const pil = (k, ico, l) => `<button type="button" class="pil" data-tg="${k}" aria-pressed="${!!W[k]}">${ico}<span>${l}</span></button>`;
function renderSheet() {
  const vecchio = ov.querySelector(".sh"), keep = vecchio?.scrollTop || 0;
  const TY = W.ty || "ev", TD = W.todo || [], bg = big(), quick = bg && SHM === "quick", pan = bg && !quick && pref.shp === "pan";
  const n = cyList(W.cy).length;
  let cyh = "";
  if (n) { const fine = W.a + cyMin(W.cy) / 60; cyh = `<p class="hint${fine > W.b + 1e-6 ? " warn" : ""}">${n} ${n > 1 ? "cicli" : "ciclo"} (${cyTxt(W.cy)}) con le pause: ${dur(cyMin(W.cy) / 60)}.${fine > W.b + 1e-6 ? ` Servono ${dur(fine - W.b)} in più.` : ""}</p>`; }
  const col = catDi(W.k).c;
  const head = `<div class="hd2"><button type="button" class="xb" data-act="chiudi" aria-label="Chiudi">${IC.x}</button><span class="sp"></span>${ORIG ? `<button type="button" class="xb" data-act="copiaev" aria-label="Copia l'evento" title="Copia (⌘C)">${IC.copy}</button>` : ""}${ORIG ? `<button type="button" class="xb del2" data-act="elimina" aria-label="Elimina evento" title="Elimina">${IC.trash}</button>` : ""}${ORIG && W.inc ? '<button type="button" class="cfb" data-act="conferma">Confermo</button>' : ""}${quick ? "" : '<button type="button" class="svb" data-act="salva">Salva</button>'}</div>`;
  const titolo = `<div class="tt2">${TY === "chk" ? `<button type="button" class="tsq tck" data-tg="done" aria-pressed="${!!W.done}" style="--c:${col}" aria-label="Fatto" title="Fatto">${IC.ok}</button>` : `<i class="tsq" style="background:${col}"></i>`}<textarea class="tin" rows="1" placeholder="Titolo" data-f="t" autocomplete="off" enterkeyhint="done" aria-label="Titolo">${esc(W.t)}</textarea></div>`;
  const tipo = W.ad || quick ? "" : `<div class="tabs2">${[["ev", "Evento"], ["chk", "Con spunta"], ["todo", "To-do"]].map(([k, l]) => `<button type="button" data-ty="${k}" aria-pressed="${TY === k}">${l}</button>`).join("")}</div>
   ${TY === "todo" ? `<div class="tde tde2">${TD.map((x, i) => `<div class="tdr"><button class="cbx" data-tdt="${i}" aria-pressed="${!!x.ok}" aria-label="Spunta"></button><input value="${esc(x.t)}" data-tdx="${i}" aria-label="Cosa da fare"><button class="x" data-tdd="${i}" aria-label="Togli">${I.x}</button></div>`).join("")}<input class="tdn" placeholder="+ Aggiungi una cosa e premi Invio" enterkeyhint="enter" aria-label="Aggiungi una cosa da fare"></div>` : ""}`;
  const cattura = W.cat ? `<div class="sub cfrom2">${CASSETTO} Da Cattura${W.entro ? ` · scadenza ${nomeGiorno(W.entro)}` : ""}</div>` : "";
  const R = {
    ad: rw(IC.clock, `<span class="rl">Tutto il giorno</span><button type="button" class="swt" data-tg="ad" aria-pressed="${!!W.ad}" aria-label="Tutto il giorno"><i></i></button>`, "flx"),
    quando: rw(W.ad ? "" : (quick ? IC.clock : ""), quandoHtml(), "qrow"),
    rr: rw(IC.rep, rrHtml(), "rrw"),
    cat: rw(`<i class="cdot" style="background:${col}"></i>`, catHtml(), "catw"),
    luogo: W.ad ? "" : rw(IC.pin, luogoHtml2(quick)),
    notif: rw(IC.bell, notifHtml2()),
    pil: `<div class="pils">${pil("st", IC.star, "Importante")}${pil("inc", IC.q, "Da confermare")}${W.ad ? "" : pil("lomb", IC.flag, "Lombardi")}</div>`,
    nota: rw(IC.note, W.note || NOTA || (bg && !quick && !pan) ? rteHtml() : `<button type="button" class="rlk mu" data-act="nota">Aggiungi una nota</button>`, "notw"),
    cicli: W.ad ? "" : rw(IC.hour, n || CYO ? `<div class="cyt">Cicli di studio</div><div class="cyrow">${[25, 30, 45, 50].map(m => { const c = (W.cy.find(x => x[1] === m) || [0])[0]; return `<div class="cyb${c ? " on" : ""}"><b>${m}′</b><small>pausa ${PAUSA[m]}′</small><div><button data-cy="${m}" data-dd="-1" aria-label="Togli un ciclo da ${m}">−</button><span>${c}</span><button data-cy="${m}" data-dd="1" aria-label="Aggiungi un ciclo da ${m}">+</button></div></div>`; }).join("")}</div>${cyh}` : `<button type="button" class="rlk mu" data-act="cicli">Cicli di studio</button>`),
  };
  const piede = quick ? `<div class="ft2"><button type="button" class="rlk" data-act="altre">Altre opzioni</button><button type="button" class="svb" data-act="salva">Salva</button></div>` : "";
  let corpo;
  const notaTxt = (() => { const d = document.createElement("div"); d.innerHTML = noteHtml(W.note); d.querySelectorAll("br,p,div,li").forEach(x => x.append("\n")); return d.textContent.replace(/\n{3,}/g, "\n\n").trim(); })();
  const notaQ = notaTxt ? rw(IC.note, `<button type="button" class="qnota" data-act="qnota" title="Apri le note">${esc(notaTxt)}</button>`) : "";
  if (quick) corpo = R.quando + (W.ad ? "" : "") + R.cat + R.luogo + notaQ;
  else if (bg && !pan) corpo = `<div class="cols2"><div>${R.ad}${R.quando}${R.rr}<i class="hr2"></i>${R.luogo}${R.notif}${R.cicli}</div><div>${R.cat}${R.pil}${R.nota}</div></div>`;
  else corpo = `${R.ad}${R.quando}${R.rr}<i class="hr2"></i>${R.cat}${R.luogo}${R.notif}<i class="hr2"></i>${R.pil}${R.nota}${R.cicli}`;
  ov.classList.toggle("qk", quick); ov.classList.toggle("pan", pan);
  ov.innerHTML = `<div class="sh sh2${quick ? " qwin" : ""}${pan ? " pwin" : ""}${bg && !quick && !pan ? " wide2" : ""}" role="dialog" aria-modal="${!quick && !pan}" aria-label="${ORIG ? "Modifica evento" : "Nuovo evento"}">${bg ? "" : '<div class="grab2"></div>'}${head}${titolo}${tipo}${cattura}${corpo}${piede}</div>`;
  const s = ov.querySelector(".sh");
  if (!s) return;
  s.scrollTop = keep;
  if (quick) posizionaQuick(s);
  else if (bg && !pan) {
    s.style.translate = `${SX}px ${SY}px`;
    const q = s.getBoundingClientRect();
    if (q.left > innerWidth - 200 || q.right < 200 || q.top > innerHeight - 120) { SX = SY = 0; s.style.translate = ""; }
  }
  if (pan && !ov.hidden && !document.body.classList.contains("conpan")) { document.body.classList.add("conpan"); draw(); }
  mountTP();
}
// la finestra rapida accanto all'evento (a destra se c'è posto, se no a sinistra)
function posizionaQuick(s) {
  // misure vere solo a finestra visibile: se è ancora nascosta uso quelle previste (370 di larghezza)
  const r = QR || { left: innerWidth / 2 - 180, right: innerWidth / 2 - 180, top: innerHeight / 3 }, w = s.offsetWidth || 370, h = s.offsetHeight || 320;
  // a destra dell'evento; se non c'è posto a sinistra; se non c'è nemmeno lì, sotto o sopra (mai sopra l'evento)
  let x = r.right + 12, y = r.top - 20;
  if (x + w > innerWidth - 12) {
    x = r.left - w - 12;
    if (x < 12) {
      x = r.left + (r.right - r.left) / 2 - w / 2;
      y = r.bottom + 8 + h <= innerHeight - 12 ? r.bottom + 8 : r.top - h - 8;
      if (y < 12) y = r.bottom + 8;
    }
  }
  x = Math.max(12, Math.min(x, innerWidth - w - 12));
  y = Math.max(12, Math.min(y, innerHeight - h - 12));
  s.style.left = x + "px"; s.style.top = y + "px";
}

// orari: le rotelline nella casella (ore : minuti di 5 in 5)
const WH = 32, HRS = [...Array(24).keys()], MNS = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
function mkWheel(vals, cur, lab, onCh) {
  const w = document.createElement("div"); w.className = "wh";
  const s = document.createElement("div"); s.className = "ws"; s.setAttribute("aria-label", lab);
  s.innerHTML = '<div class="wpad"></div>' + vals.map(v => `<i>${lab === "minuti" ? pad(v) : v}</i>`).join("") + '<div class="wpad"></div>';
  w.appendChild(s);
  let idx = Math.max(0, vals.indexOf(cur));
  const mark = () => s.querySelectorAll("i").forEach((n, i) => n.classList.toggle("sel", i === idx));
  requestAnimationFrame(() => { s.scrollTop = idx * WH; mark(); });
  s.addEventListener("scroll", () => { const i = Math.max(0, Math.min(vals.length - 1, Math.round(s.scrollTop / WH))); if (i !== idx) { idx = i; mark(); onCh(vals[idx]); } }, { passive: true });
  s.addEventListener("click", e => { const it = e.target.closest("i"); if (!it) return; const i = [...s.querySelectorAll("i")].indexOf(it); s.scrollTo({ top: i * WH, behavior: "smooth" }); });
  return w;
}
function setTP(k, H, M) {
  const v = H + M / 60;
  if (k === "a") { const len = W.b - W.a, was = W.a; W.a = v; if (was >= 24 && W.a < H1 - 24) W.a += 24; W.b = Math.min(W.a + len, W.a + 24); }
  else { W.b = v; if (W.a >= 24 || (W.b <= W.a && W.b + 24 <= H1)) W.b += 24; if (W.b <= W.a) W.b = W.a + .25; }
  ov.querySelectorAll(".tpb").forEach(b => b.querySelector("b").textContent = h2t(W[b.dataset.tp]));
  const du = ov.querySelector(".tpdu"); if (du) du.textContent = dur(W.b - W.a);
  if (!ORIG && GHOST) ghostSet(GHOST, W.a, W.b);
}
function mountTP() {
  const p = ov.querySelector(".wp[data-wk]"); if (!p || p.firstChild) return;
  const k = p.dataset.wk, v = W[k], H = Math.floor(v + 1e-9) % 24, M = Math.round((v - Math.floor(v + 1e-9)) * 60 / 5) * 5 % 60;
  let cH = H, cM = M;
  p.append(mkWheel(HRS, H, "ore", x => { cH = x; setTP(k, cH, cM); }));
  const c = document.createElement("span"); c.className = "wc"; c.textContent = ":"; p.append(c);
  p.append(mkWheel(MNS, M, "minuti", x => { cM = x; setTP(k, cH, cM); }));
}
function setCy(m, dd) {
  const x = W.cy.find(c => c[1] === m);
  if (x) { x[0] += dd; if (x[0] <= 0) W.cy = W.cy.filter(c => c !== x); } else if (dd > 0) W.cy.push([1, m]);
  if (W.cy.length) { W.b = W.a + cyMin(W.cy) / 60; if (!ORIG && GHOST) ghostSet(GHOST, W.a, W.b); }   // l'app mette da sola l'ora di fine
  renderSheet();
}

// dalla scheda al cassetto dell'evento
function daW() {
  syncNote();
  const v = { t: W.t.trim() || "(senza titolo)", k: W.k, d: W.d, a: W.a, b: Math.min(W.b, W.a + 24), ad: W.ad ? 1 : 0, rr: clone(W.rr || NORR()), ty: W.ty || "ev", st: W.st ? 1 : 0, inc: W.inc ? 1 : 0, note: noteHtml(W.note), cy: W.cy || [] };
  if (v.ad) { v.de = W.de > W.d ? W.de : W.d; v.a = 9; v.b = 10; v.ty = "ev"; v.cy = []; } else delete v.de;
  v.notif = [...new Set((W.notif || []).map(Number))];
  if (!v.ad) { v.luogo = W.luogo && W.luogo !== "@" ? W.luogo : ""; v.tm = W.tm || "auto"; v.tr = W.tm === "man" ? Math.max(0, parseInt(W.tr) || 0) : 0; v.lomb = W.lomb ? 1 : 0; v.esci = W.esci && viaggioW() ? 1 : 0; }
  if (v.ty === "chk") v.done = W.done ? 1 : 0;
  if (v.ty === "todo") {
    const nuova = ov.querySelector(".tdn")?.value.trim();
    v.todo = [...(W.todo || []).filter(x => x.t.trim()), ...(nuova ? [{ t: nuova, ok: 0 }] : [])];
  }
  if (v.a >= 24) { v.d = add(v.d, 1); v.a -= 24; v.b -= 24; }
  return v;
}
// domanda per gli eventi che si ripetono: «Questo evento · Questo e tutti i successivi · Tutti gli eventi»
let PEND = null;
function askScope(titolo, cb, onNo) {
  document.querySelector(".ask")?.remove();
  PEND = { cb, onNo };
  const box = document.createElement("div"); box.className = "ask";
  box.innerHTML = `<div role="dialog" aria-modal="true"><b>${titolo}</b><button data-scope="solo">Questo evento</button><button data-scope="succ">Questo e tutti i successivi</button><button data-scope="tutti">Tutti gli eventi</button><button data-scope="no">Annulla</button></div>`;
  document.body.appendChild(box);
}
function pulito(v) {   // toglie i campi che non servono a quel tipo di evento
  const out = { ...v };
  if (!out.ad) delete out.de;
  if (out.ty !== "chk") { delete out.done; delete out.fatti; }
  if (out.ty !== "todo") { delete out.todo; delete out.tdOk; }
  if (!rip(out)) { delete out.ex; delete out.fino; delete out.fatti; delete out.tdOk; out.rr = NORR(); }
  return out;
}
/* cambia un evento che si ripete. o = il giorno toccato; v = come deve diventare quell'apparizione (v.d = nuovo giorno) */
function applicaScope(id, o, v, scope) {
  const e = Dati.leggi("ev:" + id); if (!e) return;
  const shift = diffG(o, v.d), oraT = new Date().toISOString();
  const stessaRegola = JSON.stringify(v.rr) === JSON.stringify(e.rr);
  const spostaGiorni = rr => { if (shift && stessaRegola && rr.f === "custom" && rr.u === "week" && rr.days?.length && Math.abs(shift) < 7) rr.days = rr.days.map(k => ((k + shift) % 7 + 7) % 7); return rr; };
  // spunte: in un evento che si ripete stanno per giorno
  const segna = (x, d) => {
    if (x.ty === "chk") { const f = new Set(x.fatti || []); v.done ? f.add(d) : f.delete(d); x.fatti = [...f]; delete x.done; }
    if (x.ty === "todo" && v.todo) { x.tdOk = { ...(x.tdOk || {}), [d]: v.todo.map((t, i) => t.ok ? i : -1).filter(i => i >= 0) }; x.todo = v.todo.map(t => ({ t: t.t, ok: 0 })); }
    return x;
  };
  const primo = !occ(e, e.d, add(o, -1)).length;
  if (scope === "solo") {
    Dati.scrivi("ev:" + id, { ...e, ex: [...new Set([...(e.ex || []), o])] });
    Dati.scrivi("ev:" + nuovoId(), pulito({ ...v, rr: NORR(), creato: oraT }));
  } else if (scope === "succ" && !primo) {
    const prima = occ(e, e.d, add(o, -1)).length, rr = spostaGiorni(clone(v.rr));
    if (rr.end === "count") rr.count = Math.max(1, rr.count - prima);
    Dati.scrivi("ev:" + id, { ...e, fino: add(o, -1) });
    const nuovo = { ...e, ...v, rr, ex: (e.ex || []).filter(x => x > o).map(x => add(x, shift)), fino: e.fino ? add(e.fino, shift) : null, fatti: [], tdOk: {}, creato: oraT };
    Dati.scrivi("ev:" + nuovoId(), pulito(segna(nuovo, v.d)));
  } else {   // tutti (o «successivi» dalla prima volta)
    const d = add(e.d, shift), rr = spostaGiorni(clone(v.rr));
    const x = { ...e, ...v, d, rr, ex: (e.ex || []).map(z => add(z, shift)) };
    if (x.ad) x.de = add(d, diffG(v.d, v.de || v.d));
    Dati.scrivi("ev:" + id, pulito(segna(x, v.d)));
  }
}
function salva() {
  const v = daW();
  pref.cat = v.k; salvaPref();
  if (ORIG && ORIG.rip) {
    const o = ORIG.id, oo = ORIG.o;
    askScope("Modifica di un evento che si ripete", sc => { applicaScope(o, oo, v, sc); closeSheet(); draw(); toast("Modificato", true); });
    return;
  }
  const id = ORIG ? ORIG.id : nuovoId();
  const prima = ORIG ? Dati.leggi("ev:" + id) || {} : { creato: new Date().toISOString(), ...(W.cat ? { cat: W.cat } : {}), ...(W.entro ? { entro: W.entro } : {}) };
  const dopo = pulito({ ...prima, ...v });
  Dati.scrivi("ev:" + id, dopo);
  if (!ORIG && W.cat) smista(W.cat, { ...dopo, id });
  // voci di Cattura tolte dal blocco to-do: tornano da smistare
  const cids = new Set((dopo.todo || []).map(x => x.cid).filter(Boolean));
  (prima.todo || []).forEach(x => { if (x.cid && !cids.has(x.cid) && voceDi(x.cid)?.mp === id) rimanda(x.cid); });
  const nuovo = !ORIG;
  closeSheet(); draw();
  toast(nuovo ? "Evento creato" : "Modificato", true);
}
function elimina(id, o) {
  const v = Dati.leggi("ev:" + id); if (!v) return;
  const cestino = () => Dati.scrivi("ev:" + id, { ...v, cestino: new Date().toISOString() });
  const fine = msg => { closeSheet(); draw(); toast(msg, true); };
  const legate = [v.cat, ...(v.todo || []).map(x => x.cid)].filter(c => c && voceDi(c)?.mp === id);
  if (!rip(v) && legate.length) {
    askCatt(sc => {
      legate.forEach(c => sc === "back" ? rimanda(c) : scriviVoce(c, { stato: "chiusa", chiusaIl: new Date().toISOString() }));
      cestino(); fine(sc === "back" ? "Rimandata in Cattura" : "Spostato nel cestino");
    });
    return;
  }
  if (!rip(v)) { cestino(); fine("Spostato nel cestino"); return; }
  askScope("Eliminare un evento che si ripete", sc => {
    const primo = !occ(v, v.d, add(o, -1)).length;
    if (sc === "solo") { Dati.scrivi("ev:" + id, { ...v, ex: [...new Set([...(v.ex || []), o])] }); fine("Tolto questo giorno"); }
    else if (sc === "succ" && !primo) { Dati.scrivi("ev:" + id, { ...v, fino: add(o, -1) }); fine("Tolti da qui in poi"); }
    else { cestino(); fine("Spostato nel cestino"); }
  });
}
// spunte sul calendario (per gli eventi che si ripetono valgono solo per quel giorno)
function spunta(id, o) {
  const v = Dati.leggi("ev:" + id); if (!v) return;
  let fatto;
  if (rip(v)) { const f = new Set(v.fatti || []); fatto = !f.has(o); fatto ? f.add(o) : f.delete(o); Dati.scrivi("ev:" + id, { ...v, fatti: [...f] }); }
  else { fatto = !v.done; Dati.scrivi("ev:" + id, { ...v, done: fatto ? 1 : 0 }); }
  draw(); toast(fatto ? "Fatto" : "Spunta tolta", true);
}
function spuntaVoce(id, i, o) {
  const v = Dati.leggi("ev:" + id); if (!v) return;
  if (rip(v)) { const L = new Set(v.tdOk?.[o] || []); L.has(i) ? L.delete(i) : L.add(i); Dati.scrivi("ev:" + id, { ...v, tdOk: { ...(v.tdOk || {}), [o]: [...L] } }); }
  else { const todo = clone(v.todo || []); todo[i].ok = todo[i].ok ? 0 : 1; Dati.scrivi("ev:" + id, { ...v, todo }); }
  draw();
}
const istDi = (id, o) => { const v = evDi(id); return v ? istanza(v, o || v.d) : null; };

/* ---------- la finestrella del blocco to-do ---------- */
let TDP = null;
let TDO = null;
function tdPop(id, o) {
  o = o || TDO;
  const e = istDi(id, o), el = root.querySelector(`.ev.todo[data-id="${id}"][data-o="${o}"]:not(.cont)`);
  if (!e || !el) { closeTdPop(); return; }
  closeTdPop(); TDP = id; TDO = o;
  const TD = e.todo || [], ok = TD.filter(x => x.ok).length;
  const p = document.createElement("div");
  p.className = "tdpop"; p.setAttribute("role", "dialog"); p.style.cssText = cv(e.k);
  p.innerHTML = `<div class="tph"><b>${esc(e.t)}</b><small>${corto(e.d)} · ${h2t(e.a)}–${h2t(e.b)}</small><i class="tdb"><i style="width:${TD.length ? ok / TD.length * 100 : 0}%"></i></i></div>
  <span class="tpn">${ok}/${TD.length} fatte</span><div class="tdl2">${TD.map((x, i) => `<button class="tpi${x.ok ? " ok" : ""}" data-tdi="${id}:${i}:${o}" aria-pressed="${!!x.ok}"><i>${I.chk}</i><span>${esc(x.t)}</span></button>`).join("") || '<p class="hint">Lista vuota.</p>'}</div>
  <div class="tdf"><button data-tdopen="${id}" data-o="${o}">Modifica</button><button data-tdclose="1">Chiudi</button></div>`;
  document.body.appendChild(p);
  const r = el.getBoundingClientRect(), w = Math.min(300, innerWidth - 16);
  p.style.width = w + "px";
  const q = p.getBoundingClientRect();
  p.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + "px";
  p.style.top = (r.bottom + q.height + 8 < innerHeight ? r.bottom + 6 : Math.max(8, r.top - q.height - 6)) + "px";
}
function closeTdPop() { document.querySelector(".tdpop")?.remove(); TDP = null; }

/* =========================================================
   IMPOSTAZIONI
   ========================================================= */
let openCat = null;
const setCats = arr => Dati.scrivi("categorie", arr);
function openMenu() {
  // se le Impostazioni sono già aperte, dopo averle ridisegnate torno allo stesso punto (non in cima)
  const gia = ov.hidden ? null : ov.querySelector('.sh[aria-label="Impostazioni"]'), su = gia ? gia.scrollTop : 0;
  W = null; closeTdPop();
  const cs = cats(), bg = big();
  const lim = add(oggi(), -30);
  const trash = evTutti().filter(e => e.cestino && e.cestino.slice(0, 10) >= lim).sort((a, b) => b.cestino.localeCompare(a.cestino));
  const catsH = cs.map(c => `<div class="catr"><button class="swc" style="background:${c.c}" data-cat="${c.id}" aria-label="Colore di ${esc(c.n)}" aria-expanded="${openCat === c.id}"></button><input value="${esc(c.n)}" data-catn="${c.id}" aria-label="Nome categoria"><button class="eye${c.off ? " no" : ""}" data-catoff="${c.id}" aria-pressed="${!c.off}" title="${c.off ? "Nascosta: tocca per mostrarla" : "Visibile: tocca per nasconderla"}">${c.off ? I.occhioNo : I.occhio}</button></div>
    ${openCat === c.id ? `<div class="pal">${PAL.map(p => `<button style="background:${p}" data-pc="${p}" aria-label="Colore ${p}" aria-pressed="${p === c.c}"></button>`).join("")}<label class="cust-c" title="Scegli un colore qualsiasi"><input type="color" value="${c.c}" data-cc="${c.id}"><span>Altro…</span></label></div>` : ""}`).join("");
  const chi = Dati.chiSei()?.email, L = luoghi(), IM = imp(), TR = Dati.leggi("tragitti") || {};
  const coppie = []; L.forEach((x, i) => L.slice(i + 1).forEach(y => coppie.push([x, y])));
  const luoghiH = L.map(l => `<div class="lgr"><input value="${esc(l.n)}" data-lgn="${l.id}" placeholder="Nome (es. Casa)" aria-label="Nome del luogo"><input value="${esc(l.ind || "")}" data-lgi="${l.id}" placeholder="Indirizzo, città" aria-label="Indirizzo"><button class="x" data-lgx="${l.id}" aria-label="Togli ${esc(l.n)}">${I.x}</button></div>`).join("");
  const trH = coppie.map(([x, y]) => { const t = TR[chiaveTr(x.id, y.id)]; return `<div class="trr"><span>${esc(x.n || "?")} ↔ ${esc(y.n || "?")}</span><input type="number" min="0" max="300" step="5" inputmode="numeric" value="${t ? t.m : ""}" placeholder="—" data-trk="${chiaveTr(x.id, y.id)}" aria-label="Minuti in auto tra ${esc(x.n)} e ${esc(y.n)}"><small>${t ? (t.man ? "tuo" : "calcolato") : "min"}</small></div>`; }).join("");
  const sn = Push.statoNotifiche();
  const notH = Dati.PROVA ? '<p class="hint" style="margin:0">In modalità prova le notifiche non partono.</p>'
    : sn === "attive" ? `<p class="hint" style="margin:0 0 6px">Attive su questo dispositivo.</p><button class="lk" data-act="notifiche">Registra di nuovo questo dispositivo</button>`
    : sn === "serve-installazione" ? '<p class="hint" style="margin:0">Su iPhone arrivano solo con l\'app aggiunta alla schermata Home (Safari → Condividi → «Aggiungi alla schermata Home») e aperta da lì.</p>'
    : sn === "bloccate" ? '<p class="hint" style="margin:0">Bloccate: riattivale dalle impostazioni del telefono (Notifiche → Master Plan).</p>'
    : sn === "non-supportate" ? '<p class="hint" style="margin:0">Questo browser non le supporta.</p>'
    : '<button class="btnw conf" data-act="notifiche">Attiva le notifiche su questo dispositivo</button>';
  ov.innerHTML = `<div class="sh" role="dialog" aria-modal="true" aria-label="Impostazioni"><div class="shh"><span></span><b>Impostazioni</b><button class="lk strong" data-act="chiudi">Fatto</button></div>
  <div class="fld"><span class="lb">Categorie e colori · tocca il pallino per il colore, l'occhio per nasconderla</span><div class="ncr"><span>Senza categoria</span><div class="ncs">${Object.entries(NC).map(([id, x]) => `<button class="ncb${id === "pieno" ? " pi" : ""}" style="--c:${x.c}" data-nc="${id}" aria-pressed="${id === ncSc()}" title="${x.n}"><i></i>${x.n}</button>`).join("")}</div></div>${catsH}<button class="lk add" data-act="addcat">+ Nuova categoria</button></div>
  <div class="fld"><span class="lb">I miei luoghi</span>${luoghiH || '<p class="hint" style="margin:0 0 4px">Dai un nome ai posti che usi (Casa, Sede LEARNIS, Palestra…): poi li scegli negli eventi.</p>'}<button class="lk add" data-act="addluogo">+ Nuovo luogo</button>
   ${L.length ? `<label class="lgc"><span>Al mattino parto da</span><select data-casa aria-label="Al mattino parto da"><option value="">—</option>${L.map(l => `<option value="${l.id}"${IM.casa === l.id ? " selected" : ""}>${esc(l.n)}</option>`).join("")}</select></label>` : ""}</div>
  ${coppie.length ? `<div class="fld"><span class="lb">Tempi in auto</span><p class="hint" style="margin:0 0 6px">La prima volta li calcolo io sul percorso, con un margine per il traffico. Se non ti tornano, scrivi il tuo numero: lo ricordo.</p>${trH}</div>` : ""}
  <div class="fld"><span class="lb">Vincent Lombardi Time: minuti di anticipo</span><div class="chips">${[10, 15, 20, 30].map(m => `<button class="chip" data-ant="${m}" aria-pressed="${IM.ant === m}">${m}′</button>`).join("")}</div><p class="hint">Lo accendi evento per evento, nella scheda.</p></div>
  <div class="fld"><span class="lb">Notifica predefinita per i nuovi eventi</span><div class="chips">${[[-1, "Nessuna"], [0, "All'ora"], [10, "10′ prima"], [30, "30′ prima"], [60, "1 ora prima"]].map(([m, l]) => `<button class="chip" data-dn="${m}" aria-pressed="${IM.notif === m}">${l}</button>`).join("")}</div></div>
  <div class="fld"><span class="lb">Notifiche</span>${notH}</div>
  <div class="fld"><span class="lb">Importa da Google Calendar (una volta sola)</span><p class="hint" style="margin:0 0 6px">Sul Mac, in Google Calendar: Impostazioni → Importa ed esporta → Esporta. Apri lo .zip scaricato (doppio clic) e scegli qui i file .ics.</p><label class="btnw imb">Scegli i file .ics<input type="file" accept=".ics,text/calendar" multiple data-ics hidden></label></div>
  <div class="fld"><span class="lb">Widget sull'iPhone</span><p class="hint" style="margin:0">Con l'app gratuita Scriptable: gli eventi di oggi (finiti quelli, di domani) sulla schermata Home. Istruzioni: <a href="widget.html" target="_blank" rel="noopener">come si mette il widget</a>.</p></div>
  ${carteHtml()}
  <div class="fld"><span class="lb">Altezza delle ore</span><p class="hint" style="margin:0 0 4px">${bg ? "Pizzica sul trackpad" : "Pizzica con due dita"} sul calendario per stringere o allargare le ore. L'app ricorda la scelta.</p><button class="lk" data-act="hhreset">Rimetti 6-24 in una schermata</button></div>
  <div class="fld"><span class="lb">Cestino · ${trash.length} ${trash.length === 1 ? "evento" : "eventi"} (restano 30 giorni)</span>${trash.length ? trash.map(x => `<div class="tr"><span style="${cv(x.k)}"><i class="dot"></i>${esc(x.t)} <small>${corto(x.d)}${x.ad ? "" : " " + h2t(x.a)}</small></span><button class="lk" data-rest="${x.id}">Ripristina</button></div>`).join("") : '<p class="hint" style="margin:0">Vuoto.</p>'}</div>
  ${bg ? `<div class="fld"><span class="lb">Scheda dell'evento (doppio clic)</span><div class="chips"><button class="chip" data-act="shp" aria-pressed="${pref.shp !== "pan"}">Finestra a due colonne</button><button class="chip" data-act="shp" aria-pressed="${pref.shp === "pan"}">Pannello a destra</button></div></div>` : ""}${bg ? `<div class="fld"><span class="lb">Scorciatoie da tastiera</span><ul class="howto kb"><li><kbd>N</kbd> nuovo evento · <kbd>T</kbd> oggi · <kbd>←</kbd> <kbd>→</kbd> settimana prima/dopo</li><li><kbd>G</kbd> <kbd>3</kbd> <kbd>7</kbd> <kbd>M</kbd> <kbd>A</kbd> giorno, 3 giorni, settimana, mese, anno</li><li>Nella scheda: <kbd>Invio</kbd> salva (nelle note <kbd>⌘</kbd><kbd>Invio</kbd>), <kbd>Esc</kbd> chiude</li><li><kbd>⌘</kbd><kbd>Z</kbd> annulla · <kbd>⌘</kbd><kbd>⇧</kbd><kbd>Z</kbd> ripeti · tasto destro su un evento: il menu</li></ul></div>` : ""}<div class="fld"><span class="lb">Come si usa</span><ul class="howto"><li>Tocca uno spazio vuoto: nuovo evento di 1 ora. ${bg ? "Clicca e trascina" : "Tieni premuto un attimo e trascina"} su uno spazio vuoto: scegli tu la durata.</li><li>${bg ? "Trascina un evento" : "Tieni premuto un evento e trascinalo"} per spostarlo, anche in un altro giorno (scatta ogni 15′). Tira il bordo in basso per cambiare la durata.</li><li>${bg ? "Frecce in alto, ← → sulla tastiera o due dita di lato sul trackpad" : "Scorri di lato"} per la settimana dopo o prima.</li><li>Sbagliato? «Annulla» nel messaggio in basso${bg ? " o ⌘Z (⌘⇧Z per rifare)" : ""}.</li></ul></div>
  <div class="fld"><span class="lb">Account</span>${Dati.PROVA ? '<p class="hint" style="margin:0">Modalità prova: i dati restano solo su questo dispositivo.</p>' : `<p class="hint" style="margin:0 0 6px">Sei entrato come ${esc(chi || "")}.</p><button class="btnw del" data-act="esci">Esci</button>`}</div>
  </div>`;
  show();
  if (gia) { const n = ov.querySelector(".sh"); if (n) n.scrollTop = su; }
}

/* =========================================================
   ACCESSO
   ========================================================= */
function disegnaAccesso(msg = "") {
  attiva = false;
  root.innerHTML = `<div class="acc"><form class="accb" id="facc"><div class="logo"><i></i>Master Plan</div>
  <p>Il tuo calendario. Entra con l'account delle tue app.</p>
  <input name="email" type="email" autocomplete="username" placeholder="Email" required>
  <input name="password" type="password" autocomplete="current-password" placeholder="Password" required>
  <button class="btnw conf">Entra</button>${msg ? `<p class="warn">${esc(msg)}</p>` : ""}</form></div>`;
  root.querySelector("#facc").addEventListener("submit", async e => {
    e.preventDefault();
    const f = new FormData(e.target), b = e.target.querySelector("button");
    b.disabled = true; b.textContent = "Entro…";
    try { await Dati.accedi(String(f.get("email")).trim(), String(f.get("password"))); avviaApp(); }
    catch (err) { disegnaAccesso(err.message === "Invalid login credentials" ? "Email o password sbagliate." : err.message); }
  });
}

/* =========================================================
   CATTURA DENTRO — gli stessi dati dell'app Cattura (tabella cattura_dati).
   In dati.js le sue chiavi hanno davanti "c|": la voce "voce:abc" di Cattura qui è "c|voce:abc".
   voce = { testo, tipo, corsia, entro, stato smistare|smistata|chiusa, dove, creata, cambiata, mp (id dell'evento qui) }
   Evento nato da Cattura: campi cat (id della voce) ed entro (la scadenza resta attaccata all'evento).
   ========================================================= */
const TIPI = { fare: "Da fare", impegno: "Impegno", idea: "Idea", pensiero: "Pensiero", persona: "Persona", ciclo: "Ciclo aperto" };
const TK = { impegno: "imp", fare: "pers", idea: "learnis", pensiero: "pers", persona: "pers", ciclo: "pers" };
const ICT = {
  idea: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  fare: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 12.2l2.4 2.4 4.6-5"/>',
  persona: '<circle cx="12" cy="8.5" r="3.8"/><path d="M5 20c1-3.6 3.8-5.4 7-5.4s6 1.8 7 5.4"/>',
  ciclo: '<path d="M20 12a8 8 0 1 1-3-6.2"/><path d="M17.5 2.8v3.6h-3.6"/>',
  pensiero: '<path d="M7.5 16.5a4 4 0 0 1-.6-8 5.5 5.5 0 0 1 10.4 1.3 3.4 3.4 0 0 1-.8 6.7z"/><circle cx="7" cy="20" r="1.2"/>',
  impegno: '<rect x="3.5" y="5" width="17" height="15.5" rx="3.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',
  altro: '<circle cx="12" cy="12" r="2.5"/>',
};
const icoTipo = t => `<svg class="cti" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICT[t] || ICT.altro}</svg>`;
const BAND = '<svg class="fli" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 14.5V2.2M3.5 2.6h8.2l-1.9 3.1 1.9 3.1H3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CASSETTO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 13.5 6 5.5h12l2.5 8V19a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19z"/><path d="M3.5 13.5h4.8l1.3 2.4h4.8l1.3-2.4h4.8"/></svg>';

const voci = () => Dati.elenco("c|voce:").map(([k, v]) => ({ ...v, id: k.slice(7) }));
const voceDi = id => { const v = Dati.leggi("c|voce:" + id); return v ? { ...v, id } : null; };
const scriviVoce = (id, campi) => { const v = Dati.leggi("c|voce:" + id); if (v) Dati.scrivi("c|voce:" + id, { ...v, ...campi, cambiata: new Date().toISOString() }); };
const evDiVoce = v => { if (!v?.mp) return null; const e = evDi(v.mp); return e && !e.cestino ? e : null; };
const daSm = () => voci().filter(v => v.stato === "smistare")
  .sort((x, y) => (x.entro ? 0 : 1) - (y.entro ? 0 : 1) || (x.entro || "").localeCompare(y.entro || "") || (x.creata || "").localeCompare(y.creata || ""));
const cSt = v => { const e = evDiVoce(v); return !e ? "open" : (!v.entro || e.d <= v.entro ? "ok" : "late"); };
const catPerTipo = t => cats().some(c => c.id === TK[t] && !c.off) ? TK[t] : "";
const doveTxt = (e, blocco) => `Master Plan · ${blocco ? `in «${e.t}» · ` : ""}${corto(e.d)}${e.ad ? "" : " " + h2t(e.a)}`;
function smista(vid, e, blocco) { scriviVoce(vid, { stato: "smistata", mp: e.id, dove: doveTxt(e, blocco) }); }
function rimanda(vid) { scriviVoce(vid, { stato: "smistare", mp: null, dove: "" }); }
// le scadenze «entro» di un giorno: quelle ancora da smistare e quelle già in agenda
const scadenze = () => voci().filter(v => v.entro && (v.stato === "smistare" || (v.stato === "smistata" && evDiVoce(v))));
function scadPer(da, a) { const m = new Map(); scadenze().forEach(v => { if (v.entro >= da && v.entro <= a) { if (!m.has(v.entro)) m.set(v.entro, []); m.get(v.entro).push(v); } }); return m; }
// tiene aggiornato il «dove» delle voci quando l'evento si sposta (non entra nell'Annulla)
function aggiornaDove() {
  Dati.senzaRegistro(() => voci().forEach(v => {
    if (v.stato !== "smistata" || !v.mp) return;
    const e = evDiVoce(v); if (!e) return;
    const d = doveTxt(e, e.cat !== v.id);
    if (v.dove !== d) Dati.scrivi("c|voce:" + v.id, { ...Dati.leggi("c|voce:" + v.id), dove: d });
  }));
}

function cattPanel(sheet) {
  const f = pref.cfilt || "tutte", ok = v => f === "tutte" || v.tipo === f, T = oggi();
  const tutte = voci(), da = daSm().filter(ok);
  const lim = new Date(Date.now() - 30 * 864e5).toISOString();
  const sm = tutte.filter(v => v.stato === "smistata" && evDiVoce(v) && (v.cambiata || "") >= lim && ok(v)).sort((x, y) => (y.cambiata || "").localeCompare(x.cambiata || ""));
  const tipi = Object.keys(TIPI).filter(k => tutte.some(v => v.tipo === k && v.stato !== "chiusa"));
  const sc = tutte.filter(v => v.stato === "chiusa" && (v.chiusaIl || v.cambiata || "") >= lim && ok(v)).sort((x, y) => (y.chiusaIl || "").localeCompare(x.chiusaIl || ""));
  const sel = `<select class="cfs" data-cfs aria-label="Mostra solo un tipo">${[["tutte", "Tutte"], ...tipi.map(k => [k, TIPI[k]])].map(([k, l]) => `<option value="${k}"${f === k ? " selected" : ""}>${l}</option>`).join("")}</select>`;
  const item = v => `<div class="ci" data-ci="${v.id}" role="button" tabindex="0" title="${big() ? "Trascinala nel calendario, oppure cliccala" : "Tocca per metterla in agenda"}"><span class="ty">${icoTipo(v.tipo)}</span><span class="cx"><span class="ct">${esc(v.testo)}</span><small>${v.creata ? "scritta " + corto(iso(new Date(v.creata))) : ""}${v.entro ? ` · <b class="${v.entro < T ? "late" : ""}">entro ${corto(v.entro)}</b>` : ""}</small></span><button class="cimod" data-cmod="${v.id}" aria-label="Modifica o scarta" title="Modifica o scarta">${I.dots}</button></div>`;
  const done = v => { const e = evDiVoce(v), st = cSt(v); return `<button class="ci done${st === "late" ? " late" : ""}" data-cev="${e.id}" data-o="${e.d}"><span class="ty">${icoTipo(v.tipo)}</span><span class="cx"><span class="ct">${esc(v.testo)}</span><small>${corto(e.d)}${e.ad ? "" : ", " + h2t(e.a)}${e.cat !== v.id ? ` · in «${esc(e.t)}»` : ""}${st === "late" ? ` · dopo la scadenza (${corto(v.entro)})` : ""}</small></span></button>`; };
  return `<div class="cpan${sheet ? " insheet" : ""}">${sheet ? '<p class="chint">Tieni premuta una voce e trascinala nel calendario.</p>' : ""}<h3>Da smistare <span>${da.length}</span>${sel}</h3>
  ${da.length ? da.map(item).join("") : `<p class="cvuoto">Niente da smistare${f === "tutte" ? "." : " di questo tipo."}</p>`}
  <p class="chint">${big() ? "Trascinale nel calendario (o cliccale)." : "Tocca una cosa per metterla in agenda."}</p>
  <details class="smi"${pref.smOpen ? " open" : ""}><summary>Smistate <span>${sm.length}</span></summary>${sm.length ? sm.map(done).join("") : '<p class="cvuoto">Ancora nessuna.</p>'}</details>
  ${sc.length ? `<details class="smi"><summary>Scartate <span>${sc.length}</span></summary>${sc.map(v => `<button class="ci done scart" data-cmod="${v.id}"><span class="ty">${icoTipo(v.tipo)}</span><span class="cx"><span class="ct">${esc(v.testo)}</span><small>scartata ${v.chiusaIl ? corto(v.chiusaIl.slice(0, 10)) : ""} · tocca per riaprirla</small></span></button>`).join("")}</details>` : ""}
  <button class="lk cnuova" data-cmod="+">${I.plus}Scrivi una cosa nuova</button></div>`;
}
function openCatt() { W = null; ORIG = null; closeTdPop(); ov.innerHTML = `<div class="sh cat-sh" role="dialog" aria-modal="true" aria-label="Da Cattura"><div class="shh"><span></span><b>Da Cattura</b><button class="lk strong" data-act="chiudi">Fatto</button></div>${cattPanel(1)}</div>`; show(); }
// scheda di una voce di Cattura: cambiare testo, tipo, scadenza; scartarla (= «chiusa» in Cattura), riaprirla, eliminarla
let VID = null, VDA = false;
function openVoce(id) {
  const nuova = id === "+", v = nuova ? { testo: "", tipo: null, entro: null, stato: "smistare" } : voceDi(id); if (!v) return;
  VDA = !!ov.querySelector(".cat-sh"); VID = id; W = null; ORIG = null; closeTdPop();
  const tipi = Object.entries(TIPI).map(([k, l]) => `<button class="vtp" data-vtp="${k}" aria-pressed="${v.tipo === k}">${icoTipo(k)}${l}</button>`).join("");
  const azioni = nuova ? "" : v.stato === "chiusa"
    ? `<button class="vbt" data-vact="riapri">Riaprila (di nuovo da smistare)</button>`
    : v.stato === "smistata" ? `<p class="hint">In agenda: ${esc(v.dove || "")}</p><button class="vbt" data-vact="rimanda">Toglila dall'agenda e rimettila da smistare</button>`
    : `<button class="vbt" data-vact="agenda">Mettila in agenda</button><button class="vbt rd" data-vact="scarta">Scarta: non mi interessa più</button>`;
  ov.innerHTML = `<div class="sh voce-sh" role="dialog" aria-modal="true" aria-label="Cosa di Cattura"><div class="shh"><button class="lk" data-vact="indietro">Annulla</button><b>${nuova ? "Cosa nuova" : "Da Cattura"}</b><button class="lk strong" data-vact="salva">Salva</button></div>
    <div class="vbody"><textarea class="vtx" rows="3" placeholder="Cosa ti è venuto in mente?" aria-label="Testo">${esc(v.testo || "")}</textarea>
    <h4>Tipo</h4><div class="vtps">${tipi}</div>
    <h4>Entro</h4><div class="ven"><input type="date" class="vdt" value="${v.entro || ""}" aria-label="Entro quando"><button class="lk" data-vact="noentro">Nessuna scadenza</button></div>
    ${azioni ? `<div class="vazioni">${azioni}</div>` : ""}
    ${nuova ? "" : `<button class="lk rd vdel" data-vact="elimina">Elimina del tutto</button>`}</div></div>`;
  show(); if (nuova) setTimeout(() => ov.querySelector(".vtx")?.focus(), 60);
}
function fineVoce() { VID = null; if (VDA && !big()) openCatt(); else closeSheet(); draw(); }
function azioneVoce(a) {
  const id = VID, box = ov.querySelector(".voce-sh"); if (!box) return;
  if (a === "noentro") { box.querySelector(".vdt").value = ""; return; }
  if (a === "indietro") { fineVoce(); return; }
  const testo = box.querySelector(".vtx").value.trim(), tipo = box.querySelector(".vtp[aria-pressed=true]")?.dataset.vtp || null, entro = box.querySelector(".vdt").value || null;
  const ora = new Date().toISOString();
  if (a === "salva") {
    if (!testo) { toast("Scrivi qualcosa prima di salvare"); return; }
    if (id === "+") Dati.scrivi("c|voce:" + nuovoId(), { testo, tipo, corsia: entro ? "settimana" : "domenica", entro, stato: "smistare", dove: "", creata: ora, cambiata: ora });
    else scriviVoce(id, { testo, tipo, entro, ...(entro ? { corsia: "settimana" } : {}) });
    fineVoce(); toast(id === "+" ? "Aggiunta a Cattura" : "Salvata", true); return;
  }
  if (a === "scarta") { scriviVoce(id, { testo: testo || voceDi(id).testo, stato: "chiusa", chiusaIl: ora }); fineVoce(); toast("Scartata", true); return; }
  if (a === "riapri") { scriviVoce(id, { stato: "smistare", chiusaIl: null }); fineVoce(); toast("Di nuovo da smistare", true); return; }
  if (a === "rimanda") { rimanda(id); fineVoce(); toast("Di nuovo da smistare (l'evento resta in agenda)", true); return; }
  if (a === "elimina") { Dati.scrivi("c|voce:" + id, null); fineVoce(); toast("Eliminata", true); return; }
  if (a === "agenda") { if (testo) scriviVoce(id, { testo, tipo, entro }); VID = null; closeSheet(); setTimeout(() => openFromC(id), 200); }
}
function evDaVoce(v, d, a) { return { ...nuovoW(d, a, a + 1), t: v.testo, k: catPerTipo(v.tipo), cat: v.id, ...(v.entro ? { entro: v.entro } : {}) }; }
function openFromC(id) {
  const v = voceDi(id); if (!v) return;
  const T = oggi(), d = v.entro && v.entro >= T ? v.entro : T;
  openSheet(evDaVoce(v, d, 10));
}
// trascinata nel calendario: diventa subito un evento (un solo «Annulla» toglie tutto)
function mettiInAgenda(vid, d, a) {
  const v = voceDi(vid); if (!v) return;
  const id = nuovoId(), e = { ...evDaVoce(v, d, a), creato: new Date().toISOString() };
  Dati.scrivi("ev:" + id, pulito(e)); smista(vid, { ...e, id });
  draw(); toast(`Messa in agenda: ${corto(d)}, ${h2t(a)}${v.entro && d > v.entro ? " · dopo la scadenza" : ""}`, true);
}
function mettiNelBlocco(vid, id) {
  const v = voceDi(vid), e = evDi(id); if (!v || !e) return;
  Dati.scrivi("ev:" + id, { ...Dati.leggi("ev:" + id), todo: [...(e.todo || []), { t: v.testo, ok: 0, cid: vid }] });
  smista(vid, e, true);
  draw(); toast(`Aggiunta a «${e.t}»`, true);
}
function flagBtn(L, d, wide) {
  if (!L?.length) return "";
  if (L.length === 1) {
    const v = L[0], st = cSt(v), e = evDiVoce(v);
    return `<button class="flag ${st}${wide ? "" : " ico"}" data-fl="${v.id}" title="Scadenza: ${esc(v.testo)}${st === "open" ? " · da mettere in agenda" : " · in agenda " + corto(e.d)}">${wide ? `<span class="ft">${BAND} ${esc(v.testo)}</span>` : BAND}</button>`;
  }
  const open = L.some(v => cSt(v) === "open");
  return `<button class="flag ${open ? "open" : "ok"}${wide ? "" : " ico"}" data-flg="${d}" title="${L.length} scadenze: ${L.map(v => esc(v.testo)).join(", ")}">${wide ? `<span class="ft">${BAND} ${L.length} scadenze</span>` : `${BAND}<small>${L.length}</small>`}</button>`;
}
function askFlg(d) {
  const L = scadenze().filter(v => v.entro === d);
  document.querySelector(".ask")?.remove(); PEND = { cb: () => { } };
  const box = document.createElement("div"); box.className = "ask";
  box.innerHTML = `<div role="dialog" aria-modal="true" class="flbox"><b class="flt">Scadenze di ${nomeGiorno(d)}</b>${L.map(v => { const st = cSt(v), e = evDiVoce(v); return `<button class="flrow ${st}" data-fl="${v.id}"><span>${icoTipo(v.tipo)}${esc(v.testo)}</span><small>${st === "open" ? "da mettere in agenda" : "in agenda " + corto(e.d) + (e.ad ? "" : ", " + h2t(e.a))}</small></button>`; }).join("")}<button data-scope="no">Chiudi</button></div>`;
  document.body.appendChild(box);
}
function apriBandierina(vid) {
  const v = voceDi(vid); if (!v) return;
  const e = evDiVoce(v);
  if (!e) { openFromC(vid); return; }
  if (vista === "mese" || vista === "anno") vista = "sett";
  vaiA(e.d); const ev = istDi(e.id, e.d); if (ev) openSheet(ev);
}
function askCatt(cb) {
  document.querySelector(".ask")?.remove(); PEND = { cb };
  const box = document.createElement("div"); box.className = "ask";
  box.innerHTML = `<div role="dialog" aria-modal="true"><b>Questo evento viene da Cattura</b><button data-scope="back">Rimanda in Cattura</button><button data-scope="del">Elimina del tutto</button><button data-scope="no">Annulla</button></div>`;
  document.body.appendChild(box);
}

/* trascinare una voce nel calendario (Mac: clic e trascina · iPhone: tieni premuto, la finestra si fa da parte) */
let CD = null, cdT = null;
function cdOn() {
  CD.on = true; const v = voceDi(CD.id);
  const p = document.createElement("div"); p.className = "cdrag"; p.textContent = v?.testo || ""; document.body.appendChild(p); CD.p = p;
  document.body.classList.add("cdragging"); if (CD.inOv) ov.classList.add("peek");
}
function cdMove(X, Y) {
  CD.p.style.left = X + (CD.touch ? -40 : 12) + "px"; CD.p.style.top = Y + (CD.touch ? -48 : 10) + "px";
  const els = document.elementsFromPoint(X, Y), col = els.find(n => n.classList?.contains("col")), mc = els.find(n => n.classList?.contains("mc"));
  const blk = els.find(n => n.classList?.contains("todo") && n.classList.contains("ev") && !n.classList.contains("ghost"));
  root.querySelectorAll(".mc.drop").forEach(n => n !== mc && n.classList.remove("drop"));
  root.querySelectorAll(".ev.tdrop").forEach(n => n !== blk && n.classList.remove("tdrop"));
  CD.col = null; CD.mc = null; CD.blk = null;
  if (blk) { blk.classList.add("tdrop"); CD.blk = blk.dataset.id; CD.g?.remove(); CD.g = null; return; }
  if (col) {
    const r = col.getBoundingClientRect(), a = Math.max(0, Math.min(23, Math.floor((H0 + (Y - r.top) / HH()) * 4) / 4));
    if (!CD.g || CD.g.parentElement !== col) { CD.g?.remove(); CD.g = mkGhost(col); }
    ghostSet(CD.g, a, a + 1); CD.g.querySelector(".tt").textContent = CD.p.textContent; CD.col = col; CD.a = a;
    const g = root.querySelector(".grid"), gr = g.getBoundingClientRect();
    if (Y < gr.top + 30) g.scrollTop -= 8; else if (Y > gr.bottom - 30) g.scrollTop += 8;
    return;
  }
  CD.g?.remove(); CD.g = null;
  if (mc) { mc.classList.add("drop"); CD.mc = mc; }
}
function cdEnd() {
  const x = CD; CD = null; if (!x?.on) return;
  x.p.remove(); x.g?.remove(); document.body.classList.remove("cdragging");
  root.querySelectorAll(".mc.drop").forEach(n => n.classList.remove("drop"));
  root.querySelectorAll(".ev.tdrop").forEach(n => n.classList.remove("tdrop"));
  ferma();
  const dove = x.blk || x.col || x.mc;
  if (x.inOv) { if (dove) closeSheet(); else ov.classList.remove("peek"); }
  if (x.blk) { mettiNelBlocco(x.id, x.blk); return; }
  if (x.col) { mettiInAgenda(x.id, x.col.dataset.d, x.a); return; }
  if (x.mc) mettiInAgenda(x.id, x.mc.dataset.date, 10);
}
function cdAnnulla() {
  if (!CD) return;
  if (CD.on) { CD.p?.remove(); CD.g?.remove(); document.body.classList.remove("cdragging"); ov.classList.remove("peek"); }
  CD = null;
}
document.addEventListener("mousedown", e => {
  const it = e.target.closest(".ci[data-ci]"); if (!it || e.button !== 0 || e.target.closest("[data-cmod]")) return;
  e.preventDefault(); CD = { id: it.dataset.ci, x0: e.clientX, y0: e.clientY, on: false, inOv: !!it.closest("#ov") };
});
addEventListener("mousemove", e => {
  if (!CD || CD.touch) return;
  if (!CD.on) { if (Math.hypot(e.clientX - CD.x0, e.clientY - CD.y0) < 6) return; cdOn(); }
  cdMove(e.clientX, e.clientY);
});
addEventListener("mouseup", () => { if (CD && !CD.touch) { if (CD.on) cdEnd(); else CD = null; } });
document.addEventListener("touchstart", e => {
  const it = e.target.closest(".ci[data-ci]"); if (!it || e.touches.length > 1 || e.target.closest("[data-cmod]")) return;
  const tc = e.touches[0]; CD = { id: it.dataset.ci, x0: tc.clientX, y0: tc.clientY, on: false, inOv: !!it.closest("#ov"), touch: true };
  it.classList.add("press");
  cdT = setTimeout(() => { if (!CD) return; it.classList.remove("press"); cdOn(); navigator.vibrate?.(15); cdMove(CD.x0, CD.y0); }, 320);
}, { passive: true });
document.addEventListener("touchmove", e => {
  if (!CD || !CD.touch) return;
  const tc = e.touches[0];
  if (!CD.on) { if (Math.hypot(tc.clientX - CD.x0, tc.clientY - CD.y0) > 8) { clearTimeout(cdT); document.querySelector(".ci.press")?.classList.remove("press"); CD = null; } return; }
  e.preventDefault(); cdMove(tc.clientX, tc.clientY);
}, { passive: false });
document.addEventListener("touchend", e => {
  clearTimeout(cdT); document.querySelector(".ci.press")?.classList.remove("press");
  if (!CD || !CD.touch) return;
  if (CD.on) { e.preventDefault(); cdEnd(); } else CD = null;
});
document.addEventListener("touchcancel", () => { clearTimeout(cdT); if (CD?.touch) cdAnnulla(); });
document.addEventListener("change", e => {
  const s = e.target.closest?.("[data-cfs]"); if (!s) return;
  pref.cfilt = s.value; salvaPref();
  if (!ov.hidden && ov.querySelector(".cat-sh")) openCatt(); else draw();
});

/* =========================================================
   IMPORTAZIONE UNA TANTUM DA GOOGLE CALENDAR (pezzo 10)
   Google Calendar → Impostazioni → Importa ed esporta → Esporta: arriva uno .zip con un file .ics per calendario.
   Qui scelgo i file .ics: prendo gli eventi futuri e quelli che si ripetono ancora, con le loro regole
   (mai copie), le eccezioni, le notifiche e la descrizione. gid = l'UID di Google: reimportando, niente doppioni.
   ========================================================= */
const BD = { MO: 0, TU: 1, WE: 2, TH: 3, FR: 4, SA: 5, SU: 6 };
const icsTesto = v => decodifica(String(v || "").replace(/\\n/gi, "\n").replace(/\\([,;\\])/g, "$1")).trim();
function leggiICS(testo) {
  const righe = testo.replace(/\r?\n[ \t]/g, "").split(/\r?\n/), out = [];
  let cur = null, sotto = 0;
  for (const l of righe) {
    if (l === "BEGIN:VEVENT") { cur = { EXDATE: [], ALARM: [] }; sotto = 0; continue; }
    if (l === "END:VEVENT") { if (cur) out.push(cur); cur = null; continue; }
    if (!cur) continue;
    if (l.startsWith("BEGIN:")) { sotto++; continue; }
    if (l.startsWith("END:")) { sotto--; continue; }
    const i = l.indexOf(":"); if (i < 0) continue;
    const [nome, ...par] = l.slice(0, i).split(";"), v = l.slice(i + 1);
    const P = Object.fromEntries(par.map(p => { const j = p.indexOf("="); return [p.slice(0, j), p.slice(j + 1)]; }));
    if (sotto) { if (nome === "TRIGGER") cur.ALARM.push(v); continue; }
    if (nome === "EXDATE") v.split(",").forEach(x => cur.EXDATE.push({ v: x, P }));
    else cur[nome] = { v, P };
  }
  return out;
}
function dataICS(x) {
  const v = x.v;
  if (x.P?.VALUE === "DATE" || /^\d{8}$/.test(v)) return { d: `${v.slice(0, 4)}-${v.slice(4, 6)}-${v.slice(6, 8)}`, h: 0, ad: true };
  const m = v.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})?(Z?)$/); if (!m) return null;
  const D = m[7] ? new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5])) : new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5]);
  return { d: iso(D), h: D.getHours() + D.getMinutes() / 60, ad: false };
}
const durataICS = s => { const m = String(s).match(/P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?/); return m ? ((+m[1] || 0) * 7 * 24 + (+m[2] || 0) * 24 + (+m[3] || 0) + (+m[4] || 0) / 60) : 1; };
const minutiAvviso = s => { const m = String(s).match(/^-?P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?/); return m && !String(s).startsWith("P") ? (+m[1] || 0) * 10080 + (+m[2] || 0) * 1440 + (+m[3] || 0) * 60 + (+m[4] || 0) : null; };
function rrICS(s, d) {
  const R = Object.fromEntries(s.split(";").map(p => p.split("="))), n = +R.INTERVAL || 1, rr = NORR();
  let esatta = true;
  if (R.FREQ === "DAILY") { if (n === 1) rr.f = "day"; else Object.assign(rr, { f: "custom", u: "day", n }); }
  else if (R.FREQ === "WEEKLY") {
    const days = (R.BYDAY || "").split(",").filter(Boolean).map(x => BD[x.slice(-2)]).filter(x => x != null);
    if (n === 1 && days.length === 5 && [0, 1, 2, 3, 4].every(k => days.includes(k))) rr.f = "weekday";
    else if (n === 1 && (!days.length || (days.length === 1 && days[0] === dow(d)))) rr.f = "week";
    else Object.assign(rr, { f: "custom", u: "week", n, days: days.length ? [...new Set(days)].sort() : [dow(d)] });
  } else if (R.FREQ === "MONTHLY") { if (R.BYDAY || R.BYSETPOS) esatta = false; if (n === 1) rr.f = "month"; else Object.assign(rr, { f: "custom", u: "month", n }); }
  else if (R.FREQ === "YEARLY") { if (n === 1) rr.f = "year"; else Object.assign(rr, { f: "custom", u: "year", n }); }
  else return { rr: NORR(), esatta: false };
  if (R.COUNT) Object.assign(rr, { end: "count", count: +R.COUNT });
  else if (R.UNTIL) { const u = dataICS({ v: R.UNTIL, P: {} }); if (u) Object.assign(rr, { end: "date", until: u.d }); }
  return { rr, esatta };
}
/* da un file .ics agli eventi di Master Plan (senza ancora salvarli) */
function preparaICS(testo) {
  const vv = leggiICS(testo), T = oggi(), gia = new Set(evTutti().map(e => e.gid).filter(Boolean));
  const ripetuti = new Map(), out = []; let vecchi = 0, doppi = 0, approssimati = 0, annullati = 0;
  const base = v => {
    const s = v.DTSTART && dataICS(v.DTSTART); if (!s) return null;
    const e = { t: icsTesto(v.SUMMARY?.v) || "(senza titolo)", d: s.d, ad: s.ad ? 1 : 0, a: s.ad ? 9 : s.h, b: 0, ty: "ev", st: 0, inc: v.STATUS?.v === "TENTATIVE" ? 1 : 0, cy: [], rr: NORR(), notif: [], luogo: "", tm: "auto", tr: 0, lomb: 0, esci: 0 };
    const fine = v.DTEND && dataICS(v.DTEND);
    if (s.ad) { e.de = fine ? add(fine.d, -1) : s.d; if (e.de < e.d) e.de = e.d; e.b = 10; }
    else { const h = fine ? diffG(s.d, fine.d) * 24 + fine.h - s.h : durataICS(v.DURATION?.v || "PT1H"); e.b = e.a + Math.min(24, Math.max(.25, h)); }
    const note = [icsTesto(v.LOCATION?.v), icsTesto(v.DESCRIPTION?.v)].filter(Boolean).join("\n\n");
    if (note) e.note = esc(note.replace(/<[^>]+>/g, " ")).replace(/\n/g, "<br>");
    e.notif = [...new Set(v.ALARM.map(minutiAvviso).filter(m => m != null && m >= -1440))];
    return e;
  };
  // prima le ripetizioni (servono per le eccezioni), poi il resto
  for (const v of vv) {
    if (!v.RRULE || v["RECURRENCE-ID"]) continue;
    const e = base(v); if (!e) continue;
    const { rr, esatta } = rrICS(v.RRULE.v, e.d); e.rr = rr; if (!esatta) approssimati++;
    e.ex = v.EXDATE.map(x => dataICS(x)?.d).filter(Boolean);
    e.gid = v.UID?.v;
    ripetuti.set(e.gid, e);
  }
  for (const v of vv) {
    const rid = v["RECURRENCE-ID"];
    if (rid) {   // una sola volta cambiata (o tolta) di un evento che si ripete
      const m = ripetuti.get(v.UID?.v), dr = dataICS(rid)?.d;
      if (m && dr) m.ex = [...new Set([...(m.ex || []), dr])];
      if (v.STATUS?.v === "CANCELLED") { annullati++; continue; }
      const e = base(v); if (!e) continue;
      e.gid = `${v.UID?.v}@${rid.v}`;
      if ((e.de || e.d) < T) { vecchi++; continue; }
      if (gia.has(e.gid)) { doppi++; continue; }
      out.push(e); continue;
    }
    if (v.RRULE) continue;
    if (v.STATUS?.v === "CANCELLED") { annullati++; continue; }
    const e = base(v); if (!e) continue;
    e.gid = v.UID?.v;
    if ((e.de || e.d) < T) { vecchi++; continue; }
    if (gia.has(e.gid)) { doppi++; continue; }
    out.push(e);
  }
  for (const e of ripetuti.values()) {
    if (!occ(e, add(T, -durata(e)), add(T, 3660)).length) { vecchi++; continue; }
    if (gia.has(e.gid)) { doppi++; continue; }
    out.push(e);
  }
  return { eventi: out, vecchi, doppi, approssimati, annullati };
}
let IMPO = [];   // [{ nome, eventi, vecchi, doppi, approssimati, annullati, k }]
async function scegliICS(files) {
  IMPO = [];
  for (const f of files) {
    try { IMPO.push({ nome: f.name.replace(/\.ics$/i, "").replace(/_/g, " "), ...preparaICS(await f.text()), k: "" }); }
    catch (err) { IMPO.push({ nome: f.name, eventi: [], errore: err.message }); }
  }
  openImport();
}
function openImport() {
  W = null; ORIG = null;
  const tot = IMPO.reduce((s, x) => s + x.eventi.length, 0);
  const file = IMPO.map((x, i) => `<div class="imf"><b>${esc(x.nome)}</b>${x.errore ? `<p class="hint warn">Non riesco a leggerlo: ${esc(x.errore)}</p>` : `
    <p class="hint" style="margin:2px 0 6px">${x.eventi.length} da importare (${x.eventi.filter(rip).length} che si ripetono)${x.vecchi ? ` · ${x.vecchi} passati, saltati` : ""}${x.doppi ? ` · ${x.doppi} già importati` : ""}${x.approssimati ? ` · ${x.approssimati} ripetizioni approssimate (es. «il secondo lunedì del mese» diventa «ogni mese lo stesso giorno»)` : ""}</p>
    ${x.eventi.length ? `<div class="chips"><button class="chip" style="${cv("")}" data-impk="${i}:-" aria-pressed="${!x.k}"><span class="dot"></span>Nessuna</button>${cats().map(c => `<button class="chip" style="${cv(c.id)}" data-impk="${i}:${c.id}" aria-pressed="${x.k === c.id}"><span class="dot"></span>${esc(c.n)}</button>`).join("")}</div>` : ""}`}</div>`).join("");
  ov.innerHTML = `<div class="sh imp-sh" role="dialog" aria-modal="true" aria-label="Importa da Google Calendar"><div class="shh"><button class="lk" data-act="menu">Indietro</button><b>Importa</b><span></span></div>
  ${file || '<p class="hint">Nessun file.</p>'}
  <p class="hint">Scegli la categoria (il colore) di ogni calendario. Gli eventi passati restano su Google.</p>
  ${tot ? `<button class="btnw conf" data-act="importa">Importa ${tot} ${tot === 1 ? "evento" : "eventi"}</button>` : ""}</div>`;
  show();
}
function importa() {
  let n = 0; const ora = new Date().toISOString();
  IMPO.forEach(x => x.eventi.forEach(e => { Dati.scrivi("ev:" + nuovoId() + n, pulito({ ...e, k: x.k, creato: ora })); n++; }));
  IMPO = []; closeSheet(); draw();
  toast(`Importati ${n} eventi da Google Calendar`, true);
}
/* =========================================================
   MENU DEL TASTO DESTRO (Mac) — come nella bozza approvata.
   Modifica, Duplica, Da confermare, Importante, Vincent Lombardi Time, categoria, Elimina.
   Ogni scelta si annulla con ⌘Z; per un evento che si ripete chiede Questo / Successivi / Tutti.
   ========================================================= */
function closeCtx() { document.querySelector(".ctx")?.remove(); }
function openCtx(id, o, x, y) {
  closeCtx(); closeTdPop();
  const e = istDi(id, o); if (!e) return;
  const m = document.createElement("div");
  m.className = "ctx"; m.setAttribute("role", "menu"); m.dataset.id = id; m.dataset.o = o;
  m.innerHTML = `<button role="menuitem" data-cx="edit">Modifica…</button><button role="menuitem" data-cx="dup">Duplica</button><button role="menuitem" data-cx="copia">Copia <kbd>⌘C</kbd></button><hr>
  <button role="menuitem" data-cx="inc">${e.inc ? "Confermato" : "Da confermare"}</button>
  <button role="menuitem" data-cx="st">${e.st ? "Non più importante" : "Importante"} ${I.star}</button>
  ${e.ad ? "" : `<button role="menuitem" data-cx="lomb">${e.lomb ? "Spegni" : "Accendi"} Vincent Lombardi Time</button>`}<hr>
  <div class="cxc" role="group" aria-label="Categoria"><button data-cxk="-" style="background:${catDi("").c}" title="Senza categoria" aria-label="Senza categoria" aria-pressed="${!e.k}"></button>${cats().filter(c => !c.off || c.id === e.k).map(c => `<button data-cxk="${c.id}" style="background:${c.c}" title="${esc(c.n)}" aria-label="${esc(c.n)}" aria-pressed="${e.k === c.id}"></button>`).join("")}</div><hr>
  <button role="menuitem" data-cx="del" class="rd">Elimina</button>`;
  document.body.appendChild(m);
  // larghezza fissata PRIMA di spostarlo: vicino al bordo destro il browser lo restringeva, i colori andavano a capo e il menu usciva in basso
  m.style.width = m.offsetWidth + "px"; m.style.maxHeight = (innerHeight - 16) + "px"; m.style.overflowY = "auto";
  const r = { width: m.offsetWidth, height: m.offsetHeight };
  m.style.left = Math.max(8, Math.min(x, innerWidth - r.width - 8)) + "px";
  m.style.top = Math.max(8, Math.min(y, innerHeight - r.height - 8)) + "px";
}
/* =========================================================
   COPIA E INCOLLA: copio un evento (menu destro, ⌘C, pulsante nella scheda) e lo incollo dove tocco
   un punto vuoto del calendario (o ⌘V dove sta il mouse). La striscia in basso dice cosa c'è copiato.
   ========================================================= */
let APP = null, HOVER = null, HOVEV = null;
function copiaEv(id, o) {
  const e = istDi(id, o), v = clone(Dati.leggi("ev:" + id)); if (!e || !v) return;
  const { id: _i, ...inst } = e;
  const c = pulito({ ...v, ...inst, rr: NORR(), done: 0, fatti: [], tdOk: {}, todo: (e.todo || []).map(t => ({ t: t.t, ok: 0 })) });
  ["cestino", "cat", "entro", "ex", "fino", "gid", "creato"].forEach(k => delete c[k]);
  if (c.todo) c.todo.forEach(t => delete t.cid);
  APP = { c, giorni: e.ad ? diffG(e.d, e.de || e.d) : 0 };
  mostraIncolla();
}
function incolla(d, a) {
  if (!APP) return;
  const c = clone(APP.c); c.d = d; c.creato = new Date().toISOString();
  if (c.ad) c.de = add(d, APP.giorni);
  else { const dur = c.b - c.a; c.a = Math.max(0, Math.min(24 - .25, a)); c.b = c.a + dur; c.de = d; }
  Dati.scrivi("ev:" + nuovoId(), c); draw(); toast(`Incollato «${esc(c.t)}»`, true);
}
function mostraIncolla() {
  document.querySelector(".incb")?.remove(); if (!APP) return;
  const b = document.createElement("div"); b.className = "incb"; b.setAttribute("role", "status");
  b.innerHTML = `<span><b>«${esc(APP.c.t)}»</b> copiato · ${big() ? "clic su un punto vuoto (o ⌘V) per incollarlo" : "tocca un punto vuoto per incollarlo"}</span><button type="button" data-act="fineinc" aria-label="Basta incollare">${I.x}</button>`;
  document.body.appendChild(b);
}
function fineIncolla() { APP = null; document.querySelector(".incb")?.remove(); }
document.addEventListener("click", e => { if (e.target.closest?.('[data-act="fineinc"]')) { e.stopPropagation(); fineIncolla(); } }, true);
root.addEventListener("mousemove", e => {
  const col = e.target.closest?.(".col[data-d]"), ev = e.target.closest?.(".ev:not(.ghost),.bar");
  HOVEV = ev ? { id: ev.dataset.id || ev.dataset.ad, o: ev.dataset.o } : null;
  if (col) { const y = e.clientY - col.getBoundingClientRect().top; HOVER = { d: col.dataset.d, a: Math.min(H1 - 1, Math.floor((H0 + y / HH()) * 4) / 4) }; }
  else { const c = e.target.closest?.("[data-dnew],[data-d]"); HOVER = c && !e.target.closest(".col") ? { d: c.dataset.dnew || c.dataset.d, a: 9 } : null; }
});
root.addEventListener("mouseleave", () => { HOVER = null; HOVEV = null; });
function ctxAct(m, act, k) {
  const id = m.dataset.id, o = m.dataset.o; closeCtx(); if (k === "-") k = "";
  const e = istDi(id, o); if (!e) return;
  if (act === "edit") { openSheet(e); return; }
  if (act === "del") { elimina(id, o); return; }
  if (act === "copia") { copiaEv(id, o); return; }
  if (act === "dup") {
    const v = clone(Dati.leggi("ev:" + id)); if (!v) return;
    const { id: _i, ...inst } = e;
    const copia = pulito({ ...v, ...inst, d: o, ...(e.ad ? { de: add(o, diffG(e.d, e.de || e.d)) } : {}), rr: NORR(), creato: new Date().toISOString(), done: 0, fatti: [], tdOk: {}, todo: (e.todo || []).map(t => ({ t: t.t, ok: 0 })) });
    delete copia.cestino; delete copia.cat; delete copia.entro; delete copia.ex; delete copia.fino; delete copia.gid;
    if (copia.todo) copia.todo.forEach(t => delete t.cid);
    Dati.scrivi("ev:" + nuovoId(), copia); draw(); toast("Duplicato", true); return;
  }
  const campo = k != null ? "k" : act, nuovo = k != null ? k : (e[act] ? 0 : 1);
  if (campo === "k" && (e.k || "") === k) return;
  const msg = k != null ? (k ? `Categoria: ${catDi(k).n}` : "Senza categoria") : { inc: nuovo ? "Segnato da confermare" : "Confermato", st: nuovo ? "Segnato importante" : "Non più importante", lomb: nuovo ? "Vincent Lombardi Time acceso" : "Vincent Lombardi Time spento" }[act];
  const v = Dati.leggi("ev:" + id);
  if (!rip(v)) { Dati.scrivi("ev:" + id, { ...v, [campo]: nuovo }); draw(); toast(msg, true); return; }
  const { id: _i, ...inst } = e;
  askScope("Cambiare un evento che si ripete", sc => { applicaScope(id, o, { ...inst, d: o, [campo]: nuovo }, sc); draw(); toast(msg, true); });
}
// tasto destro su una voce di Cattura: la sua scheda (modifica / scarta)
document.addEventListener("contextmenu", e => { const c = e.target.closest?.(".ci[data-ci]"); if (c) { e.preventDefault(); e.stopImmediatePropagation(); openVoce(c.dataset.ci); } }, true);
document.addEventListener("contextmenu", e => {
  if (!attiva || !ov.hidden) return;
  const el = e.target.closest("#root .ev:not(.ghost), #root .bar"); if (!el) return;
  e.preventDefault();
  openCtx(el.dataset.id || el.dataset.ad, el.dataset.o, e.clientX, e.clientY);
});
addEventListener("blur", closeCtx);
addEventListener("resize", closeCtx);
document.addEventListener("scroll", closeCtx, true);

/* =========================================================
   LA CARTA DEL GIORNO (Mac/iPad, in cima al pannello) — regola 4e.
   Le foto stanno in uno spazio PRIVATO di Supabase (bucket "masterplan", cartella dell'utente):
   le vede solo chi è entrato. Il cassetto "carte" = [{ id, f (percorso), pa, pb, pos top|mid|low }].
   Ogni ora una diversa (con animazione «entra»); un tocco = la prossima (pref.cartaOff). Frase facoltativa sopra la foto.
   ========================================================= */
const BUCKET = "masterplan";
const carte = () => Dati.leggi("carte") || [];
const URLC = new Map();        // percorso → indirizzo firmato (o, in prova, la foto in memoria)
let chiedoUrl = false, cartaEd = null;
function urlCarta(c) {
  const u = URLC.get(c.f); if (u) return u;
  if (!Dati.PROVA && !chiedoUrl) caricaUrl();
  return null;
}
async function caricaUrl() {
  const mancano = carte().map(c => c.f).filter(f => !URLC.has(f)); if (!mancano.length) return;
  chiedoUrl = true;
  try {
    const { data } = await Dati.sb.storage.from(BUCKET).createSignedUrls(mancano, 60 * 60 * 24 * 7);
    (data || []).forEach(x => x.signedUrl && URLC.set(x.path, x.signedUrl));
  } catch (err) { console.warn(err); }
  chiedoUrl = false; draw(); if (!ov.hidden && document.querySelector(".cgr")) openMenu();
}
// inquadratura: px/py = il punto della foto da tenere al centro (0-100), z = ingrandimento (1-2.5)
// «intera»: la foto si vede tutta, centrata, e lo spazio che avanza prende il colore dei suoi bordi (niente ritagli)
const inq = c => { if (c.intera) return `object-fit:contain;object-position:50% 50%;transform:none;background:${c.bg || "#fff"}`; const x = c.px ?? 50, y = c.py ?? 50, z = c.z || 1; return `object-position:${x}% ${y}%;transform-origin:${x}% ${y}%;transform:scale(${z})`; };
let ULTIMA_CARTA = null;
// ogni mezzo minuto controllo se è scattata l'ora: se la carta è cambiata rifaccio solo il poster
setInterval(() => {
  const c = cartaDiOggi(), p = document.querySelector("#root .poster[data-carta]");
  if (c && p && c.id !== ULTIMA_CARTA) p.outerHTML = cartaHtml();
}, 30000);
// le carte girano a MAZZO: ordine casuale, nessuna si ripete finché non sono uscite tutte; poi si rimescola.
// Il mescolamento dipende solo dal numero del mazzo, così Mac e iPhone mostrano la stessa carta nella stessa ora.
function mescola(ids, seme) {
  let x = (seme * 2654435761 + 12345) >>> 0; const r = () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296);
  const a = [...ids]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a;
}
function mazzo(n, ids) { const m = mescola(ids, n); if (ids.length > 1 && n > 0) { const prima = mescola(ids, n - 1); if (m[0] === prima[prima.length - 1]) [m[0], m[1]] = [m[1], m[0]]; } return m; }
function cartaDiOggi() {
  const L = carte(); if (!L.length) return null;
  const fissa = imp().cartaFissa && L.find(c => c.id === imp().cartaFissa); if (fissa) return fissa;
  const k = Math.floor(Date.now() / 36e5) + (pref.cartaOff || 0), N = L.length;   // una carta diversa ogni ora
  const ids = L.map(c => c.id).sort(), n = Math.floor(k / N), id = mazzo(n, ids)[((k % N) + N) % N];
  return L.find(c => c.id === id) || L[0];
}
function cartaHtml() {
  const c = cartaDiOggi(); if (!c) return "";
  const u = urlCarta(c);
  const frase = c.pb || c.pa ? `<figcaption class="p-${c.pos || "top"}">${c.pa ? `<span class="pa">${esc(c.pa)}</span>` : ""}${c.pb ? `<span class="pb">${esc(c.pb)}</span>` : ""}</figcaption>` : "";
  const entra = ULTIMA_CARTA && ULTIMA_CARTA !== c.id; ULTIMA_CARTA = c.id;
  return `<figure class="poster${u ? "" : " vuota"}${entra ? " entra" : ""}" data-carta="${c.id}" role="button" tabindex="0" aria-label="La carta di oggi: tocca per la prossima${big() ? ", tasto destro per sistemarla" : ""}">${u ? `<img src="${u}" alt="" style="${inq(c)}">` : ""}${frase}</figure>`;
}
// la foto viene rimpicciolita sul dispositivo (lato lungo 1100 px) prima di partire: meno spazio, carica prima
// sfondo per la foto «intera»: sopra il colore del suo bordo alto, sotto quello del bordo basso
function sfondoCarta(g, W, H) {
  const media = (x, y, w, h) => { const d = g.getImageData(x, y, w, h).data; let r = 0, gg = 0, b = 0, n = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++; } return `rgb(${Math.round(r / n)},${Math.round(gg / n)},${Math.round(b / n)})`; };
  const su = media(0, 0, W, 4), giu = media(0, H - 4, W, 4);
  return su === giu ? su : `linear-gradient(${su} 50%,${giu} 50%)`;
}
async function rimpicciolisci(file) {
  const img = await createImageBitmap(file);
  const k = Math.min(1, 1400 / Math.max(img.width, img.height));
  const cv_ = document.createElement("canvas"); cv_.width = Math.round(img.width * k); cv_.height = Math.round(img.height * k);
  const g = cv_.getContext("2d"); g.drawImage(img, 0, 0, cv_.width, cv_.height);
  // colore dei bordi (media di una cornice di 4 px): fa da sfondo quando la foto non è verticale come il poster
  const W = cv_.width, H = cv_.height, bg = sfondoCarta(g, W, H), intera = Math.abs(W / H - .8) > .08;
  const blob = await new Promise(f => cv_.toBlob(f, "image/jpeg", .9));
  return Object.assign(blob, { bg, intera });
}
async function aggiungiCarte(files) {
  const L = [...files].filter(f => f.type.startsWith("image/")); if (!L.length) return;
  const uid = Dati.chiSei()?.id || "prova", nuove = [];
  toast(`Carico ${L.length} ${L.length === 1 ? "foto" : "foto"}…`);
  for (const f of L) {
    try {
      const id = nuovoId(), blob = await rimpicciolisci(f), path = `${uid}/carte/${id}.jpg`;
      if (Dati.PROVA) URLC.set(path, URL.createObjectURL(blob));
      else { const { error } = await Dati.sb.storage.from(BUCKET).upload(path, blob, { contentType: "image/jpeg", upsert: true }); if (error) throw error; }
      nuove.push({ id, f: path, pa: "", pb: "", pos: "top", ...(blob.intera ? { intera: 1, bg: blob.bg } : {}) });
    } catch (err) { console.warn(err); toast("Una foto non è partita: " + (err.message || err)); }
  }
  if (!nuove.length) return;
  Dati.scrivi("carte", [...carte(), ...nuove]);
  toast(`${nuove.length} ${nuove.length === 1 ? "carta aggiunta" : "carte aggiunte"}`, true);
  draw(); openMenu(); if (!Dati.PROVA) caricaUrl();
}
// trascinare la foto dentro il poster (dito o mouse): si scrive una volta sola, quando lasci (un solo «Annulla»)
let CF = null;
document.addEventListener("pointerdown", e => {
  const f = e.target.closest("[data-cfr]"); if (!f) return;
  const c = carte().find(x => x.id === f.dataset.cfr), img = f.querySelector("img"); if (!c || !img) return;
  e.preventDefault(); f.setPointerCapture?.(e.pointerId);
  CF = { id: c.id, f, img, x0: e.clientX, y0: e.clientY, px: c.px ?? 50, py: c.py ?? 50, z: c.z || 1, w: f.clientWidth, h: f.clientHeight };
  f.classList.add("mv");
});
document.addEventListener("pointermove", e => {
  if (!CF) return;
  // più la foto è ingrandita, più piano si sposta: così si controlla bene anche da vicino
  const k = 120 / CF.z, cl = v => Math.max(0, Math.min(100, v));
  CF.nx = cl(CF.px - (e.clientX - CF.x0) / CF.w * k); CF.ny = cl(CF.py - (e.clientY - CF.y0) / CF.h * k);
  CF.img.style.cssText = inq({ px: CF.nx, py: CF.ny, z: CF.z });
});
const cfFine = () => {
  if (!CF) return; const c = CF; CF = null; c.f.classList.remove("mv");
  if (c.nx == null) return;
  Dati.scrivi("carte", carte().map(x => x.id === c.id ? { ...x, px: Math.round(c.nx * 10) / 10, py: Math.round(c.ny * 10) / 10 } : x)); draw();
  document.querySelectorAll(`.cgi[data-cgi="${c.id}"] img`).forEach(i => i.style.cssText = inq({ px: c.nx, py: c.ny, z: c.z }));
};
document.addEventListener("pointerup", cfFine);
document.addEventListener("pointercancel", cfFine);
document.addEventListener("input", e => {
  const r = e.target.closest?.("[data-cz]"); if (!r) return;
  const c = carte().find(x => x.id === r.dataset.cz), img = document.querySelector(`[data-cfr="${r.dataset.cz}"] img`);
  if (c && img) img.style.cssText = inq({ ...c, z: r.value / 100 });
});
// sul Mac: tasto destro sulla carta del pannello = apri la sua inquadratura
document.addEventListener("contextmenu", e => {
  const p = e.target.closest("#root [data-carta]"); if (!p || !attiva) return;
  e.preventDefault(); cartaEd = p.dataset.carta; openMenu();
  requestAnimationFrame(() => { const x = ov.querySelector(".ced"); x?.scrollIntoView({ block: "center" }); });
});
function togliCarta(id) {
  const c = carte().find(x => x.id === id); if (!c) return;
  // la foto resta nello spazio privato: così «Annulla» la rimette com'era
  Dati.scrivi("carte", carte().filter(x => x.id !== id)); cartaEd = null;
  toast("Carta tolta", true); draw(); openMenu();
}
function cambiaCarta(id, campo, val) { Dati.scrivi("carte", carte().map(x => x.id === id ? { ...x, [campo]: val } : x)); draw(); }
function carteHtml() {
  const L = carte(), ed = L.find(c => c.id === cartaEd);
  return `<div class="fld"><span class="lb">La carta del giorno · ${L.length} ${L.length === 1 ? "carta" : "carte"}</span>
  <p class="hint" style="margin:0 0 8px">${big() ? "In cima al pannello a sinistra" : "Sul Mac e sull'iPad, in cima al pannello"}: ogni giorno una diversa, un tocco per la prossima. Le foto restano private (le vedi solo tu). Tocca una carta per aggiungere una frase o toglierla.</p>
  ${L.length ? `<div class="cgr">${L.map(c => { const u = urlCarta(c); return `<button class="cgi${c.id === cartaEd ? " on" : ""}${imp().cartaFissa === c.id ? " fissa" : ""}" data-cgi="${c.id}" aria-label="Carta${c.pb ? " «" + esc(c.pb) + "»" : ""}" aria-pressed="${c.id === cartaEd}">${u ? `<img src="${u}" alt="" loading="lazy" style="${inq(c)}">` : ""}</button>`; }).join("")}</div>` : ""}
  ${ed ? `<div class="ced"><div class="cfw"><figure class="poster cfr" data-cfr="${ed.id}" aria-label="Trascina la foto per spostarla">${urlCarta(ed) ? `<img src="${urlCarta(ed)}" alt="" draggable="false" style="${inq(ed)}">` : ""}${ed.pb || ed.pa ? `<figcaption class="p-${ed.pos || "top"}">${ed.pa ? `<span class="pa">${esc(ed.pa)}</span>` : ""}${ed.pb ? `<span class="pb">${esc(ed.pb)}</span>` : ""}</figcaption>` : ""}</figure>
    <div class="cfc"><p class="hint" style="margin:0">Trascina la foto per spostarla nel poster.</p><label class="cfz"><span>Ingrandisci</span><input type="range" min="100" max="250" step="5" value="${Math.round((ed.z || 1) * 100)}" data-cz="${ed.id}" aria-label="Ingrandisci la foto"></label>
    <button class="lk" data-cfreset="${ed.id}">Rimetti al centro</button><button class="lk" data-cint="${ed.id}">${ed.intera ? "Riempi il riquadro" : "Foto intera"}</button><button class="lk" data-cfix="${ed.id}">${imp().cartaFissa === ed.id ? "Sblocca: torna a girare" : "Tieni fissa questa foto"}</button></div></div><input data-cpa="${ed.id}" value="${esc(ed.pa || "")}" placeholder="Scritta piccola (facoltativa)" aria-label="Scritta piccola"><input data-cpb="${ed.id}" value="${esc(ed.pb || "")}" placeholder="Parola grande (facoltativa)" aria-label="Parola grande">
    <div class="chips">${[["top", "In alto"], ["mid", "Al centro"], ["low", "In basso"]].map(([p, l]) => `<button class="chip" data-cpos="${ed.id}:${p}" aria-pressed="${(ed.pos || "top") === p}">${l}</button>`).join("")}</div>
    <button class="lk rd" data-cgx="${ed.id}">Togli questa carta</button></div>` : ""}
  <label class="btnw imb">Aggiungi foto<input type="file" accept="image/*" multiple data-carte hidden></label></div>`;
}

/* =========================================================
   CLIC E TASTI
   ========================================================= */
/* vista Mese: trascina (o tieni premuto e trascina sull'iPhone) sui giorni = evento «tutto il giorno»
   su quei giorni; doppio clic su un giorno (Mac) = evento tutto il giorno di quel giorno */
let MD = null, mdT = null;
const mdCella = (x, y) => document.elementsFromPoint(x, y).find(n => n.classList?.contains("mc"))?.dataset.date;
function mdDisegna() {
  const lo = MD.d0 < MD.d1 ? MD.d0 : MD.d1, hi = MD.d0 < MD.d1 ? MD.d1 : MD.d0;
  root.querySelectorAll(".mc[data-date]").forEach(c => c.classList.toggle("msel", c.dataset.date >= lo && c.dataset.date <= hi));
}
function mdFine() {
  const { d0, d1, on } = MD; MD = null; clearTimeout(mdT);
  root.querySelectorAll(".msel").forEach(c => c.classList.remove("msel"));
  if (!on) return;
  ferma();
  const lo = d0 < d1 ? d0 : d1, hi = d0 < d1 ? d1 : d0;
  nuovoGiornaliero(lo, hi);
}
function nuovoGiornaliero(lo, hi) {
  const c = root.querySelector(`.mc[data-date="${hi}"]`)?.getBoundingClientRect();
  openQuick({ ...nuovoW(lo, 9, 10), ad: 1, de: hi }, c || null);
}
root.addEventListener("mousedown", e => {
  if (vista !== "mese" || e.button !== 0 || APP) return;
  const d = e.target.closest?.(".mc[data-date]")?.dataset.date; if (!d) return;
  MD = { d0: d, d1: d, x0: e.clientX, y0: e.clientY, on: false };
});
addEventListener("mousemove", e => {
  if (!MD || MD.touch) return;
  if (!MD.on && Math.hypot(e.clientX - MD.x0, e.clientY - MD.y0) > 6) MD.on = true;
  if (MD.on) { const d = mdCella(e.clientX, e.clientY); if (d) { MD.d1 = d; mdDisegna(); } }
});
addEventListener("mouseup", () => { if (MD && !MD.touch) mdFine(); });
root.addEventListener("dblclick", e => {
  if (vista !== "mese" || !big()) return;
  const d = e.target.closest?.(".mc[data-date]")?.dataset.date; if (!d) return;
  e.preventDefault(); closeSheet(); nuovoGiornaliero(d, d);
});
root.addEventListener("touchstart", e => {
  if (vista !== "mese" || e.touches.length !== 1 || APP) return;
  const d = e.target.closest?.(".mc[data-date]")?.dataset.date; if (!d) return;
  const tc = e.touches[0]; MD = { d0: d, d1: d, x0: tc.clientX, y0: tc.clientY, on: false, touch: true };
  clearTimeout(mdT); mdT = setTimeout(() => { if (MD) { MD.on = true; mdDisegna(); navigator.vibrate?.(12); } }, 380);
}, { passive: true });
root.addEventListener("touchmove", e => {
  if (!MD?.touch) return;
  const tc = e.touches[0];
  if (!MD.on) { if (Math.hypot(tc.clientX - MD.x0, tc.clientY - MD.y0) > 8) { clearTimeout(mdT); MD = null; } return; }
  e.preventDefault(); const d = mdCella(tc.clientX, tc.clientY); if (d) { MD.d1 = d; mdDisegna(); }
}, { passive: false });
root.addEventListener("touchend", () => { if (MD?.touch) { if (MD.on) mdFine(); else { clearTimeout(mdT); MD = null; } } });
let justDragged = false;
const ferma = () => { justDragged = true; setTimeout(() => justDragged = false, 80); };

document.addEventListener("click", e => {
  const t = e.target;
  if (!attiva) return;
  // finestra rapida o pannello aperti (Mac): un clic fuori, sul calendario, li chiude; poi il clic fa il suo lavoro
  if (t.closest?.(".ghost.viva") || GDfatto) return;
  if (!ov.hidden && W && big() && (SHM === "quick" || pref.shp === "pan") && !ov.contains(t) && Date.now() - QT > 350 && !t.closest(".ask,.ctx,.toast,.tdpop")) {
    closeSheet(); if (!t.closest(".ev,.bar,[data-act],button")) return;
  }
  if (t.closest("[data-act=undo]")) { annulla(); return; }
  const sc = t.closest("[data-scope]");
  if (sc) { const p = PEND; PEND = null; t.closest(".ask").remove(); if (sc.dataset.scope === "no") p?.onNo?.(); else p?.cb(sc.dataset.scope); return; }
  const flA = t.closest(".ask [data-fl]");
  if (flA) { document.querySelector(".ask").remove(); PEND = null; apriBandierina(flA.dataset.fl); return; }
  if (document.querySelector(".ask")) return;
  const cxm = t.closest(".ctx");
  if (cxm) { const b = t.closest("[data-cx],[data-cxk]"); if (b) ctxAct(cxm, b.dataset.cx, b.dataset.cxk); return; }
  if (document.querySelector(".ctx")) { closeCtx(); return; }
  if (t.closest("[data-carta]") && !t.closest(".cfr")) { if (imp().cartaFissa && carte().some(c => c.id === imp().cartaFissa)) { toast("Questa foto è fissa: la sblocchi dalle Impostazioni"); return; } pref.cartaOff = (pref.cartaOff || 0) + 1; salvaPref(); draw(); return; }
  const cgi = t.closest("[data-cgi]");
  if (cgi) { cartaEd = cartaEd === cgi.dataset.cgi ? null : cgi.dataset.cgi; openMenu(); return; }
  const cpos = t.closest("[data-cpos]");
  if (cpos) { const [id, p] = cpos.dataset.cpos.split(":"); cambiaCarta(id, "pos", p); openMenu(); return; }
  const cfx = t.closest("[data-cfix]");
  if (cfx) { const id = cfx.dataset.cfix, on = imp().cartaFissa !== id; setImp({ cartaFissa: on ? id : "" }); toast(on ? "Foto fissa: resta sempre questa" : "Le foto tornano a girare"); draw(); openMenu(); return; }
  const cin = t.closest("[data-cint]");
  if (cin) { Dati.scrivi("carte", carte().map(x => x.id === cin.dataset.cint ? { ...x, intera: x.intera ? 0 : 1, bg: x.bg || "#fff" } : x)); draw(); openMenu(); return; }
  const cfr = t.closest("[data-cfreset]");
  if (cfr) { Dati.scrivi("carte", carte().map(x => x.id === cfr.dataset.cfreset ? { ...x, px: 50, py: 50, z: 1 } : x)); draw(); openMenu(); return; }
  const cgx = t.closest("[data-cgx]");
  if (cgx) { togliCarta(cgx.dataset.cgx); return; }

  // dentro la scheda evento
  if (W && !ov.hidden) {
    if (t.closest(".wh")) return;
    const tpb = t.closest("[data-tp]");
    if (tpb) { TP = tpb.dataset.tp === TP ? "" : tpb.dataset.tp; renderSheet(); return; }
    if (TP && !t.closest("[data-act]")) { TP = ""; renderSheet(); return; }
    TP = "";
    if (t.closest("[data-mco]")) { MCO = !MCO; renderSheet(); return; }
    const mcn = t.closest("[data-mcn]");
    if (mcn) { const d = dt(SMC); d.setMonth(d.getMonth() + +mcn.dataset.mcn); SMC = iso(d); renderSheet(); return; }
  }

  // la finestrella del blocco to-do e le spunte sul calendario
  const ckb = t.closest("[data-ck]");
  if (ckb) { if (justDragged) return; spunta(ckb.dataset.ck, ckb.dataset.o); return; }
  const tdb = t.closest("[data-tdi]");
  if (tdb) {
    if (justDragged) return;
    const [id, i, o] = tdb.dataset.tdi.split(":");
    spuntaVoce(id, +i, o); if (TDP != null) tdPop(TDP);
    return;
  }
  const tdo = t.closest("[data-tdo]");
  if (tdo) { if (justDragged) return; TDP === tdo.dataset.tdo ? closeTdPop() : tdPop(tdo.dataset.tdo, tdo.dataset.o); return; }
  if (t.closest("[data-tdclose]")) { closeTdPop(); return; }
  const tdq = t.closest("[data-tdopen]");
  if (tdq) { const ev = istDi(tdq.dataset.tdopen, tdq.dataset.o); closeTdPop(); if (ev) openSheet(ev); return; }
  if (TDP != null && !t.closest(".tdpop")) { closeTdPop(); return; }

  const act = t.closest("[data-act]")?.dataset.act;
  if (t === ov) { closeSheet(); return; }
  if (act === "chiudi") { closeSheet(); return; }
  if (act === "salva") { salva(); return; }
  if (act === "elimina") { elimina(ORIG.id, ORIG.o); return; }
  if (act === "conferma") { W.inc = 0; salva(); return; }
  if (act === "menu") { openCat = null; openMenu(); return; }
  if (act === "oggi") { vaiOggi(); return; }
  if (act === "pannello") { pref.pan = conPannello() ? "off" : ""; salvaPref(); draw(); return; }
  if (act === "prima") { settimana(-1); return; }
  if (act === "dopo") { settimana(1); return; }
  if (act === "nuovo") { const T = oggi(), n = { giorno: 1, tre: 3, sett: 7 }[vista], d = !n || (T >= inizio && T <= add(inizio, n - 1)) ? T : inizio, a = Math.min(23, Math.ceil(oraOra())); openSheet(nuovoW(d, d === T ? a : 9, (d === T ? a : 9) + 1)); return; }
  if (act === "catt") { openCatt(); return; }
  if (act === "altre") { const tin = ov.querySelector(".tin"); if (tin) W.t = tin.value; SHM = "full"; ov.classList.remove("qk"); if (pref.shp !== "pan") document.body.classList.add("lock"); renderSheet(); return; }
  if (act === "copiaev") { if (ORIG) { const id = ORIG.id, o = W.d; closeSheet(); copiaEv(id, o); } return; }
  if (act === "qnota") { const tin = ov.querySelector(".tin"); if (tin) W.t = tin.value; SHM = "full"; NOTA = true; ov.classList.remove("qk"); if (pref.shp !== "pan") document.body.classList.add("lock"); renderSheet(); return; }
  if (act === "nota") { NOTA = true; renderSheet(); ov.querySelector(".rtx")?.focus(); return; }
  if (act === "cicli") { CYO = true; renderSheet(); return; }
  if (act === "shp") { pref.shp = pref.shp === "pan" ? "" : "pan"; salvaPref(); openMenu(); return; }
  if (act === "addnoti") { W.notif.push(W.ad ? 240 : 10); renderSheet(); return; }
  if (act === "hhreset") { pref.hh = null; pref.hhMac = null; salvaPref(); draw(); toast("Ore come all'inizio"); return; }
  if (act === "esci") { Dati.esci().then(() => location.reload()); return; }
  if (act === "importa") { importa(); return; }
  if (act === "addluogo") { const id = "l" + Date.now().toString(36); Dati.scrivi("luoghi", [...luoghi(), { id, n: "", ind: "" }]); openMenu(); ov.querySelector(`[data-lgn="${id}"]`)?.focus(); return; }
  if (act === "notifiche") { Push.attivaNotifiche().then(() => { toast("Notifiche attive su questo dispositivo"); aggiornaAvvisi(); openMenu(); }).catch(err => toast("Notifiche non attivate: " + err.message)); return; }
  if (act === "addcat") { const id = "c" + Date.now().toString(36), cs = cats(); setCats([...cs, { id, n: "Nuova categoria", c: PAL[(cs.length * 5) % PAL.length] }]); openCat = id; openMenu(); ov.querySelector(`[data-catn="${id}"]`)?.select(); return; }

  // Cattura
  const vtp = t.closest("[data-vtp]");
  if (vtp) { const on = vtp.getAttribute("aria-pressed") !== "true"; vtp.parentNode.querySelectorAll("[data-vtp]").forEach(b => b.setAttribute("aria-pressed", "false")); vtp.setAttribute("aria-pressed", on); return; }
  const vac = t.closest("[data-vact]");
  if (vac) { azioneVoce(vac.dataset.vact); return; }
  const cmod = t.closest("[data-cmod]");
  if (cmod) { openVoce(cmod.dataset.cmod); return; }
  const cib = t.closest("[data-ci]");
  if (cib) { if (!justDragged) { if (!ov.hidden) closeSheet(); setTimeout(() => openFromC(cib.dataset.ci), ov.hidden ? 0 : 200); } return; }
  const cev = t.closest("[data-cev]");
  if (cev) { const ev = istDi(cev.dataset.cev, cev.dataset.o); if (ev) { if (vista === "mese" || vista === "anno") vista = "sett"; vaiA(ev.d); openSheet(ev); } return; }
  const flb = t.closest("[data-fl]");
  if (flb) { document.querySelector(".ask")?.remove(); PEND = null; apriBandierina(flb.dataset.fl); return; }
  const fgb = t.closest("[data-flg]");
  if (fgb) { askFlg(fgb.dataset.flg); return; }
  const svb = t.closest("[data-sv]");
  if (svb) { pref.sv = svb.dataset.sv; salvaPref(); draw(); return; }
  const sum = t.closest(".smi>summary");
  if (sum) { setTimeout(() => { pref.smOpen = sum.parentElement.open; salvaPref(); }, 0); return; }

  // pannello a sinistra
  const go = t.closest("[data-go]");
  if (go) { if (vista === "mese" || vista === "anno") { vista = "sett"; vaiA(go.dataset.go); return; } vaiA(go.dataset.go, go.dataset.go < inizio ? -1 : go.dataset.go > add(inizio, 6) ? 1 : 0); return; }
  const mmb = t.closest("[data-mm]");
  if (mmb) { const d = dt(root.querySelector(".mm button:not(.o):not(.wn)")?.dataset.go || cur); d.setDate(1); d.setMonth(d.getMonth() + +mmb.dataset.mm); mmMese = iso(d); draw(); return; }
  const cof = t.closest("[data-catoff]");
  if (cof) { setCats(cats().map(c => c.id === cof.dataset.catoff ? { ...c, off: c.off ? 0 : 1 } : c)); draw(); if (!ov.hidden && !W) openMenu(); return; }
  const apri = t.closest("[data-apri]");
  if (apri) { const ev = istDi(apri.dataset.apri, apri.dataset.o); if (ev) { if (vista === "mese" || vista === "anno") vista = "sett"; vaiA(ev.d); openSheet(ev); } return; }
  // viste ed elenco del giorno
  const vb = t.closest("[data-vista]");
  if (vb) { vista = vb.dataset.vista; mmMese = null; if (vista === "mese" || vista === "anno") draw(); else vaiA(cur); return; }
  const dev = t.closest("[data-dev]");
  if (dev) { const ev = istDi(dev.dataset.dev, dev.dataset.o); if (ev) openSheet(ev); return; }
  const dwk = t.closest("[data-dweek]");
  if (dwk) { closeSheet(); vista = "sett"; vaiA(dwk.dataset.dweek); return; }
  const dna = t.closest("[data-dnewad]");
  if (dna) { openSheet({ ...nuovoW(dna.dataset.dnewad, 9, 10), ad: 1, de: dna.dataset.dnewad }); return; }
  const dnw = t.closest("[data-dnew]");
  if (dnw) { openSheet(nuovoW(dnw.dataset.dnew, 9, 10)); return; }
  const mesb = t.closest("[data-mese]");
  if (mesb && !justDragged) { vista = "mese"; vaiA(mesb.dataset.mese); return; }
  const giob = t.closest("[data-date]");
  if (giob && !justDragged && APP && vista === "mese") { incolla(giob.dataset.date, APP.c.a ?? 9); return; }
  if (giob && !justDragged) { openDay(giob.dataset.date); return; }

  // dentro le schede (evento e impostazioni)
  if (!ov.hidden) {
    const c = t.closest("[data-k],[data-nc],[data-d],[data-dr],[data-tg],[data-cy],[data-ty],[data-tdt],[data-tdd],[data-cat],[data-pc],[data-rest],[data-rd],[data-tm],[data-nx],[data-impk],[data-ant],[data-dn],[data-lgx],[data-notif]");
    if (!c) return;
    if (c.dataset.cat) { openCat = openCat === c.dataset.cat ? null : c.dataset.cat; openMenu(); return; }
    if (c.dataset.nc) { Dati.scrivi("impostazioni", { ...(Dati.leggi("impostazioni") || {}), nc: c.dataset.nc }); draw(); openMenu(); return; }
    if (c.dataset.pc) { setCats(cats().map(x => x.id === openCat ? { ...x, c: c.dataset.pc } : x)); draw(); openMenu(); return; }
    if (c.dataset.impk) { const [i, k] = c.dataset.impk.split(":"); IMPO[+i].k = k === "-" ? "" : k; openImport(); return; }
    if (c.dataset.ant) { setImp({ ant: +c.dataset.ant }); draw(); openMenu(); return; }
    if (c.dataset.dn) { setImp({ notif: +c.dataset.dn }); openMenu(); return; }
    if (c.dataset.lgx) { const id = c.dataset.lgx; Dati.scrivi("luoghi", luoghi().filter(l => l.id !== id)); if (imp().casa === id) setImp({ casa: "" }); draw(); openMenu(); return; }
    if (c.dataset.rest) { const v = Dati.leggi("ev:" + c.dataset.rest); if (v) { const { cestino, ...r } = v; Dati.scrivi("ev:" + c.dataset.rest, r); draw(); openMenu(); toast("Ripristinato", true); } return; }
    if (!W) return;
    if (c.dataset.ty) { W.ty = c.dataset.ty; if (W.ty === "todo" && !W.todo) W.todo = []; renderSheet(); if (W.ty === "todo") setTimeout(() => ov.querySelector(".tdn")?.focus(), 30); return; }
    if (c.dataset.tdt != null) { const x = W.todo[+c.dataset.tdt]; x.ok = x.ok ? 0 : 1; renderSheet(); return; }
    if (c.dataset.tdd != null) { W.todo.splice(+c.dataset.tdd, 1); renderSheet(); return; }
    if (c.dataset.cy) { setCy(+c.dataset.cy, +c.dataset.dd); return; }
    if (c.dataset.tm) { W.tm = c.dataset.tm; if (W.tm === "man" && !W.tr) W.tr = 15; if (W.tm === "off") W.esci = 0; }
    else if (c.dataset.nx != null) W.notif.splice(+c.dataset.nx, 1);
    else
    if (c.dataset.rd) { const i = +c.dataset.rd, attuali = W.rr.days?.length ? W.rr.days : [dow(W.d)]; W.rr.days = attuali.includes(i) ? (attuali.length > 1 ? attuali.filter(x => x !== i) : attuali) : [...attuali, i].sort(); }
    else if (c.dataset.k) W.k = c.dataset.k === "-" ? "" : c.dataset.k;
    else if (c.dataset.d) {
      W.d = c.dataset.d; MCO = false; if (W.de < W.d) W.de = W.d;
      if (!ORIG && GHOST) { const col = root.querySelector(`.col[data-d="${W.d}"]`); if (col) { col.appendChild(GHOST); ghostSet(GHOST, W.a, W.b); } else dropGhost(); }
    } else if (c.dataset.dr) {
      const d = c.dataset.dr;
      if (W._pk !== "b" || d < W.d) { W.d = W.de = d; W._pk = "b"; } else { W.de = d; W._pk = "a"; MCO = false; }
    } else if (c.dataset.tg) {
      const k = c.dataset.tg; W[k] = W[k] ? 0 : 1;
      if (k === "ad") { MCO = false; if (W.ad) { W.de = W.d; dropGhost(); } else if (!(W.b > W.a)) { W.a = 9; W.b = 10; } }
    }
    renderSheet(); return;
  }

  if (justDragged) return;
  // sul calendario
  const ev = t.closest(".ev");
  if (ev && !ev.classList.contains("ghost")) {
    if (ev.classList.contains("todo") && !ev.classList.contains("cont")) { TDP === ev.dataset.id && TDO === ev.dataset.o ? closeTdPop() : tdPop(ev.dataset.id, ev.dataset.o); return; }
    const v = istDi(ev.dataset.id, ev.dataset.o); if (v) quickDopo(e, v, ev); return;
  }
  const bar = t.closest(".bar");
  if (bar) { const v = istDi(bar.dataset.ad, bar.dataset.o); if (v) quickDopo(e, v, bar); return; }
  const col = t.closest(".col");
  if (col && (t === col || t.classList.contains("now") || t.classList.contains("notte"))) {
    const y = e.clientY - col.getBoundingClientRect().top;
    const a = Math.min(H1 - 1, Math.floor((H0 + y / HH()) * 4) / 4);
    if (APP) { incolla(col.dataset.d, a); return; }
    dropGhost(); GHOST = mkGhost(col); ghostSet(GHOST, a, a + 1);
    setTimeout(() => openQuick(nuovoW(col.dataset.d, a, a + 1), GHOST?.getBoundingClientRect()), 140);
  }
});

ov.addEventListener("input", e => {
  const t = e.target; if (!W) return;
  if (t.dataset.tdx != null) { W.todo[+t.dataset.tdx].t = t.value; return; }
  if (t.classList?.contains("rtx")) { syncNote(); return; }
  if (t.dataset.f === "t") W.t = t.value;
  if (t.dataset.f === "trv") { W.tr = Math.max(0, parseInt(t.value) || 0); return; }
  if (t.dataset.f === "luogoind") { W.luogo = "@" + t.value.trim(); return; }
  if (t.dataset.r) {
    const k = t.dataset.r, v = t.value;
    if (k === "n" || k === "count") { W.rr[k] = Math.max(1, parseInt(v) || 1); return; }
    if (k === "until") { W.rr.until = v; return; }
    W.rr[k] = v;
    if (k === "end" && v === "date" && !W.rr.until) W.rr.until = add(W.d, 90);
    if (k === "f" && v === "custom" && !W.rr.days?.length) W.rr.days = [dow(W.d)];
    renderSheet();
  }
});
ov.addEventListener("change", e => {
  const t = e.target;
  if (W && t.dataset.f === "luogoind") { const x = t.value.trim(); W.luogo = "@" + x; renderSheet(); return; }
  if (W && t.dataset.f === "luogo") { W.luogo = t.value; if (t.value === "@") { renderSheet(); ov.querySelector(".pind")?.focus(); return; } if (!t.value && W.tm === "auto") W.esci = 0; renderSheet(); return; }
  if (W && t.dataset.f === "esci") { W.esci = t.checked ? 1 : 0; return; }
  if (W && t.dataset.f === "trv") { renderSheet(); return; }
  if (W && t.dataset.ni != null) { W.notif[+t.dataset.ni] = +t.value; return; }
  if (t.dataset.lgn || t.dataset.lgi) {
    const id = t.dataset.lgn || t.dataset.lgi, campo = t.dataset.lgn ? "n" : "ind", v = t.value.trim();
    Dati.scrivi("luoghi", luoghi().map(l => l.id === id ? { ...l, [campo]: v } : l));
    if (campo === "ind") {   // indirizzo cambiato: i tempi calcolati per quel luogo si rifanno (quelli scritti da me restano)
      const TR = { ...(Dati.leggi("tragitti") || {}) }; Object.keys(TR).forEach(k => { if (k.split(/[|>@]/).includes(id) && !TR[k].man) delete TR[k]; }); Dati.scrivi("tragitti", TR);
      fallitiTr.clear();
    }
    draw(); return;
  }
  if (t.dataset.ics != null) { if (t.files?.length) scegliICS([...t.files]); return; }
  if (t.dataset.cz) { cambiaCarta(t.dataset.cz, "z", t.value / 100); document.querySelectorAll(`.cgi[data-cgi="${t.dataset.cz}"] img`).forEach(i => i.style.cssText = inq(carte().find(x => x.id === t.dataset.cz) || {})); return; }
  if (t.dataset.carte != null) { if (t.files?.length) aggiungiCarte([...t.files]); t.value = ""; return; }
  if (t.dataset.cpa || t.dataset.cpb) { cambiaCarta(t.dataset.cpa || t.dataset.cpb, t.dataset.cpa ? "pa" : "pb", t.value.trim()); return; }
  if (t.dataset.casa != null) { setImp({ casa: t.value }); draw(); return; }
  if (t.dataset.trk) {
    const TR = { ...(Dati.leggi("tragitti") || {}) }, m = parseInt(t.value);
    if (m >= 0) TR[t.dataset.trk] = { m, man: 1 }; else delete TR[t.dataset.trk];
    Dati.scrivi("tragitti", TR); draw(); openMenu(); return;
  }
  if (t.dataset.catn) { const n = t.value.trim() || "Senza nome"; setCats(cats().map(c => c.id === t.dataset.catn ? { ...c, n } : c)); draw(); }
  if (t.dataset.cc) { setCats(cats().map(c => c.id === t.dataset.cc ? { ...c, c: t.value } : c)); draw(); openMenu(); }
});
ov.addEventListener("keydown", e => {
  if (e.key !== "Enter" || !W || e.isComposing) return;
  // ⌘Invio salva da qualunque punto (anche dalle note); Invio da solo salva, tranne nelle note e nella riga nuova del to-do
  if (e.metaKey || e.ctrlKey) { e.preventDefault(); const ti = ov.querySelector(".tin"); if (ti) W.t = ti.value; salva(); return; }
  if (e.target.classList?.contains("pind")) { e.preventDefault(); e.target.blur(); return; }   // Invio sull'indirizzo = conferma e calcola
  if (e.target.classList?.contains("tdn")) { e.preventDefault(); const v = e.target.value.trim(); if (!v) return; (W.todo = W.todo || []).push({ t: v, ok: 0 }); renderSheet(); ov.querySelector(".tdn")?.focus(); return; }
  if ((e.target.closest?.("textarea,[contenteditable]") && !e.target.classList.contains("tin")) || e.shiftKey) return;
  if (e.target.matches?.("button,[role=button],summary,select")) return;   // su un pulsante Invio lo «preme», come sempre
  e.preventDefault(); const ti = ov.querySelector(".tin"); if (ti) W.t = ti.value; salva();
});
// barra delle note
ov.addEventListener("mousedown", e => {
  const b = e.target.closest(".rtb button"); if (!b) return;
  e.preventDefault(); backRng();
  const c = b.dataset.x, pop = ov.querySelector(".rpop");
  if (c?.startsWith("pop:")) {
    if (!pop.hidden) { pop.hidden = true; return; }
    pop.innerHTML = HC.map(v => `<button type="button" data-hc="${v}" style="background:${v}" aria-label="${v === "transparent" ? "Nessuna evidenziazione" : "Evidenzia"}">${v === "transparent" ? I.x : ""}</button>`).join("");
    pop.hidden = false; return;
  }
  if (b.dataset.hc) { document.execCommand("styleWithCSS", false, true); document.execCommand("hiliteColor", false, b.dataset.hc); pop.hidden = true; }
  else if (c === "chk") {
    const s = getSelection(), inChk = s.anchorNode && s.anchorNode.parentElement?.closest("ul.chk");
    document.execCommand("insertUnorderedList");
    if (!inChk) { const n = getSelection().anchorNode; const ul = n?.parentElement?.closest("ul") || n?.closest?.("ul"); ul?.classList.add("chk"); }
  } else document.execCommand(c);
  syncNote();
});
ov.addEventListener("paste", e => {
  const x = e.target.closest?.(".rtx"); if (!x) return;
  const h = e.clipboardData.getData("text/html"), p = e.clipboardData.getData("text/plain");
  e.preventDefault();
  document.execCommand("insertHTML", false, h ? pulisci(h) : esc(p).replace(/\n/g, "<br>"));
  syncNote();
});
ov.addEventListener("click", e => { const li = e.target.closest(".rtx ul.chk>li"); if (li && e.offsetX < 22) { li.classList.toggle("ok"); syncNote(); } });

document.addEventListener("keydown", e => {
  if (!attiva) return;
  const scrive = e.target.closest?.("input,textarea,[contenteditable]");
  // scheda aperta ma il cursore è «fuori» (dopo aver toccato un pallino o un pulsante): Invio salva lo stesso
  if (e.key === "Enter" && W && !ov.hidden && !ov.contains(e.target) && !scrive && !e.isComposing) { e.preventDefault(); salva(); return; }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z" && ov.hidden && !scrive) { e.preventDefault(); e.shiftKey ? ripeti() : annulla(); return; }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "c" && !scrive && !getSelection().toString()) {
    const q = !ov.hidden && W && ORIG ? ORIG : null, x = q ? { id: q.id, o: W.d } : HOVEV;
    if (x) { e.preventDefault(); copiaEv(x.id, x.o); return; }
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "v" && !scrive && ov.hidden && APP && HOVER) { e.preventDefault(); incolla(HOVER.d, HOVER.a); return; }
  if (e.key === "Escape" && document.querySelector(".ctx")) { closeCtx(); return; }
  if (e.key === "Escape" && APP && ov.hidden && TDP == null && !document.querySelector(".ask")) { fineIncolla(); return; }
  if (e.key === "Escape" && CD) { cdAnnulla(); return; }
  if (e.key === "Escape" && document.querySelector(".ask")) { document.querySelector(".ask").remove(); PEND?.onNo?.(); PEND = null; return; }
  if (e.key === "Escape") { if (TDP != null) closeTdPop(); else if (!ov.hidden) closeSheet(); return; }
  if (ov.hidden && !scrive && !e.metaKey && !e.ctrlKey && !e.altKey) {
    // scorciatoie (Mac): ← → settimana, T oggi, N nuovo evento, G 3 7 M A = le viste come i pulsanti in alto
    const k = e.key.toLowerCase(), V = { g: "giorno", 3: "tre", 7: "sett", m: "mese", a: "anno" }[k];
    if (e.key === "ArrowLeft") settimana(-1);
    else if (e.key === "ArrowRight") settimana(1);
    else if (k === "t") vaiOggi();
    else if (k === "n") { e.preventDefault(); root.querySelector('[data-act="nuovo"]')?.click(); }
    else if (V && V !== vista) { vista = V; mmMese = null; if (V === "mese" || V === "anno") draw(); else vaiA(cur); }
  }
});

/* =========================================================
   GESTI: spostare, allungare, creare trascinando, pizzicare, scorrere di lato
   ========================================================= */
let Dr = null, lpT = null;
function dStart(el, x, y, rz) {
  if (el.classList.contains("ghost")) return;
  const e = istDi(el.dataset.id, el.dataset.o); if (!e) return;
  const sh = +el.dataset.sh || 0; if (sh < 0) return;   // la parte dopo mezzanotte si sposta dal suo giorno
  Dr = { el, e, x0: x, y0: y, rz, ea: e.a + sh, eb: Math.min(e.b + sh, H1), a: e.a + sh, b: Math.min(e.b + sh, H1), d: el.closest(".col").dataset.d, on: false };
}
function dOn() { Dr.on = true; closeTdPop(); Dr.html = Dr.el.outerHTML; Dr.el.classList.add("drag"); const l = document.createElement("span"); l.className = "dragt"; Dr.el.appendChild(l); Dr.lab = l; dMove(Dr.x0, Dr.y0); }
// tenendo l'evento sul bordo destro/sinistro per un attimo passa alla settimana dopo/prima (stesso giorno della settimana)
function dBordo(x, y) {
  if (Dr.rz || vista === "mese" || vista === "anno") return;
  const cols = [...root.querySelectorAll(".col[data-d]")]; if (!cols.length) return;
  const L = cols[0].getBoundingClientRect().left, R = cols[cols.length - 1].getBoundingClientRect().right;
  const dir = x > R - 18 ? 1 : x < L + 18 ? -1 : 0;
  if (dir === Dr.bDir) return;
  clearTimeout(Dr.bT); Dr.bDir = dir; if (!dir) return;
  Dr.bT = setTimeout(() => {
    if (!Dr?.on) return;
    const n = cols.length; sposta(dir); Dr.d = add(Dr.d, dir * n); Dr.bDir = 0;
    root.querySelectorAll(`.ev[data-id="${Dr.e.id}"][data-o="${Dr.e.d}"]`).forEach(z => z.remove());
    const t = document.createElement("div"); t.innerHTML = Dr.html; Dr.el = t.firstElementChild; Dr.el.classList.add("drag");
    const l = document.createElement("span"); l.className = "dragt"; Dr.el.appendChild(l); Dr.lab = l;
    root.querySelector(`.col[data-d="${Dr.d}"]`)?.appendChild(Dr.el);
    dMove(Dr.lx, Dr.ly);
  }, 650);
}
function dMove(x, y) {
  const q = v => Math.round(v * 4) / 4, dy = (y - Dr.y0) / HH();
  if (Dr.rz) Dr.b = Math.max(Dr.ea + .25, Math.min(H1, q(Dr.eb + dy)));
  else {
    const len = Dr.eb - Dr.ea;
    Dr.a = Math.max(H0, Math.min(H1 - len, q(Dr.ea + dy))); Dr.b = Dr.a + len;
    const col = document.elementsFromPoint(x, y).find(n => n.classList && n.classList.contains("col"));
    if (col && col.dataset.d !== Dr.d) { Dr.d = col.dataset.d; col.appendChild(Dr.el); }
    Dr.lx = x; Dr.ly = y; dBordo(x, y);
  }
  Dr.el.style.top = `calc(var(--hh)*${Dr.a - H0})`; Dr.el.style.height = `calc(var(--hh)*${Dr.b - Dr.a} - 2px)`;
  Dr.lab.textContent = `${GG[dow(Dr.d)]} ${h2t(Dr.a)}–${h2t(Dr.b)}`;
  const g = root.querySelector(".grid"), r = g.getBoundingClientRect();
  if (y < r.top + 30) g.scrollTop -= 8; else if (y > r.bottom - 30) g.scrollTop += 8;
}
function dEnd() {
  clearTimeout(Dr.bT);
  const { e, rz } = Dr; let { a, b, d } = Dr;
  if (a >= 24) { d = add(d, 1); a -= 24; b -= 24; }
  Dr = null; ferma();
  if (a === e.a && b === e.b && d === e.d) { draw(); return; }
  const v = Dati.leggi("ev:" + e.id); if (!v) { draw(); return; }
  const msg = rz ? `Ora finisce alle ${h2t(b)}` : `Spostato a ${GG[dow(d)]} ${dt(d).getDate()}, ${h2t(a)}`;
  if (rip(v)) {
    const { id: _i, ...inst } = e;
    askScope(rz ? "Cambiare la durata di un evento che si ripete" : "Spostare un evento che si ripete", sc => { applicaScope(e.id, e.d, { ...inst, a, b, d }, sc); draw(); toast(msg, true); }, () => draw());
    return;
  }
  Dati.scrivi("ev:" + e.id, { ...v, a, b, d });
  draw();
  toast(msg, true);
}
root.addEventListener("mousedown", e => { const el = e.target.closest(".ev"); if (el && e.button === 0 && !e.target.closest("button")) dStart(el, e.clientX, e.clientY, e.target.classList.contains("rz")); });
addEventListener("mousemove", e => { if (!Dr) return; if (!Dr.on && Math.hypot(e.clientX - Dr.x0, e.clientY - Dr.y0) > 4) dOn(); if (Dr.on) dMove(e.clientX, e.clientY); });
addEventListener("mouseup", () => { if (Dr) { if (Dr.on) dEnd(); else Dr = null; } });

// iPhone: pizzico (altezza delle ore), tieni premuto per spostare, scorri di lato per cambiare settimana
let P = null, SW = null;
root.addEventListener("touchstart", e => {
  if (!attiva) return;
  if (e.touches.length === 2 && !big()) {
    clearTimeout(lpT); if (Dr && !Dr.on) Dr = null; SW = null;
    const g = root.querySelector(".grid"); if (!g || Dr) return;
    const [a, b] = e.touches, mid = (a.clientY + b.clientY) / 2, r = g.getBoundingClientRect();
    P = { d0: Math.abs(a.clientY - b.clientY) || 1, h0: HH(), g, focusH: (g.scrollTop + mid - r.top) / HH(), mid: mid - r.top };
    e.preventDefault(); return;
  }
  if (e.touches.length !== 1) return;
  const tc = e.touches[0];
  if (e.target.closest(".body")) SW = { x0: tc.clientX, y0: tc.clientY, dir: null, dx: 0 };
  const el = e.target.closest(".ev");
  if (!el || e.target.closest("button")) return;
  dStart(el, tc.clientX, tc.clientY, e.target.classList.contains("rz"));
  if (Dr) lpT = setTimeout(() => { if (Dr) { SW = null; dOn(); navigator.vibrate?.(12); } }, 300);
}, { passive: false });
root.addEventListener("touchmove", e => {
  if (P && e.touches.length === 2) {
    e.preventDefault();
    const [a, b] = e.touches, g = P.g;
    const hh = Math.max(minHH(g), Math.min(110, P.h0 * Math.abs(a.clientY - b.clientY) / P.d0));
    pref.hh = hh; const hq = HH(); root.querySelector(".app").style.setProperty("--hh", hq + "px"); g.scrollTop = P.focusH * hq - P.mid;
    return;
  }
  const tc = e.touches[0];
  if (Dr && Dr.on) { e.preventDefault(); dMove(tc.clientX, tc.clientY); return; }
  if (Dr && !Dr.on && Math.hypot(tc.clientX - Dr.x0, tc.clientY - Dr.y0) > 8) { clearTimeout(lpT); Dr = null; }
  if (SW && !C?.on) {
    const dx = tc.clientX - SW.x0, dy = tc.clientY - SW.y0;
    if (!SW.dir && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) SW.dir = Math.abs(dx) > Math.abs(dy) * 1.3 ? "h" : "v";
    if (SW.dir === "h") {
      e.preventDefault(); clearTimeout(cT); if (C && !C.on) C = null;
      SW.dx = dx; const b = root.querySelector(".body"); if (b) { b.style.transform = `translateX(${dx * .6}px)`; b.style.opacity = String(1 - Math.min(.5, Math.abs(dx) / 600)); }
    }
  }
}, { passive: false });
root.addEventListener("touchend", e => {
  if (P) { if (e.touches.length < 2) { P = null; salvaPref(); fitEv(); } return; }
  clearTimeout(lpT);
  if (Dr) { if (Dr.on) { e.preventDefault(); dEnd(); } else Dr = null; }
  if (SW?.dir === "h") {
    const b = root.querySelector(".body"), dx = SW.dx; SW = null; ferma();
    if (Math.abs(dx) > 60) { if (b) { b.style.transform = ""; b.style.opacity = ""; } settimana(dx < 0 ? 1 : -1); }
    else if (b) { b.style.transition = "transform .18s, opacity .18s"; b.style.transform = ""; b.style.opacity = ""; setTimeout(() => { b.style.transition = ""; }, 200); }
  } else SW = null;
});
document.addEventListener("gesturestart", e => e.preventDefault());

// creare trascinando su uno spazio vuoto (Mac: clicca e trascina; iPhone: tieni premuto un attimo e trascina)
let C = null, cT = null;
const isEmpty = t => t.classList && (t.classList.contains("col") || t.classList.contains("now") || t.classList.contains("notte"));
function cStart(col, x, y) { const r = col.getBoundingClientRect(); C = { col, d: col.dataset.d, s: Math.floor((H0 + (y - r.top) / HH()) * 4) / 4, x0: x, y0: y, on: false, a: 0, b: 0 }; }
function mkGhost(col) { const g = document.createElement("div"); g.className = "ev ghost"; g.innerHTML = '<span class="tt">Nuovo evento</span><span class="gi"></span><span class="gp"></span>'; col.appendChild(g); return g; }
function ghostSet(g, a, b) {
  if (!g || !g.parentElement) return;
  g.style.top = `calc(var(--hh)*${a - H0})`; g.style.height = `calc(var(--hh)*${Math.min(b, H1) - a} - 2px)`;
  const lab = `${h2t(a)}–${h2t(b)} · ${dur(b - a)}`, px = (Math.min(b, H1) - a) * HH() - 2, tt = g.querySelector(".tt"), gi = g.querySelector(".gi"), gp = g.querySelector(".gp");
  const cr = g.parentElement.getBoundingClientRect(); g.classList.toggle("r", cr.left + cr.width / 2 > innerWidth / 2);
  const grid = root.querySelector(".grid")?.getBoundingClientRect(), top = g.getBoundingClientRect().top;
  g.classList.toggle("below", !!grid && top - grid.top < 30);
  tt.textContent = "Nuovo evento"; tt.style.display = px >= 20 ? "" : "none"; gi.style.display = "none"; gp.style.display = ""; gp.textContent = lab;
  tt.style.whiteSpace = "normal";
  const gb = g.getBoundingClientRect();
  if (tt.style.display !== "none" && !(tt.scrollWidth <= tt.clientWidth + 1 && tt.getBoundingClientRect().bottom <= gb.bottom - 2)) tt.style.display = "none";
}
// trascinare il blocco azzurro (nuovo evento): in mezzo = sposta (anche in un altro giorno), dal bordo sotto = allunga
let GD = null, GDfatto = false;
root.addEventListener("mousedown", e => {
  const g = e.target.closest?.(".ghost.viva"); if (!g || e.button !== 0 || !W || ORIG) return;
  e.preventDefault(); e.stopPropagation();
  GD = { y0: e.clientY, a: W.a, b: W.b, rz: e.target.classList.contains("rz") || e.clientY > g.getBoundingClientRect().bottom - 7, mosso: false };
}, true);
addEventListener("mousemove", e => {
  if (!GD || !GHOST) return;
  const q = v => Math.round(v * 4) / 4, dy = (e.clientY - GD.y0) / HH();
  if (Math.abs(e.clientY - GD.y0) > 3) GD.mosso = true;
  if (GD.rz) { W.b = Math.max(W.a + .25, Math.min(H1, q(GD.b + dy))); }
  else {
    const len = GD.b - GD.a; W.a = Math.max(H0, Math.min(H1 - len, q(GD.a + dy))); W.b = W.a + len;
    const col = document.elementsFromPoint(e.clientX, e.clientY).find(n => n.classList?.contains("col") && n.dataset.d);
    if (col && col.dataset.d !== W.d) { W.d = col.dataset.d; W.de = W.d; col.appendChild(GHOST); }
  }
  ghostSet(GHOST, W.a, W.b);
});
addEventListener("mouseup", () => {
  if (!GD) return; const m = GD.mosso; GD = null; if (!m) return;
  GDfatto = true; setTimeout(() => GDfatto = false, 80);
  const tin = ov.querySelector(".tin"); if (tin) W.t = tin.value;
  QR = GHOST?.getBoundingClientRect() || QR; renderSheet();
  if (GHOST) { GHOST.classList.add("viva"); }
});
function dropGhost() { GHOST?.remove(); GHOST = null; }
function cOn() { C.on = true; SW = null; C.g = mkGhost(C.col); cMove(C.y0); }
function cMove(y) {
  const r = C.col.getBoundingClientRect(), cur = Math.round((H0 + (y - r.top) / HH()) * 4) / 4;
  if (cur > C.s) { C.a = C.s; C.b = Math.min(H1, cur); } else if (cur < C.s) { C.a = Math.max(H0, cur); C.b = C.s; } else { C.a = C.s; C.b = C.s + .25; }
  ghostSet(C.g, C.a, C.b);
  const g = root.querySelector(".grid"), gr = g.getBoundingClientRect();
  if (y < gr.top + 30) g.scrollTop -= 8; else if (y > gr.bottom - 30) g.scrollTop += 8;
}
function cEnd() { const { d, a, b, g } = C; C = null; ferma(); dropGhost(); GHOST = g; openQuick(nuovoW(d, a, b), g.getBoundingClientRect()); }
root.addEventListener("mousedown", e => { if (e.button === 0 && isEmpty(e.target) && !Dr) cStart(e.target.closest(".col"), e.clientX, e.clientY); });
addEventListener("mousemove", e => { if (!C) return; if (!C.on && Math.abs(e.clientY - C.y0) > 5) cOn(); if (C.on) cMove(e.clientY); });
addEventListener("mouseup", () => { if (C) { if (C.on) cEnd(); else C = null; } });
root.addEventListener("touchstart", e => {
  if (e.touches.length !== 1 || !isEmpty(e.target)) return;
  const tc = e.touches[0]; cStart(e.target.closest(".col"), tc.clientX, tc.clientY);
  cT = setTimeout(() => { if (C) { cOn(); navigator.vibrate?.(12); } }, 350);
}, { passive: true });
root.addEventListener("touchmove", e => {
  if (!C) return;
  if (e.touches.length > 1) { clearTimeout(cT); if (C.on) C.g.remove(); C = null; return; }
  const tc = e.touches[0];
  if (!C.on) { if (Math.hypot(tc.clientX - C.x0, tc.clientY - C.y0) > 8) { clearTimeout(cT); C = null; } return; }
  e.preventDefault(); cMove(tc.clientY);
}, { passive: false });
root.addEventListener("touchend", e => { clearTimeout(cT); if (C) { if (C.on) { e.preventDefault(); cEnd(); } else C = null; } });
addEventListener("touchcancel", () => { clearTimeout(cT); clearTimeout(lpT); if (C?.on) C.g.remove(); C = null; if (Dr?.on) draw(); Dr = null; P = null; SW = null; });

// clic su un evento: sul Mac la finestra rapida aspetta un attimo, così un doppio clic arriva all'evento e apre la scheda completa
let QDT = null;
function quickDopo(e, v, el) {
  clearTimeout(QDT);
  if (!big()) { openSheet(v); return; }
  if (e.detail >= 2) return;   // secondo clic del doppio clic: ci pensa «dblclick»
  QDT = setTimeout(() => openQuick(v, el.getBoundingClientRect()), 240);
}
// doppio clic su un evento (Mac) = scheda completa (due colonne o pannello a destra)
root.addEventListener("dblclick", e => {
  if (!big()) return;
  const el = e.target.closest(".ev:not(.ghost)"), bar = e.target.closest(".bar:not(.ghost)");
  const v = el ? istDi(el.dataset.id, el.dataset.o) : bar ? istDi(bar.dataset.ad, bar.dataset.o) : null;
  if (!v) return;
  e.preventDefault(); clearTimeout(QDT); openSheet(v, "full");
});
// sui pallini della categoria: passandoci sopra il nome cambia (poi torna quello scelto)
ov.addEventListener("mouseover", e => { const b = e.target.closest?.(".cdots [data-k]"), n = ov.querySelector(".cnm"); if (!n) return; if (b) { n.textContent = b.title; n.style.setProperty("--c", b.style.getPropertyValue("--c")); } else if (W) { const c = catDi(W.k); n.textContent = c.n; n.style.setProperty("--c", c.c); } });
// fascia «tutto il giorno»: clicca (o tieni premuto sull'iPhone) e trascina di lato = evento su più giorni, come Google.
// Tenendo il puntatore sul bordo destro/sinistro passa alla settimana dopo/prima e si continua a trascinare.
let AD = null, adT = null;
const adInfo = () => { const al = root.querySelector(".allr"), cols = [...root.querySelectorAll(".col[data-d]")]; return al && cols.length ? { al, r: al.getBoundingClientRect(), start: cols[0].dataset.d, n: cols.length } : null; };
function adGiorno(x) { const I = adInfo(); if (!I) return null; const i = Math.floor((x - I.r.left) / (I.r.width / I.n)); return { I, d: add(I.start, Math.max(0, Math.min(I.n - 1, i))), bordo: x > I.r.right - 14 ? 1 : x < I.r.left + 14 ? -1 : 0 }; }
function adDisegna() {
  const G = adGiorno(AD.x); if (!G) return;
  AD.d1 = G.d; const { I } = G, lo = AD.d0 < AD.d1 ? AD.d0 : AD.d1, hi = AD.d0 < AD.d1 ? AD.d1 : AD.d0;
  if (!AD.g || !AD.g.isConnected) { AD.g = document.createElement("div"); AD.g.className = "bar ghost"; I.al.appendChild(AD.g); }
  const s = Math.max(0, diffG(I.start, lo)), f = Math.min(I.n - 1, diffG(I.start, hi));
  AD.g.style.cssText = `top:0;left:calc(${s / I.n * 100}% + 2px);width:calc(${(f - s + 1) / I.n * 100}% - 4px)`;
  AD.g.style.display = diffG(I.start, hi) < 0 || diffG(I.start, lo) > I.n - 1 ? "none" : "";
  const n = diffG(lo, hi) + 1;
  AD.g.innerHTML = `<span class="tt">Nuovo evento · ${n === 1 ? corto(lo) : corto(lo) + " – " + corto(hi) + ` (${n} giorni)`}</span>`;
  clearTimeout(adT);
  if (G.bordo && vista !== "giorno") adT = setTimeout(() => { if (!AD?.on) return; sposta(G.bordo); AD.g = null; adDisegna(); }, 650);
}
function adFine() {
  clearTimeout(adT); const { d0, d1 } = AD; AD = null;
  const lo = d0 < d1 ? d0 : d1, hi = d0 < d1 ? d1 : d0;
  draw(); const al = root.querySelector('.allr')?.getBoundingClientRect(); openQuick({ ...nuovoW(lo, 9, 10), ad: 1, de: hi }, al ? { left: al.left + al.width / 2 - 90, right: al.left + al.width / 2 + 90, top: al.bottom } : null);
}
root.addEventListener("mousedown", e => {
  if (e.button !== 0 || !e.target.classList?.contains("allr") || Dr || C) return;
  const G = adGiorno(e.clientX); if (G) AD = { d0: G.d, d1: G.d, x: e.clientX, x0: e.clientX, on: false };
});
addEventListener("mousemove", e => { if (!AD) return; AD.x = e.clientX; if (!AD.on && Math.abs(e.clientX - AD.x0) > 4) AD.on = true; if (AD.on) adDisegna(); });
addEventListener("mouseup", () => { if (!AD) return; adFine(); });
root.addEventListener("touchstart", e => {
  if (e.touches.length !== 1 || !e.target.classList?.contains("allr")) return;
  const t = e.touches[0], G = adGiorno(t.clientX); if (!G) return;
  AD = { d0: G.d, d1: G.d, x: t.clientX, x0: t.clientX, y0: t.clientY, on: false };
  adT = setTimeout(() => { if (AD) { AD.on = true; SW = null; navigator.vibrate?.(12); adDisegna(); } }, 350);
}, { passive: true });
root.addEventListener("touchmove", e => {
  if (!AD) return; const t = e.touches[0];
  if (!AD.on) { if (Math.hypot(t.clientX - AD.x0, t.clientY - AD.y0) > 8) { clearTimeout(adT); AD = null; } return; }
  e.preventDefault(); AD.x = t.clientX; adDisegna();
}, { passive: false });
root.addEventListener("touchend", e => { if (!AD) return; if (AD.on) { e.preventDefault(); adFine(); } else { clearTimeout(adT); AD = null; } });

// Mac: finestra dell'evento spostabile dalla barra in alto; con la finestra aperta la rotella fa scorrere il calendario
ov.addEventListener("mousedown", e => {
  const h = e.target.closest(".ev-sh .shh"); if (!h || !big() || e.target.closest("button")) return;
  e.preventDefault(); SD = { x: e.clientX - SX, y: e.clientY - SY }; ov.querySelector(".sh").classList.add("moving");
});
addEventListener("mousemove", e => {
  if (!SD) return; const s = ov.querySelector(".sh"); if (!s) { SD = null; return; }
  SX = e.clientX - SD.x; SY = e.clientY - SD.y; s.style.translate = `${SX}px ${SY}px`;
  const r = s.getBoundingClientRect();
  if (r.left > innerWidth - 120) SX -= r.left - (innerWidth - 120);
  if (r.right < 120) SX += 120 - r.right;
  if (r.top < 0) SY -= r.top;
  if (r.top > innerHeight - 60) SY -= r.top - (innerHeight - 60);
  s.style.translate = `${SX}px ${SY}px`;
});
addEventListener("mouseup", () => { if (SD) { SD = null; ov.querySelector(".sh")?.classList.remove("moving"); ferma(); } });
ov.addEventListener("wheel", e => { if (e.target !== ov || e.ctrlKey) return; const g = root.querySelector(".grid"); if (g) { g.scrollTop += e.deltaY; e.preventDefault(); } }, { passive: false });

// Mac: pizzico sul trackpad (arriva come rotella con ctrl) e due dita di lato = settimana dopo/prima
let rzT, latoAcc = 0, latoStop = 0;
root.addEventListener("wheel", e => {
  if (!attiva) return;
  const g = root.querySelector(".grid"); if (!g) return;
  if (e.ctrlKey) {
    e.preventDefault();
    const r = g.getBoundingClientRect(), y = e.clientY - r.top, old = (big() ? pref.hhMac : pref.hh) || FIT, focus = (g.scrollTop + y) / HH();
    const hh = Math.max(minHH(g), Math.min(110, old * Math.exp(-e.deltaY * 0.01)));
    if (big()) pref.hhMac = hh; else pref.hh = hh;
    const hq = HH(); root.querySelector(".app").style.setProperty("--hh", hq + "px"); g.scrollTop = focus * hq - y;
    clearTimeout(rzT); rzT = setTimeout(() => { salvaPref(); fitEv(); }, 150);
    return;
  }
  if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && e.target.closest(".body")) {
    e.preventDefault();
    if (Date.now() < latoStop) return;
    latoAcc += e.deltaX;
    if (Math.abs(latoAcc) > 110) { settimana(latoAcc > 0 ? 1 : -1); latoAcc = 0; latoStop = Date.now() + 650; }
    clearTimeout(rzT); rzT = setTimeout(() => { latoAcc = 0; }, 200);
  }
}, { passive: false });

// mentre si stringe/allarga la finestra ridisegno a ogni fotogramma (mai una pagina a metà tra Mac e iPhone)
let rzF = 0;
addEventListener("resize", () => { if (rzF) return; rzF = requestAnimationFrame(() => { rzF = 0; if (!Dr && !C) draw(); }); });
MQ_MAC.addEventListener?.("change", () => { if (!Dr && !C) { draw(); if (!ov.hidden && ov.querySelector('.sh[aria-label="Impostazioni"]')) openMenu(); } });

/* =========================================================
   AVVIO
   ========================================================= */
function puliziaCestino() {   // dopo 30 giorni nel cestino l'evento sparisce davvero
  const lim = add(oggi(), -30);
  Dati.senzaRegistro(() => evTutti().filter(e => e.cestino && e.cestino.slice(0, 10) < lim).forEach(e => Dati.scrivi("ev:" + e.id, null)));
}
function avviaApp() {
  attiva = true;
  puliziaCestino();
  draw();
  if (!localStorage.getItem("masterplan.visto")) { toast("Tocca uno spazio vuoto per creare un evento"); try { localStorage.setItem("masterplan.visto", "1"); } catch { /* niente */ } }
}
Dati.suCambio(() => { if (W || Dr || C || (!ov.hidden)) daRidisegnare = true; else draw(); });
Dati.suStato(statoSync);
// ogni minuto: la riga dell'ora e il passato che sbiadisce
setInterval(() => { if (attiva && !W && !Dr && !C && ov.hidden && !document.hidden) draw(); }, 60000);
document.addEventListener("visibilitychange", () => { if (!document.hidden && attiva && !W && !Dr && !C && ov.hidden) draw(); });

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => { });
(async () => {
  try { (await Dati.avvia()) ? avviaApp() : disegnaAccesso(); }
  catch (err) { console.warn(err); disegnaAccesso("Non riesco a collegarmi. Controlla la rete e riprova."); }
})();
// in modalità prova: una porta per le prove automatiche (gli avvisi calcolati, l'importazione)
if (Dati.PROVA) window.__mp = { calcolaAvvisi, preparaICS };

// titolo su più righe: il campo cresce in altezza mentre scrivi (niente a capo veri: il titolo resta una riga sola)
function altezzaTitolo(t) { t.style.height = "auto"; const h = t.scrollHeight; if (h) t.style.height = h + "px"; else requestAnimationFrame(() => { if (t.scrollHeight) t.style.height = t.scrollHeight + "px"; }); }
document.addEventListener("input", e => {
  const t = e.target; if (!t.classList?.contains("tin")) return;
  if (/\n/.test(t.value)) t.value = t.value.replace(/\n+/g, " ");
  altezzaTitolo(t);
});
new MutationObserver(() => ov.querySelectorAll("textarea.tin").forEach(altezzaTitolo)).observe(ov, { childList: true, subtree: true });
addEventListener("resize", () => ov.querySelectorAll("textarea.tin").forEach(altezzaTitolo));
