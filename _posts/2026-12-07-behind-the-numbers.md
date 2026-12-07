---
title: "Behind the numbers: how PS99 Clans tracks every clan battle"
description: "Where the clan points, player rankings and hourly charts on PS99 Clans come from, how often they update, and why a number on the site can be a minute behind the game. A plain-English look at the data collector."
category: Behind the scenes
date: 2026-12-07 18:00:00 +0100
cover: /images/news/behind-the-numbers.jpg
cover_alt: "Clan shield, bar chart and gem icons"
---

A question that comes up a lot: *where do the numbers on this site come from, and how fresh are they?* The short answer is that every number comes from the official Pet Simulator 99 public API, and PS99 Clans never edits them. The longer answer is more interesting, because a big part of the site, the player rankings and the hourly charts, doesn't exist in the official API at all. It has to be built. This post explains how.

## Two kinds of data

The site works with two kinds of data.

**Live data** is fetched the moment you open a page: the top clans, a clan's profile, the leagues and the game's leaderboard contests. Your browser asks the PS99 Clans server, the server asks the official API and passes the answer on. The server keeps each answer for a short time, so a thousand people looking at the same clan don't send a thousand requests to the game:

| What | Kept on the server for | The open page asks again |
|---|---|---|
| Live tracker of one clan | 10 seconds | every 10 seconds |
| Clan profile | 10 seconds | every minute |
| Top Clans | 60 seconds | every 10 seconds |
| Leagues | 60 seconds | every minute |
| Leaderboards (game contests) | 60 seconds | every 30 seconds |

That's why the live tracker is almost real-time, while the big lists can be up to about a minute behind the game. On top of that, the official API itself sometimes lags behind the game by a minute or two during busy hours, and nothing on our side can speed that up.

**Collected data** is everything about individual players during a clan battle: the [Players](/people/) leaderboard, each player's rank, the players just ahead and behind, and the hourly points chart on every player page. The official API doesn't offer a list of all players. What it does offer is a breakdown for each clan: which members earned how many points for it in the current battle. So the site reads clan after clan and puts the player rankings together itself. The program that does that is the **collector**.

## How the collector works

The collector runs on its own every **three minutes**, whether anyone has the site open or not. One run looks like this:

1. **Check the battle.** It asks the API which clan battle is active. If the next battle hasn't started yet, it stops right there, so the results of the last battle stay visible until the new one begins.
2. **Take the next 200 clans.** It reads two pages of the clan leaderboard (100 clans each), sorted by battle points, continuing where the previous run stopped.
3. **Read each clan's contributions.** For every one of those clans it downloads the member list and the points each player earned for the clan in this battle, ten clans at a time. A clan that fails to load is retried up to three times. If it still fails, its previous data simply stays until the next pass.
4. **Save only what changed.** A clan whose numbers are the same as last time isn't written again.
5. **Rebuild the player leaderboard** from all the saved clans.

The collector follows the **top 1,250 clans**. At 200 clans per run, one full pass over all of them takes about 20 minutes, and then it starts again from the top. Every clan is read once per pass, so no clan's player data is more than about 20 minutes old.

## How the player leaderboard is put together

Building one ranking out of 1,250 separate clan lists means a few judgement calls. These are the rules the site uses:

- **Points belong to a clan.** In Pet Simulator 99, battle points stay with the clan you earned them for, even if you leave. If a player earned points for two clans during one battle (they switched), the site counts the bigger of the two amounts as their total. Their profile shows the clan they're in *now*.
- **Leaving a clan.** Someone who left their clan keeps their points on the site and shows **No clan** on their profile. They aren't counted in the ranking of players who are currently in a clan, but their profile still shows where their points would put them.
- **Clans outside the top 1,250** aren't read, so their members don't appear in the player rankings. In practice that covers nearly everyone who is actively competing.
- **Names and avatars.** The API only gives Roblox user IDs. Usernames are looked up afterwards and remembered for a week. Avatars come from Roblox and are cached the same way. A player whose account was deleted shows up without a name.

## Where the hourly chart comes from

Every player page has a chart of points earned per hour. The API has no history, so the collector makes its own: at the start of every hour it saves a copy of every clan that changed during the past hour. Comparing a player's points from one hourly copy to the next gives the bar for that hour. The chart shows up to the last 24 complete hours.

Two details keep the chart honest:

- If the collector starts in the middle of a battle (for example right after an update), its first full pass is stored as a **starting point** rather than as one huge hour. Otherwise a player's whole battle total would show up as a single fake spike.
- If an hour is missing because the API didn't answer, the chart shows a **gap**, not a zero. A zero always means the player really earned nothing that hour.

## When a battle ends

When the timer runs out, the collector makes one last full pass to record the final results. It also files them under the last hour of the battle, so the chart ends where the battle ended. Then it stops collecting points. The final standings stay on the site until the next battle starts, and at that moment the old battle's data is cleared and everything starts from zero.

## Why it's built this way

PS99 Clans is a free fan project, so it runs on small, cheap building blocks: a serverless Cloudflare Worker for the server and a small Cloudflare D1 database for the collected data. A few design choices keep it fast and within those limits:

- A clan is stored as **one row** with all its members, not one row per player. One full pass writes at most around 1,250 rows instead of tens of thousands.
- The finished player leaderboard is stored **ready to use**. Searching a username, finding a rank or looking up the players around someone is done in memory without going back to the database.
- Answers are **shared**. If two people open the same page within a minute, the second one gets the saved answer instantly.

## What this means when you read the site

- The **live tracker** has the freshest numbers on the site, about 10 seconds old. A **clan profile** is just as fresh when you open it and then updates every minute.
- **Lists** (top clans, leagues, leaderboards) can be up to a minute behind.
- **Player rankings** follow the collector, so they're between a few minutes and about 20 minutes old, depending on where the collector is in its pass.
- If something looks wrong, check the game first, then give it a few minutes. If it still looks wrong after half an hour, [tell us](/contact/). Include the clan or player name and a screenshot if you can.

For definitions of the terms used here (battle points, contributions, places and medals), see the [glossary](/guides/glossary/) and the guide to [reading the stats](/guides/reading-the-stats/).
