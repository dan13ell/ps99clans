#!/usr/bin/env python3
"""
PS99 Clans – sestavení obsahu stránek.

Spuštění (z kořene repozitáře):   python3 _tools/build.py

- Stránky s hlavním oknem (index, topclans, ...): doplní <head> (popis, canonical, styly)
  a pod okno vloží text z _content/<klic>.html + patičku. Vše mezi značkami
  <!--SC:HEAD--> ... <!--/SC:HEAD--> a <!--SC:BODY--> ... <!--/SC:BODY--> se při
  dalším spuštění přepíše, zbytek stránky zůstává.
- Textové stránky (guides, about, privacy, ...) se generují celé z _content/.
- Vytvoří sitemap.xml.
- Vygeneruje šablony sekce News pro Jekyll (_layouts/news-*.html, _includes/news-card.html).
  Samotné příspěvky jsou v _posts/ a stránku z nich sestaví GitHub Pages (Jekyll) při nasazení.

Složky začínající podtržítkem GitHub Pages (Jekyll) nepublikuje.
"""
import html
import json
import os
import re
import datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://ps99clans.site"
GA = "G-M5T889PLGJ"
CSS_V = "7"
JS_V = "4"
TODAY = datetime.date.today().isoformat()

# False = pod hlavním oknem nic není (žádné texty, FAQ, guides, patička), stránka končí lištou.
# True  = vrátí obsah z _content/ a textové stránky (guides, about, contact, ...).
CONTENT = True

# AdMaven (přidáno dočasně 8. 12. 2026 na přání majitele).
# Odstranění: ADMAVEN = False, spustit python3 _tools/build.py, commit. Zmizí skript ze všech stránek
# (i z šablon News) a texty v _content se přepnou zpět na „žádné reklamy“ (bloky <!--ADS:ON--> / <!--ADS:OFF-->).
# OBS overlay (/overlay/) a stránky s noindex reklamu nikdy nedostanou.
ADMAVEN = False
ADMAVEN_TAG = '<script data-cfasync="false" src="//dcbbwymp1bhlf.cloudfront.net/?wbbcd=1739276"></script>'

# Yandex reklama (přidáno dočasně 17. 12. 2026 na přání majitele).
# Odstranění: YANDEX = False, spustit python3 _tools/build.py, commit. Zmizí ze všech stránek
# a texty v privacy/about se přepnou zpět na „žádné reklamy“.
# Jeden reklamní blok na stránku: pod oknem na stránkách s obsahem (Clans, Top Clans, Leagues,
# Players, Compare, OBS Overlays, profily, live), v návodech, na About a v News.
# Nikdy: OBS overlay, Leaderboards, Live Top 500, Programs (nemají místo pod oknem),
# privacy, terms, contact, changelog, 404.
YANDEX = False
YANDEX_BLOCK = "R-A-20681894-1"


def ad_network():
    return "Yandex" if YANDEX else ("AdMaven" if ADMAVEN else "")


def yandex_html():
    """Loader + jeden blok. Popisek „Advertisement“ se ukáže, až když Yandex opravdu něco vykreslí."""
    if not YANDEX:
        return ""
    b = YANDEX_BLOCK
    return (f'<!-- Yandex.RTB {b} -->\n'
            '<style>.sc-ad{margin:0 auto 26px;max-width:1020px;text-align:center}'
            '.sc-ad small{display:none;font:600 12px/1 Fredoka,sans-serif;color:#8a94a6;letter-spacing:.5px;'
            'text-transform:uppercase;margin:0 0 6px}.sc-ad:has(.sc-ad-slot>*) small{display:block}</style>\n'
            f'<div class="sc-ad"><small>Advertisement</small><div class="sc-ad-slot" id="yandex_rtb_{b}"></div></div>\n'
            '<script>window.yaContextCb=window.yaContextCb||[]</script>\n'
            '<script src="https://yandex.ru/ads/system/context.js" async></script>\n'
            '<script>window.yaContextCb.push(()=>{Ya.Context.AdvManager.render({'
            f'"blockId":"{b}","renderTo":"yandex_rtb_{b}"'
            '})})</script>\n')

