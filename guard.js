/* Ochrana API před boty (Cloudflare Turnstile)
 *
 *  - před prvním požadavkem na api.ps99clans.site proběhne neviditelná kontrola Turnstile
 *    (člověk nic nevidí, jen výjimečně se dole objeví zaškrtávátko "Verify you are human")
 *  - worker ji ověří a vydá vstupenku na 2 hodiny, ta se drží v localStorage (sdílí ji všechny záložky)
 *  - ke každému požadavku na API se přidá ?_t=vstupenka; když ji worker odmítne, získá se nová a zkusí se znovu
 *  - když se kontrola nepovede (výpadek, blokovaný skript), požadavek odejde bez vstupenky - nic se nezasekne
 *  - SITE_KEY prázdný = skript nedělá nic
 *
 *  Musí se načíst v <head> PŘED skripty stránky (upravuje window.fetch).
 */
(function () {
    "use strict";

    var SITE_KEY = "";   // Turnstile Site Key (veřejný, z Cloudflare → Turnstile)
    var API = "https://api.ps99clans.site";
    var FREE = ["/api/session", "/api/collector-status"];   // bez vstupenky
    var STORE = "ps99Ticket_v1";
    var SOLVE_TIMEOUT = 20000;   // neviditelná kontrola déle než 20 s = pokračovat bez vstupenky

    if (!SITE_KEY || !window.fetch || !window.Promise) return;

    var origFetch = window.fetch.bind(window);
    var ticket = null;
    try { ticket = JSON.parse(localStorage.getItem(STORE) || "null"); } catch (e) { ticket = null; }
    var pending = null;
    var tsLoad = null;

    function valid(t) { return !!(t && t.t && t.exp * 1000 - Date.now() > 60000); }

    function saveTicket(t) {
        ticket = t;
        try {
            if (t) localStorage.setItem(STORE, JSON.stringify(t));
            else localStorage.removeItem(STORE);
        } catch (e) {}
    }

    // Vstupenku mohla mezitím získat jiná záložka
    function fromStorage() {
        try {
            var t = JSON.parse(localStorage.getItem(STORE) || "null");
            if (valid(t)) ticket = t;
        } catch (e) {}
    }

    function loadTurnstile() {
        if (window.turnstile) return Promise.resolve(window.turnstile);
        if (!tsLoad) {
            tsLoad = new Promise(function (resolve, reject) {
                var s = document.createElement("script");
                s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
                s.async = true;
                s.onload = function () { window.turnstile ? resolve(window.turnstile) : reject(new Error("turnstile")); };
                s.onerror = function () { tsLoad = null; reject(new Error("turnstile")); };
                (document.head || document.documentElement).appendChild(s);
            });
        }
        return tsLoad;
    }

    // Projde kontrolou Turnstile a vrátí jednorázový token (nebo null)
    function solve() {
        return loadTurnstile().then(function (ts) {
            return new Promise(function (resolve) {
                var box = document.createElement("div");
                box.style.cssText = "position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:2147483647;";
                (document.body || document.documentElement).appendChild(box);

                var done = false, interactive = false, id = null;
                function finish(v) {
                    if (done) return;
                    done = true;
                    clearTimeout(timer);
                    setTimeout(function () {
                        try { if (id !== null) ts.remove(id); } catch (e) {}
                        if (box.parentNode) box.parentNode.removeChild(box);
                    }, 0);
                    resolve(v || null);
                }
                // když je potřeba kliknout, čeká se na člověka; jinak max. SOLVE_TIMEOUT
                var timer = setTimeout(function () { if (!interactive) finish(null); }, SOLVE_TIMEOUT);

                try {
                    id = ts.render(box, {
                        sitekey: SITE_KEY,
                        action: "api",
                        appearance: "interaction-only",
                        callback: function (token) { finish(token); },
                        "error-callback": function () { finish(null); return true; },
                        "timeout-callback": function () { finish(null); },
                        "expired-callback": function () { finish(null); },
                        "unsupported-callback": function () { finish(null); },
                        "before-interactive-callback": function () { interactive = true; },
                        "after-interactive-callback": function () { interactive = false; }
                    });
                } catch (e) {
                    finish(null);
                }
            });
        }).catch(function () { return null; });
    }

    function getTicket(force) {
        if (!force) {
            if (valid(ticket)) return Promise.resolve(ticket.t);
            fromStorage();
            if (valid(ticket)) return Promise.resolve(ticket.t);
        }
        if (!pending) {
            pending = solve().then(function (token) {
                if (!token) return null;
                return origFetch(API + "/api/session", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ token: token })
                }).then(function (r) { return r.ok ? r.json() : null; });
            }).then(function (j) {
                if (j && j.ticket && j.exp) {
                    saveTicket({ t: j.ticket, exp: j.exp });
                    return j.ticket;
                }
                return null;
            }).catch(function () {
                return null;
            }).then(function (t) {
                pending = null;
                return t;
            });
        }
        return pending;
    }

    function withTicket(url, t) {
        var hash = "";
        var h = url.indexOf("#");
        if (h >= 0) { hash = url.slice(h); url = url.slice(0, h); }
        return url + (url.indexOf("?") >= 0 ? "&" : "?") + "_t=" + encodeURIComponent(t) + hash;
    }

    window.fetch = function (input, init) {
        // jen obyčejné adresy (string / URL) na naše API; Request objekty a cizí weby beze změny
        var url = typeof input === "string" ? input : (input instanceof URL ? input.href : null);
        if (!url || url.indexOf(API + "/") !== 0) return origFetch(input, init);
        var path = url.slice(API.length).split(/[?#]/)[0];
        if (FREE.indexOf(path) >= 0) return origFetch(input, init);

        return getTicket(false).then(function (t) {
            if (!t) return origFetch(url, init);
            return origFetch(withTicket(url, t), init).then(function (r) {
                if (r.status !== 403) return r;
                return r.clone().json().then(function (j) {
                    if (!j || j.message !== "ticket") return r;
                    // vstupenka neplatí (vypršela, změnil se klíč) - nová a jeden další pokus
                    saveTicket(null);
                    return getTicket(true).then(function (t2) {
                        return t2 ? origFetch(withTicket(url, t2), init) : r;
                    });
                }, function () { return r; });
            });
        });
    };
})();
