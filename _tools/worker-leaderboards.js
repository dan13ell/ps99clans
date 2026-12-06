// ==========================================================
// HLEDÁNÍ HRÁČE PODLE JMÉNA pro stránku /leaderboards/  (doplněk do Cloudflare workeru)
// ==========================================================
// PS99 API umí najít hráče na leaderboardu jen podle Roblox ID. Tenhle endpoint převede jméno na ID.
// Bez něj stránka hledá jméno jen v top 1000 aktuálního leaderboardu (projde 10 stránek po 100).
//
// JAK NASADIT (Cloudflare → Workers → worker na api.ps99clans.site → Edit code):
//
// 1) Funkci mezi "ZAČÁTEK" a "KONEC" vlož kamkoli NAD řádek  // HLAVNÍ HANDLER
//    (funkce robloxUsersApi, kterou používá, už ve workeru je).
//
// 2) Ve funkci fetch() najdi řádek
//      if (p === "/roblox/avatars") return robloxAvatars(url, ctx);
//    a TĚSNĚ POD něj vlož:
//      if (p === "/roblox/userid") return robloxUserId(url);
//
// 3) Deploy.
//
// Kontrola (otevři na ps99clans.site v konzoli prohlížeče, worker pouští jen požadavky z webu):
//   fetch("https://api.ps99clans.site/roblox/userid?name=Builderman").then(r => r.json()).then(console.log)
//   → {"status":"ok","id":156,"name":"builderman",...}
// Odpověď se drží v cache 1 den, neexistující jméno 10 minut.

// ----------------------------- ZAČÁTEK -----------------------------
async function robloxUserId(url) {
  const name = (url.searchParams.get("name") || "").trim();
  if (!/^[A-Za-z0-9_]{3,20}$/.test(name)) return reply({ status: "error", message: "Bad name" }, 0, 400);
  const d = await robloxUsersApi("/v1/usernames/users", { usernames: [name], excludeBannedUsers: false }, 2);
  if (!d || !Array.isArray(d.data)) return reply({ status: "error", message: "Roblox unavailable" }, 0, 502);
  const u = d.data[0];
  return u
    ? reply({ status: "ok", id: u.id, name: u.name, displayName: u.displayName }, 86400)
    : reply({ status: "ok", id: null }, 600);
}
// ------------------------------ KONEC ------------------------------
