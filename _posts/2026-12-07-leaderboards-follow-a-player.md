---
title: "How to use the Leaderboards page: follow a player, search and watch overtakes"
description: "A complete walkthrough of the PS99 Clans Leaderboards page: reading the in-game style board, switching contests, searching by username or ID, and following a player so you see every place they gain or lose."
category: Guides
date: 2026-12-07 19:00:00 +0100
cover: /images/news/leaderboards-guide.jpg
cover_alt: "Leaderboards bar chart icon with a star and a gem"
---

Pet Simulator 99 runs leaderboard contests next to clan battles: who hatches the most eggs, who reaches a new area first, and so on. In game you can only check them where the board stands. The [Leaderboards page](/leaderboards/) puts every running contest on one screen, refreshes it on its own and lets you lock onto a single player. This guide covers everything it can do.

## Opening the page

Click the **bar chart** button in the hotbar under the main window, or go straight to [ps99clans.site/leaderboards](/leaderboards/). The window is built to look like the board in game: the contest name at the top, the list in the middle, page arrows and a search box at the bottom.

Only contests that are **running right now** are listed. A contest appears while it's live and disappears as soon as its scoring time ends. Permanent rankings without an end date aren't shown, because the page is about contests you can still change.

## Reading the board

Under the contest name you'll see **Ends in**, for example *Ends in 5d 20h 23m 54s*. It ticks every second and turns red during the last day, which is usually when the top of a board gets crowded.

Every row is one player, laid out like in game:

- **#rank**: the top three are gold.
- **@username**: the player's Roblox username.
- **Avatar**: their Roblox headshot.
- **Score**: what the contest counts. Numbers under a million are written in full with commas. Bigger ones are shortened, for example *20.5b* for 20.5 billion.

Speedrun contests are the exception. The game stores the time it took, so the page converts it into hours, minutes and seconds, for example *14h 40m 53s*. On those boards a smaller time is better.

## Moving around

- **Pages.** Each page holds 100 players. Use the arrows at the bottom, or click the page number, type a new one and press Enter.
- **Other contests.** When more than one contest is running, arrows appear on the left and right of the window. They cycle through the boards, ordered by which one ends first.
- **Links.** The address bar always shows the current board and page (`?board=…&page=…`). Bookmark it or send it to someone and it opens exactly where you were.

## Searching for a player

Click the search box at the bottom, type a **Roblox username** or a **user ID**, and press Enter. You don't need the @.

- **User ID:** the page asks the board for that player directly, so the result is almost instant.
- **Username:** the page reads the board page by page and stops as soon as it finds the name. You'll see *Searching… top 3,000*, *top 4,000* and so on while it works. It goes through the top 10,000 players, which takes a few seconds at most.

When the player is found, the page jumps to them and starts following them automatically (see the next section). If they aren't there, you get a short message instead: the username doesn't exist, the player isn't in the top 10,000 of this board, or they aren't on this board yet.

## Following a player

This is the most useful part of the page. Click any row and the message *Following @name – you'll see when they move* confirms it. From then on:

- The player is **pinned to the top** of the list with a star, their rank, avatar and score, so you see them even while you browse other pages.
- Their row in the list is **highlighted in yellow**.
- The page **follows them**. If they climb onto the previous page, the list goes with them and keeps their row in the middle.

The board refreshes every 30 seconds. When your player moves, you see it:

- Their **rank counts** from the old number to the new one.
- A badge shows how far they went: a green **▲** for places gained, a red **▼** for places lost.
- A message such as *@name overtook 12 players!* pops up.
- In the list, rows **slide** from their old position to the new one. Players who really climbed flash green, players who fell more than one place flash red, and new players fade in. Being pushed down a single place by someone else doesn't flash, so the colours only mark real movement. If the whole board reshuffles at once, the page simply redraws without animation.

If you flip to another page on your own, the page stops following along and tells you to *click the pinned row to jump back*. Do that and you're back at your player. To stop following, click the **✕** on the pinned row, or click the player's row again.

Your choice is remembered in this browser, separately for each contest. Close the tab, come back tomorrow, and the same player is still pinned.

## Tips

- **Keep the tab visible.** To save your battery and the site's data, the board only refreshes while you're looking at it. Switch back to the tab and it catches up on the next refresh.
- **Follow yourself.** Search your own username and leave the tab open on a second screen. You'll see the moment someone overtakes you.
- **Follow the player above you.** On a close board, follow the player one place ahead instead. The badge and the overtake message tell you exactly when you pass them.
- **Watch the timer.** The last day is when boards move the most. That's when the red *Ends in* matters.

## Where the numbers come from

Everything on the page comes from the official Pet Simulator 99 public API that BIG Games provides for community sites, passed through the PS99 Clans server. The server keeps each answer for up to a minute, so the page can be up to about a minute behind what you see in game. Avatars and usernames come from Roblox. Contest names come from the board's internal ID. For the boards the site knows, you get a readable title like *Most Eggs Hatched*. A brand-new board shows a title built from its ID until the site learns its proper name.

## Questions

**A contest I can see in game isn't on the page.** Either it has already ended, or it's a permanent ranking without an end date. The page only lists contests that are live and still have time left.

**My score in game is higher than on the page.** Give it a minute. The public API updates on its own schedule, and the site keeps answers for up to 60 seconds.

**Can I follow more than one player?** One per contest. You can follow a different player on every board, and switching boards with the side arrows takes you to each of them.

Found a bug or have an idea for the page? [Send a message](/contact/). Leaderboards was built from player suggestions, and that's how it will keep improving.
