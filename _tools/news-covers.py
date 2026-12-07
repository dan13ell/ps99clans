#!/usr/bin/env python3
"""Titulní obrázky příspěvků News (1200×630 JPG do images/news/).
Spuštění z kořene repozitáře:  python3 _tools/news-covers.py   (potřebuje Playwright + Chrome)
Nový obrázek = přidej řádek do COVERS: (název souboru, štítek, nadpis s <br>, barva štítku, ikony).
Ikony: (soubor v images/, výška px, x, y, natočení°). Barvy témat: Updates #1667D9, Guides #2E9E3E,
Tips #E0731A, Behind the scenes #7A4DD8, Clan battles #D6336C, Community #0E9AA7."""
import asyncio, os
from playwright.async_api import async_playwright
import sys
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = REPO + "/images/news"

# name, kicker, headline (2 řádky max), barva kickeru, ikony [(soubor, velikost, x, y, rot)]
COVERS = [
    ("news-cover", "PS99 CLANS", "News &amp;<br>updates", "#1C2130",
     [("hotbar/news.png", 300, 760, 150, -6), ("hotbar/clans.png", 170, 1000, 330, 8), ("hotbar/star.png", 120, 690, 420, -10)]),
    ("whats-new-december-2026", "UPDATE", "What's new<br>in December", "#1667D9",
     [("hotbar/leaderboards.png", 250, 740, 110, -5), ("hotbar/programs.png", 190, 980, 300, 7), ("hotbar/news.png", 170, 700, 390, -8)]),
    ("leaderboards-guide", "GUIDE", "Follow any<br>player live", "#2E9E3E",
     [("hotbar/leaderboards.png", 320, 790, 120, -4), ("hotbar/star.png", 150, 690, 380, -12), ("gems.png", 110, 1040, 400, 10)]),
    ("behind-the-numbers", "BEHIND THE SCENES", "Behind the<br>numbers", "#7A4DD8",
     [("hotbar/clans.png", 270, 760, 120, -6), ("hotbar/leaderboards.png", 190, 1000, 300, 8), ("gems.png", 120, 700, 420, -8)]),
    ("final-day-checklist", "TIPS", "Final-day<br>checklist", "#E0731A",
     [("hotbar/compare.png", 280, 740, 130, -5), ("hotbar/star.png", 170, 1010, 320, 9), ("hotbar/obs.png", 140, 690, 410, -9)]),
]

TPL = """<!DOCTYPE html><html><head><meta charset="utf-8"><style>
html,body{margin:0;width:1200px;height:630px;overflow:hidden}
body{background:#89B3F9 url('file://REPO/images/sc-pattern.svg');background-size:180px;font-family:'Inter';position:relative}
.glow{position:absolute;inset:0;background:radial-gradient(closest-side at 72% 50%,rgba(255,255,255,.55),rgba(255,255,255,0) 70%)}
.win{position:absolute;left:56px;top:70px;width:600px;height:490px;border:10px solid #2A2B31;border-radius:36px;
  background:#F7FFFF url('file://REPO/images/leaderboards-pattern.png') center/cover;box-shadow:0 12px 0 rgba(0,0,0,.18),0 26px 50px rgba(20,40,90,.25);
  box-sizing:border-box;padding:46px 44px;display:flex;flex-direction:column;justify-content:center}
.logo{position:absolute;left:30px;top:-62px;height:100px}
.kick{align-self:flex-start;font:800 26px/1 'Inter';letter-spacing:2px;color:#fff;background:KC;border:5px solid #2A2B31;border-radius:999px;padding:12px 22px;margin:0 0 26px;box-shadow:0 5px 0 rgba(0,0,0,.2)}
h1{margin:0;font:900 62px/1.06 'Inter';color:#fff;-webkit-text-stroke:14px #2A2B31;paint-order:stroke fill;letter-spacing:.5px}
.ic{position:absolute;filter:drop-shadow(0 10px 0 rgba(0,0,0,.18)) drop-shadow(0 18px 24px rgba(20,40,90,.25))}
.url{position:absolute;right:34px;bottom:26px;font:800 24px/1 'Inter';color:#fff;-webkit-text-stroke:7px #2A2B31;paint-order:stroke fill}
</style></head><body><div class="glow"></div>
ICONS
<div class="win"><img class="logo" src="file://REPO/images/clans-logo.png"><span class="kick">KICK</span><h1>HEAD</h1></div>
<div class="url">ps99clans.site/news</div>
</body></html>"""

async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--allow-file-access-from-files"])
        pg = await b.new_page(viewport={"width": 1200, "height": 630})
        for name, kick, head, kc, icons in COVERS:
            ic = "".join(f'<img class="ic" src="file://{REPO}/images/{f}" style="height:{s}px;left:{x}px;top:{y}px;transform:rotate({r}deg)">' for f, s, x, y, r in icons)
            html = TPL.replace("REPO", REPO).replace("KC", kc).replace("KICK", kick).replace("HEAD", head).replace("ICONS", ic)
            path = f"/tmp/cover_{name}.html"
            open(path, "w").write(html)
            await pg.goto("file://" + path)
            await pg.wait_for_timeout(300)
            await pg.screenshot(path=f"/tmp/cover_{name}.png")
            from PIL import Image
            Image.open(f"/tmp/cover_{name}.png").convert("RGB").save(f"{OUT}/{name}.jpg", quality=86, optimize=True, progressive=True)
            print("ok", name)
        await b.close()
asyncio.run(main())
