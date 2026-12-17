// Master Plan — widget per Scriptable (iPhone).
// Mostra gli eventi di OGGI che non sono ancora finiti; quando sono finiti tutti, quelli di DOMANI.
// La prima volta aprilo dentro Scriptable (tocca ▶︎): ti chiede email e password del tuo account
// (le stesse di Master Plan). La password NON viene salvata: resta solo un "gettone" nel Portachiavi.
// Per cambiare account: aprilo in Scriptable e scegli «Esci».
// Misure: piccolo, medio (consigliato) e grande. Niente da modificare qui sotto.

const URL_SB = "https://hcseefgwbxfmtjccbrkq.supabase.co";
const CHIAVE = "sb_publishable_2m7zEzOSvmB2Gl8d5lEXfg_k3NSaOQr";   // chiave PUBBLICA (non segreta)
const APP = "https://gfeola21gf-ai.github.io/master-plan/";
const KC = "masterplan.widget";

// ---------- colori (chiaro / scuro come l'iPhone) ----------
const SFONDO = ["#ffffff", "#17181c"], TESTO = ["#14171c", "#f2f3f5"], GRIGIO = ["#6b7280", "#9aa0aa"], BLU = ["#1a66e0", "#6f9cff"];
const dyn = ([l, d]) => Color.dynamic(new Color(l), new Color(d));
const mix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return "#" + A.map((x, i) => Math.round(x * t + B[i] * (1 - t)).toString(16).padStart(2, "0")).join(""); };
const CAT0 = { studio: "#4a68e0", learnis: "#1f9a6a", allen: "#ee7034", svago: "#e05a86", pers: "#9256cf", imp: "#e9b21c" };

// ---------- date ----------
const pad = n => String(n).padStart(2, "0");
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dt = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const add = (s, n) => { const d = dt(s); d.setDate(d.getDate() + n); return iso(d); };
const dow = s => (dt(s).getDay() + 6) % 7;
const lunedi = s => add(s, -dow(s));
const diffG = (a, b) => Math.round((dt(b) - dt(a)) / 864e5);
const h2t = h => { const m = Math.round(h * 60); return Math.floor(m / 60) % 24 + ":" + pad(m % 60); };
const GGL = ["lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato", "domenica"];
const MESI = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];

// ---------- ripetizioni: la stessa regola dell'app ----------
const rip = e => !!(e && e.rr && e.rr.f && e.rr.f !== "none");
function occ(e, from, to) {
  if (!rip(e)) return e.d >= from && e.d <= to ? [e.d] : [];
  const r = e.rr, out = [], ex = new Set(e.ex || []);
  const lim = [to, e.fino || "9999", r.end === "date" && r.until ? r.until : "9999"].sort()[0];
  const conta = r.end === "count"; let n = 0;
  const ok = d => { n++; if (conta && n > r.count) return false; if (d >= from && !ex.has(d)) out.push(d); return true; };
  const f = r.f, u = f === "custom" ? r.u : f, N = f === "custom" ? Math.max(1, r.n || 1) : 1;
  if (f === "weekday") { for (let d = e.d; d <= lim; d = add(d, 1)) if (dow(d) < 5 && !ok(d)) break; return out; }
  if (u === "day") { let d = e.d; if (!conta && from > d) d = add(d, Math.floor(diffG(d, from) / N) * N); for (; d <= lim; d = add(d, N)) if (!ok(d)) break; return out; }
  if (u === "week") {
    const giorni = (f === "custom" && r.days && r.days.length ? r.days : [dow(e.d)]).slice().sort();
    let w = lunedi(e.d);
    if (!conta && from > w) w = add(w, Math.max(0, Math.floor(diffG(w, from) / (7 * N)) - 1) * 7 * N);
    for (; w <= lim; w = add(w, 7 * N)) for (const k of giorni) { const d = add(w, k); if (d < e.d) continue; if (d > lim || !ok(d)) return out; }
    return out;
  }
  if (u === "month" || u === "year") {
    const b = dt(e.d), g = b.getDate();
    for (let i = 0; i < 2400; i += N) {
      const x = u === "year" ? new Date(b.getFullYear() + i, b.getMonth(), g) : new Date(b.getFullYear(), b.getMonth() + i, g);
      if (x.getDate() !== g) continue;
      const d = iso(x); if (d > lim || !ok(d)) break;
    }
  }
  return out;
}
function delGiorno(eventi, d) {
  const out = [];
  for (const e of eventi) {
    const dur = e.ad ? diffG(e.d, e.de || e.d) : 0;
    for (const o of occ(e, add(d, -Math.max(dur, 1)), d)) {
      const x = { ...e, d: o, de: e.ad ? add(o, dur) : undefined };
      if (rip(e)) x.done = (e.fatti || []).includes(o) ? 1 : 0;
      if (x.ad ? (o <= d && x.de >= d) : o === d) out.push(x);
      else if (!x.ad && o === add(d, -1) && x.b > 24) out.push({ ...x, a: 0, b: x.b - 24, cont: 1 });   // passa la mezzanotte
    }
  }
  return out.sort((x, y) => (y.ad ? 1 : 0) - (x.ad ? 1 : 0) || x.a - y.a);
}

