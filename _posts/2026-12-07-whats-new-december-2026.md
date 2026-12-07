---
title: "What's new on PS99 Clans: Leaderboards, Useful Programs and a News section"
description: "A round-up of everything that changed on PS99 Clans since the end of October: the new Leaderboards page, Useful Programs, smoother scrolling on phones, smarter Compare and the guides that are back under the main tools."
category: Updates
date: 2026-12-07 20:00:00 +0100
cover: /images/news/whats-new-december-2026.jpg
cover_alt: "Leaderboards, Useful Programs and News icons from the PS99 Clans hotbar"
---

The last few weeks were busy. PS99 Clans got two new pages, a lot of small fixes you only notice when they're gone, and, as of today, this News section. This post walks through everything that changed since the end of October, newest first, so you know what to try the next time you open the site.

## A News section (and the guides are back)

You're reading it. From now on, every new feature, every bigger fix and every useful clan battle tip gets a proper post here instead of a one-line entry in a changelog. Posts are sorted into topics (**Updates**, **Guides**, **Tips** and **Behind the scenes**) and you can filter them at the top of the [News page](/news/). If you use a feed reader, there's also an [RSS feed](/news/feed.xml).

At the same time, the help texts are back under the main tools. Scroll below the main window on [Top Clans](/topclans/), [Leagues](/leagues/), [Players](/people/) or [Compare](/compare/) and you'll find a short explanation of what you're looking at, tips and an FAQ. The long-form [guides](/guides/), like [how clan battles work](/guides/clan-battles/) and [how to find a clan](/guides/find-a-clan/), are back too.

## Leaderboards: every live PS99 contest in one place

The biggest addition is the [Leaderboards page](/leaderboards/), the bar chart button in the hotbar. Pet Simulator 99 runs leaderboard contests next to clan battles, and until now you could only see them in game. Now they're on the site, in a window that looks like the in-game board:

- **Only contests that are running right now.** A contest shows up while it's live and disappears once its scoring time is over, so you never scroll through old boards.
- **A live "Ends in" timer** under the title that ticks every second and turns red on the last day.
- **100 players per page**, with the rank, Roblox username, avatar and score, just like in game. Speedrun boards show the actual time (for example *14h 40m 53s*) instead of a raw number.
- **Search by Roblox username or user ID.** The site finds the player on the current board and jumps straight to them.
- **Follow a player.** Click any row and that player gets pinned to the top of the list. The page refreshes every 30 seconds, and when your player moves you see it happen: their rank counts up or down, a green ▲ or red ▼ badge shows how many places they moved, and rows that overtake each other slide into their new spots.

If there's more than one contest, the arrows on the sides of the window switch between them. The address bar always keeps the current board and page, so you can bookmark a board or send it to a friend. There's a [full walkthrough of the Leaderboards page](/news/leaderboards-follow-a-player/) if you want every detail.

## Useful Programs

The [Useful Programs page](/programs/) (the computer screen icon in the hotbar) is a short, hand-picked list of free tools that PS99 players actually use: [Roblox Account Manager](https://github.com/ic3w0lf22/Roblox-Account-Manager), OP Auto Clicker, TinyTask, AHK Vault and RoALT. Every entry has a screenshot, a one-line description, the platform and a Download button that takes you to the program's official site.

Please read the note at the bottom of that page before you install anything. These are third-party programs that PS99 Clans doesn't make or control, and you use them at your own risk. Never give any program or website your Roblox password or cookie unless you fully trust it.

Got a program that deserves a spot? There's a **Suggest a program** button at the end of the list.

## The same size everywhere

Each page used to fit itself to your screen in a slightly different way, so the window and the hotbar could jump by a few pixels when you switched pages. Now every page uses the same scaling, and the hotbar sits in exactly the same place and size everywhere. On the hotbar itself, Live Placement got a new star icon, Leaderboards and Useful Programs got their own buttons, and today a newspaper button for News joined them.

## Smoother lists, especially on iPhone

Long lists (Top Clans, Leagues, Players, clan member lists and the live tracker) could stutter or briefly freeze while scrolling on iPhones. Each of those lists now scrolls on its own layer, and the custom scrollbar moves without forcing the page to redraw. A related fix: when you change pages on **Top Clans** or **Leagues** with the arrows at the bottom, the list now stays scrolled down at the page switcher instead of jumping somewhere above it. That makes flicking through pages a lot faster.

## Player pages

- Profile links now use the Roblox username in the address, for example `/people-detail/?id=Username`, so a link you share is readable. Old links with numeric IDs still work.
- The hourly points chart shows a **gap** for an hour when the game's API didn't answer, instead of a misleading zero. A zero now always means the player really earned nothing that hour.
- Profile pictures load through the same shared loader as the rest of the site: cached in your browser, fetched in batches and retried automatically when Roblox is slow.

## Compare: always chase the clan one place ahead

[Compare](/compare/) has an **Auto** option in the Clan 2 field. Turn it on and Clan 2 is always the clan exactly one place above Clan 1. When you overtake them, Compare switches to the next clan up on its own (and if Clan 1 is #1, it shows #2 instead). It's the quickest way to answer the only question that matters in the last hours of a battle: *how far is the next place?* Links with `?auto=1` open Compare with Auto already on.

The Players page search also got faster and more reliable: slow requests time out and retry once, an exact username match is looked up in parallel, and older searches are cancelled when you keep typing.

## OBS overlays

For streamers, the **Top Clans** overlay in its **Around clan** mode now gets fresh positions straight from the official clan data, re-centres your clan right after an overtake and animates rows sliding in and out. Point counters on the overlays, the live tracker and Live Top 500 now rise in random-sized jumps at random moments, which looks much closer to how points really come in during a battle. If you haven't set one up yet, the [OBS overlay guide](/guides/obs-overlays/) takes about five minutes.

## What's next

More posts like this one, a closer look at [how the site collects its numbers](/news/behind-the-numbers/), and practical tips for the [last day of a clan battle](/news/final-day-checklist/). If something on the site is broken, confusing or missing, [send a message](/contact/). Most of the changes above started as someone's suggestion.
