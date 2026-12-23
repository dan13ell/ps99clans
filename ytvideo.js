// YouTarget video reklama (dočasně, přidáno 23. 12. 2026 na přání majitele).
// Vypnutí: v _tools/build.py dej YOUTARGET = False, spusť python3 _tools/build.py a commitni.
//
// Video se nikdy nepřekrývá s herním oknem ani s lištou dole:
//  - když je vedle okna dost místa (široké monitory), sedí vpravo vedle okna,
//  - jinak pod lištou (vysoké telefony),
//  - když volné místo není nikde, reklama se vůbec nenačte.
// Rámeček je neviditelný, dokud reklama opravdu nepřijde. Křížkem se zavře do konce návštěvy.
(function () {
  "use strict";
  var ID = "43b1ae09b8e04e5cbc4153b44d672dd7";
  var CLOSED_KEY = "ytVideoClosed";
  var GAP = 14;           // odstup od okna/lišty a od okraje obrazovky
  var MIN_W = 240;        // menší video už nemá smysl
  var MAX_W = 400;
  var CHROME_W = 14, CHROME_H = 36; // rámeček + padding (+ hlavička s nápisem a křížkem)

  try { if (sessionStorage.getItem(CLOSED_KEY)) return; } catch (e) {}

  // obsazená plocha = herní okno + lišta (oboje už se započítaným zmenšením stránky)
  function busyRect() {
    var els = document.querySelectorAll(".game-window, .ps-hotbar");
    var r = null;
    for (var i = 0; i < els.length; i++) {
      var b = els[i].getBoundingClientRect();
      if (!b.width || !b.height) continue;
      r = r ? { left: Math.min(r.left, b.left), top: Math.min(r.top, b.top),
                right: Math.max(r.right, b.right), bottom: Math.max(r.bottom, b.bottom) }
            : { left: b.left, top: b.top, right: b.right, bottom: b.bottom };
    }
    return r;
  }

  // kam se video vejde (16:9) – vrátí {left, top, width} nebo null
  function spot() {
    var r = busyRect();
    if (!r) return null;
    var vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight;
    // 1) vpravo vedle okna
    var sideW = vw - r.right - 2 * GAP;
    if (sideW >= MIN_W) {
      var w = Math.min(MAX_W, sideW);
      var h = (w - CHROME_W) * 9 / 16 + CHROME_H;
      var top = Math.max(GAP, Math.min(r.bottom - h, vh - h - GAP));
      return { left: vw - GAP - w, top: top, width: w };
    }
    // 2) pod lištou
    var below = vh - r.bottom - 2 * GAP - CHROME_H;
    if (below >= MIN_W * 9 / 16) {
      var w2 = Math.min(MAX_W, vw - 2 * GAP, below * 16 / 9 + CHROME_W);
      if (w2 >= MIN_W) return { left: (vw - w2) / 2, top: r.bottom + GAP, width: w2 };
    }
    return null;
  }

  function start() {
    var s = spot();
    if (!s) return;

    var css = document.createElement("style");
    css.textContent =
      ".yt-vbox{position:fixed;z-index:50;display:none;background:#fff;border:3px solid #2a2b31;border-radius:12px;" +
      "padding:4px;box-shadow:0 6px 18px rgba(0,0,0,.25);box-sizing:content-box}" +
      ".yt-vbox.is-on{display:block}" +
      ".yt-vbox .yt-vhead{display:flex;justify-content:space-between;align-items:center;height:18px;padding:0 2px 4px}" +
      ".yt-vbox .yt-vlabel{font:700 11px/1 Fredoka,sans-serif;color:#8a94a6;letter-spacing:.5px;text-transform:uppercase}" +
      ".yt-vbox .yt-vx{all:unset;cursor:pointer;width:18px;height:18px;border-radius:50%;background:#e9edf3;color:#2a2b31;" +
      "font:700 13px/18px Fredoka,sans-serif;text-align:center}" +
      ".yt-vbox .yt-vx:hover{background:#ff5b5b;color:#fff}" +
      ".yt-vbox .yt-vslot{width:100%;overflow:hidden;border-radius:8px}";
    document.head.appendChild(css);

    var box = document.createElement("div");
    box.className = "yt-vbox";
    box.innerHTML = '<div class="yt-vhead"><span class="yt-vlabel">Advertisement</span>' +
      '<button class="yt-vx" type="button" aria-label="Close ad">\u00d7</button></div>' +
      '<div class="yt-vslot" id="ytrgt-' + ID + '"></div>';
    document.body.appendChild(box);

    function position() {
      var p = spot();
      if (!p) { box.style.visibility = "hidden"; return; }
      box.style.visibility = "";
      box.style.left = Math.round(p.left) + "px";
      box.style.top = Math.round(p.top) + "px";
      box.style.width = Math.round(p.width - CHROME_W) + "px";
    }
    position();
    window.addEventListener("resize", position);

    box.querySelector(".yt-vx").addEventListener("click", function () {
      box.remove();
      try { sessionStorage.setItem(CLOSED_KEY, "1"); } catch (e) {}
    });

    // ukázat rámeček, až když reklama opravdu něco vložila
    var slot = box.querySelector(".yt-vslot");
    var mo = new MutationObserver(function () {
      if (slot.offsetHeight > 20) { box.classList.add("is-on"); position(); }
    });
    mo.observe(slot, { childList: true, subtree: true, attributes: true });
    var poll = setInterval(function () {
      if (!document.body.contains(box)) return clearInterval(poll);
      box.classList.add("is-on");          // změřit skutečnou výšku obsahu
      var has = slot.offsetHeight > 20;
      if (!has) box.classList.remove("is-on"); else { clearInterval(poll); position(); }
    }, 1000);

    // kód od YouTarget (beze změny, jen jako funkce)
    !function(w,d,s,o,f,js,fjs){w[o]=w[o]||function(){(w[o].q=w[o].q||[]).push(arguments)};w[o].q=w[o].q||[];js=d.createElement(s);fjs=d.getElementsByTagName(s)[0];js.async=1;js.src=f;fjs.parentNode.insertBefore(js,fjs)}(window,document,'script','ytrgt','https://static.servestatic.net/js/ytrgt.js');
    window.ytrgt('hb:load', '#ytrgt-' + ID, {"endpoint": "https://collect.rtb.events/hb", "publisherId": ID, "video": {"mimes": ["video/mp4"], "protocols": [2, 3, 5, 6]}, "videoOptions": {"muted": true, "skipDelay": 7}, "tmax": 1000, "showAdMark": true});
  }

  // počkat, až stránka nastaví své zmenšení a lišta se vykreslí
  function later() { setTimeout(start, 1200); }
  if (document.readyState === "complete") later(); else window.addEventListener("load", later);
})();