# ---------------------------------------------------------------- stránky s oknem
# ads: "static" = reklamní skript hned, "defer" = až po načtení dat (site.js), "none"
APP = [
    dict(key="home", label="Guide & FAQ", file="index.html", url="/", ads="static", peek="Guide & FAQ",
         title="PS99 Clans – Live Pet Simulator 99 Clan Leaderboards & Stats",
         desc="Live Pet Simulator 99 clan leaderboards: top 1000 clans, clan battle points, leagues, top players, clan compare, live tracker and free OBS overlays. Updated every few seconds."),
    dict(key="topclans", label="About Top Clans", file="topclans/index.html", url="/topclans/", ads="static", peek="How it works",
         title="Top Clans – Live PS99 Clan Battle Leaderboard (Top 1000) | PS99 Clans",
         desc="Live leaderboard of the top 1000 Pet Simulator 99 clans. Sort by clan battle points or deposited diamonds, filter by country and see the time left in the active clan battle."),
    dict(key="leagues", label="About Leagues", file="leagues/index.html", url="/leagues/", ads="static", peek="How it works",
         title="PS99 Leagues Leaderboard – League Points & Rankings | PS99 Clans",
         desc="Live Pet Simulator 99 league leaderboard: league points, member counts and positions. Open any league to see its members and how much each one contributed."),
    dict(key="people", label="About Top Players", file="people/index.html", url="/people/", ads="static", peek="How it works",
         title="Top Players – PS99 Clan Battle Player Leaderboard | PS99 Clans",
         desc="The top 25,000 Pet Simulator 99 players in the current clan battle, ranked by battle points. Search by Roblox username or clan and open any player for hourly stats."),
    dict(key="compare", label="About Compare", file="compare/index.html", url="/compare/", ads="static", peek="How it works",
         title="Compare PS99 Clans – Live Head-to-Head Point Difference | PS99 Clans",
         desc="Compare two Pet Simulator 99 clans live: total battle points, point difference, diamonds, average per member and a live difference chart."),
    dict(key="overlays", label="About OBS Overlays", file="overlays/index.html", url="/overlays/", ads="static", peek="Guide & FAQ",
         title="Free PS99 OBS Overlays – Live Clan Points for Streamers | PS99 Clans",
         desc="Free Pet Simulator 99 overlays for OBS and Streamlabs: live clan points, clan versus, top clans, player points and points goal. Transparent, customizable, one link."),
    dict(key="clan-detail", label="About clan profiles", file="clan-detail/index.html", url=None, ads="defer", peek="About this page",
         title="Clan Profile – Members, Battle Points & Diamonds | PS99 Clans",
         desc="Pet Simulator 99 clan profile: every member with their clan battle points and deposited diamonds, the clan's place, medals, country and live tracker."),
    dict(key="league-detail", label="About league profiles", file="league-detail/index.html", url=None, ads="defer", peek="About this page",
         title="League Profile – Members & League Points | PS99 Clans",
         desc="Pet Simulator 99 league profile: members, their league points, the league's place on the leaderboard and its total score."),
    dict(key="people-detail", label="About player profiles", file="people-detail/index.html", url=None, ads="defer", peek="About this page",
         title="Player Stats – Battle Points, Rank & Hourly Chart | PS99 Clans",
         desc="Pet Simulator 99 player stats for the current clan battle: total points, global rank, hourly points chart, best hour and the players just ahead and behind."),
    dict(key="live", label="About the live tracker", file="live/index.html", url=None, ads="defer", peek="About this page",
         title="Live Clan Tracker – Real-Time PS99 Clan Points | PS99 Clans",
         desc="Watch a Pet Simulator 99 clan's battle points rise in real time with a live points graph, rank, diamonds and average per member."),
]
# jen hlavička (žádný obsah pod oknem)
HEAD_ONLY = [
    dict(file="live-placement/index.html", url="/live-placement/", robots=None,
         title="Live Top 500 – Animated PS99 Clan Battle Placement | PS99 Clans",
         desc="Animated live view of the top 500 Pet Simulator 99 clans in the current clan battle. Watch clans overtake each other as points come in."),
    dict(file="leaderboards/index.html", url="/leaderboards/", robots=None,
         title="PS99 Leaderboards – All Active Pet Simulator 99 Contests | PS99 Clans",
         desc="Every active Pet Simulator 99 leaderboard contest in one place: live standings, times and scores, page by page, with player search."),
    dict(file="programs/index.html", url="/programs/", robots=None,
         title="Useful Programs for Pet Simulator 99 | PS99 Clans",
         desc="Useful programs and apps for Pet Simulator 99 players, hand-picked by PS99 Clans."),
    dict(file="overlay/index.html", url=None, robots="noindex, nofollow",
         title="PS99 Clans – OBS Overlay", desc="Transparent overlay renderer for OBS. Create your overlay at ps99clans.site/overlays/."),
]

# ---------------------------------------------------------------- textové stránky
# section: drobečková navigace; nav: zvýrazněná položka v horní liště
DOCS = [
    dict(key="guides/index", out="guides/index.html", url="/guides/", ads="static", nav="guides", kind="hub"),
    dict(key="guides/clan-battles", out="guides/clan-battles/index.html", url="/guides/clan-battles/", ads="static", nav="guides", kind="article"),
    dict(key="guides/clans-explained", out="guides/clans-explained/index.html", url="/guides/clans-explained/", ads="static", nav="guides", kind="article"),
    dict(key="guides/find-a-clan", out="guides/find-a-clan/index.html", url="/guides/find-a-clan/", ads="static", nav="guides", kind="article"),
    dict(key="guides/battle-strategy", out="guides/battle-strategy/index.html", url="/guides/battle-strategy/", ads="static", nav="guides", kind="article"),
    dict(key="guides/reading-the-stats", out="guides/reading-the-stats/index.html", url="/guides/reading-the-stats/", ads="static", nav="guides", kind="article"),
    dict(key="guides/obs-overlays", out="guides/obs-overlays/index.html", url="/guides/obs-overlays/", ads="static", nav="guides", kind="article"),
    dict(key="guides/clan-battle-history", out="guides/clan-battle-history/index.html", url="/guides/clan-battle-history/", ads="static", nav="guides", kind="article"),
    dict(key="guides/glossary", out="guides/glossary/index.html", url="/guides/glossary/", ads="static", nav="guides", kind="article"),
    dict(key="about", out="about/index.html", url="/about/", ads="static", nav="about", kind="page"),
    dict(key="changelog", out="changelog/index.html", url="/changelog/", ads="none", nav="about", kind="page"),
    dict(key="contact", out="contact/index.html", url="/contact/", ads="none", nav="about", kind="page"),
    dict(key="privacy", out="privacy/index.html", url="/privacy/", ads="none", nav="about", kind="page"),
    dict(key="terms", out="terms/index.html", url="/terms/", ads="none", nav="about", kind="page"),
    dict(key="404", out="404.html", url=None, ads="none", nav="", kind="error"),
]

