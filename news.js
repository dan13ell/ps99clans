/* PS99 Clans – sekce News: filtr témat na /news/, kopírování / sdílení odkazu u článku. */
(function () {
    "use strict";

    // ---------------- filtr témat (/news/?topic=guides) ----------------
    var grid = document.getElementById("nwGrid");
    var bar = document.querySelector(".nw-filters");
    if (grid && bar) {
        var cards = Array.prototype.slice.call(grid.querySelectorAll(".nw-card"));
        var buttons = Array.prototype.slice.call(bar.querySelectorAll("button[data-topic]"));
        var empty = document.querySelector(".nw-empty");

        var apply = function (topic, push) {
            if (!buttons.some(function (b) { return b.getAttribute("data-topic") === topic; })) topic = "all";
            buttons.forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-topic") === topic); b.setAttribute("aria-pressed", b.classList.contains("on")); });
            var first = true, shown = 0;
            cards.forEach(function (c) {
                var ok = topic === "all" || c.getAttribute("data-topic") === topic;
                c.hidden = !ok;
                // velká karta jen u nejnovějšího příspěvku ve výběru
                c.classList.toggle("nw-featured", ok && first);
                if (ok) { first = false; shown++; }
            });
            if (empty) empty.hidden = shown > 0;
            if (push) {
                var url = topic === "all" ? location.pathname : location.pathname + "?topic=" + encodeURIComponent(topic);
                try { history.replaceState(null, "", url); } catch (e) {}
            }
        };
        buttons.forEach(function (b) {
            b.addEventListener("click", function () { apply(b.getAttribute("data-topic"), true); });
        });
        var m = /[?&]topic=([^&]+)/.exec(location.search);
        apply(m ? decodeURIComponent(m[1]) : "all", false);
    }

    // ---------------- sdílení článku ----------------
    var copyBtn = document.querySelector("[data-nw-copy]");
    if (copyBtn) {
        var label = copyBtn.textContent;
        copyBtn.addEventListener("click", function () {
            var url = location.origin + location.pathname;
            var done = function () {
                copyBtn.textContent = "Link copied!";
                copyBtn.classList.add("ok");
                setTimeout(function () { copyBtn.textContent = label; copyBtn.classList.remove("ok"); }, 1800);
            };
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(url).then(done, function () { prompt("Copy this link:", url); });
            } else {
                prompt("Copy this link:", url);
            }
        });
    }
    var shareBtn = document.querySelector("[data-nw-share]");
    if (shareBtn && navigator.share) {
        shareBtn.hidden = false;
        shareBtn.addEventListener("click", function () {
            navigator.share({ title: document.title, url: location.origin + location.pathname }).catch(function () {});
        });
    }
})();
