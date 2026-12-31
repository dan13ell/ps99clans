/* Detail ligy: aktivita hráčů za posledních 24 hodin ("LED ekvalizér").
 *
 *  - každý hráč má svou stopu: 24 sloupců = 24 hodin, výška = body získané za hodinu
 *  - všechny stopy mají stejné měřítko, takže jde porovnat, kdo kdy hrál
 *  - najetí / ťuknutí na hodinu ukáže přírůstky všech hráčů v té hodině
 *  - kliknutí na stopu nebo na kartu hráče vpravo = velký graf + Total / Average / Best / Latest
 *  - bez historie (sezóna se nesledovala) ukáže podíl hráčů na bodech ligy
 *
 * Data: worker /api/league-history?name=LIGA (hodinové vzorky bodů), živé body dává stránka.
 */
(function () {
    "use strict";

    const API = "https://api.ps99clans.site";
    const HOURS = 24, H = 3600;
    const COLORS = ["#5FE3FF", "#FFD04A", "#FF7DB8", "#6CF08F"];
    const AV = { size: "180x180", circular: true };

    const css = document.createElement("style");
    css.textContent = `
    .la { position: absolute; left: 338px; top: 204px; width: 416px; height: 350px; z-index: 925; display: none;
          background: #1B2338; border: 4px solid #000000; border-radius: 14px; box-shadow: inset 0 0 0 2px #33405F; color: #FFFFFF; }
    .la.is-on { display: block; }
    .la-title { position: absolute; left: 14px; top: 8px; font-size: 19px; line-height: 24px; font-weight: 700 !important; }
    .la-sum { position: absolute; right: 14px; top: 8px; font-size: 17px; line-height: 24px; font-weight: 700 !important; color: #C6D2EE; }
    .la-body { position: absolute; left: 0; right: 0; top: 36px; bottom: 26px; display: flex; flex-direction: column; }
    .la-lane { position: relative; flex: 1 1 0; max-height: 72px; min-height: 0; width: 100%; background: none; border: 0; padding: 0; text-align: left; color: inherit; cursor: pointer; -webkit-tap-highlight-color: transparent; }
    .la-lane:hover { background: rgba(255,255,255,0.05); }
    .la-lane:focus-visible, .la-back:focus-visible { outline: 3px solid #FFFFFF; outline-offset: -3px; }
    .la-lane + .la-lane::before { content: ""; position: absolute; left: 14px; right: 14px; top: 0; height: 1px; background: rgba(255,255,255,0.10); }
    .la-av { position: absolute; left: 12px; top: 50%; width: 42px; height: 42px; margin-top: -21px; border-radius: 50%; border: 3px solid var(--c); background: #FFFFFF; object-fit: cover; }
    .la-name { position: absolute; left: 64px; top: 5px; max-width: 220px; font-size: 14px; line-height: 18px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .la-gain { position: absolute; right: 14px; top: 3px; font-size: 18px; line-height: 21px; font-weight: 700 !important; color: var(--c); }
    .la-eq { position: absolute; left: 64px; right: 14px; bottom: 6px; top: 26px; display: grid; grid-template-columns: repeat(24, 1fr); column-gap: 3px; }
    .la-col { position: relative; }
    .la-col i { position: absolute; left: 0; right: 0; bottom: 0; border-radius: 1.5px;
                /* dílky LED: 6 px svítí, 2 px mezera */
                background: repeating-linear-gradient(to top, var(--c) 0 6px, transparent 6px 8px); }
    .la-col.is-zero i { height: 3px; background: rgba(255,255,255,0.22); }
    .la-col.is-none i { height: 3px; left: 35%; right: 35%; background: rgba(255,255,255,0.12); }
    .la-col.is-now i { opacity: 0.6; }
    .la-col.is-hot::before { content: ""; position: absolute; left: -1.5px; right: -1.5px; top: -4px; bottom: -4px; background: rgba(255,255,255,0.17); border-radius: 3px; }
    .la-axis { position: absolute; left: 64px; right: 14px; bottom: 6px; height: 15px; font-size: 12px; line-height: 15px; color: #A9B7D8; }
    .la-axis span { position: absolute; transform: translateX(-50%); white-space: nowrap; }
    .la-axis span:first-child { transform: none; }
    .la-axis span:last-child { transform: translateX(-100%); color: #FFFFFF; }
    .la-tip { position: absolute; z-index: 5; display: none; pointer-events: none; background: #FFFFFF; color: #262C2D; border: 3px solid #000000; border-radius: 9px; padding: 5px 10px 6px; white-space: nowrap; }
    .la-tip b { display: block; font-size: 13px; line-height: 17px; font-weight: 700 !important; color: #5A6270; }
    .la-tip div { display: flex; align-items: center; gap: 6px; font-size: 14px; line-height: 18px; }
    .la-tip div u { width: 9px; height: 9px; border-radius: 50%; border: 1.5px solid #000000; background: var(--c); flex: none; }
    .la-tip div em { font-style: normal; margin-left: auto; padding-left: 12px; font-weight: 700 !important; }
    /* velký graf jednoho hráče */
    .la-back { position: absolute; right: 12px; top: 9px; height: 30px; padding: 0 12px; font-size: 15px; font-weight: 700 !important; color: #262C2D; background: #FFFFFF; border: 3px solid #000000; border-radius: 9px; cursor: pointer; }
    .la-back:hover { background: #DDF8FF; }
    .la-one .la-av { left: 14px; top: 9px; margin: 0; }
    .la-one .la-name { left: 68px; top: 9px; font-size: 19px; line-height: 23px; max-width: 220px; }
    .la-sub { position: absolute; left: 68px; top: 33px; font-size: 13px; line-height: 17px; color: #A9B7D8; }
    .la-stats { position: absolute; left: 14px; right: 14px; top: 62px; display: grid; grid-template-columns: repeat(4, 1fr); text-align: center; }
    .la-stats span { display: block; font-size: 12px; line-height: 16px; color: #A9B7D8; white-space: nowrap; }
    .la-stats strong { display: block; font-size: 23px; line-height: 27px; font-weight: 700 !important; }
    .la-big { position: absolute; left: 0; right: 0; top: 120px; bottom: 26px; }
    .la-big .la-eq { left: 54px; top: 4px; bottom: 6px; }
    .la-grid { position: absolute; left: 54px; right: 14px; height: 0; border-top: 1px solid rgba(255,255,255,0.13); }
    .la-grid span { position: absolute; right: 100%; margin-right: 7px; top: -8px; font-size: 12px; line-height: 15px; color: #A9B7D8; white-space: nowrap; }
    .la-grid.is-avg { border-top: 2px dashed rgba(255,255,255,0.7); z-index: 2; pointer-events: none; }
    .la.is-one .la-axis { left: 54px; }
    /* podíl na bodech (bez historie) */
    .la-share { position: absolute; left: 64px; right: 14px; bottom: 16px; height: 20px; background: repeating-linear-gradient(to right, rgba(255,255,255,0.13) 0 8px, transparent 8px 11px); }
    .la-share i { position: absolute; left: 0; top: 0; bottom: 0; background: repeating-linear-gradient(to right, var(--c) 0 8px, transparent 8px 11px); }
    .la-note { position: absolute; left: 14px; right: 14px; bottom: 6px; font-size: 13px; line-height: 16px; color: #C6D2EE; text-align: center; }
    .la.is-static .la-lane { cursor: default; }
    .la.is-static .la-lane:hover { background: none; }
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
        // aktuální body ze stránky = poslední (nedokončená) hodina
        const tail = Math.min(now, finish);
        const partial = live && tail - lastT > 120;
        members.forEach(m => { if (!users.includes(m.uid)) { users.push(m.uid); samples.forEach(r => r.push(0)); } });
        if (tail > lastT) samples.push([tail, ...users.map((u, i) => {
            const m = members.find(x => x.uid === u);
            return Math.max(m ? m.points : 0, samples[samples.length - 1][i + 1]);
        })]);
        if (samples.length < 2) return;
        const edges = [];
        const end = partial ? lastT : samples[samples.length - 1][0];
        const n = partial ? HOURS - 1 : HOURS;
        for (let i = n; i >= 0; i--) edges.push(end - i * H);
        if (partial) edges.push(tail);
        const gains = {};
        members.forEach(m => {
            const k = users.indexOf(m.uid) + 1;
            gains[m.uid] = edges.slice(1).map((e, i) => {
                const a = at(samples, k, edges[i]), b = at(samples, k, e);
                return a == null || b == null ? null : Math.max(0, Math.round(b - a));
            });
        });
        bins = { edges, gains, partial, live };
    }

    const known = uid => bins.gains[uid].filter(g => g != null);
    const sum = a => a.reduce((x, y) => x + y, 0);

    // ---------- vykreslení ----------
    // sloupce se zaokrouhlují na celé LED dílky, i nejmenší přírůstek má aspoň jeden
    function eq(uid, max, px) {
        const leds = Math.floor((px + 2) / 8);
        return `<div class="la-eq">${bins.gains[uid].map((g, i) => {
            const now = bins.partial && i === HOURS - 1 ? " is-now" : "";
            if (g == null) return `<div class="la-col is-none" data-i="${i}"><i></i></div>`;
            if (g === 0) return `<div class="la-col is-zero" data-i="${i}"><i></i></div>`;
            return `<div class="la-col${now}" data-i="${i}"><i style="height:${Math.max(1, Math.round(g / max * leds)) * 8 - 2}px"></i></div>`;
        }).join("")}</div>`;
    }
    const axis = () => `<div class="la-axis"><span style="left:0">24h ago</span><span style="left:25%">18h</span><span style="left:50%">12h</span><span style="left:75%">6h</span><span style="left:100%">${bins.live ? "NOW" : "END"}</span></div>`;
    const avatar = m => `<img class="la-av" data-avatar-uid="${m.uid}" src="${Avatars.src(m.uid, AV)}" alt="" draggable="false">`;

    function render() {
        if (!box) return;
        const html = !members.length ? "" : bins ? (one != null && bins.gains[one] ? renderOne() : renderAll()) : renderShare();
        box.classList.toggle("is-on", !!html);
        box.classList.toggle("is-one", !!bins && one != null);
        box.classList.toggle("is-static", !bins);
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
        const max = Math.max(1, ...members.map(m => Math.max(0, ...known(m.uid))));
        const total = sum(members.map(m => sum(known(m.uid))));
        const hours = Math.max(...members.map(m => known(m.uid).length));
        const laneH = Math.min(72, 280 / members.length);
        return `<div class="la-title">${bins.live ? "Last" : "Final"} ${hours === 1 ? "hour" : `${hours} hours`}</div>
            <div class="la-sum">League +${short(total)}</div>
            <div class="la-body">${members.map(m => `<button type="button" class="la-lane" data-uid="${m.uid}" style="--c:${m.color}" aria-label="${esc(m.name)}, show hourly points">
                ${avatar(m)}<div class="la-name">@${esc(m.name)}</div><div class="la-gain">+${short(sum(known(m.uid)))}</div>${eq(m.uid, max, laneH - 32)}</button>`).join("")}</div>${axis()}`;
    }

    function renderOne() {
        const m = members.find(x => x.uid === one), g = bins.gains[one], k = known(one);
        const best = Math.max(0, ...k), bi = g.indexOf(best), total = sum(k), avg = k.length ? total / k.length : 0;
        const plot = 186, max = niceMax(Math.max(1, best));
        const line = (v, cls) => `<div class="la-grid${cls || ""}" style="bottom:${6 + v / max * plot}px">${cls ? "" : `<span>${short(v)}</span>`}</div>`;
        const stat = (l, v) => `<div><span>${l}</span><strong>${v}</strong></div>`;
        return `<div class="la-one" style="--c:${m.color}">${avatar(m)}<div class="la-name">@${esc(m.name)}</div>
            <div class="la-sub">Scored in ${k.filter(x => x > 0).length} of ${k.length} hours</div>
            <button type="button" class="la-back">All players</button>
            <div class="la-stats">${stat("Total", "+" + short(total))}${stat("Average / h", short(avg))}${stat(best ? `Best · ${clock(bins.edges[bi])}` : "Best hour", short(best))}${stat(bins.partial ? "This hour" : "Last hour", g[HOURS - 1] == null ? "–" : short(g[HOURS - 1]))}</div>
            <div class="la-big">${[0, max / 2, max].map(v => line(v)).join("")}${eq(one, max, plot)}${avg ? line(avg, " is-avg") : ""}</div></div>${axis()}`;
    }

    // Bez historie: kolik procent bodů ligy kdo přinesl
    function renderShare() {
        const total = sum(members.map(m => m.points));
        if (!total) return "";
        const note = loading ? "Loading hourly history..."
            : league.live ? (league.place > 5000 ? "Hourly history is recorded for the top 5000 leagues" : "Hourly history will show up here soon")
            : "Hourly history starts with the next league season";
        return `<div class="la-title">Who scored the points</div>
            <div class="la-body">${members.map(m => {
                const pct = m.points / total * 100;
                return `<div class="la-lane" style="--c:${m.color}">${avatar(m)}<div class="la-name">@${esc(m.name)}</div>
                    <div class="la-gain">${pct > 0 && pct < 1 ? "&lt;1" : Math.round(pct)}%</div><div class="la-share"><i style="width:${Math.round(pct / 100 * 31) * 11}px"></i></div></div>`;
            }).join("")}</div><div class="la-note">${note}</div>`;
    }

    // ---------- bublina s hodinou ----------
    function hideTip() {
        if (tip) tip.style.display = "none";
        if (box) box.querySelectorAll(".is-hot").forEach(c => c.classList.remove("is-hot"));
    }
    function showTip(i) {
        hideTip();
        const cols = box.querySelectorAll(`.la-col[data-i="${i}"]`);
        if (!cols.length) return;
        cols.forEach(c => c.classList.add("is-hot"));
        const who = one != null ? members.filter(m => m.uid === one) : members;
        const now = bins.partial && i === HOURS - 1;
        tip.innerHTML = `<b>${clock(bins.edges[i])} – ${now ? "now" : clock(bins.edges[i + 1])}</b>` + who.map(m => {
            const g = bins.gains[m.uid][i];
            return `<div style="--c:${m.color}"><u></u>${one != null ? "Points" : esc(m.name)}<em>${g == null ? "no data" : "+" + full(g)}</em></div>`;
        }).join("");
        tip.style.display = "block";
        // stránka je zmenšená přes transform → pozice počítat z layoutu, ne z getBoundingClientRect
        const col = cols[0], x = col.offsetParent.offsetLeft + col.offsetLeft;
        const w = tip.offsetWidth, left = x + col.offsetWidth + 10;
        tip.style.left = (left + w > 408 ? Math.max(4, x - w - 10) : left) + "px";
        tip.style.top = (one != null ? 128 : Math.max(40, 176 - tip.offsetHeight / 2)) + "px";
    }
    // hodina pod kurzorem podle vodorovné pozice (i mezi sloupci)
    function hourAt(e) {
        const g = box.querySelector(".la-eq");
        if (!bins || !g) return -1;
        const r = g.getBoundingClientRect(), p = (e.clientX - r.left) / r.width;
        const area = box.getBoundingClientRect(), y = (e.clientY - area.top) / area.height;
        return p < 0 || p > 1 || y < (one != null ? 0.34 : 0.1) || y > 0.93 ? -1 : Math.min(HOURS - 1, Math.floor(p * HOURS));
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
        box.addEventListener("pointermove", e => { if (e.pointerType === "mouse") { const i = hourAt(e); if (i < 0) hideTip(); else showTip(i); } });
        box.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") hideTip(); });
        let touch = false;
        box.addEventListener("pointerdown", e => { touch = e.pointerType !== "mouse"; });
        box.addEventListener("click", e => {
            if (!bins) return;
            if (e.target.closest(".la-back")) return select(null);
            // dotyk na sloupce = hodina, dotyk na jméno / profilovku = velký graf
            const i = touch && e.detail ? hourAt(e) : -1;
            if (i >= 0 && (one != null || e.target.closest(".la-eq"))) return showTip(i);
            const lane = e.target.closest(".la-lane");
            if (lane && one == null) select(Number(lane.dataset.uid));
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