NAV = [
    ("home", "/", "Clans"),
    ("topclans", "/topclans/", "Top Clans"),
    ("leagues", "/leagues/", "Leagues"),
    ("people", "/people/", "Players"),
    ("compare", "/compare/", "Compare"),
    ("overlays", "/overlays/", "OBS Overlays"),
    ("leaderboards", "/leaderboards/", "Leaderboards"),
    ("guides", "/guides/", "Guides"),
    ("news", "/news/", "News"),
    ("about", "/about/", "About"),
]


def read(p):
    with open(os.path.join(ROOT, p), encoding="utf-8") as f:
        return f.read()


def write(p, s):
    full = os.path.join(ROOT, p)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf-8") as f:
        f.write(s)


def ads_text(s):
    """Text pro stav reklam: <!--ADS:ON-->…<!--/ADS:ON--> jen s ADMAVEN, <!--ADS:OFF-->…<!--/ADS:OFF--> jen bez."""
    keep, drop = ("ON", "OFF") if (ADMAVEN or YANDEX) else ("OFF", "ON")
    s = s.replace("%AD_NETWORK%", ad_network())
    s = re.sub(rf"<!--ADS:{drop}-->.*?<!--/ADS:{drop}-->", "", s, flags=re.S)
    return re.sub(rf"<!--/?ADS:{keep}-->", "", s)


def partial(key):
    """_content/<key>.html -> (meta dict, html). Hlavička: <!-- klic: hodnota --> řádky na začátku."""
    s = ads_text(read(f"_content/{key}.html"))
    meta = {}
    m = re.match(r"\s*<!--(.*?)-->", s, re.S)
    if m:
        for line in m.group(1).strip().splitlines():
            if ":" in line:
                k, v = line.split(":", 1)
                meta[k.strip()] = v.strip()
        s = s[m.end():]
    return meta, s.strip() + "\n"


def esc(s):
    return html.escape(s, quote=True)


def strip_tags(s):
    s = re.sub(r"<[^>]+>", " ", s)
    s = html.unescape(s)
    return re.sub(r"\s+", " ", s).strip()


def faq_ld(body):
    qs = re.findall(r"<details[^>]*>\s*<summary[^>]*>(.*?)</summary>\s*<div[^>]*>(.*?)</div>\s*</details>", body, re.S)
    if not qs:
        return None
    return {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [{"@type": "Question", "name": strip_tags(q),
                        "acceptedAnswer": {"@type": "Answer", "text": strip_tags(a)}} for q, a in qs],
    }


def ld(obj):
    return '<script type="application/ld+json">' + json.dumps(obj, ensure_ascii=False, separators=(",", ":")) + "</script>"


def ga_tag():
    return (f'<script async src="https://www.googletagmanager.com/gtag/js?id={GA}"></script>\n'
            "    <script>\n      window.dataLayer = window.dataLayer || [];\n      function gtag(){dataLayer.push(arguments);}\n"
            f"      gtag('js', new Date());\n      gtag('config', '{GA}');\n    </script>")


def meta_block(title, desc, url, extra_ld=(), robots=None, css=True):
    out = [f'<meta name="description" content="{esc(desc)}">']
    if ADMAVEN and not robots:
        out.append(ADMAVEN_TAG)
    if robots:
        out.append(f'<meta name="robots" content="{robots}">')
    if url:
        out.append(f'<link rel="canonical" href="{SITE}{url}">')
        out.append(f'<meta property="og:url" content="{SITE}{url}">')
    out += [
        '<meta property="og:type" content="website">',
        '<meta property="og:site_name" content="PS99 Clans">',
        f'<meta property="og:title" content="{esc(title)}">',
        f'<meta property="og:description" content="{esc(desc)}">',
        f'<meta property="og:image" content="{SITE}/images/favicon.png">',
        '<meta name="twitter:card" content="summary">',
        '<meta name="theme-color" content="#89B3F9">',
    ]
    if css:
        out.append(f'<link rel="stylesheet" href="/site.css?v={CSS_V}">')
    for o in extra_ld:
        if o:
            out.append(ld(o))
    return "\n    ".join(out)


