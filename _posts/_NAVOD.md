# Jak přidat příspěvek do News (ps99clans.site/news)

Každý příspěvek je jeden textový soubor v téhle složce (`_posts`). GitHub z něj při nasazení webu sám udělá hezkou stránku, přidá ho do přehledu na /news/, do RSS kanálu i do sitemapy pro Google. Nic dalšího spouštět nemusíš.

Soubory, které začínají podtržítkem (`_SABLONA.md`, `_NAVOD.md`), se na web nedostanou. Jsou jen pro tebe.

## 1. Nový příspěvek (celé v prohlížeči na GitHubu)

1. Otevři https://github.com/dan13ell/ps99clans/tree/main/_posts
2. Vpravo nahoře **Add file → Create new file**.
3. Do názvu souboru napiš: `RRRR-MM-DD-nazev-prispevku.md`, například `2026-12-14-clan-battle-recap.md`.
   - Datum na začátku je datum vydání.
   - Zbytek názvu bude adresa příspěvku: `ps99clans.site/news/clan-battle-recap/`. Používej jen malá písmena bez diakritiky, čísla a pomlčky.
4. Otevři `_SABLONA.md`, zkopíruj celý obsah do nového souboru a přepiš ho.
5. Dole klikni **Commit changes** (popis třeba „Nový příspěvek: …“) → **Commit changes**.
6. Za 1–2 minuty je příspěvek na webu. Průběh uvidíš v záložce **Actions** na GitHubu. Zelená fajfka znamená, že je to hotové. Červený křížek znamená chybu, tak mi napiš.

## 2. Hlavička příspěvku (část mezi `---` a `---`)

| Řádek | Co tam patří |
|---|---|
| `title:` | Nadpis (anglicky, web je anglický). Konkrétní je lepší než obecný: „How we tracked the Easter clan battle“ místo „Update“. |
| `description:` | 1–2 věty shrnutí. Ukazuje se pod nadpisem, na kartě a v Googlu. |
| `category:` | Téma. Používej jen tyhle: `Updates`, `Guides`, `Tips`, `Behind the scenes`, `Clan battles`, `Community`. Každé má na webu vlastní barvu a filtr. |
| `date:` | Datum a čas vydání, např. `2026-12-14 18:00:00 +0100`. **Příspěvek s datem v budoucnu se na webu neukáže**, dokud to datum nenastane a web se znovu nenasadí. |
| `cover:` | Titulní obrázek, `/images/news/nazev.jpg`. Když ho vynecháš, použije se obecný obrázek News. |
| `cover_alt:` | Krátký popis titulního obrázku. |
| `updated:` | (volitelné) Když příspěvek později opravíš nebo doplníš: `updated: 2026-12-20`. U článku se pak ukáže „Updated …“. |
| `author:` | (volitelné) Jiný autor než výchozí. Výchozí jméno je v `_config.yml` (`news_author`). |

Text v uvozovkách nech v uvozovkách. Hlavně když obsahuje dvojtečku, jinak se hlavička rozbije.

## 3. Psaní textu (Markdown)

| Chci | Napíšu |
|---|---|
| Mezititulek | `## Mezititulek` (menší: `### Podnadpis`) |
| Tučně / kurzíva | `**tučně**`, `*kurzíva*` |
| Odkaz na web | `[Top Clans](/topclans/)` |
| Odkaz ven | `[BIG Games](https://www.biggames.io/)` |
| Odrážky | řádky začínající `- ` |
| Číslovaný seznam | `1. `, `2. ` … |
| Obrázek | `![popis](/images/news/obrazek.jpg)` |
| Popisek pod obrázkem | hned pod obrázek řádek `*popisek*` |
| Rámeček s tipem | řádek začínající `> ` |
| Tabulka | viz tabulka v tomhle návodu (svislítka a řádek s `---`) |
| YouTube video | `<iframe src="https://www.youtube.com/embed/ID_VIDEA" title="Video" allowfullscreen></iframe>` |

Mezi odstavci nech prázdný řádek.

## 4. Obrázky

1. Otevři https://github.com/dan13ell/ps99clans/tree/main/images/news
2. **Add file → Upload files**, přetáhni obrázek, **Commit changes**.
3. V příspěvku pak použij `/images/news/nazev-souboru.jpg`.

Doporučení:
- Titulní obrázek **1200 × 630 px** (stejný poměr jako ostatní). V Figmě si udělej rámeček 1200×630.
- Názvy souborů malými písmeny bez mezer a diakritiky (`easter-recap.jpg`).
- JPG do ~300 KB (screenshoty ze hry klidně jako JPG kvalita 85). Velké obrázky zpomalují web.

## 5. Úprava nebo smazání

- Úprava: otevři soubor v `_posts`, vpravo nahoře ikona tužky, uprav, **Commit changes**. Když měníš obsah, přidej do hlavičky `updated:`.
- Smazání: otevři soubor → tři tečky vpravo nahoře → **Delete file** → **Commit changes**.
- Název souboru (adresu) už po zveřejnění raději neměň, ať nepřestanou fungovat odkazy, které už lidé sdíleli.

## 6. Na co myslet kvůli Googlu a AdSense

- **Vlastní text.** Nikdy nekopíruj články, oznámení BIG Games ani zprávy z Discordu. Napiš to vlastními slovy a přidej, co víš ty.
- **Délka a užitečnost.** Ideálně 500+ slov, které někomu opravdu pomůžou: návod krok za krokem, shrnutí bitvy s čísly z webu, vysvětlení nové věci ve hře.
- **Pravidelnost.** Lepší jeden příspěvek týdně než deset najednou a pak měsíc nic.
- **Fakta.** Čísla a data si ověř ve hře nebo na webu. Když si nejsi jistý, napiš to.
- **Nápady na příspěvky:** shrnutí každé clan battle (kdo vyhrál, překvapení, největší skoky), návody k novým eventům, rozhovor s leaderem top klanu, „jak jsme to udělali“ u nových funkcí webu.

Když si nebudeš vědět rady, napiš Claudovi, co chceš do příspěvku dát, a on ti připraví hotový soubor.
