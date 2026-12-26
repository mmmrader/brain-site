const $ = id => document.getElementById(id);
const el = (tag, text = "", cls = "") => {
  const e = document.createElement(tag);
  e.textContent = text;
  if (cls) e.className = cls;
  return e;
};
const button = (text, label, onClick, cls) => {
  const b = el("button", text, cls);
  b.type = "button";
  b.setAttribute("aria-label", label);
  b.addEventListener("click", onClick);
  return b;
};

function addItem(list, title, lines, url, qrLabel, extra) {
  const li = el("li", "", "item");
  const a = el("a");
  a.href = url;
  if (url.startsWith("http")) { a.target = "_blank"; a.rel = "noopener"; }
  a.append(el("b", title), ...lines.map(t => el("small", t)));
  li.append(a);
  if (extra) li.append(extra);
  li.append(button("QR", "QR-код: " + qrLabel, () => showQR(qrLabel, url)));
  $(list).append(li);
}

let timer;
function notify(message) {
  $("status").textContent = message;
  clearTimeout(timer);
  timer = setTimeout(() => $("status").textContent = "", 2500);
}

async function copy(text, btn) {
  try {
    await navigator.clipboard.writeText(text);
    btn.textContent = "Скопійовано ✓";
    notify("Номер скопійовано");
    setTimeout(() => btn.textContent = "Копіювати", 2000);
  } catch {
    notify("Не вдалося скопіювати: " + text);
  }
}

// QR-код: text — це посилання, що кодується
function showQR(title, text) {
  if (!window.qrcode) return notify("Бібліотека QR не завантажилась");
  qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];
  const qr = qrcode(0, "M");
  qr.addData(text);
  qr.make();
  const count = qr.getModuleCount(), size = 16, margin = 4 * size;
  const canvas = $("canvas"), ctx = canvas.getContext("2d");
  canvas.width = canvas.height = count * size + margin * 2;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#000";
  for (let r = 0; r < count; r++)
    for (let c = 0; c < count; c++)
      if (qr.isDark(r, c)) ctx.fillRect(margin + c * size, margin + r * size, size, size);
  $("qr-title").textContent = title;
  $("qr-text").textContent = text;
  $("dlg").showModal();
}

$("download").addEventListener("click", () => {
  const a = el("a");
  a.href = $("canvas").toDataURL("image/png");
  a.download = "qr-" + $("qr-title").textContent.replace(/\s+/g, "-") + ".png";
  a.click();
});
$("close").addEventListener("click", () => $("dlg").close());
// клік поза вікном (Esc <dialog> обробляє сам)
$("dlg").addEventListener("click", e => { if (e.target === $("dlg")) $("dlg").close(); });

$("subtitle").textContent = STORE.subtitle;
STORE.links.forEach(l => addItem("links", l.title, [l.label], l.url, l.title));
STORE.phones.forEach(p => {
  const btn = button("Копіювати", "Копіювати номер: " + p.title, () => copy(p.number, btn), "ghost");
  addItem("phones", p.title, [p.number], "tel:" + p.number, p.title, btn);
});
const loc = STORE.location;
addItem("location", loc.address, [loc.hours, "Відкрити на Google Maps"],
  loc.mapUrl || "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(loc.coords || loc.address), "Локація");

/* STORE.team.forEach(p => {
  const li = el("li"), figure = el("figure"), box = el("div", "", "photo"), cap = el("figcaption");
  const initials = () => {
    const s = el("span", p.name.split(/\s+/).map(w => w[0]).slice(0, 2).join(""));
    s.setAttribute("role", "img");
    s.setAttribute("aria-label", p.name);
    box.replaceChildren(s);
  };
  if (p.photo) {
    const img = el("img");
    img.alt = p.name;
    img.onerror = initials;
    img.src = p.photo;
    box.append(img);
  } else initials();
  cap.append(el("b", p.name), el("small", p.role || ""));
  figure.append(box, cap);
  li.append(figure);
  $("team").append(li);
});
 */