def footer():
    return f"""<footer class="sc-foot">
  <div class="sc-foot-in">
    <div class="sc-foot-top">
      <div class="sc-foot-brand">
        <a href="/" aria-label="PS99 Clans home"><img src="/images/clans-logo.png" alt="PS99 Clans" width="145" height="54" loading="lazy"></a>
        <p>Free live clan leaderboards, player rankings and stream tools for Pet Simulator 99 – built and maintained by a PS99 player for the PS99 community.</p>
      </div>
      <div>
        <h4>Leaderboards</h4>
        <ul>
          <li><a href="/">Clans home</a></li>
          <li><a href="/topclans/">Top 1000 clans</a></li>
          <li><a href="/leagues/">Leagues</a></li>
          <li><a href="/people/">Top players</a></li>
          <li><a href="/live-placement/">Live top 500</a></li>
          <li><a href="/leaderboards/">Game leaderboards</a></li>
        </ul>
      </div>
      <div>
        <h4>Tools &amp; guides</h4>
        <ul>
          <li><a href="/compare/">Compare two clans</a></li>
          <li><a href="/overlays/">OBS overlays</a></li>
          <li><a href="/programs/">Useful programs</a></li>
          <li><a href="/news/">News &amp; updates</a></li>
          <li><a href="/guides/">All guides</a></li>
          <li><a href="/guides/clan-battles/">Clan battles explained</a></li>
          <li><a href="/guides/find-a-clan/">How to find a clan</a></li>
        </ul>
      </div>
      <div>
        <h4>Site</h4>
        <ul>
          <li><a href="/about/">About</a></li>
          <li><a href="/contact/">Contact</a></li>
          <li><a href="/changelog/">What's new</a></li>
          <li><a href="/privacy/">Privacy policy</a></li>
          <li><a href="/terms/">Terms of use</a></li>
        </ul>
      </div>
    </div>
    <div class="sc-foot-bottom">
      <span>© <span data-sc-year>{TODAY[:4]}</span> PS99 Clans · Independent fan project. Not affiliated with, endorsed or sponsored by Roblox Corporation or BIG Games.</span>
      <span>Game data: official PS99 public API · Avatars: Roblox</span>
    </div>
  </div>
</footer>"""


# ---------------------------------------------------------------- panel pod herním oknem
def slug(t):
    return re.sub(r"[^a-z0-9]+", "-", strip_tags(t).lower()).strip("-")[:40]


def panelize(body, label):
    """Obsah do jednoho panelu ve stylu herního okna: hlavička s názvem a odkazy na sekce."""
    links = []

    def add_id(m):
        attrs, inner = m.group(1), m.group(2)
        if "data-nonav" in attrs:
            return m.group(0)
        if "id=" in attrs:
            i = re.search(r'id="([^"]+)"', attrs).group(1)
        else:
            i = "s-" + slug(inner)
            attrs += f' id="{i}"'
        txt = strip_tags(inner)
        short = "FAQ" if ("FAQ" in txt or "questions" in txt.lower()) else (txt if len(txt) <= 32 else txt[:30].rsplit(" ", 1)[0] + "…")
        links.append((i, short))
        return f"<h2{attrs}>{inner}</h2>"
    body = re.sub(r"<h2([^>]*)>(.*?)</h2>", add_id, body, flags=re.S)
    nav = "".join(f'<a href="#{i}">{esc(t)}</a>' for i, t in links)
    return (f'<section class="sc-panel" aria-label="{esc(label)}">\n'
            f'  <div class="sc-panel-head"><span class="sc-panel-label">{esc(label)}</span><nav class="sc-panel-nav" aria-label="On this page">{nav}</nav></div>\n'
            f'  <div class="sc-panel-body">\n{body}  </div>\n</section>\n')


# ---------------------------------------------------------------- úprava stránek s oknem
LABELS = {"/": "Clans", "/topclans/": "Top Clans", "/leagues/": "Leagues", "/people/": "People"}


def links_to_anchors(s):
    """<div class="menu-btn ..." onclick="location.href='/x/'"></div> -> <a ... href="/x/">"""
    def rep(m):
        cls, href = m.group(1), m.group(2)
        label = LABELS.get(href, "Back" if "close-btn" in cls else href.strip("/").replace("-", " ").title() or "Home")
        if "close-btn" in cls:
            label = "Close"
        return f'<a class="{cls}" href="{href}" aria-label="{esc(label)}" draggable="false"></a>'
    return re.sub(r'<div class="([^"]*(?:menu-btn|sub-btn|close-btn)[^"]*)"\s+onclick="location\.href=\'([^\']*)\'"\s*></div>', rep, s)


def strip_old(s):
    # cizí reklamní sítě / ověřovací kódy z dřívějška
    s = re.sub(r'\s*<script type="text/javascript">\s*var infolinks_pid[^<]*</script>\s*<script type="text/javascript" src="//resources\.infolinks\.com[^"]*"></script>', "", s)
    s = re.sub(r"\s*<!-- Bidvertiser\d+ -->", "", s)
    s = re.sub(r"\s*<!-- EZMob Site Validation Code:[^>]*-->", "", s)
    s = re.sub(r'\s*<meta name="verified-code"[^>]*>', "", s)
    return s


def set_ads(s, mode=None):
    """Web nemá žádné reklamy: případný starý AdSense tag vždy odstranit."""
    tag_re = re.compile(r'\s*<script async src="https://pagead2\.googlesyndication\.com/pagead/js/adsbygoogle\.js\?client=[^"]*"\s*crossorigin="anonymous"></script>')
    return tag_re.sub("", s)


def replace_block(s, name, content, anchor_before):
    start, end = f"<!--SC:{name}-->", f"<!--/SC:{name}-->"
    block = f"{start}\n    {content}\n    {end}"
    if start in s:
        return re.sub(re.escape(start) + ".*?" + re.escape(end), lambda m: block, s, flags=re.S)
    i = s.rfind(anchor_before) if anchor_before == "</body>" else s.find(anchor_before)
    assert i >= 0, anchor_before
    return s[:i] + block + "\n" + s[i:]


def html_tag(s, classes=None, attrs=None):
    m = re.search(r"<html[^>]*>", s)
    tag = '<html lang="en"'
    if classes:
        tag += f' class="{classes}"'
    for k, v in (attrs or {}).items():
        tag += f' {k}="{v}"'
    return s[:m.start()] + tag + ">" + s[m.end():]