// ---------- accesso (gettone nel Portachiavi) ----------
async function chiama(percorso, { metodo = "GET", corpo, token } = {}) {
  const r = new Request(URL_SB + percorso);
  r.method = metodo;
  r.headers = { apikey: CHIAVE, "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}) };
  if (corpo) r.body = JSON.stringify(corpo);
  const j = await r.loadJSON();
  if (r.response.statusCode >= 400) throw new Error(j.error_description || j.msg || j.message || "errore " + r.response.statusCode);
  return j;
}
const salvaSessione = j => Keychain.set(KC, JSON.stringify({ r: j.refresh_token, a: j.access_token, scade: Date.now() + (j.expires_in - 300) * 1000 }));
async function token() {
  if (!Keychain.contains(KC)) return null;
  const s = JSON.parse(Keychain.get(KC));
  if (s.a && s.scade > Date.now()) return s.a;
  const j = await chiama("/auth/v1/token?grant_type=refresh_token", { metodo: "POST", corpo: { refresh_token: s.r } });
  salvaSessione(j);
  return j.access_token;
}
async function entra() {
  const a = new Alert();
  a.title = "Master Plan";
  a.message = "Entra con l'account delle tue app. La password non viene salvata.";
  a.addTextField("Email");
  a.addSecureTextField("Password");
  a.addAction("Entra");
  a.addCancelAction("Annulla");
  if ((await a.presentAlert()) < 0) return false;
  const j = await chiama("/auth/v1/token?grant_type=password", { metodo: "POST", corpo: { email: a.textFieldValue(0).trim(), password: a.textFieldValue(1) } });
  salvaSessione(j);
  return true;
}

// ---------- dati (con una copia per quando manca la rete) ----------
const fm = FileManager.local(), COPIA = fm.joinPath(fm.documentsDirectory(), "masterplan-widget.json");
async function dati() {
  try {
    const t = await token(); if (!t) return null;
    const righe = await chiama("/rest/v1/masterplan_dati?select=chiave,valore&or=(chiave.like.ev:*,chiave.eq.categorie)", { token: t });
    let catt = null;
    try {
      const v = await chiama("/rest/v1/cattura_dati?select=valore&chiave=like.voce:*", { token: t });
      catt = v.filter(x => x.valore && x.valore.stato === "smistare").length;
    } catch (e) { /* Cattura non c'è: pazienza */ }
    const d = { righe, catt, quando: Date.now() };
    fm.writeString(COPIA, JSON.stringify(d));
    return d;
  } catch (e) {
    if (fm.fileExists(COPIA)) return { ...JSON.parse(fm.readString(COPIA)), vecchi: true };
    throw e;
  }
}

// ---------- il widget ----------
function testo(st, t, size, peso, colore, righe = 1) {
  const x = st.addText(t);
  x.font = peso === "b" ? Font.boldSystemFont(size) : peso === "s" ? Font.semiboldSystemFont(size) : Font.mediumSystemFont(size);
  x.textColor = colore; x.lineLimit = righe;
  return x;
}
function simbolo(st, nome, size, colore) {
  const s = SFSymbol.named(nome); if (!s) return;
  s.applyFont(Font.semiboldSystemFont(size));
  const im = st.addImage(s.image); im.imageSize = new Size(size + 2, size + 2); im.tintColor = colore;
}
function pillola(st, e, col, ora, piccola) {
  const inCorso = !e.ad && e.d === iso(new Date()) && e.a <= ora && e.b > ora;
  const p = st.addStack();
  p.layoutHorizontally(); p.centerAlignContent(); p.cornerRadius = 8;
  p.size = new Size(0, piccola ? 24 : 27);
  p.backgroundColor = inCorso ? new Color(col) : Color.dynamic(new Color(mix(col, "#ffffff", .2)), new Color(mix(col, "#17181c", .32)));
  if (e.inc) { p.backgroundColor = Color.clear(); p.borderWidth = 1.5; p.borderColor = new Color(col, .8); }
  const barra = p.addStack(); barra.size = new Size(3, piccola ? 14 : 16); barra.cornerRadius = 1.5; barra.backgroundColor = inCorso ? Color.white() : new Color(col);
  p.addSpacer(7);
  const chiaro = inCorso ? Color.white() : dyn(TESTO);
  if (!piccola || !e.ad) { const h = testo(p, e.ad ? "tutto il giorno" : h2t(e.a), piccola ? 11 : 12, "s", inCorso ? new Color("#ffffff", .85) : dyn(GRIGIO)); h.font = Font.semiboldMonospacedSystemFont ? Font.semiboldMonospacedSystemFont(piccola ? 11 : 12) : h.font; p.addSpacer(6); }
  const t = testo(p, (e.inc ? "? " : "") + (e.st ? "★ " : "") + e.t, piccola ? 12 : 13, "s", chiaro);
  if (e.ty === "chk" && e.done) t.textOpacity = .45;
  p.addSpacer(); p.setPadding(0, 0, 0, 8);
}

async function crea() {
  const w = new ListWidget();
  w.backgroundColor = dyn(SFONDO);
  w.url = APP;
  const fam = config.widgetFamily || "medium";
  w.setPadding(14, 14, 14, 14);

  let D;
  try { D = await dati(); } catch (e) { testo(w, "Master Plan", 15, "b", dyn(TESTO)); w.addSpacer(4); testo(w, "Non riesco a leggere i dati: " + e.message, 12, "m", dyn(GRIGIO), 3); return w; }
  if (!D) { testo(w, "Master Plan", 15, "b", dyn(TESTO)); w.addSpacer(4); testo(w, "Apri questo script in Scriptable per entrare con il tuo account.", 12, "m", dyn(GRIGIO), 3); return w; }

  const cat = {}; let nascoste = new Set();
  const cR = D.righe.find(r => r.chiave === "categorie");
  (cR && cR.valore ? cR.valore : Object.entries(CAT0).map(([id, c]) => ({ id, c }))).forEach(c => { cat[c.id] = c.c; if (c.off) nascoste.add(c.id); });
  const eventi = D.righe.filter(r => r.chiave.startsWith("ev:") && r.valore && !r.valore.cestino && !nascoste.has(r.valore.k)).map(r => ({ ...r.valore, id: r.chiave.slice(3) }));
  const now = new Date(), T = iso(now), ora = now.getHours() + now.getMinutes() / 60;
  const oggiTutti = delGiorno(eventi, T);
  const restanti = oggiTutti.filter(e => e.ad || e.b > ora);
  // domani: quando gli eventi di oggi sono finiti (o, se oggi non c'era niente a orario, dalle 18)
  const domani = !restanti.some(e => !e.ad) && (oggiTutti.some(e => !e.ad) || ora >= 18);
  const giorno = domani ? add(T, 1) : T;
  const L = domani ? delGiorno(eventi, giorno) : restanti;
  const colore = e => cat[e.k] || "#5f6b7a";
  const N = { small: 3, medium: 4, large: 8 }[fam] || 4;

  const riga = w.addStack(); riga.layoutHorizontally();
  if (fam !== "small") {
    // colonna sinistra: la data
    const sx = riga.addStack(); sx.layoutVertically(); if (fam !== "large") sx.size = new Size(86, 0);
    testo(sx, domani ? "domani" : GGL[dow(giorno)], 13, "s", dyn(BLU));
    testo(sx, String(dt(giorno).getDate()), 40, "b", dyn(TESTO));
    testo(sx, domani ? GGL[dow(giorno)] + " " + dt(giorno).getDate() + " " + MESI[dt(giorno).getMonth()] : MESI[dt(giorno).getMonth()] + " " + dt(giorno).getFullYear(), 11, "m", dyn(GRIGIO));
    sx.addSpacer();
    const nT = L.filter(e => !e.ad).length;
    testo(sx, domani ? (oggiTutti.length ? "oggi è finito" : "oggi niente") : nT ? `ancora ${nT} oggi` : "", 11, "m", dyn(GRIGIO), 2);
    if (D.catt) { sx.addSpacer(4); const c = sx.addStack(); c.centerAlignContent(); simbolo(c, "tray", 10, dyn(GRIGIO)); c.addSpacer(4); testo(c, `${D.catt} in Cattura`, 11, "s", dyn(GRIGIO)); }
    if (fam === "large") { riga.addSpacer(); }
    else riga.addSpacer(12);
  }
  if (fam === "large") w.addSpacer(12);
  const dx = fam === "large" ? w.addStack() : riga.addStack();
  dx.layoutVertically(); dx.spacing = 5;
  if (fam === "small") {
    const h = dx.addStack(); h.centerAlignContent();
    testo(h, domani ? "domani" : GGL[dow(giorno)].slice(0, 3), 13, "s", dyn(BLU)); h.addSpacer(5);
    testo(h, String(dt(giorno).getDate()), 13, "b", dyn(TESTO)); h.addSpacer();
    if (D.catt) { simbolo(h, "tray", 10, dyn(GRIGIO)); h.addSpacer(2); testo(h, String(D.catt), 11, "s", dyn(GRIGIO)); }
  } else if (fam !== "large") testo(dx, domani ? "DOMANI" : "OGGI", 10, "s", dyn(GRIGIO));
  if (!L.length) { dx.addSpacer(); testo(dx, domani ? "Domani è libero." : "Niente in programma.", 13, "m", dyn(GRIGIO), 2); dx.addSpacer(); }
  else {
    L.slice(0, N).forEach(e => pillola(dx, e, colore(e), domani ? -1 : ora, fam === "small"));
    if (L.length > N) testo(dx, `+${L.length - N} dopo`, 11, "s", dyn(GRIGIO));
    dx.addSpacer();
  }
  if (D.vecchi) { w.addSpacer(2); testo(w, "senza rete: dati di " + new Date(D.quando).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" }), 9, "m", dyn(GRIGIO)); }

  // si aggiorna alla fine dell'evento in corso o al prossimo inizio (al massimo tra 15 minuti)
  const prossimo = L.filter(e => !e.ad && !domani).flatMap(e => [e.a, e.b]).filter(h => h > ora).sort((a, b) => a - b)[0];
  const tra = prossimo != null ? Math.min(15, (prossimo - ora) * 60 + 1) : 15;
  w.refreshAfterDate = new Date(Date.now() + Math.max(5, tra) * 6e4);
  return w;
}

// ---------- avvio ----------
if (config.runsInWidget) {
  Script.setWidget(await crea());
} else {
  if (!Keychain.contains(KC)) {
    try { await entra(); } catch (e) { const a = new Alert(); a.title = "Non sono entrato"; a.message = e.message; a.addAction("OK"); await a.presentAlert(); }
  } else {
    const a = new Alert(); a.title = "Master Plan"; a.message = "Il widget è collegato al tuo account.";
    a.addAction("Mostra l'anteprima"); a.addDestructiveAction("Esci"); a.addCancelAction("Chiudi");
    const s = await a.presentAlert();
    if (s === 1) { Keychain.remove(KC); if (fm.fileExists(COPIA)) fm.remove(COPIA); }
  }
  if (Keychain.contains(KC)) await (await crea()).presentMedium();
}
Script.complete();
