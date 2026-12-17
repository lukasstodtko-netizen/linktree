(function () {
  "use strict";
  const S = window.SITE;
  const RACES = window.RACES || [];
  const PLAN = new Set(window.PLAN || []);
  const FEST = window.FESTIVOS || {};
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (n) => new Intl.NumberFormat("es-ES", { style: "currency", currency: S.shop.currency, maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);
  // Tausenderpunkt auch bei vierstelligen Zahlen (1.300 m+), wie im Brand
  const num = (n) => new Intl.NumberFormat("es-ES", { useGrouping: "always" }).format(n).replace(/ /g, ".");
  const pad2 = (n) => String(n).padStart(2, "0");
  const parseDate = (d) => { const [y, m, day] = d.split("-").map(Number); return new Date(y, m - 1, day); };
  const fmtDate = (s) => { const d = parseDate(s); return `${DAYS[d.getDay()]} ${d.getDate()} de ${["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"][d.getMonth()]} ${d.getFullYear()}`; };
  const iso = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const MON = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const DAYS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  const TYPE_LABEL = { salida: "Salida", evento: "Evento", reto: "Reto", carrera: "Carrera" };
  const RACE_TYPE = { M: "Master 30", F: "Gran Fondo", G: "Gravel", O: "mdnss" };
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const TODAY = iso(today);

  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => t.classList.remove("show"), 2600);
  }

  // Maillot-Bilder: Gobik-Renders als WebP, die älteren Kits als SVG
  const kitSrc = (kit, side) => `assets/kits/${kit}_${side}.${kit.startsWith("gobik") ? "webp" : "svg"}`;

  /* =========================================================
   *  Maillot en 3D: Vorder- und Rückseite plus Kanten-Schichten,
   *  die beim Drehen als Stoffdicke sichtbar werden.
   * ========================================================= */
  function jersey3d(el, kit, { auto = true, hint = true } = {}) {
    const front = kitSrc(kit, "front");
    const back = kitSrc(kit, "back");
    // Fotos (Gobik-Renders) haben vorne und hinten verschiedene Umrisse: dünnere, hellere Kante
    const photo = kit.startsWith("gobik");
    const depth = photo ? 3 : 9;
    const layers = (photo ? [-1, 1] : [-6, -3, 0, 3, 6]).map((z) => `<img class="layer${photo ? " light" : ""}" src="${front}" alt="" style="transform: translateZ(${z}px)">`).join("");
    el.innerHTML = `<div class="jersey3d" style="--depth:${depth}px"><div class="spin"><img class="face back" src="${back}" alt="">${layers}<img class="face front" src="${front}" alt=""><div class="shadow"></div></div></div>${hint ? `<p class="jersey-hint">Arrastra para girar el maillot</p>` : ""}`;
    const spin = $(".spin", el);
    el = $(".jersey3d", el);
    let ry = -18, rx = -6, vy = auto && !reduced ? 0.35 : 0, drag = null, alive = true;
    const set = () => { spin.style.setProperty("--ry", `${ry}deg`); spin.style.setProperty("--rx", `${rx}deg`); };
    set();
    el.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, ry, rx, t: performance.now() }; el.setPointerCapture(e.pointerId); vy = 0; });
    el.addEventListener("pointermove", (e) => {
      if (!drag) return;
      ry = drag.ry + (e.clientX - drag.x) * 0.5;
      rx = Math.max(-25, Math.min(25, drag.rx - (e.clientY - drag.y) * 0.25));
      set();
    });
    const end = (e) => {
      if (!drag) return;
      const dt = Math.max(16, performance.now() - drag.t);
      vy = reduced ? 0 : Math.max(-4, Math.min(4, ((e.clientX - drag.x) * 0.5) / dt * 16 * 0.15));
      drag = null;
    };
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
    function frame() {
      if (!alive) return;
      if (!drag && Math.abs(vy) > 0.01) {
        ry += vy;
        if (auto) vy += (0.35 - vy) * 0.02; else vy *= 0.95;
        rx += (-6 - rx) * 0.04;
        set();
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    return { destroy() { alive = false; } };
  }

  /* =========================================================
   *  Merch-Mockups (SVG, Farbe frei wählbar)
   * ========================================================= */
  const isDark = (hex) => { const c = parseInt(hex.slice(1), 16); return ((c >> 16) * 299 + ((c >> 8) & 255) * 587 + (c & 255) * 114) / 1000 < 140; };
  function merchSVG(kind, color) {
    const logo = isDark(color) ? "assets/logo-white.png" : "assets/logo-navy.png";
    const edge = isDark(color) ? "rgba(255,255,255,.18)" : "rgba(22,40,64,.22)";
    const shade = isDark(color) ? "rgba(0,0,0,.18)" : "rgba(22,40,64,.06)";
    const pid = `mp${Math.random().toString(36).slice(2, 8)}`;
    const body = {
      tee: `<path d="M140 52 Q200 82 260 52 L346 92 L376 168 L318 188 L312 360 Q200 372 88 360 L82 188 L24 168 L54 92 Z" fill="${color}" stroke="${edge}" stroke-width="2"/>
            <path d="M140 52 Q200 92 260 52" fill="none" stroke="${edge}" stroke-width="3"/>
            <path d="M82 188 L54 92 M318 188 L346 92" stroke="${edge}" stroke-width="2" fill="none"/>
            <image href="${logo}" x="138" y="128" width="124" height="37"/>`,
      hoodie: `<path d="M150 64 Q200 30 250 64 L340 104 L384 300 L340 312 L316 196 L314 360 Q200 374 86 360 L84 196 L60 312 L16 300 L60 104 Z" fill="${color}" stroke="${edge}" stroke-width="2"/>
            <path d="M150 64 Q148 132 200 140 Q252 132 250 64 Q200 40 150 64 Z" fill="${shade}" stroke="${edge}" stroke-width="2"/>
            <path d="M188 140 L186 190 M212 140 L214 190" stroke="${edge}" stroke-width="3"/>
            <path d="M136 270 L264 270 L280 330 L120 330 Z" fill="${shade}" stroke="${edge}" stroke-width="2"/>
            <rect x="86" y="344" width="228" height="16" fill="${shade}"/>
            <image href="${logo}" x="146" y="196" width="108" height="32"/>`,
      cap: `<path d="M262 236 Q330 226 384 248 Q378 266 344 272 Q300 270 262 262 Z" fill="${color}" stroke="${edge}" stroke-width="2"/>
            <path d="M262 250 Q320 248 384 248 Q378 266 344 272 Q300 270 262 262 Z" fill="${shade}"/>
            <path d="M40 262 Q30 120 170 104 Q262 98 290 176 Q300 214 290 262 Q160 284 40 262 Z" fill="${color}" stroke="${edge}" stroke-width="2"/>
            <path d="M170 104 Q200 170 196 274 M100 120 Q92 200 104 272" stroke="${edge}" stroke-width="2" fill="none"/>
            <path d="M40 262 Q160 284 290 262 L290 250 Q160 270 42 248 Z" fill="${shade}"/>
            <circle cx="170" cy="105" r="6" fill="${shade}" stroke="${edge}"/>
            <image href="${logo}" x="200" y="176" width="80" height="24"/>`,
      tote: `<path d="M140 120 Q140 40 200 40 Q260 40 260 120" fill="none" stroke="${shade === "rgba(22,40,64,.06)" ? "#d9d1bf" : edge}" stroke-width="12"/>
            <rect x="80" y="112" width="240" height="260" fill="${color}" stroke="${edge}" stroke-width="2"/>
            <defs><pattern id="${pid}" width="27" height="40" patternUnits="userSpaceOnUse"><image href="assets/m-pattern.svg" width="27" height="40"/></pattern></defs>
            <rect x="80" y="292" width="240" height="40" fill="url(#${pid})"/>
            <image href="assets/logo-navy.png" x="128" y="170" width="144" height="43"/>`
    }[kind] || "";
    return `<svg viewBox="0 0 400 400" role="img" aria-label="${esc(kind)}">${body}</svg>`;
  }

  // Echtes Produktbild (z. B. Printful-Mockup) oder gezeichnetes Mockup
  // colors: [Name, Hex, Bild?] – mit Bild je Farbe (Printful-Mockups)
  function merchView(p, color) {
    const entry = p.colors ? (p.colors.find((c) => c[1] === color) || p.colors[0]) : null;
    const img = (entry && entry[2]) || p.image;
    if (img) return `<img class="merch-img" src="${esc(img)}" alt="${esc(p.name)}${entry ? ` · ${esc(entry[0])}` : ""}" loading="lazy">`;
    return merchSVG(p.mock, color || p.colors[0][1]);
  }
  const printfulVariant = (p, l) => {
    const v = p.printful && p.printful.variants;
    if (!v) return "";
    return (v[l.color] && v[l.color][l.size]) || v[l.size] || "";
  };

  /* =========================================================
   *  Netlify Forms
   * ========================================================= */
  // Button → Fortschrittsbalken → Haken
  function progressBtn(btn) {
    const label = btn.textContent;
    btn.disabled = true;
    btn.setAttribute("aria-busy", "true");
    btn.classList.remove("ok");
    btn.classList.add("busy");
    btn.style.setProperty("--p", "0%");
    requestAnimationFrame(() => btn.style.setProperty("--p", "85%"));
    const wait = (ms) => new Promise((r) => setTimeout(r, reduced ? 0 : ms));
    return {
      async done(ok) {
        if (ok) {
          btn.style.setProperty("--p", "100%");
          await wait(350);
          btn.classList.add("ok");
          btn.textContent = "Enviado ✓";
          await wait(650);
        }
        btn.classList.remove("busy", "ok");
        btn.style.removeProperty("--p");
        btn.removeAttribute("aria-busy");
        btn.textContent = label;
        btn.disabled = false;
      }
    };
  }
  async function submitForm(form) {
    const body = new URLSearchParams(new FormData(form)).toString();
    const res = await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
  }

  /* =========================================================
   *  Kalender-Export (.ics)
   * ========================================================= */
  function ics(items) {
    const stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
    const ymd = (d) => d.replace(/-/g, "");
    const next = (d) => { const x = parseDate(d); x.setDate(x.getDate() + 1); return ymd(iso(x)); };
    const clean = (s) => String(s || "").replace(/[,;\\]/g, (m) => "\\" + m).replace(/\n/g, "\\n");
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//mdnss//The Cycling Madness//ES", "CALSCALE:GREGORIAN", "X-WR-CALNAME:mdnss"];
    items.forEach((it) => {
      lines.push("BEGIN:VEVENT", `UID:${it.id}@mdnss`, `DTSTAMP:${stamp}`);
      if (it.time) {
        const [h, m] = it.time.split(":");
        lines.push(`DTSTART;TZID=Europe/Madrid:${ymd(it.a)}T${pad2(h)}${pad2(m)}00`, `DURATION:PT8H`);
      } else {
        lines.push(`DTSTART;VALUE=DATE:${ymd(it.a)}`, `DTEND;VALUE=DATE:${next(it.b || it.a)}`);
      }
      lines.push(`SUMMARY:${clean(it.n)}`, `LOCATION:${clean(it.lugar)}`, `DESCRIPTION:${clean(it.desc)}`, "END:VEVENT");
    });
    lines.push("END:VCALENDAR");
    return lines.join("\r\n");
  }
  function download(name, text) {
    const url = URL.createObjectURL(new Blob([text], { type: "text/calendar;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: name });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* =========================================================
   *  Daten zusammenführen
   * ========================================================= */
  const rides = S.rides.slice().sort((a, b) => a.date.localeCompare(b.date));
  const upcomingRides = rides.filter((r) => r.date >= TODAY);
  const rideItems = rides.map((r) => ({ id: r.id, a: r.date, b: r.date, n: r.title, t: "O", own: true, lugar: r.place, time: r.time, desc: r.description, ride: r }));
  const raceItems = RACES.filter((r) => r.a).map((r) => ({ ...r, own: false, plan: PLAN.has(r.id), desc: [r.serie, r.dist, r.notas].filter(Boolean).join(" · ") }));

  /* =========================================================
   *  Hero, Zahlen, Partner, Footer
   * ========================================================= */
  /* =========================================================
   *  Tu dorsal mdnss: Startnummer mit Namen, als Story teilbar
   * ========================================================= */
  function renderBib() {
    const r = upcomingRides[0];
    const bib = $("#bib");
    if (!bib) return;
    const input = $("#bib-input");
    const d = r ? parseDate(r.date) : null;
    let n;
    try { n = Number(localStorage.getItem("mdnss-bib")) || 0; } catch (e) { n = 0; }
    if (!n) n = 1 + Math.floor(Math.random() * 999);
    let name = "";
    try { name = localStorage.getItem("mdnss-bib-name") || ""; } catch (e) {}
    const save = () => { try { localStorage.setItem("mdnss-bib", n); localStorage.setItem("mdnss-bib-name", name); } catch (e) {} };
    const pad3 = (x) => String(x).padStart(3, "0");
    $("#bib-event").textContent = r ? r.title.replace(/⁠/g, "").toUpperCase() : "THE CYCLING MADNESS";
    $("#bib-date").textContent = r ? `${DAYS[d.getDay()].toUpperCase()} ${pad2(d.getDate())}.${pad2(d.getMonth() + 1)}.${d.getFullYear()}` : "";
    const paint = () => {
      $("#bib-num").textContent = pad3(n);
      $("#bib-name").textContent = name ? name.toUpperCase() : "TU NOMBRE";
      bib.classList.toggle("named", !!name);
    };
    input.value = name;
    paint();
    input.addEventListener("input", () => { name = input.value.trim().slice(0, 16); save(); paint(); });
    $("#bib-dice").addEventListener("click", () => {
      // kurz durchrollen wie ein Zählwerk
      let k = 0;
      const roll = setInterval(() => {
        n = 1 + Math.floor(Math.random() * 999); paint();
        if (++k > (reduced ? 0 : 9)) { clearInterval(roll); save(); bib.classList.remove("pop"); void bib.offsetWidth; bib.classList.add("pop"); }
      }, 45);
    });
    // Anmeldung: extern (GroupRides) oder Formular auf der Seite
    const signupBtn = $("#bib-signup");
    if (!r) signupBtn.hidden = true;
    else if (r.signup) {
      Object.assign(signupBtn, { href: r.signup, target: "_blank", rel: "noopener" });
      signupBtn.textContent = r.signupLabel || "Apúntate";
    } else {
      signupBtn.dataset.signup = r.id;
      signupBtn.addEventListener("click", (e) => {
        e.preventDefault();
        $("#signup-form [name=nombre]").value = name;
        $("#signup-dorsal").value = pad3(n);
      });
    }
    $("#bib-share").addEventListener("click", async () => {
      const blob = await storyImage(pad3(n), name || "", r, d);
      const file = new File([blob], `dorsal-mdnss-${pad3(n)}.png`, { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file], title: "Mi dorsal mdnss" }); return; } catch (e) { if (e.name === "AbortError") return; }
      }
      const url = URL.createObjectURL(blob);
      const a = Object.assign(document.createElement("a"), { href: url, download: file.name });
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      toast("Dorsal descargado · súbelo a tus stories y etiqueta @thecyclingmadness");
    });

    // 3D: leichtes Pendeln, folgt dem Zeiger
    const stage = $("#bib-stage");
    if (!reduced) {
      stage.addEventListener("pointermove", (e) => {
        const b = stage.getBoundingClientRect();
        const x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
        bib.style.setProperty("--ry", `${x * 26}deg`); bib.style.setProperty("--rx", `${-y * 18}deg`);
      });
      stage.addEventListener("pointerleave", () => { bib.style.removeProperty("--ry"); bib.style.removeProperty("--rx"); });
    }

    // Nächster Ride unter dem Titel
    if (r) {
      $("#hero-next").innerHTML = `<a class="next-pill" href="#rides"><span>Lo siguiente</span><strong>${esc(r.title)}</strong><em>${pad2(d.getDate())}.${pad2(d.getMonth() + 1)}</em></a>`;
    }
  }

  // Story 1080×1920: Startnummer auf Weiß, M-Muster, nächstes Event
  function loadImg(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); }
  function drawM(ctx, x0, y0, width, scale) {
    const h = 60 * scale, w = 30 * scale, t = 30 * scale, p = 80 * scale, a = 40 * scale;
    [["#96d2d9", 0], ["#ff9e7a", 1]].forEach(([c, k]) => {
      const y = y0 + k * h;
      ctx.fillStyle = c; ctx.fillRect(x0, y, width, h);
      ctx.fillStyle = "#ffffff";
      for (let x = x0 - p + k * a; x < x0 + width + p; x += p) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x, y + t); ctx.fill();
        ctx.beginPath(); ctx.moveTo(x + a, y + h - t); ctx.lineTo(x + a, y + h); ctx.lineTo(x + a - w, y + h); ctx.fill();
      }
    });
  }
  async function storyImage(num, name, r, d) {
    await document.fonts.load('700 100px "Glacial Indifference"');
    await document.fonts.load('400 40px "Glacial Indifference"');
    const W = 1080, H = 1920;
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const ctx = c.getContext("2d");
    const F = (s, wgt = 700) => `${wgt} ${s}px "Glacial Indifference", Arial, sans-serif`;
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, W, H);
    drawM(ctx, 0, 0, W, 1.6);
    const [logo, lonja] = await Promise.all([loadImg("assets/logo-navy.png"), loadImg("assets/sponsors/lalonja.svg").catch(() => null)]);
    ctx.fillStyle = "#162840"; ctx.textAlign = "center";
    ctx.font = F(44); ctx.fillText("ME APUNTO", W / 2, 330);
    // Startnummer, leicht gedreht, mit Nadeln
    ctx.save(); ctx.translate(W / 2, 900); ctx.rotate(-0.035);
    const bw = 860, bh = 700;
    ctx.shadowColor = "rgba(22,40,64,.18)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
    ctx.fillStyle = "#ffffff"; ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = "rgba(22,40,64,.18)"; ctx.lineWidth = 2; ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
    ctx.save(); ctx.beginPath(); ctx.rect(-bw / 2, -bh / 2, bw, 90); ctx.clip(); drawM(ctx, -bw / 2, -bh / 2, bw, 0.75); ctx.restore();
    const lw = 220, lh = lw * logo.height / logo.width;
    ctx.drawImage(logo, -bw / 2 + 50, -bh / 2 + 120, lw, lh);
    ctx.fillStyle = "#162840";
    ctx.textAlign = "right"; ctx.font = F(30); ctx.fillText(r ? r.title.replace(/⁠/g, "").toUpperCase() : "", bw / 2 - 50, -bh / 2 + 165);
    ctx.textAlign = "center"; ctx.font = F(300); ctx.fillText(num, 0, 140);
    ctx.font = F(64); ctx.fillText((name || "").toUpperCase(), 0, 245);
    ctx.textAlign = "left"; ctx.font = F(28, 400); ctx.fillStyle = "rgba(22,40,64,.7)";
    if (d) ctx.fillText(`${DAYS[d.getDay()].toUpperCase()} ${pad2(d.getDate())}.${pad2(d.getMonth() + 1)}.${d.getFullYear()}`, -bw / 2 + 50, bh / 2 - 45);
    if (lonja) { const sw = 130, sh = sw * (lonja.height || 1) / (lonja.width || 1); ctx.drawImage(lonja, bw / 2 - 50 - sw, bh / 2 - 30 - sh, sw, sh); }
    ctx.fillStyle = "#c9ced6";
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => { ctx.beginPath(); ctx.arc(sx * (bw / 2 - 26), sy * (bh / 2 - 26), 11, 0, Math.PI * 2); ctx.fill(); });
    ctx.restore();
    // Event und Countdown
    ctx.fillStyle = "#162840"; ctx.textAlign = "center";
    if (r && d) {
      const days = Math.max(0, Math.round((d - today) / 86400000));
      ctx.font = F(150); ctx.fillText(`${pad2(d.getDate())}.${pad2(d.getMonth() + 1)}`, W / 2, 1460);
      ctx.font = F(40); ctx.fillText(r.title.replace(/⁠/g, "").toUpperCase(), W / 2, 1530);
      ctx.font = F(34, 400); ctx.fillText(days ? `Faltan ${days} días` : "¡Es hoy!", W / 2, 1590);
    }
    drawM(ctx, 0, H - 192, W, 1.6);
    ctx.fillStyle = "#162840"; ctx.font = F(36); ctx.fillText("@thecyclingmadness", W / 2, H - 230);
    return new Promise((res) => c.toBlob(res, "image/png"));
  }

  // ---------- Hero: Fotos in Farbblöcken, folgen dem Zeiger (3D-Parallax) ----------
  function renderHeroArt() {
    const art = $("#hero-art");
    if (!art || reduced) return;
    const layers = $$("[data-depth]", art);
    let raf = 0, tx = 0, ty = 0;
    const apply = () => {
      raf = 0;
      art.style.setProperty("--rx", `${(-ty * 6).toFixed(2)}deg`);
      art.style.setProperty("--ry", `${(tx * 8).toFixed(2)}deg`);
      layers.forEach((l) => { const d = +l.dataset.depth; l.style.translate = `${(tx * d * .5).toFixed(1)}px ${(ty * d * .5).toFixed(1)}px`; });
    };
    window.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5;
      if (!raf) raf = requestAnimationFrame(apply);
    }, { passive: true });
  }

  // ---------- Nuestras locuras ----------
  function renderLocuras() {
    const el = $("#locuras-list");
    const list = S.locuras || [];
    if (!el || !list.length) { if (el) el.closest("section").remove(); return; }
    el.innerHTML = list.map((l, i) => `<li class="locura${l.photo ? " has-photo" : ""}" data-tag="${esc(l.tag)}" style="--i:${i}">
      <span class="loc-n">${pad2(i + 1)}</span>
      <span class="loc-main"><span class="loc-name">${esc(l.name)}</span>${l.sub ? `<span class="loc-sub">${esc(l.sub)}</span>` : ""}</span>
      <span class="loc-tag">${esc(TYPE_LABEL[l.tag] || "")}</span>
      ${l.photo ? `<img class="loc-photo" src="${esc(l.photo)}" alt="" loading="lazy">` : ""}
    </li>`).join("");
    // Auf dem Handy leuchten die Zeilen nacheinander beim Scrollen auf
    if ("IntersectionObserver" in window && matchMedia("(hover: none)").matches) {
      const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("lit", e.isIntersecting)), { rootMargin: "-45% 0px -45% 0px" });
      $$(".locura", el).forEach((li) => io.observe(li));
    }
  }

  // ---------- Quiz: ¿Qué locura es la tuya? ----------
  const QUIZ = [
    { q: "Sábado, 7:00. Suena el despertador.", a: [
      ["Me levanto si hay café y buena compañía", "salida"],
      ["Ya estaba despierto, hoy pasa algo grande", "evento"],
      ["Llevo semanas esperando este día", "reto"],
      ["Calentamiento en rodillo y a por ello", "carrera"] ] },
    { q: "Tu distancia ideal", a: [
      ["60–90 km con parada para un cortado", "salida"],
      ["Lo que haga falta, si el plan mola", "evento"],
      ["Más de 250. Cuanto más largo, mejor", "reto"],
      ["La que marque el dorsal", "carrera"] ] },
    { q: "En la grupeta eres…", a: [
      ["El que pone conversación", "salida"],
      ["El que organiza la foto final", "evento"],
      ["El que tira cuando los demás ya no pueden", "reto"],
      ["El que ataca en el último repecho", "carrera"] ] },
    { q: "Lo mejor de un día en bici", a: [
      ["El café de después", "salida"],
      ["Las historias que te llevas", "evento"],
      ["Llegar cuando parecía imposible", "reto"],
      ["Ver tu nombre en la clasificación", "carrera"] ] }
  ];
  const LOCURAS = {
    salida: { name: "La grupeta", line: "Para ti la bici es gente. Ritmo de charla, ruta bonita y café al final.", color: "#96d2d9" },
    evento: { name: "El evento", line: "Te apuntas a todo lo que tenga plan, maillot y buena foto de grupo.", color: "#ffffff" },
    reto: { name: "El reto", line: "Kilómetros que dan miedo y un día que recordarás siempre. Esto es locura de la buena.", color: "#ff9e7a" },
    carrera: { name: "La carrera", line: "Dorsal, pulsaciones altas y cero excusas. Vas a por el resultado.", color: "#96d2d9" }
  };
  function quizPick(type) {
    const up = rides.filter((r) => r.date >= TODAY);
    const ride = up.find((r) => r.type === type) || (type === "evento" ? up[0] : null);
    if (type === "salida") {
      const r = up.find((x) => x.type === "salida");
      return r ? { title: r.title, date: r.date, href: r.signup || "#rides", label: r.signupLabel || "Apúntate" }
               : { title: "Salidas cada semana", href: S.strava, label: "Únete en Strava" };
    }
    if (type === "carrera") {
      const race = RACES.filter((r) => PLAN.has(r.id) && r.a >= TODAY).sort((a, b) => a.a.localeCompare(b.a))[0];
      if (race) return { title: race.n, date: race.a, href: "#carreras", label: "Ver carreras" };
    }
    if (ride) return { title: ride.title, date: ride.date, href: ride.signup || "#rides", label: ride.signupLabel || "Apúntate" };
    return { title: "Calendario 2027", href: "#calendario", label: "Ver calendario" };
  }
  async function quizImage(type, pick) {
    await document.fonts.load('700 100px "Glacial Indifference"');
    await document.fonts.load('400 40px "Glacial Indifference"');
    const L = LOCURAS[type], W = 1080, H = 1920;
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const ctx = c.getContext("2d");
    const F = (s, w = 700) => `${w} ${s}px "Glacial Indifference", Arial, sans-serif`;
    ctx.fillStyle = "#162840"; ctx.fillRect(0, 0, W, H);
    const logo = await loadImg("assets/logo-white.png").catch(() => null);
    if (logo) { const lw = 300; ctx.drawImage(logo, (W - lw) / 2, 170, lw, lw * logo.height / logo.width); }
    ctx.textAlign = "center"; ctx.fillStyle = "#ffffff";
    ctx.font = F(44); ctx.fillText("MI LOCURA ES", W / 2, 640);
    ctx.fillStyle = L.color; ctx.font = F(150);
    ctx.fillText(L.name.toUpperCase(), W / 2, 800);
    // Text umbrechen
    ctx.fillStyle = "#ffffff"; ctx.font = F(46, 400);
    const words = L.line.split(" "); let line = "", y = 940;
    for (const w of words) {
      if (ctx.measureText(line + w).width > 860) { ctx.fillText(line.trim(), W / 2, y); line = ""; y += 64; }
      line += w + " ";
    }
    ctx.fillText(line.trim(), W / 2, y);
    if (pick) {
      ctx.fillStyle = "#96d2d9"; ctx.font = F(34); ctx.fillText("MI PRÓXIMO PLAN", W / 2, 1300);
      ctx.fillStyle = "#ffffff"; ctx.font = F(58); ctx.fillText(pick.title.replace(/⁠/g, "").toUpperCase().slice(0, 30), W / 2, 1380);
      if (pick.date) { const d = parseDate(pick.date); ctx.font = F(40, 400); ctx.fillText(`${pad2(d.getDate())}.${pad2(d.getMonth() + 1)}.${d.getFullYear()}`, W / 2, 1440); }
    }
    ctx.fillStyle = "#ff9e7a"; ctx.font = F(38); ctx.fillText("¿Y la tuya? @thecyclingmadness", W / 2, H - 260);
    drawM(ctx, 0, H - 192, W, 1.6);
    return new Promise((res) => c.toBlob(res, "image/png"));
  }
  function renderQuiz() {
    const box = $("#quiz-box");
    if (!box) return;
    let step = 0, score = {};
    const start = () => { step = 0; score = { salida: 0, evento: 0, reto: 0, carrera: 0 }; ask(); };
    const ask = () => {
      const Q = QUIZ[step];
      box.innerHTML = `<div class="quiz-card in">
        <div class="quiz-progress" aria-hidden="true">${QUIZ.map((_, i) => `<span class="${i <= step ? "on" : ""}"></span>`).join("")}</div>
        <p class="quiz-count">Pregunta ${step + 1} de ${QUIZ.length}</p>
        <h3 class="quiz-q">${esc(Q.q)}</h3>
        <div class="quiz-answers">${Q.a.map(([t, k], i) => `<button type="button" class="quiz-a" data-k="${k}" style="--i:${i}"><span class="quiz-letter">${"ABCD"[i]}</span>${esc(t)}</button>`).join("")}</div>
      </div>`;
    };
    const result = () => {
      const order = ["reto", "carrera", "evento", "salida"];
      const max = Math.max(...Object.values(score));
      const type = order.find((k) => score[k] === max);
      const L = LOCURAS[type], pick = quizPick(type);
      const ext = /^https?:/.test(pick.href);
      box.innerHTML = `<div class="quiz-card quiz-result in" data-type="${type}">
        <p class="quiz-count">Tu locura es</p>
        <h3 class="quiz-name">${esc(L.name)}</h3>
        <p class="quiz-line">${esc(L.line)}</p>
        <div class="quiz-plan"><span class="eyebrow">Tu próximo plan</span><strong>${esc(pick.title)}</strong>${pick.date ? `<span>${esc(fmtDate(pick.date))}</span>` : ""}</div>
        <div class="quiz-actions">
          <a class="btn btn-dark" href="${esc(pick.href)}"${ext ? ' target="_blank" rel="noopener"' : ""}>${esc(pick.label)}</a>
          <button type="button" class="btn btn-line" id="quiz-share">Compartir en stories</button>
          <button type="button" class="quiz-retry" id="quiz-retry">Repetir test</button>
        </div>
      </div>`;
      $("#quiz-retry").addEventListener("click", start);
      $("#quiz-share").addEventListener("click", async () => {
        const blob = await quizImage(type, pick);
        const file = new File([blob], `mi-locura-mdnss.png`, { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try { await navigator.share({ files: [file], title: "Mi locura mdnss" }); return; } catch (e) { if (e.name === "AbortError") return; }
        }
        const url = URL.createObjectURL(blob);
        const a = Object.assign(document.createElement("a"), { href: url, download: file.name });
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        toast("Imagen descargada · súbela a tus stories y etiqueta @thecyclingmadness");
      });
    };
    box.addEventListener("click", (e) => {
      const b = e.target.closest(".quiz-a");
      if (!b) return;
      score[b.dataset.k]++;
      b.classList.add("picked");
      box.querySelectorAll(".quiz-a").forEach((x) => (x.disabled = true));
      setTimeout(() => { step++; step < QUIZ.length ? ask() : result(); }, reduced ? 0 : 260);
    });
    start();
  }

  // Fotoband: Fotos laufen langsam durch, endlos
  function renderMarquee() {
    const el = $("#marquee");
    const list = S.photos || [];
    if (!el || !list.length) { if (el) el.parentElement.remove(); return; }
    const tiles = list.map((p) => `<img src="${esc(p.src)}" alt="" loading="lazy">`).join("");
    el.innerHTML = tiles + tiles + tiles + tiles;
  }

  function renderStats() {
    $("#stats").innerHTML = S.stats.map((s) => `<div class="stat"><span class="value" data-count="${esc(s.value)}">${esc(s.value)}</span><span class="label">${esc(s.label)}</span></div>`).join("");
  }
  function countUp(el) {
    const target = Number(el.dataset.count);
    if (!Number.isFinite(target) || reduced) return;
    const t0 = performance.now(), dur = 1200;
    const step = (t) => { const p = Math.min(1, (t - t0) / dur); el.textContent = num(Math.round(target * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  /* =========================================================
   *  Comunidad: Strava Club, Video, Fotos, Instagram
   * ========================================================= */
  const STRAVA_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169"/></svg>';
  const IG_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>';
  function renderClub() {
    const c = S.club;
    const el = $("#club");
    if (!c) { el.remove(); return; }
    el.innerHTML = `
      <div class="club-card">
        <div class="club-head"><span class="club-icon">${STRAVA_ICON}</span><div><p class="eyebrow">Club de Strava</p><h3>${esc(c.name)}</h3></div></div>
        <div class="club-num"><span data-count="${c.members}">${num(c.members)}</span><small>ciclistas en el club</small></div>
        <p class="club-text">Salidas sociales cada semana, rutas de la grupeta y todos los planes. Únete, sube tus salidas y aparece en el ranking del club.</p>
        <div class="club-actions">
          <a class="btn btn-dark" href="${esc(S.strava)}" target="_blank" rel="noopener">Únete al club</a>
          <a class="btn btn-line" href="${esc(c.events)}" target="_blank" rel="noopener">Salidas del club</a>
        </div>
      </div>
      ${c.stravaWidget ? `<iframe class="club-widget" src="${esc(c.stravaWidget)}" title="Últimas salidas del club en Strava" loading="lazy" frameborder="0" scrolling="no"></iframe>` : ""}`;
  }
  function renderVideo() {
    const v = S.video;
    const el = $("#video");
    if (!v || !v.id) return;
    el.hidden = false;
    el.innerHTML = `
      <p class="eyebrow">Vídeo</p>
      <h3>${esc(v.title)}</h3>
      <button class="video-frame" type="button" aria-label="Reproducir: ${esc(v.title)}">
        <img src="${esc(v.poster || "assets/photos/circuit-grupo.webp")}" alt="" loading="lazy">
        <span class="play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span>
      </button>
      <p class="small embed-note">Al pulsar play se carga YouTube (Google), que puede guardar datos en tu navegador. <a href="legal.html#cookies">Más info</a>.</p>`;
    // Erst beim Klick das YouTube-Video laden (schneller, ohne Cookies vorab)
    $(".video-frame", el).addEventListener("click", (e) => {
      e.currentTarget.outerHTML = `<div class="video-frame"><iframe src="https://www.youtube-nocookie.com/embed/${esc(v.id)}?autoplay=1&rel=0" title="${esc(v.title)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>`;
    });
  }
  function renderGallery() {
    const el = $("#gallery");
    const list = S.photos || [];
    if (!list.length) { el.remove(); return; }
    el.innerHTML = list.map((p, i) => `<figure class="photo tilt reveal" style="--i:${i}"><img src="${esc(p.src)}" alt="${esc(p.alt)}" loading="lazy"></figure>`).join("");
  }
  function renderInsta() {
    const el = $("#insta");
    const handle = S.instagramHandle;
    const posts = S.instagramPosts || [];
    el.innerHTML = `
      <div class="insta-head">
        <span class="club-icon">${IG_ICON}</span>
        <div><p class="eyebrow">Instagram</p><h3>@${esc(handle)}</h3></div>
        <a class="btn btn-line btn-small" href="${esc(S.instagram)}" target="_blank" rel="noopener">Seguir</a>
      </div>
      ${posts.length ? `<div class="insta-grid">${posts.map((u) => `<blockquote class="instagram-media" data-instgrm-permalink="${esc(u)}" data-instgrm-version="14"><a href="${esc(u)}" target="_blank" rel="noopener">Ver en Instagram</a></blockquote>`).join("")}</div>` : ""}`;
    if (posts.length) {
      const grid = $(".insta-grid", el);
      grid.hidden = true;
      grid.insertAdjacentHTML("beforebegin", `<div class="insta-consent"><button class="btn btn-dark btn-small" type="button">Ver publicaciones</button><p class="small embed-note">Se carga Instagram (Meta), que puede guardar datos en tu navegador. <a href="legal.html#cookies">Más info</a>.</p></div>`);
      $(".insta-consent button", el).addEventListener("click", (e) => {
        e.currentTarget.parentElement.remove(); grid.hidden = false;
        const s = document.createElement("script");
        s.async = true; s.src = "https://www.instagram.com/embed.js";
        document.body.appendChild(s);
      });
    }
  }

  function renderPartners() {
    $("#partners-row").innerHTML = S.partners.map((p) => {
      const inner = `<img src="${esc(p.logo)}" alt="${esc(p.name)}" loading="lazy"><span>${esc(p.role)}</span>`;
      const cls = `partner${p.main ? " main" : ""}`;
      return p.url ? `<a class="${cls}" href="${esc(p.url)}" target="_blank" rel="noopener">${inner}</a>` : `<div class="${cls}">${inner}</div>`;
    }).join("");
  }
  function renderFooter() {
    $("#year").textContent = new Date().getFullYear();
    $("#strava-link").href = S.strava;
    $("#footer-links").innerHTML = `<a href="${esc(S.instagram)}" target="_blank" rel="noopener">Instagram</a> · <a href="${esc(S.strava)}" target="_blank" rel="noopener">Strava</a> · <a href="mailto:${esc(S.email)}">${esc(S.email)}</a> · <a href="${esc(S.links)}">Links</a>`;
  }

  /* =========================================================
   *  Rides
   * ========================================================= */
  // Anmeldung: externer Link (GroupRides, App) oder Formular auf der Seite
  function signupBtn(r, cls = "btn btn-dark") {
    const sold = r.soldOut ? `<span class="sold">Agotado</span>` : "";
    if (r.signup) return sold + `<a class="${cls}" href="${esc(r.signup)}" target="_blank" rel="noopener">${esc(r.signupLabel || "Apúntate")}</a>`;
    return `<button class="${cls}" type="button" data-signup="${esc(r.id)}">Apúntate</button>`;
  }

  function rideFacts(r) {
    const d = parseDate(r.date);
    return [
      `${DAYS[d.getDay()]} ${d.getDate()} de ${MONTHS[d.getMonth()]}${r.time ? ` · ${r.time} h` : ""}`,
      r.km ? `${num(r.km)} km${r.elevation ? ` · ${num(r.elevation)} m+` : ""}` : "",
      r.price || ""
    ].filter(Boolean);
  }
  // Programm, Stopps und Route aus der Event-App
  function rideDetail(r) {
    if (!r.program && !r.stops && !r.includes) return "";
    const links = [
      r.placeUrl && `<a class="btn btn-line btn-small" href="${esc(r.placeUrl)}" target="_blank" rel="noopener">Cómo llegar</a>`,
      r.gpx && `<a class="btn btn-line btn-small" href="${esc(r.gpx)}" target="_blank" rel="noopener">GPX</a>`,
      r.strava && `<a class="btn btn-line btn-small" href="${esc(r.strava)}" target="_blank" rel="noopener">Ruta en Strava</a>`
    ].filter(Boolean).join("");
    return `<div class="ride-detail reveal">
      ${r.program ? `<div><p class="eyebrow">${esc(r.programTitle || "Programa")}</p><ol class="timeline">${r.program.map(([t, h, x]) => `<li><b>${esc(t)}</b><div><strong>${esc(h)}</strong><p>${esc(x)}</p></div></li>`).join("")}</ol></div>` : ""}
      ${r.stops ? `<div><p class="eyebrow">Paradas en ruta</p><ol class="stops">${r.stops.map(([km, n, x]) => `<li><b>km ${esc(km)}</b><div><strong>${esc(n)}</strong><p>${esc(x)}</p></div></li>`).join("")}</ol>
        ${links ? `<div class="detail-links">${links}</div>` : ""}</div>` : ""}
      ${r.includes ? `<div><p class="eyebrow">${esc(r.includesTitle || "Incluye")}</p><ul class="includes">${r.includes.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>${r.includesNote ? `<p class="small">${esc(r.includesNote)}</p>` : ""}</div>` : ""}
    </div>`;
  }
  function renderNext() {
    const r = upcomingRides[0];
    const el = $("#next");
    if (!r) { el.remove(); return; }
    const d = parseDate(r.date);
    el.innerHTML = `
      <div class="reveal">
        <p class="eyebrow">Lo siguiente · ${TYPE_LABEL[r.type] || "Ride"}</p>
        <div class="big-date">${pad2(d.getDate())}.${pad2(d.getMonth() + 1)}</div>
        <h3>${esc(r.title)}</h3>
      </div>
      <div class="reveal">
        <div class="facts">${rideFacts(r).map((f) => `<span>${esc(f)}</span>`).join("")}${r.place ? `<span>${esc(r.place)}</span>` : ""}</div>
        <div class="next-actions">
          ${signupBtn(r)}
          <div class="countdown" id="countdown" aria-label="Cuenta atrás"></div>
        </div>
      </div>
      ${rideDetail(r)}`;
    const target = new Date(`${r.date}T${r.time || "08:00"}:00`);
    const cd = $("#countdown");
    const tick = () => {
      let s = Math.max(0, Math.floor((target - Date.now()) / 1000));
      const dd = Math.floor(s / 86400); s -= dd * 86400;
      const hh = Math.floor(s / 3600); s -= hh * 3600;
      const mm = Math.floor(s / 60);
      cd.innerHTML = [[dd, "días"], [hh, "horas"], [mm, "min"]].map(([v, l]) => `<div><b>${pad2(v)}</b><small>${l}</small></div>`).join("");
    };
    tick(); setInterval(tick, 30000);
  }
  function renderRides() {
    $("#ride-list").innerHTML = upcomingRides.map((r) => {
      const d = parseDate(r.date);
      return `<article class="ride tilt accent-${esc(r.type)} reveal">
        <div class="when"><span class="day">${pad2(d.getDate())} ${MON[d.getMonth()]}</span><span class="type">${esc(TYPE_LABEL[r.type] || "Ride")}</span></div>
        <h3>${esc(r.title)}</h3>
        <div class="meta">${rideFacts(r).map((f) => `<span>${esc(f)}</span>`).join("")}</div>
        <p>${esc(r.description)}</p>
        ${r.spots ? `<p><strong>${esc(r.spots)}</strong></p>` : ""}
        ${r.route ? `<img class="route" src="${esc(r.route)}" alt="Ruta de ${esc(r.title)}" loading="lazy">` : ""}
        <div class="actions">
          ${signupBtn(r, "btn btn-dark btn-small")}
          ${r.external ? `<a class="btn btn-line btn-small" href="${esc(r.external)}" target="_blank" rel="noopener">Más info</a>` : ""}
        </div>
      </article>`;
    }).join("");
  }

  /* ---------- Modal-Grundlagen ---------- */
  let lastFocus = null;
  let lastPoint = null;
  document.addEventListener("pointerdown", (e) => { lastPoint = { x: e.clientX, y: e.clientY, t: Date.now() }; }, true);
  function originFrom(card) {
    if (reduced || !card) return;
    let x, y;
    if (lastPoint && Date.now() - lastPoint.t < 1200) { x = lastPoint.x; y = lastPoint.y; }
    else if (lastFocus && lastFocus !== document.body && lastFocus.getBoundingClientRect) {
      const b = lastFocus.getBoundingClientRect(); x = b.left + b.width / 2; y = b.top + b.height / 2;
    } else return;
    const r = card.getBoundingClientRect();
    card.style.transformOrigin = `${Math.round(x - r.left)}px ${Math.round(y - r.top)}px`;
    card.classList.remove("from-origin"); void card.offsetWidth; card.classList.add("from-origin");
  }
  function openModal(el) {
    lastFocus = document.activeElement;
    el.hidden = false;
    originFrom(el.querySelector(".modal-card"));
    document.body.style.overflow = "hidden";
    const f = el.querySelector("input:not([type=hidden]), select, button:not(.modal-x)");
    if (f) setTimeout(() => f.focus(), 50);
  }
  function closeModal(el) {
    el.hidden = true;
    document.body.style.overflow = "";
    if (el.onclose) el.onclose();
    if (lastFocus) lastFocus.focus();
  }
  $$(".modal, .drawer").forEach((m) => m.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeModal(m); }));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") $$(".modal:not([hidden]), .drawer:not([hidden])").forEach(closeModal); });

  /* ---------- Inscripción ---------- */
  const signup = $("#signup");
  const signupForm = $("#signup-form");
  $("#signup-ride").innerHTML = upcomingRides.map((r) => `<option value="${esc(r.title)} · ${esc(r.date)}" data-id="${esc(r.id)}">${esc(r.title)} · ${parseDate(r.date).getDate()} ${MON[parseDate(r.date).getMonth()]}</option>`).join("");
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-signup]");
    if (!b) return;
    const sel = $("#signup-ride");
    const opt = $$("option", sel).find((o) => o.dataset.id === b.dataset.signup);
    if (opt) sel.value = opt.value;
    signupForm.hidden = false;
    $(".done", signup).hidden = true;
    $(".form-status", signupForm).textContent = "";
    openModal(signup);
  });
  signupForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = $(".form-status", signupForm);
    if (!signupForm.reportValidity()) return;
    const pb = progressBtn($("button[type=submit]", signupForm));
    status.className = "form-status"; status.textContent = "Enviando…";
    let ok = false;
    try {
      await submitForm(signupForm);
      ok = true;
      status.textContent = "";
      await pb.done(true);
      signupForm.hidden = true;
      $(".done", signup).hidden = false;
      const id = $("#signup-ride").selectedOptions[0]?.dataset.id;
      signup.dataset.ride = id || "";
      signupForm.reset();
    } catch (err) {
      status.className = "form-status err";
      status.innerHTML = `No se pudo enviar. Escríbenos a <a href="mailto:${esc(S.email)}">${esc(S.email)}</a>.`;
    } finally { if (!ok) pb.done(false); }
  });
  $("#signup-ics").addEventListener("click", () => {
    const it = rideItems.find((x) => x.id === signup.dataset.ride);
    if (it) download(`${it.id}.ics`, ics([it]));
  });

  /* =========================================================
   *  Carreras
   * ========================================================= */
  function renderRaces() {
    const list = raceItems.filter((r) => r.plan).sort((a, b) => a.a.localeCompare(b.a));
    $("#race-grid").innerHTML = list.map((r) => {
      const d = parseDate(r.a), e = parseDate(r.b);
      const range = r.b !== r.a ? `${pad2(d.getDate())}–${pad2(e.getDate())}` : pad2(d.getDate());
      const month = d.getMonth() !== e.getMonth() ? `${MON[d.getMonth()]} – ${MON[e.getMonth()]} ${d.getFullYear()}` : `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
      return `<article class="race tilt t-${esc(r.t)} reveal">
        <div class="rdate">${range}</div>
        <div class="rmonth">${month}</div>
        <h3>${esc(r.n)}</h3>
        <div class="rplace">${esc(r.lugar)}</div>
        <span class="chip">${esc(RACE_TYPE[r.t])}</span>${r.estado === "P" ? `<span class="prov">Fecha provisional</span>` : ""}
      </article>`;
    }).join("");
  }

  /* =========================================================
   *  Calendario
   * ========================================================= */
  const cal = { mode: "plan", view: "month", y: today.getFullYear(), m: today.getMonth(), sel: null };
  try { const v = localStorage.getItem("mdnss-cal-view"); if (v === "list" || v === "month") cal.view = v; } catch (e) {}
  const calItems = () => rideItems.concat(raceItems.filter((r) => cal.mode === "all" || r.plan));
  // Start im Monat des nächsten Termins aus unserem Plan
  const firstUp = calItems().filter((e) => e.b >= TODAY).sort((a, b) => a.a.localeCompare(b.a))[0];
  if (firstUp && firstUp.a > TODAY) { const d = parseDate(firstUp.a); cal.y = d.getFullYear(); cal.m = d.getMonth(); }
  const onDay = (list, day) => list.filter((e) => e.a <= day && e.b >= day);

  function renderCal() {
    $("#cal-plan").setAttribute("aria-pressed", cal.mode === "plan");
    $("#cal-all").setAttribute("aria-pressed", cal.mode === "all");
    $("#cal-month").setAttribute("aria-pressed", cal.view === "month");
    $("#cal-list").setAttribute("aria-pressed", cal.view === "list");
    const items = calItems();
    const box = $("#cal");
    if (cal.view === "list") {
      const rows = items.filter((e) => e.b >= TODAY).sort((a, b) => a.a.localeCompare(b.a));
      let cur = "";
      box.innerHTML = `<div class="cal-list">${rows.map((e) => {
        const d = parseDate(e.a);
        const mk = `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
        const head = mk !== cur ? `<div class="mrow">${(cur = mk)}</div>` : "";
        return `${head}<div class="row t-${e.t}"><b>${DAYS[d.getDay()].slice(0, 3)} ${d.getDate()} ${MON[d.getMonth()]}</b><div><strong>${esc(e.n)}</strong><span>${esc(e.lugar)}</span></div><span class="tag t-${e.t}">${esc(e.own ? "mdnss" : RACE_TYPE[e.t])}</span></div>`;
      }).join("")}</div>`;
    } else {
      const first = new Date(cal.y, cal.m, 1);
      const start = new Date(first); start.setDate(1 - ((first.getDay() + 6) % 7));
      const last = new Date(cal.y, cal.m + 1, 0);
      let cells = "";
      for (let d = new Date(start); d <= last || d.getDay() !== 1; d.setDate(d.getDate() + 1)) {
        const key = iso(d);
        const evs = onDay(items, key);
        const cls = ["cell", d.getMonth() !== cal.m ? "out" : "", key === TODAY ? "today" : "", FEST[key] ? "fest" : ""].join(" ");
        cells += `<div class="${cls}" title="${esc(FEST[key] || "")}"><span class="num">${d.getDate()}</span>${evs.slice(0, 3).map((e) => `<button type="button" class="ev t-${e.t}${e.own ? " own" : ""}" data-ev="${esc(e.id)}" data-day="${key}" title="${esc(e.n)}">${esc(e.n)}</button>`).join("")}${evs.length > 3 ? `<button type="button" class="ev" data-day="${key}" style="--chip:transparent">+${evs.length - 3}</button>` : ""}</div>`;
      }
      const count = items.filter((e) => e.a <= iso(last) && e.b >= iso(first)).length;
      box.innerHTML = `
        <div class="cal-head"><h3>${MONTHS[cal.m]} ${cal.y}</h3><div class="cal-nav"><button type="button" id="cal-prev" aria-label="Mes anterior">‹</button><button type="button" id="cal-next" aria-label="Mes siguiente">›</button></div></div>
        <p class="small" style="margin:-4px 0 12px">${count} ${count === 1 ? "evento" : "eventos"} este mes</p>
        <div class="cal-grid">${["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"].map((d) => `<div class="dow">${d}</div>`).join("")}${cells}</div>
        <div id="day-pop"></div>`;
      $("#cal-prev").onclick = () => { const d = new Date(cal.y, cal.m - 1, 1); cal.y = d.getFullYear(); cal.m = d.getMonth(); cal.sel = null; renderCal(); };
      $("#cal-next").onclick = () => { const d = new Date(cal.y, cal.m + 1, 1); cal.y = d.getFullYear(); cal.m = d.getMonth(); cal.sel = null; renderCal(); };
      if (cal.sel) showDay(cal.sel);
    }
    $("#cal-legend").innerHTML = `<span><i class="own"></i>Rides mdnss</span><span class="t-F"><i></i>Gran Fondo</span><span class="t-G"><i></i>Gravel</span><span class="t-M"><i></i>Master 30</span>`;
  }
  function showDay(day) {
    cal.sel = day;
    const evs = onDay(calItems(), day);
    const d = parseDate(day);
    const pop = $("#day-pop");
    if (!pop) return;
    pop.innerHTML = `<div class="day-pop"><h4>${DAYS[d.getDay()]} ${d.getDate()} de ${MONTHS[d.getMonth()]}${FEST[day] ? ` · ${esc(FEST[day])}` : ""}</h4>${evs.map((e) => `
      <div class="item"><strong>${esc(e.n)}</strong><span>${esc(e.lugar)}${e.own ? "" : ` · ${esc(RACE_TYPE[e.t])}${e.estado === "P" ? " · fecha provisional" : ""}`}</span>${e.desc ? `<span>${esc(e.desc)}</span>` : ""}
      ${e.own && e.a >= TODAY ? `<div style="margin-top:10px">${signupBtn(e.ride, "btn btn-dark btn-small")}</div>` : ""}</div>`).join("") || `<p class="small">Nada este día.</p>`}</div>`;
  }
  $("#cal").addEventListener("click", (e) => { const b = e.target.closest("[data-day]"); if (b) showDay(b.dataset.day); });
  $("#cal-plan").onclick = () => { cal.mode = "plan"; renderCal(); };
  $("#cal-all").onclick = () => { cal.mode = "all"; renderCal(); };
  $("#cal-month").onclick = () => { cal.view = "month"; try { localStorage.setItem("mdnss-cal-view", "month"); } catch (e) {} renderCal(); };
  $("#cal-list").onclick = () => { cal.view = "list"; try { localStorage.setItem("mdnss-cal-view", "list"); } catch (e) {} renderCal(); };
  $("#cal-ics").onclick = () => {
    const items = rideItems.concat(raceItems.filter((r) => r.plan)).filter((e) => e.b >= TODAY);
    download("mdnss-calendario.ics", ics(items));
    toast("Calendario descargado");
  };

  /* =========================================================
   *  Tienda
   * ========================================================= */
  const products = S.shop.products;
  const byId = (id) => products.find((p) => p.id === id);
  let shopFilter = "all";
  function productThumb(p, color) {
    if (p.jersey) return `<img src="${kitSrc(p.jersey, "front")}" alt="">`;
    return merchView(p, color);
  }
  function renderShop() {
    $("#ship-info").textContent = `Península ${money(S.shop.shipping.stock)}. Gratis a partir de ${money(S.shop.shipping.freeFrom)}.`;
    $("#product-grid").innerHTML = products.filter((p) => shopFilter === "all" || p.kind === shopFilter).map((p) => `
      <button class="product tilt reveal in" type="button" data-product="${esc(p.id)}">
        <div class="shot">
          ${p.jersey ? `<div class="flip"><img src="${kitSrc(p.jersey, "front")}" alt="${esc(p.name)} delante" loading="lazy"><img src="${kitSrc(p.jersey, "back")}" alt="" loading="lazy"></div>` : merchView(p)}
          <span class="badge${p.kind === "pod" ? " pod" : ""}${p.badge ? " new" : ""}">${esc(p.badge || (p.kind === "pod" ? "Bajo demanda" : "En stock"))}</span>
        </div>
        <div class="info">
          <div><h3>${esc(p.name)}</h3><p>${esc(p.tagline)}</p>${p.colors ? `<div class="swatches">${p.colors.map((c) => `<i style="background:${c[1]}" title="${esc(c[0])}"></i>`).join("")}</div>` : ""}</div>
          <span class="price">${money(p.price)}</span>
        </div>
      </button>`).join("");
    bindTilt();
    skeletons($("#product-grid"));
  }
  $$(".shop-tabs button").forEach((b) => b.addEventListener("click", () => {
    shopFilter = b.dataset.filter;
    $$(".shop-tabs button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    renderShop();
  }));

  const productModal = $("#product");
  let current = null, viewer = null;
  function openProduct(id) {
    const p = byId(id);
    if (!p) return;
    current = { p, color: p.colors ? p.colors[0] : null };
    $("#product-kind").textContent = p.kind === "pod" ? "Merch · bajo demanda" : `Maillot · ${p.badge ? p.badge.toLowerCase() : "en stock"}`;
    $("#product-title").textContent = p.name;
    $("#product-tagline").textContent = p.tagline;
    $("#product-price").textContent = money(p.price);
    $("#product-size").innerHTML = p.sizes.map((s) => `<option>${esc(s)}</option>`).join("");
    $("#product-size").closest("label").hidden = p.sizes.length === 1;
    $("#product-qty").value = 1;
    $("#product-ship").textContent = (p.note || (p.kind === "pod" ? "Se imprime al pedirlo · envío en 5–8 días." : "En stock · envío en 2–4 días o recógelo en una salida.")) + " Precio final; gastos de envío en el carrito.";
    const view = $("#product-view");
    if (viewer) viewer.destroy();
    view.className = "product-view";
    if (p.jersey) { viewer = jersey3d(view, p.jersey, { auto: true }); }
    else { viewer = null; view.innerHTML = merchView(p, current.color && current.color[1]); }
    $("#product-colors").innerHTML = p.colors && p.colors.length > 1 ? `<p class="color-label">Color · <span id="color-name">${esc(current.color[0])}</span></p><div class="color-pick">${p.colors.map((c, i) => `<button type="button" style="background:${c[1]}" aria-label="${esc(c[0])}" aria-pressed="${i === 0}" data-color="${i}"></button>`).join("")}</div>` : "";
    const add = $("#product-add");
    if (p.stripe) { add.textContent = "Comprar ahora"; add.dataset.stripe = p.stripe; } else { add.textContent = "Añadir al carrito"; delete add.dataset.stripe; }
    openModal(productModal);
  }
  productModal.onclose = () => { if (viewer) { viewer.destroy(); viewer = null; } };
  $("#product-colors").addEventListener("click", (e) => {
    const b = e.target.closest("[data-color]");
    if (!b || !current) return;
    current.color = current.p.colors[Number(b.dataset.color)];
    $$("[data-color]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    $("#color-name").textContent = current.color[0];
    $("#product-view").innerHTML = merchView(current.p, current.color[1]);
  });
  $("#product-grid").addEventListener("click", (e) => { const b = e.target.closest("[data-product]"); if (b) openProduct(b.dataset.product); });
  $("#product-add").addEventListener("click", (e) => {
    if (e.currentTarget.dataset.stripe) { window.open(e.currentTarget.dataset.stripe, "_blank", "noopener"); return; }
    const qty = Math.max(1, Math.min(10, Number($("#product-qty").value) || 1));
    addToCart({ id: current.p.id, size: $("#product-size").value, color: current.color ? current.color[0] : "", qty });
    closeModal(productModal);
    toast(`Añadido al carrito: ${current.p.name}`);
  });

  /* ---------- Carrito ---------- */
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem("mdnss-cart") || "[]").filter((l) => byId(l.id)); } catch (e) { cart = []; }
  const saveCart = () => { try { localStorage.setItem("mdnss-cart", JSON.stringify(cart)); } catch (e) {} };
  function addToCart(item) {
    const same = cart.find((l) => l.id === item.id && l.size === item.size && l.color === item.color);
    if (same) same.qty = Math.min(10, same.qty + item.qty); else cart.push(item);
    saveCart(); renderCart();
    const c = $("#cart-count"); c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump");
  }
  function totals() {
    const sub = cart.reduce((s, l) => s + byId(l.id).price * l.qty, 0);
    const pickup = $("#order-form [name=recoger]").checked;
    const hasPod = cart.some((l) => byId(l.id).kind === "pod");
    const hasStock = cart.some((l) => byId(l.id).kind === "stock");
    let ship = 0;
    if (sub < S.shop.shipping.freeFrom) {
      if (hasPod) ship += S.shop.shipping.pod;
      if (hasStock && !pickup) ship += S.shop.shipping.stock;
    }
    return { sub, ship, total: sub + ship };
  }
  function renderCart() {
    $("#cart-count").textContent = cart.reduce((s, l) => s + l.qty, 0);
    const items = $("#cart-items");
    const form = $("#order-form");
    if (!cart.length) {
      items.innerHTML = `<p class="empty">Tu carrito está vacío. <a href="#tienda" data-close>Ver la tienda</a></p>`;
      $("#cart-sum").innerHTML = "";
      form.hidden = true;
      return;
    }
    form.hidden = false;
    items.innerHTML = cart.map((l, i) => {
      const p = byId(l.id);
      const color = p.colors ? (p.colors.find((c) => c[0] === l.color) || p.colors[0])[1] : null;
      return `<div class="cart-line"><div class="thumb">${productThumb(p, color)}</div>
        <div><strong>${esc(p.name)}</strong><span>${[l.size !== "Única" ? `Talla ${l.size}` : "", l.color].filter(Boolean).map(esc).join(" · ")}</span>
          <div class="qty"><button type="button" data-q="${i}" data-d="-1" aria-label="Menos">−</button><span>${l.qty}</span><button type="button" data-q="${i}" data-d="1" aria-label="Más">+</button></div></div>
        <strong>${money(p.price * l.qty)}</strong></div>`;
    }).join("");
    const t = totals();
    $("#cart-sum").innerHTML = `<span>Subtotal</span><span>${money(t.sub)}</span><span>Envío</span><span>${t.ship ? money(t.ship) : "Gratis"}</span><span class="total">Total</span><span class="total">${money(t.total)}</span>`;
    $("#order-items").value = cart.map((l) => { const p = byId(l.id); return `${l.qty}× ${p.name}${l.size !== "Única" ? ` (${l.size})` : ""}${l.color ? ` ${l.color}` : ""} [${p.kind === "pod" ? `bajo demanda${p.printful ? ` · Printful ${printfulVariant(p, l)}` : ""}` : "stock"}] ${money(p.price * l.qty)}`; }).join("\n");
    $("#order-total").value = `${money(t.total)} (envío ${t.ship ? money(t.ship) : "gratis"})`;
  }
  $("#cart-items").addEventListener("click", (e) => {
    const b = e.target.closest("[data-q]");
    if (!b) return;
    const l = cart[Number(b.dataset.q)];
    l.qty += Number(b.dataset.d);
    if (l.qty <= 0) cart.splice(Number(b.dataset.q), 1);
    saveCart(); renderCart();
  });
  $("#order-form [name=recoger]").addEventListener("change", renderCart);
  $("#cart-open").addEventListener("click", () => {
    renderCart();
    $("#order-form").hidden = !cart.length;
    $(".done", $("#cart")).hidden = true;
    openModal($("#cart"));
  });
  $("#order-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const status = $(".form-status", form);
    if (!form.reportValidity()) return;
    renderCart();
    const pb = progressBtn($("button[type=submit]", form));
    status.className = "form-status"; status.textContent = "Enviando…";
    let ok = false;
    try {
      await submitForm(form);
      ok = true;
      status.textContent = "";
      await pb.done(true);
      cart = []; saveCart();
      form.reset(); form.hidden = true;
      $("#cart-items").innerHTML = ""; $("#cart-sum").innerHTML = "";
      $("#cart-count").textContent = "0";
      $(".done", $("#cart")).hidden = false;
    } catch (err) {
      status.className = "form-status err";
      status.innerHTML = `No se pudo enviar el pedido. Escríbenos a <a href="mailto:${esc(S.email)}">${esc(S.email)}</a>.`;
    } finally { if (!ok) pb.done(false); }
  });

  /* =========================================================
   *  Animationen: Reveal, Tilt, Zahlen, M, aktive Navigation
   * ========================================================= */
  function bindTilt() {
    if (reduced || !window.matchMedia("(hover: hover)").matches) return;
    $$(".tilt:not([data-tilt])").forEach((el) => {
      el.dataset.tilt = "1";
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateZ(6px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }
  function reveal() {
    const els = $$(".reveal:not(.in)");
    if (reduced || !("IntersectionObserver" in window)) { els.forEach((el) => el.classList.add("in")); $$("[data-count]").forEach((el) => el.textContent = el.dataset.count); return; }
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("in");
      io.unobserve(en.target);
    }), { threshold: 0.12 });
    els.forEach((el) => io.observe(el));
    // Sicherheitsnetz: was beim Laden schon sichtbar ist, sicher einblenden
    setTimeout(() => $$(".reveal:not(.in)").forEach((el) => { if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("in"); }), 2500);
    const sio = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      $$("[data-count]", en.target).forEach(countUp);
      sio.unobserve(en.target);
    }), { threshold: 0.4 });
    sio.observe($("#stats"));
  }
  function scrollFx() {
    const strips = $$(".m-strip");
    const links = $$(".nav nav a");
    const sections = links.map((a) => $(a.getAttribute("href")));
    let ticking = false;
    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        if (!reduced) strips.forEach((s) => { s.style.backgroundPositionX = `${-window.scrollY * 0.5}px`; });
        const y = window.scrollY + 120;
        let on = -1;
        sections.forEach((s, i) => { if (s && s.offsetTop <= y) on = i; });
        links.forEach((a, i) => a.classList.toggle("on", i === on));
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------- Mikro-Interaktionen ---------- */
  // Skeleton → Bild: Fläche pulsiert, bis das Bild geladen ist, dann weiche Übergabe
  function skeletons(root = document) {
    $$(".product .shot img, .photo img", root).forEach((img) => {
      if (img.dataset.sk) return;
      img.dataset.sk = "1";
      const host = img.closest(".shot, .photo");
      const ready = () => { img.classList.add("sk-in"); host.classList.remove("sk"); };
      if (img.complete && img.naturalWidth) { ready(); return; }
      host.classList.add("sk");
      img.classList.add("sk-img");
      img.addEventListener("load", ready, { once: true });
      img.addEventListener("error", () => host.classList.remove("sk"), { once: true });
    });
  }
  // Umschalter: die Pille gleitet zur neuen Option und staucht sich dabei kurz
  function segPills() {
    $$(".seg").forEach((seg) => {
      if (seg.querySelector(".seg-pill")) return;
      const pill = document.createElement("span");
      pill.className = "seg-pill";
      pill.setAttribute("aria-hidden", "true");
      seg.prepend(pill);
      seg.classList.add("has-pill");
      let first = true;
      const place = () => {
        const on = seg.querySelector('button[aria-pressed="true"]');
        if (!on) { pill.style.opacity = "0"; return; }
        pill.style.opacity = "1";
        const moved = !first && pill.style.left !== on.offsetLeft + "px";
        pill.style.left = on.offsetLeft + "px";
        pill.style.top = on.offsetTop + "px";
        pill.style.width = on.offsetWidth + "px";
        pill.style.height = on.offsetHeight + "px";
        if (moved && !reduced) { pill.classList.remove("squash"); void pill.offsetWidth; pill.classList.add("squash"); }
        first = false;
      };
      place();
      new MutationObserver(place).observe(seg, { attributes: true, subtree: true, attributeFilter: ["aria-pressed"] });
      window.addEventListener("resize", place, { passive: true });
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
    });
  }
  // Magnetische Buttons: ziehen den Zeiger leicht an
  function magnetic() {
    if (reduced || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    $$("[data-magnetic]").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${(x * 0.22).toFixed(1)}px, ${(y * 0.35).toFixed(1)}px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }
  // Velocity tilt: das Fotoband neigt sich mit der Scroll-Geschwindigkeit
  function velocityTilt() {
    const m = $(".marquee");
    if (!m || reduced) return;
    let lastY = window.scrollY, lastT = performance.now(), skew = 0, target = 0, raf = 0;
    const loop = () => {
      skew += (target - skew) * 0.15;
      target *= 0.88;
      m.style.setProperty("--skew", skew.toFixed(2) + "deg");
      raf = Math.abs(skew) > 0.05 || Math.abs(target) > 0.05 ? requestAnimationFrame(loop) : 0;
      if (!raf) m.style.setProperty("--skew", "0deg");
    };
    window.addEventListener("scroll", () => {
      const now = performance.now(), y = window.scrollY;
      const v = (y - lastY) / Math.max(16, now - lastT);
      lastY = y; lastT = now;
      target = Math.max(-7, Math.min(7, v * 4));
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
  }

  if (S.legal && $("#legal")) $("#legal").textContent = `${S.legal.name} · ${S.legal.address} · NIF ${S.legal.nif}`;
  renderHeroArt();
  renderLocuras();
  renderBib();
  renderMarquee();
  renderStats();
  renderNext();
  renderRides();
  renderQuiz();
  renderRaces();
  renderCal();
  renderClub();
  renderVideo();
  renderGallery();
  renderInsta();
  renderShop();
  renderCart();
  renderPartners();
  renderFooter();
  reveal();
  bindTilt();
  scrollFx();
  skeletons();
  segPills();
  magnetic();
  velocityTilt();
})();