def remove_block(s, name):
    return re.sub(r"\n?<!--SC:" + name + r"-->.*?<!--/SC:" + name + r"-->\n?", "\n", s, flags=re.S)


def build_app_plain(p):
    """Bez obsahu pod oknem: jen popis pro vyhledávače, žádné reklamy ani texty."""
    s = read(p["file"])
    s = strip_old(s)
    s = set_ads(s, "none")
    s = html_tag(s)
    s = re.sub(r"<title>.*?</title>", f"<title>{esc(p['title'])}</title>", s, count=1, flags=re.S)
    s = re.sub(r'\s*<meta name="description"[^>]*>', "", s)
    lds = []
    if p["key"] == "home":
        lds.append({"@context": "https://schema.org", "@type": "WebSite", "name": "PS99 Clans", "url": SITE + "/",
                    "description": p["desc"], "inLanguage": "en"})
    s = replace_block(s, "HEAD", meta_block(p["title"], p["desc"], p["url"], lds, css=False), "</head>")
    s = links_to_anchors(s)
    s = remove_block(s, "BODY")
    write(p["file"], s)


def build_app(p):
    if not CONTENT:
        return build_app_plain(p)
    s = read(p["file"])
    s = strip_old(s)
    s = set_ads(s, p["ads"])
    s = html_tag(s, "sc-page")
    s = re.sub(r"<title>.*?</title>", f"<title>{esc(p['title'])}</title>", s, count=1, flags=re.S)
    s = re.sub(r'\s*<meta name="description"[^>]*>', "", s)
    meta, body = partial(p["key"])
    lds = [faq_ld(body)]
    if p["key"] == "home":
        lds.insert(0, {"@context": "https://schema.org", "@type": "WebSite", "name": "PS99 Clans", "url": SITE + "/",
                       "description": p["desc"], "inLanguage": "en"})
        lds.insert(1, {"@context": "https://schema.org", "@type": "Organization", "name": "PS99 Clans", "url": SITE + "/",
                       "logo": SITE + "/images/favicon.png", "email": "danielmairich@gmail.com"})
    s = replace_block(s, "HEAD", meta_block(p["title"], p["desc"], p["url"], lds), "</head>")
    s = links_to_anchors(s)
    ad = yandex_html() if p["ads"] != "none" else ""
    content = (f'<main class="sc" id="guide" data-peek="{esc(p["peek"])}">\n{ad}{panelize(body, p["label"])}</main>\n{footer()}\n'
               f'    <script src="/site.js?v={JS_V}"></script>')
    s = replace_block(s, "BODY", content, "</body>")
    write(p["file"], s)


def build_head_only(p):
    s = read(p["file"])
    s = strip_old(s)
    s = re.sub(r"<title>.*?</title>", f"<title>{esc(p['title'])}</title>", s, count=1, flags=re.S)
    s = re.sub(r'\s*<meta name="description"[^>]*>', "", s)
    s = replace_block(s, "HEAD", meta_block(p["title"], p["desc"], p["url"], robots=p["robots"], css=False), "</head>")
    write(p["file"], s)


# ---------------------------------------------------------------- textové stránky
def topbar(active):
    items = "".join(f'<a href="{h}"{" class=\"on\"" if k == active else ""}>{t}</a>' for k, h, t in NAV)
    return f"""<header class="sc-top">
  <div class="sc-top-in">
    <a class="sc-logo" href="/" aria-label="PS99 Clans home"><img src="/images/clans-logo.png" alt="PS99 Clans" width="135" height="50"></a>
    <nav class="sc-nav" aria-label="Main">{items}</nav>
  </div>
</header>"""


def build_doc(d):
    meta, body = partial(d["key"])
    title, desc = meta["title"], meta["description"]
    url = d["url"]
    lds = []
    crumbs = [("Home", "/")]
    if d["key"].startswith("guides/") and d["key"] != "guides/index":
        crumbs.append(("Guides", "/guides/"))
    if url:
        crumbs.append((meta.get("crumb", meta.get("h1", title)), url))
        lds.append({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "name": n, "item": SITE + u} for i, (n, u) in enumerate(crumbs)]})
    if d["kind"] == "article":
        lds.append({"@context": "https://schema.org", "@type": "Article", "headline": meta.get("h1", title),
                    "description": desc, "datePublished": meta.get("published", meta.get("updated", TODAY)),
                    "dateModified": meta.get("updated", TODAY), "inLanguage": "en",
                    "mainEntityOfPage": SITE + url,
                    "author": {"@type": "Organization", "name": "PS99 Clans", "url": SITE + "/about/"},
                    "publisher": {"@type": "Organization", "name": "PS99 Clans", "logo": {"@type": "ImageObject", "url": SITE + "/images/favicon.png"}}})
    lds.append(faq_ld(body))

    crumb_html = ""
    if d["kind"] in ("article", "page") and url:
        crumb_html = '<div class="sc-crumbs">' + " › ".join(
            f'<a href="{u}">{esc(n)}</a>' if i < len(crumbs) - 1 else esc(n) for i, (n, u) in enumerate(crumbs)) + "</div>\n"
    meta_html = ""
    if d["kind"] == "article":
        upd = datetime.date.fromisoformat(meta.get("updated", TODAY))
        words = len(strip_tags(body).split())
        mins = max(2, round(words / 220))
        meta_html = (f'<div class="sc-meta"><span class="sc-chip">Updated {upd.strftime("%b")} {upd.day}, {upd.year}</span>'
                     f'<span class="sc-chip">{mins} min read</span><span class="sc-chip">By PS99 Clans</span></div>\n')
    body = body.replace("<!--META-->", meta_html)
    if d["ads"] != "none" and YANDEX:
        if "</p>" in body:
            body = body.replace("</p>", "</p>\n" + yandex_html(), 1)
        else:
            body += yandex_html()

    robots = meta.get("robots")
    head = [
        "<!DOCTYPE html>", '<html lang="en" class="sc-doc">', "<head>", "    " + ga_tag(),
    ]
    head += [
        '    <meta charset="utf-8">',
        '    <meta name="viewport" content="width=device-width, initial-scale=1.0">',
        f"    <title>{esc(title)}</title>",
        '    <link rel="icon" href="/images/favicon.png" type="image/png">',
        '    <link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
        '    <link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700;800&family=Roboto:wght@700&display=swap" rel="stylesheet">',
        "    <!--SC:HEAD-->\n    " + meta_block(title, desc, url, lds, robots=robots) + "\n    <!--/SC:HEAD-->",
        "</head>",
        "<body>",
        topbar(d["nav"]),
        '<main class="sc">',
        '<div class="sc-article">' if d["kind"] in ("article", "page", "error") else "<div>",
        crumb_html + body,
        "</div>",
        "</main>",
        footer(),
        f'<script src="/site.js?v={JS_V}"></script>',
        "</body>",
        "</html>",
        "",
    ]
    write(d["out"], "\n".join(head))


