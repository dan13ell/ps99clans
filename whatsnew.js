// Zpráva "What's new" v levém dolním rohu (načítá ji hotbar.js na všech stránkách).
// NOVÝ UPDATE = přidej jeden řádek NAHORU do UPDATES. Každému se ukáže, dokud ji nezavře křížkem.
(function () {
  // id   – cokoli unikátního (podle něj se pozná, že ji člověk už viděl), nikdy neměnit
  // date – datum, icon – obrázek, text – max. cca 60 znaků (3 řádky), jinak se karta nevejde pod okno, href – kam vede tlačítko (volitelné)
  const UPDATES = [
    { id: "purple", date: "Dec 31", icon: "/images/hotbar/star.png",
      text: "New look! The whole site is purple now." },
    { id: "hatches", date: "Dec 31", icon: "/images/hotbar/hatches.png?v=2", href: "/hatches/",
      text: "Hatches! Add yourself and show everyone your new huges." },
    { id: "leagues", date: "Dec 31", icon: "/images/hotbar/clans.png", href: "/leagues/",
      text: "Leagues! Now top 5000, with points per hour for players." },
    { id: "leaderboards", date: "Dec 6", icon: "/images/hotbar/leaderboards.png", href: "/leaderboards/",
      text: "Leaderboards! All active contests live. Click a player to follow." },
  ];
  if (!UPDATES.length || document.querySelector(".wn-link")) return;
  if (location.pathname.startsWith("/live-placement/")) return;   // tam je v rohu odznak LIVE a karty přes celou stránku

  const KEY = "ps99WhatsNew";
  let seen = "";
  try { seen = localStorage.getItem(KEY) || ""; } catch (e) {}

  const css = document.createElement("style");
  css.textContent = `
    .wn-link {
      position: fixed; bottom: 14px; left: 14px; z-index: 99998; border: none; background: none; padding: 0; cursor: pointer;
      color: #FFFFFF; font-size: 13px; line-height: 1.2; font-weight: 700 !important; text-decoration: underline;
      -webkit-text-stroke: 2.5px #000000; paint-order: stroke fill; opacity: 0.8; transition: opacity 0.2s ease;
    }
    .wn-link:hover { opacity: 1; }
    .wn-link.dot::after {
      content: ""; position: absolute; right: -14px; top: 1px; width: 8px; height: 8px; border-radius: 50%;
      background: #FF2B50; border: 2px solid #FFFFFF; box-shadow: 0 0 0 1.5px #1C2130;
    }
    .wn-card {
      position: fixed; left: 14px; bottom: 12px; z-index: 99999; width: 236px; padding: 14px 10px 6px; text-align: left;
      background: #FFFFFF; border: 4px solid #313336; border-radius: 15px; box-shadow: 0 6px 14px rgba(0, 0, 0, 0.3);
      animation: wnIn 0.4s cubic-bezier(0.2, 1.4, 0.4, 1) both;
    }
    .wn-card[hidden], .wn-link[hidden] { display: none; }
    @keyframes wnIn { from { transform: translateX(-280px); } to { transform: none; } }
    .wn-t { position: absolute; left: 9px; top: -16px; font-size: 22px; line-height: 28px; font-weight: 800 !important; color: #FFFFFF; -webkit-text-stroke: 6px #2A2B31; paint-order: stroke fill; stroke-linejoin: round; white-space: nowrap; }
    .wn-x { position: absolute; right: -11px; top: -15px; width: 34px; height: 35px; cursor: pointer; border: none; background: url("/images/X.png") no-repeat center / 100% 100%; transition: transform 0.044s; }
    .wn-x:hover:not(:active) { transform: scale(1.06); }
    .wn-x:active { background-image: url("/images/X-clicked.png"); transform: scale(0.94); }
    .wn-b { display: flex; gap: 9px; align-items: center; min-height: 51px; }
    .wn-b img { flex: 0 0 auto; width: 44px; height: 46px; object-fit: contain; }
    .wn-m { font-size: 13.5px; line-height: 17px; color: #2B2D33; font-weight: 600 !important; }
    .wn-f { display: flex; align-items: center; gap: 7px; margin-top: 4px; height: 28px; }
    .wn-d { flex: 1 1 auto; font-size: 13px; color: #9499A3; font-weight: 700 !important; }
    .wn-a { width: 15px; height: 22px; border: none; cursor: pointer; background: no-repeat center / 100% 100%; }
    .wn-a:disabled { opacity: 0.22; cursor: default; }
    .wn-go { width: 84px; height: 28px; display: flex; align-items: center; justify-content: center; padding-bottom: 3px; text-decoration: none; background: url("/images/green-button.png") no-repeat center / 100% 100%;
      font-size: 16px; line-height: 1; font-weight: 800 !important; color: #FFFFFF; -webkit-text-stroke: 4px #000000; paint-order: stroke fill; transition: transform 0.044s; }
    .wn-go:hover:not(:active) { transform: scale(1.04); }
    .wn-go:active { background-image: url("/images/green-button-clicked.png"); transform: scale(0.96); }
    .wn-go[hidden] { display: none; }
    @media (prefers-reduced-motion: reduce) { .wn-card { animation: none; } }
  `;
  document.head.appendChild(css);

  const link = document.createElement("button");
  link.className = "wn-link"; link.type = "button"; link.textContent = "What's new";
  const card = document.createElement("div");
  card.className = "wn-card"; card.hidden = true;
  card.innerHTML = '<div class="wn-t">What\'s new!</div><button class="wn-x" type="button" aria-label="Close"></button>' +
    '<div class="wn-b"><img alt="" draggable="false"><div class="wn-m"></div></div>' +
    '<div class="wn-f"><button class="wn-a" type="button" aria-label="Newer" style="background-image:url(/images/sipka-leva.png)"></button>' +
    '<button class="wn-a" type="button" aria-label="Older" style="background-image:url(/images/sipka-prava.png)"></button>' +
    '<span class="wn-d"></span><a class="wn-go" draggable="false">Open</a></div>';
  document.body.append(link, card);

  const $ = (s) => card.querySelector(s), arrows = card.querySelectorAll(".wn-a");
  let i = 0;
  function show(k) {
    i = k;
    const u = UPDATES[k];
    $("img").src = u.icon; $(".wn-m").textContent = u.text; $(".wn-d").textContent = u.date;
    $(".wn-go").hidden = !u.href || location.pathname.startsWith(u.href);
    if (u.href) $(".wn-go").href = u.href;
    arrows[0].disabled = k === 0; arrows[1].disabled = k === UPDATES.length - 1;
  }
  function open() { show(0); card.hidden = false; link.hidden = true; }
  function read() { seen = UPDATES[0].id; link.classList.remove("dot"); try { localStorage.setItem(KEY, seen); } catch (e) {} }
  link.addEventListener("click", open);
  $(".wn-x").addEventListener("click", () => { read(); card.hidden = true; link.hidden = false; });
  $(".wn-go").addEventListener("click", read);
  arrows[0].addEventListener("click", () => show(i - 1));
  arrows[1].addEventListener("click", () => show(i + 1));

  // nová zpráva se otevře sama, ale jen když nezakryje okno ani lištu; jinak u odkazu svítí červená tečka
  function auto() {
    if (seen === UPDATES[0].id) return;
    open();
    const c = { r: card.offsetLeft + card.offsetWidth + 6, t: card.offsetTop - 18 };
    const hit = [...document.querySelectorAll(".game-window .menu-bg, .lb-frame, .ps-hb-btn")].some((e) => { const r = e.getBoundingClientRect(); return r.width && r.left < c.r && r.top < innerHeight && r.bottom > c.t + 26; });
    if (hit) { card.hidden = true; link.hidden = false; link.classList.add("dot"); }
  }
  setTimeout(auto, 700);
})();
