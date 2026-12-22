"use strict";
/* ========== Βοηθητικά ========== */
const $ = id => document.getElementById(id);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const PROD = window.PRODUCTS, BY = Object.fromEntries(PROD.map(p => [p.id, p]));
const eur = n => n.toLocaleString("el-GR", { style: "currency", currency: "EUR" });
const num = (n, d = 2) => n.toLocaleString("el-GR", { minimumFractionDigits: d, maximumFractionDigits: d });
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
function el(tag, props = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null) continue;
    if (k.startsWith("on")) n.addEventListener(k.slice(2), v); else if (k in n && k !== "list" && k !== "form") n[k] = v; else n.setAttribute(k, v);
  }
  n.append(...kids.flat().filter(k => k != null)); return n;
}
let toastT;
function toast(msg, label, fn) {
  const t = $("toast"); t.firstElementChild.textContent = msg; const b = t.lastElementChild;
  b.hidden = !label; b.textContent = label || ""; b.onclick = () => { t.hidden = true; fn(); };
  t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 7000);
}

/* ========== Σχέδια για προϊόντα χωρίς φωτογραφία ========== */
const roll = (c, s = "", id = "") => `<defs>${s}</defs><path d="M18 30h50l14 42H32z" fill="${id ? `url(#${id})` : c}"/><rect x="12" y="20" width="62" height="16" rx="8" fill="${c}"/><circle cx="74" cy="28" r="8" fill="#d8c8a4"/><circle cx="74" cy="28" r="3" fill="#6d5e3d"/>`;
const pat = (id, body, n = 8) => `<pattern id="${id}" width="${n}" height="${n}" patternUnits="userSpaceOnUse">${body}</pattern>`;
const ICON = {
  twill: () => roll("#2b2f31", pat("tw", '<path fill="#24282a" d="M0 0h8v8H0z"/><path d="M-2 6 6-2M2 10 10 2" stroke="#596063" stroke-width="2.4"/>'), "tw"),
  plain: () => roll("#2b2f31", pat("pl", '<path fill="#24282a" d="M0 0h8v8H0z"/><path d="M0 0h4v4H0zM4 4h4v4H4z" fill="#596063"/>'), "pl"),
  ud: () => roll("#2b2f31", pat("ud", '<path fill="#24282a" d="M0 0h8v8H0z"/><path d="M0 2h8M0 6h8" stroke="#596063" stroke-width="1.6"/>'), "ud"),
  peel: () => roll("#e9ebea", pat("pe", '<path fill="#eef0ef" d="M0 0h12v12H0z"/><path d="M6 0v12" stroke="#c23b2c"/>', 12), "pe"),
  mesh: () => roll("#3f9b66", pat("me", '<path d="M0 3h6M3 0v6" stroke="#2f8f5b" stroke-width="1.4"/>', 6), "me"),
  bag: () => roll("#5f9fd0", "", "") .replace('fill="#5f9fd0"/><rect', 'fill="#5f9fd099"/><rect'),
  foam: () => '<path d="M12 56 58 40l32 14-46 18z" fill="#e6d9a8"/><path d="M12 56v9l32 16v-9zM44 72v9l46-18v-9z" fill="#c9b981"/><path d="M24 52l32 15M36 48l32 15M47 44l32 14M22 61l46-17M33 66l46-17" stroke="#b7a66a"/>',
  resin: () => '<rect x="14" y="34" width="42" height="50" rx="5" fill="#dfe5d8" stroke="#8c9494"/><path d="M14 54h42v25a5 5 0 0 1-5 5H19a5 5 0 0 1-5-5z" fill="#dcae4b"/><rect x="24" y="24" width="14" height="10" rx="2" fill="#2b2f31"/><rect x="62" y="48" width="22" height="36" rx="4" fill="#fff" stroke="#8c9494"/><rect x="67" y="40" width="12" height="8" rx="2" fill="#a8321f"/>',
  bottle: () => '<path d="M36 34h28v44a6 6 0 0 1-6 6H42a6 6 0 0 1-6-6z" fill="#fff" stroke="#8c9494" stroke-width="2"/><rect x="42" y="18" width="16" height="16" rx="3" fill="#2b2f31"/><path d="M36 52h28v18H36z" fill="#dcae4b"/>',
  tin: () => '<ellipse cx="50" cy="66" rx="32" ry="13" fill="#8a6d1c"/><path d="M18 44h64v22H18z" fill="#d6ac22"/><ellipse cx="50" cy="44" rx="32" ry="13" fill="#f0c419"/><ellipse cx="50" cy="44" rx="25" ry="9" fill="#f6dc78"/>',
  tape: () => '<circle cx="50" cy="50" r="32" fill="#f0c419"/><circle cx="50" cy="50" r="25" fill="none" stroke="#b8930c" stroke-width="2"/><circle cx="50" cy="50" r="16" fill="#fff" stroke="#b8930c" stroke-width="3"/><path d="M50 82h36" stroke="#f0c419" stroke-width="7"/>',
  spiral: () => '<path d="M12 60q6-26 12 0t12 0 12 0 12 0 12 0 12 0" fill="none" stroke="#8c9aa0" stroke-width="5"/>',
  tube: () => '<path d="M22 72a28 28 0 1 1 56 0" fill="none" stroke="#a9bcc4" stroke-width="10"/><path d="M34 72a16 16 0 1 1 32 0" fill="none" stroke="#cfdde2" stroke-width="7"/>',
  tee: () => '<path d="M14 36h72v16H58v32H42V52H14z" fill="#f4f5f4" stroke="#6b7478" stroke-width="3"/><path d="M22 34v20M30 34v20M70 34v20M78 34v20M40 68h20M40 76h20" stroke="#6b7478" stroke-width="2"/>',
  valve: () => '<path d="M10 48h80v14H10z" fill="#e4eaec" stroke="#6b7478" stroke-width="2"/><circle cx="50" cy="55" r="15" fill="#fff" stroke="#6b7478" stroke-width="3"/><rect x="45" y="20" width="10" height="34" rx="3" fill="#a8321f"/>',
  spray: () => '<rect x="36" y="34" width="28" height="52" rx="4" fill="#2b6fb3"/><path d="M40 34q0-10 10-10t10 10z" fill="#c9d1d3"/><rect x="45" y="15" width="10" height="10" fill="#a8321f"/><path d="M36 50h28v16H36z" fill="#fff"/>',
  pump: () => '<rect x="14" y="42" width="44" height="30" rx="4" fill="#2b6fb3"/><rect x="56" y="36" width="28" height="36" rx="4" fill="#44505a"/><path d="M22 48v18M30 48v18M38 48v18M46 48v18" stroke="#7fb0dd" stroke-width="3"/><path d="M12 74h76v7H12z" fill="#22282c"/><path d="M34 42V28h32v8" fill="none" stroke="#22282c" stroke-width="5"/><circle cx="70" cy="56" r="7" fill="#f0c419"/>',
  tank: () => '<path d="M24 36h52v44a6 6 0 0 1-6 6H30a6 6 0 0 1-6-6z" fill="#c5cdd0"/><path d="M20 28h60v10H20z" fill="#7a868b"/><path d="M34 28V16M66 28V16" stroke="#7a868b" stroke-width="6"/><circle cx="50" cy="20" r="9" fill="#fff" stroke="#22282c" stroke-width="3"/><path d="M50 20l4-5" stroke="#a8321f" stroke-width="2"/>',
  gauge: () => '<rect x="44" y="72" width="12" height="16" fill="#b99b3c"/><circle cx="50" cy="44" r="31" fill="#fff" stroke="#59656a" stroke-width="6"/><path d="M31 58a24 24 0 1 1 38 0" fill="none" stroke="#1d6b4f" stroke-width="4"/><path d="M50 44 34 34" stroke="#a8321f" stroke-width="4"/><circle cx="50" cy="44" r="4"/>',
  kit: () => '<path d="M12 44h76v38H12z" fill="#c79b62"/><path d="M12 44 26 28h48l14 16z" fill="#e0b981"/><path d="M42 28h16v54H42z" fill="#f0c419"/>',
  scissors: () => '<circle cx="28" cy="74" r="11" fill="none" stroke="#a8321f" stroke-width="7"/><circle cx="66" cy="78" r="11" fill="none" stroke="#a8321f" stroke-width="7"/><path d="M34 65 66 14 52 56zM62 67 34 16l18 44z" fill="#8d999d"/>',
  knife: () => '<path d="M16 78 58 36l10 10-42 42z" fill="#22282c"/><path d="M58 36 80 12l4 18-16 16z" fill="#b9c3c7"/><path d="M30 72l24-24" stroke="#f0c419" stroke-width="4"/>',
  cup: () => '<path d="M24 22h52l-7 62H31z" fill="#eef4f5" stroke="#8c9aa0" stroke-width="3"/><path d="M29 56h42l-3 26H32z" fill="#dcae4b"/><path d="M60 34h10M59 44h10M58 54h10" stroke="#59656a" stroke-width="2"/>',
  grinder: () => '<path d="M36 34h50v18H36z" fill="#e0752d"/><path d="M20 30h20v26H20z" fill="#59656a"/><path d="M8 58h44v7H8z" fill="#22282c"/><path d="M60 52v18" stroke="#22282c" stroke-width="8"/>',
  mask: () => '<path d="M28 34q22-20 44 0l4 26q-26 32-52 0z" fill="#7d898e"/><circle cx="50" cy="60" r="9" fill="#dfe4e5"/><circle cx="20" cy="58" r="14" fill="#a14a78"/><circle cx="80" cy="58" r="14" fill="#a14a78"/>',
  filter: () => '<circle cx="36" cy="52" r="24" fill="#d8dedf" stroke="#7d898e" stroke-width="4"/><circle cx="66" cy="56" r="24" fill="#eef1f1" stroke="#7d898e" stroke-width="4"/><circle cx="66" cy="56" r="9" fill="#7d898e"/>',
  gloves: () => '<path d="M36 88V56L24 42l7-6 10 9V20h8v22h3V16h8v26h3V21h7v38q0 12-6 18v11z" fill="#3c82c4"/><path d="M36 80h28" stroke="#23598d" stroke-width="3"/>',
  glasses: () => '<path d="M12 42h76v12q-4 16-18 16-12 0-16-12h-8q-4 12-16 12-14 0-18-16z" fill="#cfe3ea" stroke="#59656a" stroke-width="4"/>',
  suit: () => '<path d="M40 24q10-14 20 0l16 10 6 32-9 2-7-20v40H54V66h-8v22H34V48l-7 20-9-2 6-32z" fill="#fff" stroke="#7d898e" stroke-width="3"/><path d="M50 28v36" stroke="#7d898e" stroke-width="2"/>'
};
let uid = 0;
function pic(p) {
  const box = el("span", { className: "pic" });
  const draw = () => { const k = "i" + (++uid); box.title = "Σχέδιο, όχι φωτογραφία"; box.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${ICON[p.icon]().replace(/id="(\w+)"/g, `id="$1${k}"`).replace(/url\(#(\w+)\)/g, `url(#$1${k})`)}</svg>`; };
  if (p.img) box.append(el("img", { src: p.img, alt: p.name, loading: "lazy", referrerPolicy: "no-referrer", onerror: draw })); else draw();
  return box;
}

/* ========== Λίστα αγορών ========== */
let list = clean(store.get("carbon-list", {}));
function clean(o) { const r = {}; for (const [k, v] of Object.entries(o || {})) { const q = Math.min(9999, Math.floor(Number(v))); if (BY[k] && q > 0) r[k] = q; } return r; }
const unitPrice = (p, q) => (p.tiers || []).reduce((a, [n, v]) => q >= n ? v : a, p.price);
/* φτηνότερη μεγαλύτερη ποσότητα, π.χ. τα 10 μέτρα κοστίζουν λιγότερο από τα 9 */
const better = (p, q) => q > 0 && (p.tiers || []).map(t => t[0]).find(n => n > q && lineCost(p, n) <= lineCost(p, q));
const lineCost = (p, q) => Math.round(unitPrice(p, q) * q * 100) / 100;
const total = l => Object.entries(l).reduce((s, [k, q]) => s + lineCost(BY[k], q), 0);
const chosen = () => PROD.filter(p => list[p.id]);
function setList(l) { list = clean(l); store.set("carbon-list", list); renderRows(); renderGear(); sums(); }
function setQty(id, q) { if (q > 0) list[id] = Math.min(9999, q); else delete list[id]; store.set("carbon-list", list); sums(); }
function addMany(o, msg) {
  const before = { ...list }, l = { ...list };
  for (const [k, q] of Object.entries(o)) l[k] = (l[k] || 0) + q;
  setList(l); toast(msg, "Αναίρεση", () => setList(before));
}
function sums() {
  const t = eur(total(list)), n = Object.keys(list).length;
  $("navsum").textContent = $("tot").textContent = t;
  $("cnt").textContent = n === 0 ? "Η λίστα είναι άδεια" : n === 1 ? "1 υλικό" : n + " υλικά";
  for (const b of ["xpdf", "xxls", "share", "clear"]) $(b).disabled = !n;
}
const ui = { f: "all" };
function qtyBox(p, after) {
  const inp = el("input", { type: "text", inputMode: "numeric", value: list[p.id] || 0, "aria-label": "Ποσότητα: " + p.name });
  const put = q => { q = Math.max(0, Math.min(9999, q || 0)); inp.value = q; setQty(p.id, q); after(q); };
  inp.oninput = () => { const q = parseInt(inp.value.replace(/\D/g, ""), 10) || 0; setQty(p.id, q); after(q); };
  inp.onblur = () => put(parseInt(inp.value.replace(/\D/g, ""), 10)); inp.onfocus = () => inp.select();
  return el("span", { className: "qty" }, el("button", { type: "button", textContent: "−", "aria-label": "Λιγότερο", onclick: () => put((list[p.id] || 0) - 1) }), inp,
    el("button", { type: "button", textContent: "+", "aria-label": "Περισσότερο", onclick: () => put((list[p.id] || 0) + 1) }));
}
const fold = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
function renderRows() {
  const q = fold($("q").value.trim()), fc = $("fcat").value, out = [];
  for (const [c, cname] of CATEGORIES) {
    const ps = PROD.filter(p => p.cat === c && (!fc || fc === c) && (ui.f === "all" || list[p.id]) && (!q || fold(p.name + " " + p.desc + " " + p.code + " " + cname).includes(q)));
    if (!ps.length) continue;
    out.push(el("tr", { className: "cat" }, el("td", { colSpan: 6, textContent: cname })));
    for (const p of ps) {
      const price = el("td", { className: "r" }), cost = el("td", { className: "r" }), tr = el("tr");
      const upd = n => { const u = unitPrice(p, n); price.replaceChildren(eur(u), el("br"), el("small", { textContent: "ανά " + p.unit })); if (p.tiers) price.append(el("br"), el("small", { textContent: p.tiers.map(([a, b]) => `${a}+: ${eur(b)}`).join(", ") })); cost.textContent = n ? eur(lineCost(p, n)) : "–"; const bt = better(p, n); if (bt) cost.append(el("br"), el("small", { textContent: `Τα ${bt}: ${eur(lineCost(p, bt))}` })); tr.className = n ? "on" : ""; };
      tr.append(el("td", {}, pic(p)), el("td", {}, el("h3", {}, el("a", { href: p.url, target: "_blank", rel: "noopener", textContent: p.name })), el("p", { textContent: p.desc })), el("td", { textContent: p.dim }), price, el("td", {}, qtyBox(p, upd)), cost);
      upd(list[p.id] || 0); out.push(tr);
    }
  }
  if (!out.length) out.push(el("tr", {}, el("td", { colSpan: 6, textContent: ui.f === "sel" && !q ? "Δεν έχεις βάλει ακόμα υλικά. Πάτα «Όλα» ή ξεκίνα από τον υπολογιστή." : "Δεν βρέθηκε υλικό. Δοκίμασε άλλη λέξη." })));
  $("rows").replaceChildren(...out);
}

/* ---------- Εξαγωγές ---------- */
const stamp = () => { const d = new Date(), z = n => String(n).padStart(2, "0"); return { f: `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`, g: `${z(d.getDate())}/${z(d.getMonth() + 1)}/${d.getFullYear()}` }; };
function save(data, type, name) { const a = el("a", { href: URL.createObjectURL(new Blob([data], { type })), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
function makePdf() {
  const d = new V.jsPDF({ unit: "mm", format: "a4" });
  d.addFileToVFS("r.ttf", V.FONT_R); d.addFont("r.ttf", "C", "normal"); d.addFileToVFS("b.ttf", V.FONT_B); d.addFont("b.ttf", "C", "bold");
  d.setFont("C", "bold"); d.setFontSize(18); d.text("Λίστα αγορών", 14, 19);
  d.setFont("C", "normal"); d.setFontSize(9.5); d.setTextColor(90); d.text(`Ημερομηνία ${stamp().g}. Τιμές andreou.gr με ΦΠΑ στις ${PRICES_DATE}, χωρίς μεταφορικά.`, 14, 25.5);
  const body = [];
  for (const [c, cn] of CATEGORIES) { const ps = chosen().filter(p => p.cat === c); if (!ps.length) continue; body.push([{ content: cn, colSpan: 5, styles: { fontStyle: "bold", fillColor: [226, 231, 229] } }]); for (const p of ps) { const q = list[p.id]; body.push([{ content: p.name + (p.code ? "\n" + p.code : ""), url: p.url }, p.dim, `${q} ${plural(p.unit, q)}`, eur(unitPrice(p, q)), eur(lineCost(p, q))]); } }
  V.autoTable(d, { startY: 31, margin: { left: 14, right: 14, bottom: 16 }, head: [["Υλικό", "Διαστάσεις", "Ποσότητα", "Τιμή", "Κόστος"]], body, foot: [[{ content: "Σύνολο με ΦΠΑ", colSpan: 4 }, eur(total(list))]], showFoot: "lastPage", theme: "grid", rowPageBreak: "avoid",
    styles: { font: "C", fontSize: 9, cellPadding: 2.2, textColor: 25, lineColor: [205, 211, 209], lineWidth: .15 }, headStyles: { fontStyle: "bold", fillColor: [27, 30, 32], textColor: 255 }, footStyles: { fontStyle: "bold", fillColor: [240, 196, 25], textColor: 25, fontSize: 11 },
    columnStyles: { 0: { cellWidth: 66 }, 1: { cellWidth: 48 }, 2: { cellWidth: 26 }, 3: { cellWidth: 20, halign: "right" }, 4: { cellWidth: 22, halign: "right" } },
    didParseCell: h => { if (h.section !== "body" && h.column.index >= 3) h.cell.styles.halign = "right"; },
    didDrawCell: h => { if (h.section === "body" && h.cell.raw && h.cell.raw.url) d.link(h.cell.x, h.cell.y, h.cell.width, h.cell.height, { url: h.cell.raw.url }); } });
  const n = d.getNumberOfPages(); for (let i = 1; i <= n; i++) { d.setPage(i); d.setFont("C", "normal"); d.setFontSize(8.5); d.setTextColor(110); d.text(`Σελίδα ${i} από ${n}`, 196, 290, { align: "right" }); }
  return d.output("arraybuffer");
}
function makeXlsx() {
  const x = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const t = (r, v, s = 0) => `<c r="${r}" s="${s}" t="inlineStr"><is><t>${x(v)}</t></is></c>`, n = (r, v, s) => `<c r="${r}" s="${s}"><v>${v}</v></c>`;
  const ps = chosen(), H = ["Κατηγορία", "Υλικό", "Κωδικός", "Διαστάσεις", "Μονάδα", "Ποσότητα", "Τιμή με ΦΠΑ", "Κόστος", "Σελίδα προϊόντος"], L = "ABCDEFGHI";
  const cat = Object.fromEntries(CATEGORIES.map(c => [c[0], c[1]])); const rows = [], links = [], rels = [];
  rows.push(`<row r="1" ht="24" customHeight="1">${t("A1", "Λίστα αγορών", 1)}</row>`, `<row r="2">${t("A2", `Ημερομηνία ${stamp().g}. Τιμές andreou.gr στις ${PRICES_DATE}, χωρίς μεταφορικά. Αν αλλάξεις ποσότητα πάνω ή κάτω από όριο έκπτωσης, άλλαξε και την τιμή.`)}</row>`, `<row r="4">${H.map((h, i) => t(L[i] + 4, h, i > 4 && i < 8 ? 6 : 2)).join("")}</row>`);
  ps.forEach((p, i) => { const r = 5 + i, q = list[p.id]; rows.push(`<row r="${r}">${t("A" + r, cat[p.cat], 7)}${t("B" + r, p.name, 7)}${t("C" + r, p.code, 7)}${t("D" + r, p.dim, 7)}${t("E" + r, p.unit, 7)}${n("F" + r, q, 7)}${n("G" + r, unitPrice(p, q), 3)}<c r="H${r}" s="3"><f>ROUND(F${r}*G${r},2)</f><v>${lineCost(p, q)}</v></c>${t("I" + r, p.url, 4)}</row>`); links.push(`<hyperlink ref="I${r}" r:id="rId${i + 1}"/>`); rels.push(`<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="${x(p.url)}" TargetMode="External"/>`); });
  const e = 4 + ps.length, T = e + 1; rows.push(`<row r="${T}">${t("A" + T, "Σύνολο με ΦΠΑ", 5)}${"BCDEFG".split("").map(c => `<c r="${c}${T}" s="5"/>`).join("")}<c r="H${T}" s="5"><f>SUM(H5:H${e})</f><v>${Math.round(total(list) * 100) / 100}</v></c></row>`);
  const W = [24, 44, 18, 40, 13, 11, 14, 14, 60], X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', M = "http://schemas.openxmlformats.org/spreadsheetml/2006/main", R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships", O = "application/vnd.openxmlformats-officedocument.spreadsheetml.";
  const F = {
    "[Content_Types].xml": `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${O}sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${O}worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="${O}styles+xml"/></Types>`,
    "_rels/.rels": `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    "xl/workbook.xml": `<workbook xmlns="${M}" xmlns:r="${R}"><sheets><sheet name="Λίστα αγορών" sheetId="1" r:id="rId1"/></sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`,
    "xl/_rels/workbook.xml.rels": `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${R}/styles" Target="styles.xml"/></Relationships>`,
    "xl/styles.xml": `<styleSheet xmlns="${M}"><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.00\\ &quot;€&quot;"/></numFmts><fonts count="5"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="16"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><u/><sz val="11"/><color rgb="FF1F5C99"/><name val="Calibri"/></font><font><b/><sz val="12"/><name val="Calibri"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1B1E20"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF0C419"/></patternFill></fill></fills><borders count="2"><border/><border><bottom style="thin"><color rgb="FFD0D6D4"/></bottom></border></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="8"><xf/><xf fontId="1" applyFont="1"/><xf fontId="2" fillId="2" applyFont="1" applyFill="1"/><xf numFmtId="164" borderId="1" applyNumberFormat="1" applyBorder="1"/><xf fontId="3" borderId="1" applyFont="1" applyBorder="1"/><xf numFmtId="164" fontId="4" fillId="3" applyNumberFormat="1" applyFont="1" applyFill="1"/><xf fontId="2" fillId="2" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="right"/></xf><xf borderId="1" applyBorder="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
    "xl/worksheets/sheet1.xml": `<worksheet xmlns="${M}" xmlns:r="${R}"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0" showGridLines="0"><pane ySplit="4" topLeftCell="A5" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${W.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("")}</cols><sheetData>${rows.join("")}</sheetData><autoFilter ref="A4:I${e}"/><hyperlinks>${links.join("")}</hyperlinks><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>`,
    "xl/worksheets/_rels/sheet1.xml.rels": `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels.join("")}</Relationships>`
  };
  return V.zipSync(Object.fromEntries(Object.entries(F).map(([k, v]) => [k, V.strToU8(X + v)])));
}
const shareUrl = () => location.href.split(/[?#]/)[0] + "?l=" + Object.entries(list).map(([k, q]) => k + "." + q).join("_") + "#lista";
function readShared() {
  const m = new URLSearchParams(location.search).get("l"); if (!m) return;
  const l = clean(Object.fromEntries(m.split("_").map(s => s.split(".")))); history.replaceState(null, "", location.pathname + location.hash);
  const n = Object.keys(l).length; if (!n || JSON.stringify(l) === JSON.stringify(list)) return;
  if (!Object.keys(list).length) { list = l; store.set("carbon-list", list); return; }
  const s = $("shared"), [a, b] = $$("button", s); s.hidden = false; s.firstElementChild.textContent = `Το link έχει άλλη λίστα, με ${n} υλικά και σύνολο ${eur(total(l))}. Αν τη φορτώσεις, θα αντικαταστήσει τη δική σου.`;
  a.onclick = () => { const old = { ...list }; s.hidden = true; setList(l); toast("Η λίστα φορτώθηκε.", "Αναίρεση", () => setList(old)); }; b.onclick = () => s.hidden = true;
}

/* ========== Τι χρειάζεται ========== */
const NEED = { must: "Απαραίτητο", sandwich: "Για sandwich", opt: "Προαιρετικό" };
function renderGear() {
  $("gear").replaceChildren(...CATEGORIES.map(([c, n, d]) => el("section", { className: "gcat", id: "c-" + c }, el("h2", { textContent: n }), el("p", { textContent: d }),
    el("div", { className: "cards" }, PROD.filter(p => p.cat === c).map(p => el("div", { className: "card" }, pic(p),
      el("h3", {}, el("a", { href: p.url, target: "_blank", rel: "noopener", textContent: p.name })), el("div", {}, el("span", { className: "badge " + p.need, textContent: NEED[p.need] }), el("p", { textContent: p.desc })),
      el("div", { className: "foot" }, el("span", {}, el("b", { textContent: eur(p.price) }), " ", el("small", { textContent: "ανά " + p.unit })),
        el("button", { className: "btn", textContent: list[p.id] ? `Στη λίστα: ${list[p.id]}` : "Πρόσθεσε", "aria-label": "Πρόσθεσε στη λίστα: " + p.name, onclick: () => addMany({ [p.id]: 1 }, "Μπήκε στη λίστα.") }))))))),
    el("section", { className: "gcat", id: "c-extra" }, el("h2", { textContent: "Χρειάζονται επίσης" }), el("p", { textContent: "Δεν έχουν τιμή εδώ και δεν μετράνε στο σύνολο." }),
      el("ul", { className: "plain" }, EXTRAS.map(([n, d, u]) => el("li", {}, el("b", { textContent: n + ". " }), d + " ", u ? el("a", { href: u, target: "_blank", rel: "noopener", textContent: "Άνοιγμα κατηγορίας" }) : null)))));
}
/* τι έχει μέσα το Starter Kit, για σύγκριση με χωριστή αγορά */
const KIT = { pump125: 1, tank91: 1, gauge: 1, tube: 15, spiral: 15, tee: 20, peel: 6, mesh: 6, bag: 6, tape: 2, tc42: 1 };
function kitHint() {
  const sep = total(KIT);
  $("kithint").replaceChildren(el("p", {}, el("b", { textContent: "Αν ξεκινάς από το μηδέν, δες το Starter Kit. " }), `Κοστίζει ${eur(BY.kit.price)}. Τα βασικά που περιέχει, αγορασμένα χωριστά, βγαίνουν περίπου ${eur(Math.round(sep / 10) * 10).replace(",00", "")}. Ρώτα το κατάστημα ποιους ακριβώς τύπους έχει μέσα.`),
    el("button", { className: "btn main", textContent: "Βάλε το kit στη λίστα", onclick: () => addMany({ kit: 1 }, "Το kit μπήκε στη λίστα.") }),
    el("button", { className: "btn", textContent: "Βάλε εργαλεία και προστασία", onclick: () => addMany(Object.fromEntries(PROD.filter(p => ["ergaleia", "prostasia"].includes(p.cat) && p.need === "must").map(p => [p.id, p.id === "cup" ? 4 : 1])), "Τα βασικά εργαλεία και η προστασία μπήκαν στη λίστα.") }));
}

/* ========== 3D: κοινά ========== */
const T = window.V && V.THREE, CALM = matchMedia("(prefers-reduced-motion: reduce)").matches;
function canvasTex(size, draw, rep = 1) { const c = el("canvas"); c.width = c.height = size; draw(c.getContext("2d"), size); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.repeat.set(rep, rep); return t; }
const TEX = {
  twill: r => canvasTex(256, (g, s) => { const n = 8, u = s / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const warp = ((x + y) % 4) < 2; const gr = warp ? g.createLinearGradient(x * u, 0, x * u + u, 0) : g.createLinearGradient(0, y * u, 0, y * u + u); const [a, b] = warp ? ["#15181a", "#4b5256"] : ["#0e1011", "#2a2f31"]; gr.addColorStop(0, a); gr.addColorStop(.5, b); gr.addColorStop(1, a); g.fillStyle = gr; g.fillRect(x * u, y * u, u, u); } }, r),
  plain: r => canvasTex(256, (g, s) => { const n = 8, u = s / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const w = (x + y) % 2; const gr = w ? g.createLinearGradient(x * u, 0, x * u + u, 0) : g.createLinearGradient(0, y * u, 0, y * u + u); gr.addColorStop(0, "#121516"); gr.addColorStop(.5, w ? "#4b5256" : "#2a2f31"); gr.addColorStop(1, "#121516"); g.fillStyle = gr; g.fillRect(x * u, y * u, u, u); } }, r),
  foam: r => canvasTex(256, (g, s) => { g.fillStyle = "#e9dcab"; g.fillRect(0, 0, s, s); g.strokeStyle = "#c2b072"; g.lineWidth = 5; for (let i = 0; i <= s; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, s); g.moveTo(0, i); g.lineTo(s, i); g.stroke(); } g.fillStyle = "#8d7a3d"; for (let y = 32; y < s; y += 64) for (let x = 32; x < s; x += 64) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } }, r),
  peel: r => canvasTex(256, (g, s) => { g.fillStyle = "#f1f3f2"; g.fillRect(0, 0, s, s); g.strokeStyle = "#dfe3e1"; for (let i = 0; i < s; i += 8) { g.beginPath(); g.moveTo(0, i); g.lineTo(s, i); g.stroke(); } g.strokeStyle = "#c23b2c"; g.lineWidth = 5; for (let i = 32; i < s; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, s); g.stroke(); } }, r),
  mesh: r => canvasTex(256, (g, s) => { g.clearRect(0, 0, s, s); g.strokeStyle = "#2f9a60"; g.lineWidth = 9; for (let i = 0; i <= s; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, s); g.moveTo(0, i); g.lineTo(s, i); g.stroke(); } }, r)
};
const std = o => new T.MeshStandardMaterial({ side: T.DoubleSide, ...o });
const MAT = {
  carbon: r => std({ map: TEX.twill(r), roughness: .42, metalness: .35 }), plain: r => std({ map: TEX.plain(r), roughness: .42, metalness: .35 }),
  foam: r => std({ map: TEX.foam(r), roughness: .9 }), peel: r => std({ map: TEX.peel(r), roughness: .85 }), mesh: r => std({ map: TEX.mesh(r), transparent: true, alphaTest: .25, roughness: .7 })
};
class Viewer {
  constructor(box, pos, target = [0, 0, 0]) {
    this.box = box; this.scene = new T.Scene();
    this.r = new T.WebGLRenderer({ antialias: true, alpha: true }); this.r.setPixelRatio(Math.min(2, devicePixelRatio)); this.r.toneMapping = T.ACESFilmicToneMapping;
    box.append(this.r.domElement); this.cam = new T.PerspectiveCamera(34, 1, .01, 200); this.cam.position.set(...pos);
    this.c = new V.OrbitControls(this.cam, this.r.domElement); this.c.target.set(...target); this.c.enableDamping = false; this.c.enablePan = false; this.c.maxPolarAngle = 1.75; this.c.enableZoom = false; this.c.addEventListener("change", () => this.draw());
    const pm = new T.PMREMGenerator(this.r); this.scene.environment = pm.fromScene(new V.RoomEnvironment(), .04).texture; this.scene.environmentIntensity = .75;
    const l = new T.DirectionalLight(0xffffff, 1.6); l.position.set(3, 6, 4); this.scene.add(l); this.tags = []; this.anim = null; this.fit = 1;
    new ResizeObserver(() => this.size()).observe(box); this.size();
  }
  size() { const w = this.box.clientWidth, h = this.box.clientHeight; if (!w || !h) return; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.fov = w / h < 1.35 ? Math.min(60, 34 * 1.35 / (w / h)) : 34; this.cam.updateProjectionMatrix(); this.draw(); }
  tag(list) { this.tags.forEach(t => t.n.remove()); this.tags = list.map(([text, p]) => { const n = el("div", { className: "tag", textContent: text }); this.box.append(n); return { n, p }; }); }
  draw() { if (this.q) return; this.q = requestAnimationFrame(() => { this.q = 0; this.now(); }); }
  now() {
    if (!this.box.clientWidth) return; this.r.render(this.scene, this.cam); const w = this.box.clientWidth, h = this.box.clientHeight;
    for (const { n, p } of this.tags) { const v = new T.Vector3(...(typeof p === "function" ? p() : p)).project(this.cam), hw = n.offsetWidth / 2 + 4; n.style.transform = `translate(${Math.max(hw, Math.min(w - hw, (v.x + 1) / 2 * w))}px,${Math.max(16, Math.min(h - 16, (1 - v.y) / 2 * h))}px) translate(-50%,-50%)`; }
  }
  play(ms, fn, done) { cancelAnimationFrame(this.anim); if (CALM) { fn(1); this.draw(); done && done(); return; } const t0 = performance.now(); const f = t => { const k = Math.min(1, Math.max(0, (t - t0) / ms)); fn(k); this.now(); if (k < 1) this.anim = requestAnimationFrame(f); else done && done(); }; this.anim = requestAnimationFrame(f); }
}
const ease = k => 1 - Math.pow(1 - k, 3);
function gl(box, make) { try { if (!T) throw 0; return make(); } catch (e) { box.append(el("p", { style: "padding:24px", textContent: "Ο browser δεν μπορεί να δείξει 3D. Οι οδηγίες και οι υπολογισμοί δουλεύουν κανονικά." })); return null; } }

/* ========== 3D: μεθοδολογία ========== */
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const dip = (x, z) => -.34 * (1 - smooth(.62, .98, Math.abs(x))) * (1 - smooth(.3, .58, Math.abs(z)));
function field(w, d, y, o = {}) {
  const nx = 72, nz = 48, g = new T.PlaneGeometry(w, d, nx, nz); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + (o.x || 0), z = p.getZ(i) + (o.z || 0); p.setXYZ(i, x, y(x, z), z); } g.computeVertexNormals(); return g;
}
class Coil extends (T ? T.Curve : Object) { constructor(a, b, r, n) { super(); Object.assign(this, { a, b, r, n }); } getPoint(t, o = new T.Vector3()) { const w = t * this.n * Math.PI * 2; return o.set(this.a[0] + (this.b[0] - this.a[0]) * t, this.a[1] + Math.sin(w) * this.r, this.a[2] + Math.cos(w) * this.r); } }
function hose(pts, col = 0xc7d9df, r = .024) { return new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 60, r, 10), std({ color: col, transparent: true, opacity: .75, roughness: .25 })); }
const box3 = (w, h, d, c, p, o = {}) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), std({ color: c, roughness: .6, ...o })); m.position.set(...p); return m; };
const cyl = (r, h, c, p, o = {}) => { const m = new T.Mesh(new T.CylinderGeometry(o.r2 || r, r, h, 40, 1, !!o.open), std({ color: c, roughness: .5, ...o.m })); m.position.set(...p); return m; };
const M = { sandwich: false, step: 0, ex: 0, bag: 0, drop: 0, flow: 0 };
let mv;
function buildMethod() {
  const v = new Viewer($("mview"), [2.75, 3.1, 4.05], [.12, -.22, .05]), S = v.scene, L = {}; const add = (k, ...o) => { L[k] = new T.Group(); L[k].add(...o); S.add(L[k]); return L[k]; };
  const W = 1.92, D = 1.12, rep = m => { m.map.repeat.set(9, 5.4); return m; };
  // καλούπι με πάχος
  const mm = std({ color: 0x5b7f92, roughness: .55, metalness: .05 }); add("mold", new T.Mesh(field(3.1, 2.1, dip), mm), box3(3.1, .5, .04, 0x496877, [0, -.262, 1.05]), box3(3.1, .5, .04, 0x496877, [0, -.262, -1.05]), box3(.04, .5, 2.14, 0x496877, [1.55, -.262, 0]), box3(.04, .5, 2.14, 0x496877, [-1.55, -.262, 0]));
  L.mm = mm;
  add("wax", cyl(.16, .1, 0xf0c419, [1.25, .06, .75]), cyl(.13, .02, 0xfbe9a6, [1.25, .12, .75])); const cloth = box3(.34, .07, .22, 0xffffff, [0, 0, 0], { roughness: 1 }); L.wax.add(cloth); L.cloth = cloth;
  const roll = cyl(.17, 1.5, 0x222628, [-1.05, .2, 0], {}); roll.rotation.x = Math.PI / 2; roll.material = rep(MAT.carbon(1)); const flat = new T.Mesh(field(2.2, 1.5, () => .03, { x: .1 }), rep(MAT.carbon(1)));
  const line = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[-.75, .05, -.5], [1, .05, -.5], [1.05, .05, 0], [1, .05, .5], [-.75, .05, .5], [-.8, .05, 0]].map(p => new T.Vector3(...p)), true, "catmullrom", .15), 160, .016, 6), new T.MeshBasicMaterial({ color: 0xf0c419 }));
  add("cut", box3(3.1, .06, 1.9, 0xb9b2a2, [0, -.02, 0]), roll, flat, line);
  const bev = (x, z) => (1 - smooth(.8, .92, Math.abs(x))) * (1 - smooth(.42, .54, Math.abs(z))), over = (x, z) => dip(x, z) + .08 * bev(x, z); L.bev = bev;
  L.alt = []; const lay = (k, w, d, m, o) => { const a = field(w, d, dip, o), mesh = new T.Mesh(a, m); if (["skin2", "peel", "mesh"].includes(k)) L.alt.push([mesh, a, field(w, d, over, o)]); return add(k, mesh); };
  lay("skin1", W, D, rep(MAT.carbon(1))); lay("skin1b", W, D, rep(MAT.carbon(1)));
  const fm = MAT.foam(1); fm.map.repeat.set(4, 2.4); add("core", new T.Mesh(field(1.84, 1.08, (x, z) => dip(x, z) + .075 * bev(x, z)), fm), new T.Mesh(field(1.84, 1.08, dip), fm));
  lay("skin2", W, D, rep(MAT.carbon(1)));
  const pm = MAT.peel(1); pm.map.repeat.set(2.4, 1.6); lay("peel", 2.16, 1.36, pm); const me = MAT.mesh(1); me.map.repeat.set(4.2, 2.4); lay("mesh", 1.9, 1.08, me, { z: -.1 });
  const sp = std({ color: 0xe8eef0, roughness: .3 }), coil = z => new T.Mesh(new T.TubeGeometry(new Coil([-.9, .05, z], [.9, .05, z], .036, 34), 900, .009, 5), sp);
  add("lines", coil(-.6), coil(.64), hose([[0, .05, -.6], [-.05, .2, -.74], [-.5, .24, -.92], [-1.25, .34, -.8], [-1.72, .62, -.35], [-1.84, .5, -.12], [-1.84, .06, -.1]]), hose([[0, .05, .64], [0, .16, .78], [.2, .2, 1.05], [1, .1, 1.4], [1.62, .25, 1.35], [1.75, .3, 1.15]]), box3(.09, .05, .05, 0xf4f5f4, [0, .07, -.6]), box3(.09, .05, .05, 0xf4f5f4, [0, .07, .64]));
  const y = 0xf0c419; add("tape", box3(2.7, .03, .05, y, [0, .02, .86]), box3(2.7, .03, .05, y, [0, .02, -.86]), box3(.05, .03, 1.72, y, [1.33, .02, 0]), box3(.05, .03, 1.72, y, [-1.33, .02, 0]));
  L.bagm = new T.MeshPhysicalMaterial({ color: 0x4f97cf, transparent: true, opacity: .3, roughness: .18, side: T.DoubleSide, depthWrite: false }); L.bagMesh = new T.Mesh(field(2.7, 1.76, () => 0), L.bagm); add("bag", L.bagMesh);
  L.resm = std({ color: 0xc9861a, transparent: true, opacity: .55, roughness: .25, depthWrite: false }); L.resMesh = new T.Mesh(field(1.94, 1.26, (x, z) => dip(x, z) + .004, { z: .02 }), L.resm); L.alt.push([L.resMesh, L.resMesh.geometry, field(1.94, 1.26, (x, z) => over(x, z) + .004, { z: .02 })]); add("resin", L.resMesh);
  const pot = add("pot", cyl(.15, .3, 0xffffff, [-1.84, .1, -.1], { r2: .19, open: true, m: { transparent: true, opacity: .4 } })); L.potR = cyl(.145, .2, 0xc9861a, [-1.84, .05, -.1], { r2: .17 }); pot.add(L.potR, box3(.5, .5, .5, 0xb9b2a2, [-1.84, -.31, -.1]));
  const gc = el("canvas"); gc.width = gc.height = 128; L.gt = new T.CanvasTexture(gc); L.gt.colorSpace = T.SRGBColorSpace; L.gc = gc.getContext("2d"); const dial = new T.Mesh(new T.CircleGeometry(.15, 40), new T.MeshBasicMaterial({ map: L.gt })); dial.position.set(1.75, .5, 1.17); dial.rotation.y = .5;
  add("pump", cyl(.15, .4, 0xc3ccd0, [1.75, -.02, 1.15], { m: { metalness: .7, roughness: .3 } }), cyl(.17, .05, 0x7a868b, [1.75, .2, 1.15]), cyl(.02, .2, 0x7a868b, [1.75, .32, 1.15]), dial, box3(.5, .26, .3, 0x2b6fb3, [1.85, -.08, .35]), box3(.2, .3, .32, 0x3a454c, [2.05, -.06, .35]), hose([[1.8, .24, 1.02], [1.85, .36, .8], [1.85, .3, .5], [1.85, .04, .4]]));
  add("part", new T.Mesh(field(W, D, dip), rep(MAT.carbon(1))), new T.Mesh(field(W, D, (x, z) => dip(x, z) + .012), rep(MAT.carbon(1)))); L.alt.push([L.part.children[1], L.part.children[1].geometry, field(W, D, (x, z) => over(x, z) + .012)]); L.part.children[0].material.roughness = .16;
  add("wedge", ...[[-.95, -.3], [.95, .3], [.3, .62]].map(([x, z]) => { const m = box3(.2, .05, .1, 0xe0752d, [x, .06, z]); m.rotation.z = .2; return m; }));
  mv = { v, L }; return mv;
}
function gauge(x) { const g = mv.L.gc; g.fillStyle = "#fff"; g.fillRect(0, 0, 128, 128); g.lineWidth = 9; g.strokeStyle = "#444f54"; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.stroke(); g.lineWidth = 7; g.strokeStyle = "#1d6b4f"; const A = 2.36, B = 7.07; g.beginPath(); g.arc(64, 64, 44, A, A + .7); g.stroke(); g.strokeStyle = "#c7cfd1"; g.beginPath(); g.arc(64, 64, 44, A + .7, B); g.stroke(); const a = B - (B - A) * x; g.strokeStyle = "#a8321f"; g.lineWidth = 6; g.beginPath(); g.moveTo(64, 64); g.lineTo(64 + 42 * Math.cos(a), 64 + 42 * Math.sin(a)); g.stroke(); mv.L.gt.needsUpdate = true; }
function shapeBag(t) { // t: 0 φουσκωτή, 1 σε κενό
  const p = mv.L.bagMesh.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), e = (1 - smooth(1.05, 1.34, Math.abs(x))) * (1 - smooth(.6, .86, Math.abs(z))); const loose = .03 + e * (.24 + .05 * Math.sin(x * 5 + z * 3) + .04 * Math.sin(z * 9 - x * 2)); const bump = .07 * (Math.exp(-((z + .6) ** 2) / .003) + Math.exp(-((z - .64) ** 2) / .003)) * (1 - smooth(.9, 1, Math.abs(x))); p.setY(i, loose * (1 - t) + (dip(x, z) + (M.sandwich ? .08 * mv.L.bev(x, z) : 0) + .058 + bump) * t); } p.needsUpdate = true; mv.L.bagMesh.geometry.computeVertexNormals();
}
const STATE = {
  mold: { s: ["mold"], tag: [["Φλάντζα 15 cm+", [1.3, .05, .3]], ["Καλούπι", [0, -.3, 0]]] },
  wax: { s: ["mold", "wax"], tag: [["Κερί", [1.25, .2, .75]]] },
  cut: { s: ["cut"], tag: [["Γραμμή κοπής, +3 cm", [1, .1, .5]], ["Ρολό carbon", [-1.05, .45, 0]]] },
  skin1: { s: ["mold", "skin1", "skin1b"], n: ["skin1", "skin1b"], tag: [["Ορατή στρώση", "skin1"], ["Ενίσχυση", "skin1b"]] },
  core: { s: ["mold", "skin1", "skin1b", "core"], n: ["core"], tag: [["Πυρήνας με τρύπες", "core"]] },
  skin2: { s: ["mold", "skin1", "skin1b", "core", "skin2"], n: ["skin2"], tag: [["Εσωτερικό δέρμα", "skin2"]] },
  peel: { s: ["mold", "LAM", "peel"], n: ["peel"], tag: [["Peel ply", "peel"]] },
  mesh: { s: ["mold", "LAM", "peel", "mesh"], n: ["mesh"], tag: [["Πλέγμα ροής", "mesh"], ["3 με 5 cm χωρίς πλέγμα", [.75, .1, .55]]] },
  lines: { s: ["mold", "LAM", "peel", "mesh", "lines", "pot"], n: ["lines"], tag: [["Είσοδος ρητίνης", [-.6, .1, -.6]], ["Γραμμή κενού", [-.6, .1, .64]], ["Δοχείο ρητίνης", [-1.84, .42, -.1]]] },
  bag: { s: ["mold", "LAM", "peel", "mesh", "lines", "pot", "tape", "bag"], n: ["tape", "bag"], tag: [["Σακούλα", "bag"], ["Μαστιχοταινία", [-1.33, .06, .5]]] },
  vac: { s: ["mold", "LAM", "peel", "mesh", "lines", "pot", "tape", "bag", "pump"], vac: "in", tag: [["Μανόμετρο", [1.75, .76, 1.17]], ["Αντλία", [1.9, .16, .35]], ["Κάδος", [1.75, -.28, 1.2]]] },
  mix: { s: ["mold", "LAM", "peel", "mesh", "lines", "pot", "tape", "bag", "pump"], vac: 1, mix: 1, tag: [["Ρητίνη 100 : 29", [-1.84, .42, -.1]]] },
  infuse: { s: ["mold", "LAM", "peel", "mesh", "lines", "pot", "tape", "bag", "pump", "resin"], vac: 1, mix: 1, flow: "in", tag: [["Μέτωπο ρητίνης", () => [.55, .12, -.6 + 1.24 * M.flow]]] },
  cure: { s: ["mold", "LAM", "peel", "mesh", "lines", "pot", "tape", "bag", "pump", "resin"], vac: 1, flow: 1, tag: [["Κενό ανοιχτό μέχρι το τέλος", [1.75, .76, 1.17]]] },
  demold: { s: ["mold", "part", "wedge"], lift: 1, tag: [["Σφήνα", [.95, .12, .3]], ["Κομμάτι", "part"]] },
  trim: { s: ["part"], show: 1, tag: [["Τελική ακμή", [.96, .2, 0]]] }
};
const ORDER = ["skin1", "skin1b", "core", "skin2", "peel", "mesh", "lines", "resin", "tape", "bag"];
const stepsNow = () => STEPS.filter(s => !s.only || M.sandwich);
function showState(anim) {
  if (!mv) return; const k = stepsNow()[M.step].k, st = STATE[k], { v, L } = mv; const lam = M.sandwich ? ["skin1", "skin1b", "core", "skin2"] : ["skin1", "skin1b"]; const vis = st.s.flatMap(s => s === "LAM" ? lam : [s]);
  for (const g of ["mold", "wax", "cut", "pot", "pump", "part", "wedge", ...ORDER]) L[g].visible = vis.includes(g);
  const base = { skin1: .008, skin1b: .016, core: .02, skin2: .024, peel: .034, mesh: .044, lines: .03, resin: .05, tape: 0, bag: 0 }; L.alt.forEach(([m, a, b]) => m.geometry = M.sandwich ? b : a);
  const inOrder = ORDER.filter(o => vis.includes(o) && !["tape", "resin"].includes(o));
  const place = kk => { const e = M.ex / 100, d = ease(kk); inOrder.forEach((o, i) => { L[o].position.y = base[o] + e * .2 * (i + (o === "bag" ? .6 : 0)) + ((st.n || []).includes(o) ? (1 - d) * (.9 + .25 * st.n.indexOf(o)) : 0); }); L.tape.position.y = (st.n || []).includes("tape") ? (1 - d) * .5 : 0; L.resin.position.y = base.resin + e * .2 * Math.max(0, inOrder.indexOf("mesh"));
    if (vis.includes("bag")) shapeBag(e > .02 ? Math.max(0, (st.vac === "in" ? d : st.vac || 0) - e) : st.vac === "in" ? d : st.vac || 0);
    if (vis.includes("pump")) gauge(.95 * (st.vac === "in" ? d : st.vac || 0));
    M.flow = st.flow === "in" ? kk : st.flow || 0; if (vis.includes("resin")) L.resMesh.geometry.setDrawRange(0, 72 * 6 * Math.max(1, Math.round(48 * M.flow)));
    L.potR.visible = !!st.mix; L.potR.scale.y = st.flow === "in" ? 1 - .7 * kk : 1; L.potR.position.y = -.045 + .1 * L.potR.scale.y;
    L.mm.roughness = k === "wax" ? .55 - .43 * kk : k === "mold" ? .55 : .3; if (k === "wax") { const a = kk * Math.PI * 7; const x = -.95 + 1.8 * kk + .14 * Math.cos(a), z = .3 * Math.sin(a * .8); L.cloth.position.set(x, dip(x, z) + .06, z); }
    L.part.position.y = st.lift ? .02 + .55 * d : st.show ? .35 : 0; L.part.rotation.set(st.show ? Math.PI * d : 0, 0, st.lift ? .18 * d : 0); };
  v.tag(st.tag.map(([t, p]) => [t, typeof p === "string" ? () => { const w = { skin1: [-.8, .7], skin1b: [.8, .7], core: [0, .3], skin2: [0, .5], peel: [-1, .6], mesh: [-.2, 0], bag: [.2, .3], part: [0, .1] }[p]; return [w[0], L[p].position.y + dip(...w) + .1 + (p === "bag" ? .3 : 0), w[1]]; } : p]));
  if (anim) v.play(k === "infuse" ? 6500 : k === "wax" ? 3200 : k === "vac" ? 2200 : 900, place); else { cancelAnimationFrame(v.anim); place(1); v.draw(); }
}
function renderSteps(scroll) {
  const ss = stepsNow(); $("mtitle").textContent = M.sandwich ? "Vacuum infusion sandwich" : "Vacuum infusion";
  $("mlead").textContent = M.sandwich ? "Δύο λεπτά δέρματα carbon με αφρό ανάμεσα. Πολύ άκαμπτο και ελαφρύ, για μεγάλες και σχετικά επίπεδες επιφάνειες." : "Το carbon στρώνεται στεγνό, σφραγίζεται σε σακούλα και το κενό τραβάει τη ρητίνη μέσα του. Βγαίνει ελαφρύ κομμάτι με λίγες φυσαλίδες.";
  $("steps").replaceChildren(...ss.map((s, i) => { const on = i === M.step; return el("li", {}, el("button", { className: "sh", "aria-expanded": on, onclick: () => goStep(i) }, s.tsw && M.sandwich ? s.tsw : s.t),
    on ? el("div", { className: "sb" }, s.d.map(x => el("p", { textContent: x })), s.sw && M.sandwich ? el("p", { className: "note sw" }, el("b", { textContent: "Στο sandwich" }), s.sw) : null, el("p", { className: "note" + (s.danger ? " danger" : "") }, el("b", { textContent: s.danger ? "Προσοχή" : "Πρακτικά" }), s.tip),
      el("div", { className: "chips" }, s.need.filter(n => M.sandwich || BY[n].need !== "sandwich").map(n => el("a", { href: BY[n].url, target: "_blank", rel: "noopener", textContent: BY[n].name }))),
      i < ss.length - 1 ? el("button", { className: "btn main next", textContent: "Επόμενο βήμα", onclick: () => goStep(i + 1) }) : el("a", { className: "btn main next", href: "#ypologistis", textContent: "Υπολόγισε το δικό σου κομμάτι" })) : null); }));
  if (scroll) { const b = $("steps").children[M.step].firstChild; b.focus({ preventScroll: true }); b.scrollIntoView({ block: "start", behavior: CALM ? "auto" : "smooth" }); }
}
function pad() { const m = innerWidth <= 960 && !$("p-methodologia").hidden; document.documentElement.style.scrollPaddingTop = m ? 54 + document.querySelector(".stage").offsetHeight + "px" : ""; }
function goStep(i) { M.step = i; pad(); renderSteps(true); showState(true); }