# ---------------------------------------------------------------- sekce News (Jekyll)
# Šablony se generují odsud, aby měly stejnou hlavičku, horní lištu a patičku jako ostatní
# textové stránky. V šablonách je Liquid ({{ }}, {% %}) – ten zpracuje až Jekyll na GitHubu.
NEWS_CSS_V = "1"
NEWS_JS_V = "1"


def news_head(seo_ld):
    """Společný začátek stránky News. seo_ld = Liquid/JSON-LD navíc pro danou šablonu."""
    return "\n".join([
        "<!DOCTYPE html>",
        '<html lang="en" class="sc-doc">',
        "<head>",
        "    " + ga_tag(),
        '    <meta charset="utf-8">',
        '    <meta name="viewport" content="width=device-width, initial-scale=1.0">',
        "    {% capture nw_title %}{% if page.seo_title %}{{ page.seo_title }}{% else %}{{ page.title }} | PS99 Clans News{% endif %}{% endcapture %}",
        "    {% capture nw_desc %}{{ page.description | default: site.description | strip_html | strip_newlines }}{% endcapture %}",
        "    {% capture nw_img %}" + SITE + "{{ page.cover | default: '/images/news/news-cover.jpg' }}{% endcapture %}",
        "    <title>{{ nw_title | strip | escape }}</title>",
        '    <link rel="icon" href="/images/favicon.png" type="image/png">',
        '    <link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
        '    <link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700;800&family=Roboto:wght@700&display=swap" rel="stylesheet">',
        '    <meta name="description" content="{{ nw_desc | strip | escape }}">',
        '    <link rel="canonical" href="' + SITE + '{{ page.url }}">',
        '    <meta property="og:url" content="' + SITE + '{{ page.url }}">',
        '    <meta property="og:type" content="{% if page.layout == \'news-post\' %}article{% else %}website{% endif %}">',
        '    <meta property="og:site_name" content="PS99 Clans">',
        '    <meta property="og:title" content="{{ page.title | escape }}">',
        '    <meta property="og:description" content="{{ nw_desc | strip | escape }}">',
        '    <meta property="og:image" content="{{ nw_img | strip }}">',
        '    <meta property="og:image:width" content="1200">',
        '    <meta property="og:image:height" content="630">',
        '    <meta name="twitter:card" content="summary_large_image">',
        '    <meta name="theme-color" content="#89B3F9">',
        f'    <link rel="stylesheet" href="/site.css?v={CSS_V}">',
        f'    <link rel="stylesheet" href="/news.css?v={NEWS_CSS_V}">',
        '    <link rel="alternate" type="application/rss+xml" title="PS99 Clans News" href="' + SITE + '/news/feed.xml">',
        "    " + seo_ld,
        ("    " + ADMAVEN_TAG) if ADMAVEN else "",
        "</head>",
        "<body>",
        topbar("news"),
    ])


def news_foot():
    return "\n".join([
        footer(),
        f'<script src="/site.js?v={JS_V}"></script>',
        f'<script src="/news.js?v={NEWS_JS_V}"></script>',
        "</body>",
        "</html>",
        "",
    ])


