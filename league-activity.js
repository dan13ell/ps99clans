/* Detail ligy: aktivita hráčů za posledních 24 hodin (čárový graf bodů za hodinu).
 *
 *  - jedna čára = jeden hráč, všichni ve stejném měřítku
 *  - najetí / ťuknutí na graf ukáže přírůstky všech hráčů v dané hodině
 *  - kliknutí na jméno v legendě nebo na kartu hráče vpravo = jeho vlastní graf + Total / Average / Best / Latest
 *  - bez historie (sezóna se nesledovala) ukáže koláč s podílem hráčů na bodech ligy
 *
 * Data: worker /api/league-history?name=LIGA (hodinové vzorky bodů), živé body dává stránka.
 */
(function () {
    "use strict";

    const API = "https://api.ps99clans.site";
    const HOURS = 24, H = 3600;
    const COLORS = ["#1C8FE3", "#F08A00", "#E23B8E", "#1FA64A"];
    const AV = { size: "180x180", circular: true };

    const css = document.createElement("style");
    css.textContent = `
    .la { position: absolute; left: 338px; top: 204px; width: 416px; height: 350px; z-index: 925; display: none;
          background: #FFFFFF; border: 4px solid #000000; border-radius: 12px; color: #262C2D; }
    .la.is-on { display: block; }
    .la-title { position: absolute; left: 14px; top: 7px; font-size: 19px; line-height: 24px; font-weight: 700 !important; }
    .la-sum { position: absolute; right: 14px; top: 7px; font-size: 16px; line-height: 24px; font-weight: 700 !important; color: #5F666D; }
    .la button { background: none; border: 0; padding: 0; color: inherit; text-align: left; cursor: pointer; -webkit-tap-highlight-color: transparent; }
    .la button:focus-visible { outline: 3px solid #1C8FE3; outline-offset: 1px; }
    .la-av { border-radius: 50%; border: 2.5px solid var(--c); background: #FFFFFF; object-fit: cover; flex: none; }
    /* legenda */
    .la-legend { position: absolute; left: 10px; right: 10px; top: 36px; display: grid; grid-template-columns: 1fr 1fr; gap: 2px 8px; }
    .la-leg { display: flex; align-items: center; gap: 6px; height: 29px; min-width: 0; padding: 0 5px !important; border-radius: 8px; font-size: 14px; }
    button.la-leg:hover { background: #EAF6FF !important; }
    .la-leg .la-av { width: 25px; height: 25px; }
    .la-leg span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .la-leg b { font-weight: 700 !important; color: var(--c); white-space: nowrap; }
    /* graf */
    .la svg { position: absolute; left: 0; width: 408px; overflow: visible; display: block; }
    .la svg text { font-size: 12px; font-weight: 600; fill: #5F666D; }
    .la svg .la-ln { fill: none; stroke-linecap: round; stroke-linejoin: round; transition: opacity 0.12s; }
    .la.is-dim .la-ser { opacity: 0.16; }
    .la.is-dim .la-ser.is-top { opacity: 1; }
    .la-tip { position: absolute; z-index: 5; display: none; pointer-events: none; background: #FFFFFF; border: 2.5px solid #000000; border-radius: 8px; padding: 4px 9px 5px; white-space: nowrap; }
    .la-tip b { display: block; font-size: 13px; line-height: 17px; font-weight: 700 !important; color: #5F666D; }
    .la-tip div { display: flex; align-items: center; gap: 6px; font-size: 14px; line-height: 18px; }
    .la-tip div u { width: 10px; height: 10px; border-radius: 50%; background: var(--c); flex: none; }
    .la-tip div em { font-style: normal; margin-left: auto; padding-left: 12px; font-weight: 700 !important; }
    /* jeden hráč */
    .la button.la-back { position: absolute; right: 11px; top: 9px; height: 30px; padding: 0 12px; font-size: 15px; font-weight: 700 !important; background: #FFFFFF; border: 2.5px solid #000000; border-radius: 9px; }
    .la button.la-back:hover { background: #EAF6FF; }
    .la-one > .la-av { position: absolute; left: 12px; top: 8px; width: 44px; height: 44px; }
    .la-name { position: absolute; left: 66px; top: 8px; max-width: 218px; font-size: 19px; line-height: 23px; font-weight: 700 !important; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .la-sub { position: absolute; left: 66px; top: 31px; font-size: 13px; line-height: 17px; color: #5F666D; }
    .la-stats { position: absolute; left: 10px; right: 10px; top: 59px; display: grid; grid-template-columns: repeat(4, 1fr); text-align: center; }
    .la-stats span { display: block; font-size: 12px; line-height: 16px; color: #5F666D; white-space: nowrap; }
    .la-stats strong { display: block; font-size: 22px; line-height: 26px; font-weight: 700 !important; }
    /* koláč (bez historie) */
    .la-shares { position: absolute; left: 206px; right: 14px; top: 52px; height: 240px; display: flex; flex-direction: column; justify-content: center; gap: 10px; }
    .la-share { display: flex; align-items: center; gap: 8px; }
    .la-share .la-av { width: 38px; height: 38px; }
    .la-share div { min-width: 0; }
    .la-share span { display: block; font-size: 14px; line-height: 17px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .la-share b { display: block; font-size: 19px; line-height: 22px; font-weight: 700 !important; color: var(--c); }
    .la-note { position: absolute; left: 14px; right: 14px; bottom: 9px; font-size: 13px; line-height: 16px; color: #5F666D; text-align: center; }
    .has-la .member-card { cursor: pointer; }
    `;
    document.head.appendChild(css);

    let box = null, tip = null, league = null, members = [], hist = null, histAt = 0, loading = false, one = null, bins = null;

    const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const full = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    function short(n) {
        n = Math.round(n);
        const units = ["", "k", "m", "b", "t"];
        let i = 0;
        while (n >= 999.5 && i < 4) { n /= 1000; i++; }
        return (i === 0 ? String(Math.round(n)) : n >= 100 ? n.toFixed(0) : n >= 10 ? n.toFixed(1).replace(/\.0$/, "") : n.toFixed(2).replace(/\.?0+$/, "")) + units[i];
    }
    const clock = t => { const d = new Date(t * 1000); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
    const niceMax = v => { const p = Math.pow(10, Math.floor(Math.log10(v))); return [1, 1.5, 2, 3, 4, 5, 6, 8, 10].map(k => k * p).find(x => x >= v * 0.999) || v; };

    // ---------- výpočet hodin ----------
    // body hráče v čase t (mezi vzorky lineárně); null = tehdy se liga ještě nesledovala
    function at(samples, k, t) {
        const first = samples[0], last = samples[samples.length - 1];
        if (t < first[0]) return first[0] - t < 300 ? first[k] : null;
        if (t >= last[0]) return last[k];
        let i = 1;
        while (samples[i][0] < t) i++;
        const a = samples[i - 1], b = samples[i];
        return a[k] + (b[k] - a[k]) * ((t - a[0]) / (b[0] - a[0]));
    }

    function compute() {
        bins = null;
        if (!hist || !hist.season || !Array.isArray(hist.samples) || !hist.samples.length) return;
        const now = Math.floor(Date.now() / 1000), finish = hist.season.finish;
        const live = now < finish;
        const samples = hist.samples.map(r => r.slice()), users = hist.users.slice();
        const lastT = samples[samples.length - 1][0];
        // nedokončená hodina se nekreslí (čára by na konci vždycky spadla); po konci sezóny se doplní konečné body
        const tail = live ? lastT : finish;
        members.forEach(m => { if (!users.includes(m.uid)) { users.push(m.uid); samples.forEach(r => r.push(0)); } });
        if (tail > lastT) samples.push([tail, ...users.map((u, i) => {
            const m = members.find(x => x.uid === u);
            return Math.max(m ? m.points : 0, samples[samples.length - 1][i + 1]);
        })]);
        if (samples.length < 2) return;
        const edges = [];
        const end = samples[samples.length - 1][0];
        for (let i = HOURS; i >= 0; i--) edges.push(end - i * H);
        const gains = {};
        members.forEach(m => {
            const k = users.indexOf(m.uid) + 1;
            gains[m.uid] = edges.slice(1).map((e, i) => {
                const a = at(samples, k, edges[i]), b = at(samples, k, e);
                return a == null || b == null ? null : Math.max(0, Math.round(b - a));
            });
        });
        bins = { edges, gains, live };
    }

    const known = uid => bins.gains[uid].filter(g => g != null);
    const sum = a => a.reduce((x, y) => x + y, 0);

    // ---------- vykreslení ----------
    const X0 = 50, X1 = 392;                       // okraje grafu (vlevo popisky osy Y)
    let geo = null;                                // geometrie vykresleného grafu pro bublinu
    const avatar = m => `<img class="la-av" data-avatar-uid="${m.uid}" src="${Avatars.src(m.uid, AV)}" alt="" draggable="false" style="--c:${m.color}">`;
    const xAt = i => X0 + i * (X1 - X0) / (HOURS - 1);

    // hladká čára, která nikdy nepřestřelí pod nulu ani nad hodnotu (monotónní křivka)
    function curve(p) {
        if (p.length < 2) return "";
        const n = p.length, d = [], m = [];
        for (let i = 0; i < n - 1; i++) d.push((p[i + 1].y - p[i].y) / (p[i + 1].x - p[i].x));
        for (let i = 0; i < n; i++) {
            if (i === 0) m.push(d[0]); else if (i === n - 1) m.push(d[n - 2]);
            else m.push(d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
        }
        let out = `M${p[0].x.toFixed(1)} ${p[0].y.toFixed(1)}`;
        for (let i = 0; i < n - 1; i++) {
            const h = (p[i + 1].x - p[i].x) / 3;
            out += `C${(p[i].x + h).toFixed(1)} ${(p[i].y + m[i] * h).toFixed(1)} ${(p[i + 1].x - h).toFixed(1)} ${(p[i + 1].y - m[i + 1] * h).toFixed(1)} ${p[i + 1].x.toFixed(1)} ${p[i + 1].y.toFixed(1)}`;
        }
        return out;
    }

    function chart(list, top, height) {
        const T = 12, B = height - 26;             // horní a dolní okraj kreslicí plochy
        const max = niceMax(Math.max(1, ...list.map(m => Math.max(0, ...known(m.uid)))));
        const yAt = v => B - v / max * (B - T);
        const single = list.length === 1;
        geo = { top, T, B, yAt, list };
        let o = "";
        [0, 0.25, 0.5, 0.75, 1].forEach(f => {
            const y = yAt(max * f);
            o += `<line x1="${X0}" x2="${X1}" y1="${y}" y2="${y}" stroke="${f ? "#E6EAED" : "#AEB6BC"}" stroke-width="1.5"/><text x="${X0 - 8}" y="${y + 4}" text-anchor="end">${short(max * f)}</text>`;
        });
        [[0, "24h ago", "start"], [6, "18h", "middle"], [12, "12h", "middle"], [18, "6h", "middle"], [23, bins.live ? "NOW" : "END", "end"]].forEach(([i, t, a]) => {
            o += `<text x="${a === "start" ? X0 - 6 : a === "end" ? X1 + 6 : xAt(i)}" y="${height - 6}" text-anchor="${a}">${t}</text>`;
        });
        list.forEach(m => {
            // souvislé úseky; hodiny, kdy se liga ještě nesledovala, zůstanou prázdné
            const segs = []; let cur = [];
            bins.gains[m.uid].forEach((g, i) => { if (g == null) { if (cur.length) segs.push(cur); cur = []; } else cur.push({ x: xAt(i), y: yAt(g) }); });
            if (cur.length) segs.push(cur);
            o += `<g class="la-ser" data-uid="${m.uid}">`;
            segs.forEach(p => {
                const d = curve(p), last = p[p.length - 1];
                if (d && single) {
                    o += `<path d="${d}L${last.x} ${B}L${p[0].x} ${B}Z" fill="${m.color}" fill-opacity="0.16"/>`;
                }
                if (d) o += `<path class="la-ln" d="${d}" stroke="${m.color}" stroke-width="${single ? 4 : 3}"/>`;
                if (single) p.forEach(q => { o += `<circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="3" fill="#FFFFFF" stroke="${m.color}" stroke-width="2"/>`; });
                else o += `<circle cx="${last.x}" cy="${last.y.toFixed(1)}" r="4" fill="${m.color}" stroke="#FFFFFF" stroke-width="1.5"/>`;
            });
            o += "</g>";
        });
        if (single) {
            const k = known(list[0].uid), avg = k.length ? sum(k) / k.length : 0;
            if (avg) o += `<line x1="${X0}" x2="${X1}" y1="${yAt(avg)}" y2="${yAt(avg)}" stroke="#262C2D" stroke-opacity="0.55" stroke-width="2" stroke-dasharray="6 5"/>`;
        }
        return `<svg viewBox="0 0 408 ${height}" style="top:${top}px;height:${height}px" aria-hidden="true">${o}<g class="la-hover"></g></svg>`;
    }

    function render() {
        if (!box) return;
        const html = !members.length ? "" : bins ? (one != null && bins.gains[one] ? renderOne() : renderAll()) : renderShare();
        box.classList.toggle("is-on", !!html);
        const list = document.getElementById("membersListContainer");
        if (list) list.classList.toggle("has-la", !!bins);
        if (box.__html === html) return;
        const hadFocus = box.contains(document.activeElement);
        box.__html = html;
        box.innerHTML = html + `<div class="la-tip"></div>`;
        tip = box.querySelector(".la-tip");
        Avatars.fill(box, AV);
        if (hadFocus) { const f = box.querySelector("button"); if (f) f.focus({ preventScroll: true }); }
    }

    function renderAll() {
        const total = sum(members.map(m => sum(known(m.uid))));
        const hours = Math.max(...members.map(m => known(m.uid).length));
        const top = 40 + Math.ceil(members.length / 2) * 31;
        return `<div class="la-title">Points per hour</div>
            <div class="la-sum">+${short(total)} in ${hours}h</div>
            <div class="la-legend">${members.map(m => `<button type="button" class="la-leg" data-uid="${m.uid}" style="--c:${m.color}" title="Show only @${esc(m.name)}">
                ${avatar(m)}<span>${esc(m.name)}</span><b>+${short(sum(known(m.uid)))}</b></button>`).join("")}</div>
            ${chart(members, top, 340 - top)}`;
    }

    function renderOne() {
        const m = members.find(x => x.uid === one), g = bins.gains[one], k = known(one);
        const best = Math.max(0, ...k), bi = g.indexOf(best), total = sum(k), avg = k.length ? total / k.length : 0;
        const stat = (l, v) => `<div><span>${l}</span><strong>${v}</strong></div>`;
        return `<div class="la-one">${avatar(m)}<div class="la-name">${esc(m.name)}</div>
            <div class="la-sub">Scored in ${k.filter(x => x > 0).length} of ${k.length} hours</div>
            <button type="button" class="la-back">All players</button>
            <div class="la-stats">${stat("Total", "+" + short(total))}${stat("Average / h", short(avg))}${stat(best ? `Best · ${clock(bins.edges[bi])}` : "Best hour", short(best))}${stat("Last hour", g[HOURS - 1] == null ? "–" : short(g[HOURS - 1]))}</div>
            ${chart([m], 108, 232)}</div>`;
    }

    // Bez historie: koláč, kolik procent bodů ligy kdo přinesl
    function renderShare() {
        const total = sum(members.map(m => m.points));
        if (!total) return "";
        const note = loading ? "Loading hourly history..."
            : league.live ? (league.place > 5000 ? "Hourly history is recorded for the top 5000 leagues" : "Hourly history will show up here soon")
            : "Hourly history starts with the next league season";
        const R = 78, C = 2 * Math.PI * R;
        let acc = 0;
        const parts = members.filter(m => m.points > 0).map(m => {
            const f = m.points / total, gap = f < 1 ? 3 : 0;
            const c = `<circle cx="102" cy="120" r="${R}" fill="none" stroke="${m.color}" stroke-width="42" stroke-dasharray="${Math.max(1, f * C - gap)} ${C}" stroke-dashoffset="${-acc * C}" transform="rotate(-90 102 120)"/>`;
            acc += f;
            return c;
        }).join("");
        return `<div class="la-title">Who scored the points</div>
            <svg viewBox="0 0 408 240" style="top:52px;height:240px" aria-hidden="true">${parts}</svg>
            <div class="la-shares">${members.map(m => {
                const pct = m.points / total * 100;
                return `<div class="la-share" style="--c:${m.color}">${avatar(m)}<div><span>${esc(m.name)}</span><b>${pct > 0 && pct < 1 ? "&lt;1" : Math.round(pct)}%</b></div></div>`;
            }).join("")}</div><div class="la-note">${note}</div>`;
    }

    // ---------- bublina s hodinou ----------
    function hideTip() {
        if (tip) tip.style.display = "none";
        const h = box && box.querySelector(".la-hover");
        if (h) h.innerHTML = "";
    }
    function showTip(i) {
        const h = box.querySelector(".la-hover");
        if (!h || !geo) return;
        const x = xAt(i);
        h.innerHTML = `<line x1="${x}" x2="${x}" y1="${geo.T}" y2="${geo.B}" stroke="#262C2D" stroke-opacity="0.4" stroke-width="1.5"/>` + geo.list.map(m => {
            const g = bins.gains[m.uid][i];
            return g == null ? "" : `<circle cx="${x}" cy="${geo.yAt(g)}" r="5.5" fill="${m.color}" stroke="#FFFFFF" stroke-width="2"/>`;
        }).join("");
        tip.innerHTML = `<b>${clock(bins.edges[i])} – ${clock(bins.edges[i + 1])}</b>` + geo.list.map(m => {
            const g = bins.gains[m.uid][i];
            return `<div style="--c:${m.color}"><u></u>${geo.list.length === 1 ? "Points" : esc(m.name)}<em>${g == null ? "no data" : "+" + full(g)}</em></div>`;
        }).join("");
        tip.style.display = "block";
        const w = tip.offsetWidth;
        tip.style.left = (x + 12 + w > 404 ? Math.max(4, x - w - 12) : x + 12) + "px";
        tip.style.top = geo.top + geo.T + 4 + "px";
    }
    // hodina pod kurzorem (stránka je zmenšená přes transform → přepočet podle šířky svg)
    function hourAt(e) {
        const svg = bins && box.querySelector("svg");
        if (!svg) return -1;
        const r = svg.getBoundingClientRect(), k = 408 / r.width;
        const x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k;
        if (y < 0 || y > geo.B + 26 || x < X0 - 10 || x > X1 + 14) return -1;
        return Math.max(0, Math.min(HOURS - 1, Math.round((x - X0) / (X1 - X0) * (HOURS - 1))));
    }
    // jméno v legendě pod kurzorem zvýrazní svou čáru
    function focusLine(uid) {
        box.classList.toggle("is-dim", !!uid);
        box.querySelectorAll(".la-ser").forEach(g => g.classList.toggle("is-top", g.dataset.uid === uid));
    }

    function select(uid) { one = uid; hideTip(); render(); }

    function mount() {
        if (box) return true;
        const tab = document.getElementById("tab-clan-profile");
        if (!tab) return false;
        box = document.createElement("section");
        box.className = "la";
        box.setAttribute("aria-label", "Player activity");
        tab.appendChild(box);
        box.addEventListener("pointermove", e => {
            if (e.pointerType !== "mouse" || !bins) return;
            const leg = e.target.closest(".la-leg");
            focusLine(leg ? leg.dataset.uid : "");
            const i = hourAt(e);
            if (i < 0) hideTip(); else showTip(i);
        });
        box.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") { hideTip(); focusLine(""); } });
        box.addEventListener("click", e => {
            if (!bins) return;
            if (e.target.closest(".la-back")) return select(null);
            const leg = e.target.closest(".la-leg");
            if (leg) return select(Number(leg.dataset.uid));
            const i = hourAt(e);
            if (i >= 0) showTip(i); else hideTip();
        });
        document.addEventListener("click", e => {
            const card = e.target.closest && e.target.closest("#membersListContainer .member-card");
            if (card && bins) {
                const img = card.querySelector("[data-avatar-uid]"), uid = img && Number(img.dataset.avatarUid);
                if (bins.gains[uid]) select(one === uid ? null : uid);
            } else if (!box.contains(e.target)) hideTip();
        });
        document.addEventListener("keydown", e => { if (e.key === "Escape" && one != null) select(null); });
        return true;
    }

    async function load() {
        if (loading || (histAt && Date.now() - histAt < 5 * 60000)) return;
        loading = !hist;
        histAt = Date.now();
        try {
            const j = await (await fetch(`${API}/api/league-history?name=${encodeURIComponent(league.name)}`)).json();
            if (j && j.status === "ok" && Array.isArray(j.samples)) hist = j;
        } catch (e) { /* worker bez historie nebo výpadek: zůstane podíl bodů */ }
        loading = false;
        refresh();
    }

    function refresh() {
        // historie jiné sezóny, než jakou ukazuje stránka, se nepoužije
        if (hist && hist.season && league.season && hist.season.id !== league.season) hist = null;
        compute();
        if (bins && one != null && !bins.gains[one]) one = null;
        render();
    }

    // Volá stránka po každém překreslení členů: league { name, live, place, season }, list [{ uid, name, points }]
    window.LeagueActivity = {
        update(info, list) {
            if (!mount()) return;
            league = info;
            members = list.slice(0, 4).map((m, i) => ({ ...m, color: COLORS[i] }));
            load();
            refresh();
        }
    };
})();