/* ========== Υπολογιστής: γεωμετρία ========== */
const SH = {
  plate: { t: "Επίπεδο", f: [["L", "Μήκος", 100], ["W", "Πλάτος", 50]], ic: '<path d="M8 24 34 8l22 10-26 16z" fill="#33393c"/>' },
  curve: { t: "Καμπύλο", f: [["L", "Μήκος", 80], ["W", "Πλάτος", 50], ["H", "Ύψος καμπύλης", 10]], ic: '<path d="M6 24C8 17 12 13 17 14L47 6C53 8 56 16 58 26L28 34C26 26 23 20 19 19C14 18 9 20 6 24z" fill="#33393c"/>' },
  box: { t: "Κουτί, καπάκι", f: [["L", "Μήκος", 60], ["W", "Πλάτος", 40], ["H", "Βάθος", 12]], ic: '<path d="M8 14 32 5l24 8-24 9z" fill="#565f63"/><path d="M8 14v13l24 9V22zM56 13v13l-24 10V22z" fill="#33393c"/>' },
  dome: { t: "Θόλος", f: [["L", "Διάμετρος", 50], ["H", "Ύψος", 15]], ic: '<path d="M8 28q24-42 48 0-24 12-48 0z" fill="#33393c"/>' }
};
const G = Object.assign({ shape: "curve", kind: "solid", n: 1, vis: "c208t", visN: 1, ref: "c400t", refN: 2, core: "corecell10", margin: 3, dims: {} }, store.get("carbon-calc", {}));
if (!SH[G.shape]) G.shape = "curve"; for (const k in SH) G.dims[k] = Object.assign(Object.fromEntries(SH[k].f.map(f => [f[0], f[2]])), G.dims[k]);
/* επιφάνεια μιας όψης και ανάπτυγμα (a x b), όλα σε μέτρα */
function geom(s, d) {
  const L = d.L / 100, W = d.W / 100, H = d.H / 100;
  if (s === "plate") return { A: L * W, a: L, b: W, per: 2 * (L + W) };
  if (s === "curve") { const R = (W * W / 4 + H * H) / (2 * H), arc = 2 * R * Math.asin(Math.min(1, W / 2 / R)); return { A: L * arc, a: L, b: arc, per: 2 * (L + arc) }; }
  if (s === "box") return { A: L * W + 2 * H * (L + W), a: L + 2 * H, b: W + 2 * H, per: 2 * (L + W) };
  const R = (L * L / 4 + H * H) / (2 * H), arc = 2 * R * Math.asin(Math.min(1, L / 2 / R)); return { A: Math.PI * (L * L / 4 + H * H), a: arc, b: arc, per: Math.PI * L };
}
/* πόσα τρέχοντα μέτρα για n κομμάτια a x b από ρολό πλάτους w */
function cutLen(w, a, b, n, lap = .05) {
  let best = null; for (const [p, q] of [[a, b], [b, a]]) { const per = Math.floor(w / p + 1e-9); const o = per >= 1 ? { m: Math.ceil(n / per - 1e-9) * q, seam: false } : { m: Math.ceil((p - lap) / (w - lap) - 1e-9) * q * n, seam: true }; if (!best || (best.seam && !o.seam) || (best.seam === o.seam && o.m < best.m)) best = o; } return best;
}
const RATIO = .67, MESHR = .6, LINER = .1, WASTE = 1.15;
function compute(g) {
  const d = g.dims[g.shape], q = geom(g.shape, d), sand = g.kind === "sandwich", sides = sand ? 2 : 1, n = g.n, mg = g.margin / 100, a = q.a + 2 * mg, b = q.b + 2 * mg, need = {}, why = {}, warn = [];
  const put = (id, amount, txt) => { need[id] = (need[id] || 0) + amount; why[id] = txt; };
  let gsm = 0; const plies = {}; for (const [id, c] of [[g.vis, g.visN], [g.ref, g.refN]]) if (c > 0) { plies[id] = (plies[id] || 0) + c * sides; gsm += c * sides * BY[id].calc.gsm; }
  for (const [id, c] of Object.entries(plies)) { const r = cutLen(BY[id].calc.w, a, b, c * n); put(id, r.m, `${num(r.m)} m για ${c * n} ${c * n === 1 ? "κομμάτι" : "κομμάτια"} ${num(a * 100, 0)} x ${num(b * 100, 0)} cm`); if (r.seam) warn.push(`Το ανάπτυγμα είναι φαρδύτερο από το ρολό του ${BY[id].name}. Υπολογίστηκε ένωση με επικάλυψη 5 cm, που θα φαίνεται στην ορατή πλευρά.`); }
  const clothKg = q.A * gsm / 1000, core = sand ? BY[g.core].calc : null; let coreKg = 0, coreRes = 0;
  if (sand) { const A = q.A * n * 1.15, S = core.sheet[0] * core.sheet[1]; put(g.core, A / S, `${num(A)} m² μαζί με 15% φύρα`); coreKg = q.A * core.kg; coreRes = q.A * core.resin; }
  const lng = Math.max(q.a, q.b), sht = Math.min(q.a, q.b), mid = sht > .5, feeds = mid ? Math.ceil(sht / 1) : 1, coilM = feeds * lng + (mid ? 2 * (lng + sht) : lng), tubeM = 3.5 + (feeds - 1);
  const lamRes = q.A * gsm / 1000 * RATIO, meshRes = q.a * q.b * MESHR, lineRes = (coilM + 1.5) * LINER, resin = n * (lamRes + coreRes + meshRes + lineRes) * WASTE;
  put("prime37", resin / BY.prime37.calc.kg, `${num(resin)} kg μείγμα`);
  let r = cutLen(1.8, q.a + .1, q.b + .1, n); put("peel", r.m, num(r.m) + " m"); r = cutLen(1.04, q.a, Math.max(.05, q.b - .04), n, .02); put("mesh", r.m, num(r.m) + " m");
  r = cutLen(4, (q.a + .5) * 1.2, (q.b + .5) * 1.2, n); put("bag", r.m, num(r.m) + " m"); if (r.seam) warn.push("Η σακούλα είναι φαρδύτερη από 4 m. Ρώτησε το κατάστημα για ρολό 6 m.");
  const tp = n * 2 * (q.a + q.b + .6) * 1.25; put("tape", tp / 7.6, num(tp) + " m ταινία"); put("spiral", n * coilM, num(n * coilM) + " m"); put("tube", n * tubeM, num(n * tubeM) + " m"); put("tee", n * (feeds + 1), "1 σε κάθε γραμμή"); put("valve", n * (feeds + 1), "1 σε κάθε γραμμή");
  const buy = Object.fromEntries(Object.entries(need).map(([k, v]) => [k, Math.max(1, Math.ceil(v - 1e-6))])); for (const k in buy) { const bt = better(BY[k], buy[k]); if (bt) { why[k] += `. Τα ${bt} κοστίζουν λιγότερο από τα ${buy[k]}`; buy[k] = bt; } } const cost = total(buy), used = Object.entries(need).reduce((s, [k, v]) => s + unitPrice(BY[k], buy[k]) * v, 0);
  if (sand && g.core === "pvc4" && g.shape !== "plate") warn.push("Το αχαράκωτο φύλλο δεν λυγίζει εύκολα σε καμπύλες και γωνίες. Προτίμησε το χαρακωτό Corecell."); if (sand && g.shape === "box") warn.push("Στις γωνίες του κουτιού ο αφρός κόβεται σε χωριστά κομμάτια, με λοξές άκρες.");
  const fibre = gsm / 1000 / 1800, th = fibre / .55 * 1000 + (core ? core.t : 0);
  return { A: q.A, a: q.a, b: q.b, need, why, buy, cost, used, warn, th, w: (clothKg + lamRes + coreKg + coreRes), res: { lam: n * lamRes, core: n * coreRes, mesh: n * meshRes, line: n * lineRes, all: resin }, feeds };
}
function validate(g) {
  const d = g.dims[g.shape]; for (const [k, l] of SH[g.shape].f) if (!(d[k] >= 1 && d[k] <= 600)) return `${l}: βάλε αριθμό από 1 έως 600 cm.`;
  if (g.shape === "curve" && d.H > d.W / 2) return "Το ύψος της καμπύλης δεν μπορεί να ξεπερνά το μισό πλάτος."; if (g.shape === "dome" && d.H > d.L / 2) return "Το ύψος του θόλου δεν μπορεί να ξεπερνά τη μισή διάμετρο.";
  if (!(g.n >= 1 && g.n <= 200)) return "Βάλε από 1 έως 200 τεμάχια."; if (!(g.visN + g.refN >= 1)) return "Χρειάζεται τουλάχιστον μία στρώση carbon."; if (!(g.margin >= 0 && g.margin <= 20)) return "Βάλε περιθώριο από 0 έως 20 cm."; return "";
}
/* ---------- 3D κομματιού ---------- */
let cv;
function surf(s, d) { // επιστρέφει πλέγμα σημείων σε μέτρα
  const L = d.L / 100, W = d.W / 100, H = d.H / 100;
  if (s === "plate" || s === "curve") { const nu = 40, nv = 48, R = s === "curve" ? (W * W / 4 + H * H) / (2 * H) : 0, t = R ? Math.asin(Math.min(1, W / 2 / R)) : 0; return { nu, nv, loop: false, f: (u, v) => { const x = (u - .5) * L; if (!R) return [x, 0, (v - .5) * W]; const a = (v * 2 - 1) * t; return [x, R * Math.cos(a) - (R - H), R * Math.sin(a)]; } }; }
  if (s === "dome") { const R = (L * L / 4 + H * H) / (2 * H), t = Math.asin(Math.min(1, L / 2 / R)); return { nu: 72, nv: 30, loop: true, f: (u, v) => { const a = v * t, th = u * Math.PI * 2; return [R * Math.sin(a) * Math.cos(th), R * Math.cos(a) - (R - H), R * Math.sin(a) * Math.sin(th)]; } }; }
  const c = Math.min(L, W) * .07, P = u => { const w = L / 2 - c, h = W / 2 - c, seg = [2 * h, c * Math.PI / 2, 2 * w, c * Math.PI / 2, 2 * h, c * Math.PI / 2, 2 * w, c * Math.PI / 2], tot = seg.reduce((a, b) => a + b); let q = (u % 1) * tot, i = 0; while (i < 7 && q > seg[i]) q -= seg[i++]; const k = q / seg[i], cs = [[w, h], [-w, h], [-w, -h], [w, -h]], j = i >> 1; if (i % 2) { const a = (j + k) * Math.PI / 2; return [cs[j][0] + c * Math.cos(a), cs[j][1] + c * Math.sin(a)]; } return [[w + c, -h + 2 * h * k], [w - 2 * w * k, h + c], [-w - c, h - 2 * h * k], [-w + 2 * w * k, -h - c]][j]; };
  const r = Math.min(H, W / 2, L / 2) * .18; return { nu: 160, nv: 30, loop: true, f: (u, v) => { const [x, z] = P(u), ln = Math.hypot(x, z), k = 1 - r / ln; if (v <= .5) return [x * k * v * 2, H, z * k * v * 2]; if (v <= .7) { const a = (v - .5) / .2 * Math.PI / 2, m = k + (1 - k) * Math.sin(a); return [x * m, H - r + r * Math.cos(a), z * m]; } return [x, (H - r) * (1 - (v - .7) / .3), z]; } };
}
function shell(sf, o0, o1) { // κέλυφος από o0 έως o1 κάτω από την ορατή επιφάνεια
  const { nu, nv, loop, f } = sf, pos = [], idx = [], P = [], N = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(new T.Vector3(...f(i / nu, j / nv)));
  const at = (i, j) => P[j * (nu + 1) + i]; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = loop ? (i + 1) % nu : Math.min(nu, i + 1), b = loop ? (i - 1 + nu) % nu : Math.max(0, i - 1); const du = at(a, Math.max(j, loop ? 1 : 0)).clone().sub(at(b, Math.max(j, loop ? 1 : 0))), dv = at(i, Math.min(nv, j + 1)).clone().sub(at(i, Math.max(0, j - 1))); const n = dv.cross(du).normalize(); if (loop && j === 0) n.set(0, 1, 0); if (!loop && n.y < 0) n.negate(); if (loop && n.y < -.01) n.negate(); if (loop && Math.abs(n.y) < .02) { const p = at(i, j); if (n.x * p.x + n.z * p.z < 0) n.negate(); } N.push(n); }
  const V3 = o => P.forEach((p, i) => { const q = p.clone().addScaledVector(N[i], -o); pos.push(q.x, q.y, q.z); }); V3(o0); V3(o1); const K = P.length, w = nu + 1;
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * w + i, b = a + 1, c = a + w, e = c + 1; idx.push(a, c, b, b, c, e, K + a, K + b, K + c, K + b, K + e, K + c); }
  const rim = (a, b) => idx.push(a, b, K + a, b, K + b, K + a); for (let i = 0; i < nu; i++) { rim(nv * w + i, nv * w + i + 1); if (!loop) rim(i, i + 1); } if (!loop) for (let j = 0; j < nv; j++) { rim(j * w, (j + 1) * w); rim(j * w + nu, (j + 1) * w + nu); }
  const g0 = new T.BufferGeometry(); g0.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g0.setIndex(idx); g0.computeVertexNormals(); const g = g0.toNonIndexed(), p = g.attributes.position, uv = new Float32Array(p.count * 2), A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3();
  for (let i = 0; i < p.count; i += 3) { A.fromBufferAttribute(p, i); B.fromBufferAttribute(p, i + 1); C.fromBufferAttribute(p, i + 2); const n = B.clone().sub(A).cross(C.clone().sub(A)), ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z); [A, B, C].forEach((q, k) => { const [s, t] = ay >= ax && ay >= az ? [q.x, q.z] : ax >= az ? [q.z, q.y] : [q.x, q.y]; uv[(i + k) * 2] = s; uv[(i + k) * 2 + 1] = t; }); }
  g.setAttribute("uv", new T.BufferAttribute(uv, 2)); return g;
}
function drawPart(res) {
  if (!cv) return; const d = G.dims[G.shape], sf = surf(G.shape, d), size = Math.max(d.L, d.W || 0, d.H || 0) / 100, S = cv.scene, sand = G.kind === "sandwich"; if (cv.g) { cv.g.traverse(o => { if (o.geometry) { o.geometry.dispose(); if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); S.remove(cv.g); }
  const g = cv.g = new T.Group(); cv.layers = []; const cT = sand ? BY[G.core].calc.t / 1000 : 0, skin = Math.max((res.th / 1000 - cT) / (sand ? 2 : 1), size * .0025), core = Math.max(cT, sand ? size * .008 : 0);
  const rep = 7 / size, face = BY[G.visN ? G.vis : G.ref].icon === "plain" ? "plain" : "carbon"; const lay = (name, m, a, b) => { const x = new T.Mesh(shell(sf, a, b), m); g.add(x); cv.layers.push([name, x]); };
  let o = 0; lay(sand ? "Εξωτερικό δέρμα" : "Carbon", MAT[face](rep), 0, skin); o = skin; if (sand) { lay("Πυρήνας", MAT.foam(rep), o, o + core); o += core; lay("Εσωτερικό δέρμα", MAT[face](rep), o, o + skin); o += skin; }
  const x = size * .002; lay("Peel ply", MAT.peel(rep * .8), o + x, o + 1.5 * x); lay("Πλέγμα ροής", MAT.mesh(rep), o + 2 * x, o + 2.4 * x); cv.size1 = size;
  const s = 1 / size; g.scale.setScalar(s); S.add(g); explode();
}
function explode() {
  if (!cv || !cv.g) return; const e = $("cex").value / 100, d = G.dims[G.shape], k = cv.size1, H = (d.H || 0) / 100, n = cv.layers.length, gap = .2 * k, z = 1 + .13 * (n - 1) * e; cv.g.scale.setScalar(1 / k / z); cv.layers.forEach(([nm, m], i) => { m.position.y = -i * gap * e; m.visible = e > .02 || !["Peel ply", "Πλέγμα ροής"].includes(nm); });
  cv.g.position.y = (-H / 2 + (n - 1) * gap * e / 2) / k / z; const L = (d.L / 100) / k / 2 / z, W = ((d.W || d.L) / 100) / k / 2 / z, y0 = cv.g.position.y, h = H / k / z, tags = [];
  if (e < .05) { const f = SH[G.shape].f; tags.push([`${f[0][1]} ${num(d.L, 0)} cm`, [0, y0, W + .07]]); if (d.W) tags.push([`Πλάτος ${num(d.W, 0)} cm`, [L + .07, y0, 0]]); if (d.H) tags.push([`${f[f.length - 1][1]} ${num(d.H, 0)} cm`, [-L - .05, y0 + h / 2, W * (G.shape === "dome" ? 0 : 1)]]); }
  else cv.layers.forEach(([nm], i) => tags.push([nm, [-L, y0 + (G.shape === "dome" || G.shape === "curve" ? 0 : h * .5) - i * gap * e / k / z, G.shape === "dome" ? 0 : W]])); cv.tag(tags); cv.draw();
}
/* ---------- φόρμα ---------- */
const pn = s => { s = String(s).trim().replace(/\s/g, ""); if (s.includes(",")) s = s.replace(/\./g, "").replace(",", "."); return s === "" ? NaN : Number(s); };
function field2(label, val, on, w) { return el("label", {}, label, el("input", { className: "inp", type: "text", inputMode: "decimal", value: String(val).replace(".", ","), oninput: e => { on(pn(e.target.value)); recalc(); } })); }
function select(label, opts, val, on) { const s = el("select", { onchange: e => { on(e.target.value); renderForm(); recalc(); } }, opts.map(([v, t]) => el("option", { value: v, textContent: t, selected: v === val }))); return el("label", {}, label, s); }
function renderForm() {
  const d = G.dims[G.shape], fab = PROD.filter(p => p.cat === "ynfasma" && p.calc).map(p => [p.id, p.name]);
  $("form").replaceChildren(
    el("fieldset", {}, el("legend", { textContent: "Σχήμα" }), el("div", { className: "shapes" }, Object.entries(SH).map(([k, s]) => { const b = el("button", { type: "button", "aria-pressed": G.shape === k, onclick: () => { G.shape = k; renderForm(); recalc(); } }); b.innerHTML = `<svg viewBox="0 0 64 38" aria-hidden="true">${s.ic}</svg>`; b.append(s.t); return b; }))),
    el("fieldset", {}, el("legend", { textContent: "Διαστάσεις σε cm" }), el("div", { className: "f2" }, SH[G.shape].f.map(([k, l]) => field2(l, d[k], v => d[k] = v)), field2("Τεμάχια", G.n, v => G.n = Math.round(v))), el("p", { className: "err", id: "err", role: "alert" })),
    el("fieldset", {}, el("legend", { textContent: "Κατασκευή" }), el("div", { className: "seg" }, [["solid", "Συμπαγές"], ["sandwich", "Sandwich"]].map(([k, t]) => el("button", { type: "button", "aria-pressed": G.kind === k, textContent: t, onclick: () => { G.kind = k; if (k === "sandwich" && G.refN > 1) G.refN = 1; renderForm(); recalc(); } })))),
    el("fieldset", {}, el("legend", { textContent: G.kind === "sandwich" ? "Στρώσεις σε κάθε δέρμα" : "Στρώσεις" }), el("div", { className: "stack" }, select("Ορατό ύφασμα", fab, G.vis, v => G.vis = v), field2("Πλήθος", G.visN, v => G.visN = Math.max(0, Math.round(v) || 0)), select("Ύφασμα ενίσχυσης", fab, G.ref, v => G.ref = v), field2("Πλήθος", G.refN, v => G.refN = Math.max(0, Math.round(v) || 0)))),
    G.kind === "sandwich" ? el("fieldset", {}, select("Πυρήνας", PROD.filter(p => p.cat === "core").map(p => [p.id, p.name]), G.core, v => G.core = v)) : "",
    el("div", {}, field2("Περιθώριο κοπής γύρω γύρω, cm", G.margin, v => G.margin = v)));
}
function recalc() {
  const e = validate(G); $("err").textContent = e; if (e) { $("facts").replaceChildren(); $("need").replaceChildren(); return; } store.set("carbon-calc", G);
  const r = compute(G); drawPart(r); const f = (a, b) => el("div", {}, el("dt", { textContent: a }), el("dd", { textContent: b }));
  $("facts").replaceChildren(f("Κόστος υλικών", eur(r.cost)), f("Επιφάνεια κομματιού", num(r.A) + " m²"), f("Πάχος περίπου", num(r.th, 1) + " mm"), f("Βάρος περίπου", num(r.w) + " kg"), f("Ρητίνη", num(r.res.all) + " kg"));
  const ids = PROD.filter(p => r.buy[p.id]).map(p => p.id);
  $("need").replaceChildren(...r.warn.map(w => el("p", { className: "note sw", textContent: w })),
    el("table", { style: "margin-top:14px" }, el("thead", {}, el("tr", {}, ["Υλικό", "Χρειάζεται", "Αγοράζεις", "Κόστος"].map((t, i) => el("th", { className: i > 1 ? "r" : "", textContent: t })))),
      el("tbody", {}, ids.map(k => el("tr", {}, el("td", {}, el("a", { href: BY[k].url, target: "_blank", rel: "noopener", textContent: BY[k].name })), el("td", { textContent: r.why[k] }), el("td", { className: "r", textContent: `${r.buy[k]} ${plural(BY[k].unit, r.buy[k])}` }), el("td", { className: "r", textContent: eur(lineCost(BY[k], r.buy[k])) })))),
      el("tfoot", {}, el("tr", {}, el("td", { colSpan: 3, textContent: "Κόστος υλικών με ΦΠΑ" }), el("td", { className: "r", textContent: eur(r.cost) })))),
    el("p", { className: "lead", textContent: `Από αυτά θα ξοδέψεις υλικά αξίας περίπου ${eur(r.used)}. Τα υπόλοιπα μένουν για την επόμενη φορά, γιατί οι συσκευασίες δεν κόβονται.` }),
    el("div", { className: "acts" }, el("button", { className: "btn main", textContent: "Πρόσθεσε στη λίστα αγορών", onclick: () => addMany(r.buy, `${ids.length} υλικά μπήκαν στη λίστα.`) }), el("a", { className: "btn", href: "#lista", textContent: "Άνοιξε τη λίστα" })),
    el("details", {}, el("summary", { textContent: "Πώς βγαίνουν τα νούμερα" }), el("ul", {},
      [`Ανάπτυγμα κομματιού: ${num(r.a * 100, 1)} x ${num(r.b * 100, 1)} cm. Κάθε στρώση κόβεται με περιθώριο ${num(G.margin, 1)} cm.`,
        `Ρητίνη: ${num(r.res.lam)} kg στο ύφασμα (0,67 kg ανά kg carbon), ${G.kind === "sandwich" ? num(r.res.core) + " kg στον πυρήνα, " : ""}${num(r.res.mesh)} kg στο πλέγμα (0,6 kg/m²), ${num(r.res.line)} kg στους σωλήνες, και 15% περιθώριο.`,
        "Σακούλα: 25 cm φλάντζα σε κάθε πλευρά και 20% για πτυχές. Μαστιχοταινία: περίμετρος συν 25%.", `Γραμμές: ${r.feeds} ${r.feeds === 1 ? "είσοδος" : "είσοδοι"} ρητίνης ανά κομμάτι.`,
        "Οι συντελεστές είναι πρακτικές εκτιμήσεις. Το πάχος και το βάρος υποθέτουν 55% ίνα.", "Δεν περιλαμβάνονται κερί, εργαλεία, εξοπλισμός και προστασία. Θα τα βρεις στη σελίδα «Τι χρειάζεται».", "Ο υπολογισμός δεν ελέγχει αντοχή. Κομμάτια που σηκώνουν φορτίο ή αφορούν ασφάλεια χρειάζονται μελέτη μηχανικού."].map(t => el("li", { textContent: t })))));
}
const plural = (u, n) => n === 1 ? u : ({ "μέτρο": "μέτρα", "φύλλο": "φύλλα", "συσκευασία": "συσκευασίες", "ρολό": "ρολά", "κουτί": "κουτιά", "τεμάχιο": "τεμάχια" }[u] || u);

/* ========== Πλοήγηση ========== */
const PAGES = ["methodologia", "exoplismos", "lista", "ypologistis"];
function route() {
  let h = decodeURIComponent(location.hash.slice(1)), sub = ""; if (h.startsWith("c-")) { sub = h; h = "exoplismos"; } if (!PAGES.includes(h)) h = PAGES[0]; const changed = $("p-" + h).hidden;
  for (const p of PAGES) $("p-" + p).hidden = p !== h; $$(".top nav a").forEach(a => a.hash === "#" + h ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")); pad();
  if (h === "methodologia") { if (!mv) gl($("mview"), buildMethod); if (mv) { mv.v.size(); showState(changed); } }
  if (h === "ypologistis") { if (!cv) { cv = gl($("cview"), () => new Viewer($("cview"), [1.15, .95, 1.5])); } else cv.size(); recalc(); } if (h === "lista") renderRows();
  if (sub) $(sub) && $(sub).scrollIntoView(); else if (changed) scrollTo({ top: 0, behavior: "instant" });
}
readShared(); $$(".pdate").forEach(n => n.textContent = PRICES_DATE);
$("fcat").append(...CATEGORIES.map(([k, t]) => el("option", { value: k, textContent: t }))); $("toc").append(...CATEGORIES.map(([k, t]) => el("a", { href: "#c-" + k, textContent: t })), el("a", { href: "#c-extra", textContent: "Χρειάζονται επίσης" }));
$("q").oninput = $("fcat").onchange = renderRows; $$("[data-f]").forEach(b => b.onclick = () => { ui.f = b.dataset.f; $$("[data-f]").forEach(x => x.setAttribute("aria-pressed", x === b)); renderRows(); });
$$("[data-m]").forEach(b => b.onclick = () => { const k = stepsNow()[M.step].k; M.sandwich = b.dataset.m === "sandwich"; $$("[data-m]").forEach(x => x.setAttribute("aria-pressed", x === b)); M.step = Math.max(0, stepsNow().findIndex(s => s.k === k)); if (k === "core" || k === "skin2") M.step = 3; renderSteps(); showState(true); });
$("mex").oninput = e => { M.ex = +e.target.value; showState(false); }; $("mplay").onclick = () => showState(true); $("cex").oninput = explode;
$("xpdf").onclick = () => { try { save(makePdf(), "application/pdf", `lista-agoron-${stamp().f}.pdf`); } catch (e) { toast("Το PDF δεν δημιουργήθηκε. Δοκίμασε το Excel."); } };
$("xxls").onclick = () => save(makeXlsx(), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", `lista-agoron-${stamp().f}.xlsx`);
$("clear").onclick = () => { const old = { ...list }; setList({}); toast("Η λίστα άδειασε.", "Αναίρεση", () => setList(old)); };
$("share").onclick = async () => { const u = shareUrl(); try { await navigator.clipboard.writeText(u); toast("Το link αντιγράφηκε. Όποιος το ανοίξει βλέπει αυτή τη λίστα."); } catch (e) { prompt("Αντίγραψε το link:", u); } };
renderSteps(); renderGear(); kitHint(); renderForm(); sums(); addEventListener("hashchange", route); route();