NEWS_CARD = """{% assign p = include.post %}{% assign topic = p.category | default: 'Updates' %}
<a class="nw-card nw-c-{{ topic | slugify }}{% if include.featured %} nw-featured{% endif %}" href="{{ p.url }}" data-topic="{{ topic | slugify }}">
  <span class="nw-cover"><img src="{{ p.cover | default: '/images/news/news-cover.jpg' }}" alt="{{ p.cover_alt | default: p.title | escape }}" width="1200" height="630" loading="{% if include.featured %}eager{% else %}lazy{% endif %}"></span>
  <span class="nw-body">
    <span class="nw-cat">{{ topic | escape }}</span>
    {% if include.small %}<h3>{{ p.title | escape }}</h3>{% else %}<h2>{{ p.title | escape }}</h2>{% endif %}
    <p>{{ p.description | default: p.excerpt | strip_html | strip_newlines | truncatewords: 45 | escape }}</p>
    {% assign words = p.content | strip_html | number_of_words %}{% assign mins = words | plus: 199 | divided_by: 200 %}{% if mins < 1 %}{% assign mins = 1 %}{% endif %}
    <span class="nw-when"><time datetime="{{ p.date | date_to_xmlschema }}">{{ p.date | date: "%b %-d, %Y" }}</time> · {{ mins }} min read</span>
  </span>
</a>
"""

NEWS_POST_LD = (
    '<script type="application/ld+json">{"@context":"https://schema.org","@type":"BlogPosting",'
    '"headline":{{ page.title | jsonify }},'
    '"description":{{ nw_desc | strip | jsonify }},'
    '"image":{{ nw_img | strip | jsonify }},'
    '"datePublished":"{{ page.date | date_to_xmlschema }}",'
    '"dateModified":"{% if page.updated %}{{ page.updated | date_to_xmlschema }}{% else %}{{ page.date | date_to_xmlschema }}{% endif %}",'
    '"inLanguage":"en","mainEntityOfPage":"' + SITE + '{{ page.url }}",'
    '"author":{"@type":"Person","name":{{ page.author | default: site.news_author | jsonify }},"url":"' + SITE + '/about/"},'
    '"publisher":{"@type":"Organization","name":"PS99 Clans","url":"' + SITE + '/","logo":{"@type":"ImageObject","url":"' + SITE + '/images/favicon.png"}}}</script>\n'
    '    <script type="application/ld+json">{"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":['
    '{"@type":"ListItem","position":1,"name":"Home","item":"' + SITE + '/"},'
    '{"@type":"ListItem","position":2,"name":"News","item":"' + SITE + '/news/"},'
    '{"@type":"ListItem","position":3,"name":{{ page.title | jsonify }},"item":"' + SITE + '{{ page.url }}"}]}</script>'
)

NEWS_POST_BODY = """<main class="sc">
<div class="sc-article">
<div class="sc-crumbs"><a href="/">Home</a> › <a href="/news/">News</a> › {{ page.title | escape }}</div>
{% assign topic = page.category | default: 'Updates' %}
{% assign author = page.author | default: site.news_author %}
{% assign words = content | strip_html | number_of_words %}{% assign mins = words | plus: 199 | divided_by: 200 %}{% if mins < 1 %}{% assign mins = 1 %}{% endif %}
<article class="sc-card nw-post nw-c-{{ topic | slugify }}">
  <a class="nw-cat" href="/news/?topic={{ topic | slugify }}">{{ topic | escape }}</a>
  <h1>{{ page.title | escape }}</h1>
  <div class="sc-meta">
    <span class="sc-chip"><time datetime="{{ page.date | date_to_xmlschema }}">{{ page.date | date: "%b %-d, %Y" }}</time></span>
    {% if page.updated %}<span class="sc-chip">Updated {{ page.updated | date: "%b %-d, %Y" }}</span>{% endif %}
    <span class="sc-chip">{{ mins }} min read</span>
    <span class="sc-chip">By&nbsp;<a href="/about/">{{ author | escape }}</a></span>
  </div>
  {% if page.description %}<p class="nw-dek">{{ page.description | escape }}</p>{% endif %}
  {% if page.cover %}<figure class="nw-hero-img"><img src="{{ page.cover }}" alt="{{ page.cover_alt | default: page.title | escape }}" width="1200" height="630"></figure>{% endif %}
  <div class="nw-content">
{{ content }}
  </div>
  <div class="nw-share">
    <b>Share this post:</b>
    <button class="nw-btn" type="button" data-nw-copy>Copy link</button>
    <button class="nw-btn" type="button" data-nw-share hidden>Share…</button>
    <a class="nw-btn" href="/contact/">Suggest a topic</a>
  </div>
  <div class="nw-author">
    <img src="/images/favicon.png" alt="" width="64" height="64" loading="lazy">
    <div>
      <b>{{ author | escape }}</b>
      <p>Runs PS99 Clans and plays Pet Simulator 99. Writes about clan battles, new features on the site and how to get the most out of the stats. <a href="/about/">More about the site</a>.</p>
    </div>
  </div>
</article>
{% if page.previous or page.next %}
<nav class="nw-pn" aria-label="More posts">
  {% if page.previous %}<a class="prev" href="{{ page.previous.url }}"><small>← Older</small><span>{{ page.previous.title | escape }}</span></a>{% endif %}
  {% if page.next %}<a class="next" href="{{ page.next.url }}"><small>Newer →</small><span>{{ page.next.title | escape }}</span></a>{% endif %}
</nav>
{% endif %}
{% assign shown = 0 %}
{% capture related %}{% for post in site.posts %}{% if post.url != page.url and shown < 3 %}{% assign pt = post.category | default: 'Updates' %}{% if pt == topic %}{% assign shown = shown | plus: 1 %}{% include news-card.html post=post small=true %}{% endif %}{% endif %}{% endfor %}{% for post in site.posts %}{% if post.url != page.url and shown < 3 %}{% assign pt = post.category | default: 'Updates' %}{% if pt != topic %}{% assign shown = shown | plus: 1 %}{% include news-card.html post=post small=true %}{% endif %}{% endif %}{% endfor %}{% endcapture %}
{% if shown > 0 %}
<section class="nw-related" aria-label="Keep reading">
  <h2>Keep reading</h2>
  <div class="nw-grid">{{ related }}</div>
</section>
{% endif %}
</div>
</main>"""

