# Roadmap

Ideas for what Surplus could do next, from a brainstorm on 2026-10-11. Built so far: #1, #8, #9, #11, #12, #15, #17, #18, #19, #20 and #21. Everything is about ideas rather than tracking, and in the sticker style. It's all food, apart from the training and sleep basics in Learn. New recipes always follow [`public/data/preferences.json`](public/data/preferences.json).

**Up next:** #5 and #7. The Claude API is set up in the site (see [below](#claude-api)).

## The ideas

### Making new food

| # | Idea | What it does | Claude API? |
| --- | --- | --- | --- |
| 1 | **Cook me something** ⭐ ✅ | Pick a mood ("lazy", "spicy", "breakfast for dinner") and a time limit, and get a brand-new recipe that follows your tastes, as a sticker card. Save the ones you like into Ideas. | Yes |
| 2 | **Fridge raid** | Type what's in the kitchen ("rice, eggs, cheddar, frozen chicken") and get the biggest meal you can make from it. | Yes. A simpler version without it could match what you have against existing ideas and boosters, but couldn't invent dishes. |
| 3 | **Bulk-ify any recipe** | Paste any recipe and get it back bigger: boosters added, portions scaled up, anything on the Never list taken out. | Yes |
| 4 | **Fresh every Monday** | A weekly automatic job writes a new idea and features it at the top of the site. | Yes (a GitHub Action with the key stored as a repo secret) |

### Getting more out of saved links

| # | Idea | What it does | Claude API? |
| --- | --- | --- | --- |
| 5 | **Video to recipe card** ⭐ | Turns a saved YouTube, TikTok or recipe link into a card with ingredients and steps, and flags anything on the Never list. | Only for videos. Most recipe websites embed the recipe in a standard format the site can read for free. Videos need Claude to read the transcript. |
| 6 | **"Cook this next" shelf** | A short pinned queue of saved links you actually plan to make, separate from the full library. | No |

### Playful and visual

| # | Idea | What it does | Claude API? |
| --- | --- | --- | --- |
| 7 | **Meal slot machine** ⭐ | Three spinning sticker reels (a protein, a carb, a sauce). Pull the lever and get a combo with a total. | No |
| 8 | **Build-a-shake** ✅ | Drag ingredient stickers into a blender; a big counter climbs and it names your creation ("Chocolate peanut butter brick"). Burgers and bowls too, and what you make can be saved as a recipe. | No |
| 9 | **What 1,000 calories looks like** ✅ | In Learn: sticker piles for 300, 500 and 1,000 extra calories, and a game of dragging foods to the side that packs it in or the side that fills you up. | No |
| 10 | **Sticker book** | Mark a recipe "made it" and its sticker gets stuck into a scrapbook page. Collecting, not logging. | No |

### Building your tastes faster

| # | Idea | What it does | Claude API? |
| --- | --- | --- | --- |
| 11 | **Swipe quiz** ✅ | Swipe right or left on about 30 sticker cards to fill in Love and Never automatically. | No |
| 12 | **Thumbs on ideas** ✅ | 👍 or 👎 on any recipe, feeding your tastes over time. A 👎 asks why, and patterns turn into suggested tastes. | No |

### Practical

| # | Idea | What it does | Claude API? |
| --- | --- | --- | --- |
| 13 | **Grocery list** | Pick a few ideas for the week and get one combined shopping list grouped by aisle, ready to copy into Notes or Reminders. | No |
| 14 | **Eating-out cheat sheet** | The biggest orders at places like Chipotle, Chick-fil-A and Panera. | No |
| 15 | **Make ahead** ✅ | Freezer, fridge and kit labels on ideas, a filter, batch recipes with storage and reheating, and batch calorie totals. | No |
| 16 | **Prep-day planner** | Pick two or three make-ahead ideas and get one shopping list, a prep order and the total stocked. Would replace #13. | No |
| 17 | **Clean or dirty** ✅ | Every idea scored from Filthy to Clean with a reason, a slider in each recipe that swaps ingredients cleaner or dirtier, Feed me clean or dirty, and cleanest- or dirtiest-first sorting. | No |
| 18 | **Daily goals** ✅ | Set daily calories and macros; recipes show their share of your day. | No |
| 19 | **Portion size** ✅ | Make any recipe ½× to 2×, with ingredients, macros and share of day following. | No |
| 20 | **Build a day** ✅ | A sample day of meals at real times that adds up to your goals: shuffle, keep, swap and resize meals to get a feel for how much to eat. | No |
| 21 | **Learn** ✅ | How to bulk in nine lessons, with a calorie calculator, a kitchen that shows what you could eat right now, freezer cheat codes, common traps, a 12-week plan and sources. | No |

⭐ = top picks. ✅ = built. #1 is what the preferences are for and keeps the ideas growing. #5 makes saved links useful for cooking, not just bookmarking. #7 is the most fun, needs no setup and suits the stickers.

## Claude API

Ideas #1–5 need the Claude API so the site can write recipes by itself. Recipes Claude writes in a Claude Code session don't need it; that counts toward the Claude plan, not API credits.

### How it's charged

- Billed separately from any Claude.ai plan, through the Claude Console. You add a card and buy prepaid credits (the minimum top-up has been $5). Each request deducts what it used, and requests stop when credits run out.
- Auto-reload is optional and off by default. Set a **monthly spend limit** (e.g. $5) so it can never go past that.
- You pay per token, for the text sent and the text written back, including the model's thinking.

### Cost estimates

Per recipe, at about 3,000 tokens in and 3,000 out. That's a guess until some real ones have been cooked; the site shows what each one cost. Prices are per million tokens, in and out.

| Model | Price (in / out) | Per recipe | Recipes per $5 |
| --- | --- | --- | --- |
| Claude Opus 5.6 | $4 / $20 | ~7¢ | ~70 |
| Claude Sonnet 5.6 | $2 / $10 | ~3.5¢ | ~140 |
| Claude Haiku 5.5 | $0.10 / $0.50 | ~0.2¢ | ~2,800 |

Per month, counting new recipes (#1–3), video cards (#5) and the Monday recipe (#4):

| Usage | Roughly | Opus 5.6 | Sonnet 5.6 | Haiku 5.5 |
| --- | --- | --- | --- | --- |
| Light | 10 new recipes, 5 videos | ~$1.10 | ~55¢ | ~3¢ |
| Regular | 40 new recipes, 20 videos | ~$4.50 | ~$2.20 | ~11¢ |
| Heavy | 150 new recipes, 60 videos | ~$15 | ~$8 | ~38¢ |

Each "give me another one" counts as a new recipe. Expect **$1–5 a month**. The Console shows the real number after a week or two. Prices are from December 2026.

### Which model

Each request names its model, and you're billed at that model's rate. The plan:

1. **Defaults per feature:** Opus 5.6 for writing new recipes (#1–4), where the extra smarts show, and Haiku 5.5 for pulling recipes out of videos (#5), which is mostly transcription.
2. **A model picker** next to the Cook it up button (Opus / Sonnet / Haiku, with the rough cost per recipe beside each), so you can switch any time. ✅

### How the key is kept

Like the GitHub key, the Anthropic API key is pasted into the site once per browser and stored only in that browser. It never goes into the site's code or the repo. The Monday job (#4) would use a GitHub repo secret instead. Anyone with the key could spend the credits, which is the reason for the spend limit.