NEWS_HOME_LD = (
    '<script type="application/ld+json">{"@context":"https://schema.org","@type":"Blog","name":"PS99 Clans News",'
    '"url":"' + SITE + '/news/","description":{{ nw_desc | strip | jsonify }},"inLanguage":"en",'
    '"publisher":{"@type":"Organization","name":"PS99 Clans","url":"' + SITE + '/"},'
    '"blogPost":[{% for post in site.posts limit:20 %}{"@type":"BlogPosting","headline":{{ post.title | jsonify }},'
    '"url":"' + SITE + '{{ post.url }}","datePublished":"{{ post.date | date_to_xmlschema }}"}{% unless forloop.last %},{% endunless %}{% endfor %}]}</script>'
)

NEWS_HOME_BODY = """<main class="sc">
<div class="nw">
<div class="sc-crumbs"><a href="/">Home</a> › News</div>
<section class="sc-card nw-hero">
  <span class="sc-kicker">PS99 Clans News</span>
  <h1>{{ page.heading | default: page.title }}</h1>
  <p class="sc-lead">{{ page.lead }}</p>
  <div class="nw-live"><span class="sc-chip" hidden><i></i><span data-sc-battle></span></span></div>
</section>
{% assign topics = "" | split: "" %}{% for post in site.posts %}{% assign t = post.category | default: 'Updates' %}{% assign topics = topics | push: t %}{% endfor %}{% assign topics = topics | uniq %}
<div class="nw-filters" aria-label="Filter posts by topic">
  <button type="button" class="on" data-topic="all">All posts <span>{{ site.posts | size }}</span></button>
  {% for t in topics %}{% assign n = 0 %}{% for post in site.posts %}{% assign pt = post.category | default: 'Updates' %}{% if pt == t %}{% assign n = n | plus: 1 %}{% endif %}{% endfor %}<button type="button" data-topic="{{ t | slugify }}">{{ t | escape }} <span>{{ n }}</span></button>
  {% endfor %}
</div>
<div class="nw-grid" id="nwGrid">
{% for post in site.posts %}{% include news-card.html post=post featured=forloop.first %}{% endfor %}
</div>
<p class="nw-empty" hidden>No posts in this topic yet.</p>
<div class="nw-side">
  <section class="sc-card">
    <h2>Top 5 clans right now</h2>
    <p>Live from the official game API. Click a clan to open its profile.</p>
    <div hidden><ol class="sc-rank-list" data-sc-top="5"></ol></div>
    <a class="sc-go" href="/topclans/">See the full top 1000 →</a>
  </section>
  <section class="sc-card">
    <h2>Follow PS99 Clans</h2>
    <ul>
      <li>New posts appear here first. Subscribe in any feed reader: <a class="nw-rss" href="/news/feed.xml"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="3" cy="13" r="2" fill="#E0731A"/><path d="M1.5 6.5a8 8 0 0 1 8 8M1.5 1.5a13 13 0 0 1 13 13" fill="none" stroke="#E0731A" stroke-width="2.4" stroke-linecap="round"/></svg>RSS feed</a></li>
      <li>New to clan battles? Start with the <a href="/guides/clan-battles/">clan battles guide</a>.</li>
      <li>Something wrong or missing? <a href="/contact/">Tell us</a> – every message is read.</li>
    </ul>
  </section>
</div>
</div>
</main>"""


def build_news_templates():
    write("_includes/news-card.html", NEWS_CARD)
    ad = yandex_html()
    post = NEWS_POST_BODY.replace('  <div class="nw-share">', ad + '  <div class="nw-share">', 1)
    home = NEWS_HOME_BODY.replace('<p class="nw-empty" hidden>', ad + '<p class="nw-empty" hidden>', 1)
    write("_layouts/news-post.html", news_head(NEWS_POST_LD) + "\n" + post + "\n" + news_foot())
    write("_layouts/news-home.html", news_head(NEWS_HOME_LD) + "\n" + home + "\n" + news_foot())


def sitemap():
    urls = [p["url"] for p in APP if p["url"]] + [p["url"] for p in HEAD_ONLY if p["url"] and not p["robots"]]
    urls += [d["url"] for d in DOCS if d["url"]] if CONTENT else ["/about/", "/privacy/"]
    urls.append("/news/")
    pr = {"/": "1.0", "/topclans/": "0.9", "/people/": "0.9", "/leagues/": "0.8", "/guides/": "0.8", "/news/": "0.8"}
    rows = "".join(f"  <url><loc>{SITE}{u}</loc><lastmod>{TODAY}</lastmod><priority>{pr.get(u, '0.6')}</priority></url>\n" for u in urls)
    write("sitemap.xml", f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{rows}</urlset>\n')


if __name__ == "__main__":
    for p in APP:
        build_app(p)
    for p in HEAD_ONLY:
        build_head_only(p)
    if CONTENT:
        for d in DOCS:
            build_doc(d)
    build_news_templates()
    sitemap()
    print("ok:", len(APP), "app pages,", len(DOCS), "doc pages, news templates")
