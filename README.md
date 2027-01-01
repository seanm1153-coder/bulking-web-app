# Surplus

A home base for eating more on purpose: big meal ideas, calorie boosters, your food preferences, and a library of food links saved from around the internet. Everything is drawn as die-cut stickers.

## What's on the site

Eight screens, and a page for every recipe and lesson. The numbers put on weight: the more calories, the wider and heavier the type. Changes show up right away and save in the background, and most come with an **Undo**.

- **Ideas.** Thirty-one big meals (breakfasts, meals, shakes, snacks), each with a recipe. One big suggestion sits on top, with **Feed me another** to spin for a different one, from anything, the clean end or the dirty end of the scale below. Open one to stick boosters onto it and watch the total climb.
- **Cook me something.** Pick a kind of meal, a mood, a time limit, clean or dirty, or type what you have (or pick nothing), and Claude writes a brand-new recipe around your tastes and goals. It opens like any other recipe, slider and portions included. **Save to your ideas** keeps it with the rest; the last few you cooked stay in your browser until then. It needs [your own Claude API key](#the-claude-key).
- **Build.** Drag stickers into a blender, onto a burger or into a bowl. Milk pours, everything else tumbles in and floats, burger layers slot in wherever you drop them, and a big counter climbs while your creation gets a name. Drag things around or back out, or just tap to add and remove. Then blend or serve it for the full recipe, and **Save to your ideas** to keep it, drawn the way you built it. What you're building stays in your browser, so a reload doesn't lose it. No key needed to build, only to save.
- **Clean or dirty.** Every idea sits on a five-step scale from Filthy to Clean, with a line on why. It's a judgment call, like the calories, scored on protein per calorie, whole vs. processed food, added sugar, fiber and plants, and where the fat comes from. In each recipe, a slider makes it cleaner or dirtier: the ingredients and steps swap in place (changes highlighted) and the calories and protein follow. Sort Ideas cleanest or dirtiest first.
- **Daily goals.** Set your daily calories, protein, carbs and fat on the **Tastes** screen. Every recipe then shows what share of your day it covers.
- **Build a day.** A sample day of 3–6 meals at real times (from when you get up and go to bed), with portions picked so it adds up to your daily goals. It shows what each meal needs to average, a running total under each one, the whole day against your goals, and what stands out (like fat running high). **Shuffle** for another day, **Keep** meals first, **Swap** one, nudge portions, or lean cleaner or dirtier. It's for getting a feel for your goals, not tracking: the day is remembered in your browser only.
- **Portion size.** Make any recipe ½×, 1×, 1½× or 2×: the ingredient amounts, calories, macros and share of your day all follow. Recipes written as a batch (like the freezer burritos) count portions instead.
- **Make ahead.** Twenty ideas can be made in a batch: some freeze, some keep in the fridge, and some pack into dry kits. The **Make ahead** filter shows just those. Each one's recipe has the batch to make, how long it keeps, how to reheat it, what to add fresh, and the calories in the whole batch.
- **Boosters.** Ten easy add-ons (peanut butter, whole milk, olive oil, butter…) with what each one adds.
- **Learn.** How to bulk, in nine lessons: how a surplus works, your numbers, what to eat, eating enough, cheat codes for always having food ready, training, thirteen common traps, reading the scale, and a plan for the first 12 weeks. Lessons have things to play with: drag foods to the side they belong on, see what 300 extra calories looks like, or say what the scale is doing and hear what to change. Tick the traps that sound like you and they become a fix list. Claims from research link to the study, with all of them listed under **Where this comes from**.
- **Cheat codes.** In Learn, a kitchen to fill: drag in what you usually have and see the meals it makes in 12 minutes or less, and the one thing worth buying next. Then how to cook, bag, freeze and reheat five proteins, what's worth freezing, and shortcuts from the store. What's in your kitchen stays in your browser.
- **Your numbers.** In Learn, a calculator for your daily calories, protein and pace from your weight, height, age, sex and activity. One button makes them your daily goals. What you type stays in your browser; only the goals are saved. It's for adults, and a first guess rather than medical advice.
- **Tastes.** Foods you never want, foods you love, and notes. Ideas and boosters that mention anything on the Never list are hidden, and new recipes are written to follow all of it.
- **Swipe quiz.** About 30 food stickers to swipe right (love), left (never) or up (fine either way), then save in one go. Foods already in your tastes are skipped. Start it from **Tastes**.
- **Yes or No.** A No on any recipe hides it and asks why: quick reasons like *Too sweet* or *Too much work*, foods in it to add to Never, and an optional note. A Yes offers the foods in it as one-tap Love picks. When a pattern shows up across your ratings (the same reason twice, or a food in two ideas you turned down), **Tastes** suggests it as a Note, Never or Love.
- **Saved.** Videos, recipes and posts you've saved, with categories, notes, favorites and search. YouTube videos play in place; everything else opens in a new tab.

Calories and macros (protein, carbs, fat) are rough estimates from typical ingredient values, and a test checks they add up.

Ideas for what to build next are in [`ROADMAP.md`](ROADMAP.md).

## Preferences

[`public/data/preferences.json`](public/data/preferences.json) holds your tastes. Edit them on the **Tastes** screen (it saves the same way links do) or by hand. Each entry has a `kind` (`avoid`, `love` or `note`), a short `label`, and optionally a `detail` explaining it. `avoid` entries can list `terms`, the words that count as a match; otherwise the label is used. Matching is whole-word and catches plurals. `allow` lists phrases that are fine even though they contain a term, like `"lemon juice"` under Fruit. Thumbs on ideas are kept in the same file under `ratings`; a thumbs down can carry `reasons` and a `note`. Daily goals are under `goals` (`kcal`, `protein`, `carbs`, `fat`).

`src/data/ideas.test.ts` checks every idea and booster against the Never list, so a recipe that breaks a preference fails the build.

## Cook me something

There's no server: the site calls Claude straight from your browser, on request only. Each request sends your tastes, your goals, the titles of the ideas you already have and what you asked for.

Claude gives the protein, carbs and fat for each ingredient; the site adds them up and works out the calories, so the totals always match the ingredients. Before you see a recipe, the site checks every word of it against your Never list. If something is on it, or the recipe doesn't add up, Claude gets one more try, and you're told if that fails too.

Recipes you save go in [`public/data/recipes.json`](public/data/recipes.json) through the GitHub access key, like links do, so anyone can see them on the published site. **Remove** in the recipe takes one out again.

### The Claude key

Make an API key in the [Claude Console](https://platform.claude.com/keys/api-keys), add a few dollars of credit and set a monthly spend limit. It's billed separately from a Claude.ai plan. Paste the key when the site asks. It's stored in that browser's `localStorage` and sent only to `api.anthropic.com`; **Forget it** removes it from the browser.

Pick who writes the recipes next to the button. Claude Opus 5.6 is the default; Sonnet 5.6 and Haiku 5.5 cost less. The price beside each is a guess, and the real cost shows under each recipe. If a safety check on Opus or Sonnet declines a request, Anthropic's API passes it to another Claude model. Opus 5.6 needs a Console organization with 30-day data retention.

## The claude.ai copy

The same site also runs as a private claude.ai artifact. There it needs no keys: your data is kept in the artifact, and recipes are written with your own Claude account. It keeps its own copy of your tastes, ratings, goals, links and recipes, so a change there doesn't show on the GitHub site, or the other way around. Videos open in a new tab, new links need a name typed in, and there's no bookmarklet or share sheet.

`npm run build:artifact` builds it to `dist-artifact/`. Ask Claude Code to update the artifact with it.

## Saving links

Saved links live in [`public/data/links.json`](public/data/links.json) in this repo, and anyone can see them on the published site. The site writes to that file through the GitHub API using an access key you paste in once per browser. There are four ways to save:

1. **Paste** a link anywhere on the page (⌘V), or drag one onto it.
2. **+ Save a link** in the header.
3. **Bookmarklet** (desktop): open **Setup** and drag **+ Save to Surplus** to your bookmarks bar.
4. **iPhone share sheet**: make a Shortcut that opens `https://seanm1153-coder.github.io/bulking-web-app/?add=` plus the URL-encoded link. **Setup** on the site has the exact steps.

### The access key

Create a [fine-grained personal access token](https://github.com/settings/personal-access-tokens/new) with:

- **Repository access:** only `bulking-web-app`
- **Permissions:** Contents → Read and write

Paste it when the site asks. It's stored in that browser's `localStorage` and nowhere else.

### Titles and thumbnails

Every push to `main` runs [`scripts/enrich-links.mjs`](scripts/enrich-links.mjs) in the deploy workflow. For each new link it tries, in order: oEmbed (YouTube, TikTok, Vimeo), the page's Open Graph tags, and then [Microlink](https://microlink.io) for sites that block scripts (free, no key, 50 lookups a day). It also moves links from **Inbox** to a category when the title makes it obvious. It commits the result back, and the site picks it up a minute or so after saving.

## Run it

```sh
npm install
npm run dev        # http://localhost:5173/
npm test           # Vitest: recipes, link helpers, GitHub saving, the detail script
npm run lint       # oxlint
npm run build      # type-check and build to dist/
npm run build:artifact   # the claude.ai copy, to dist-artifact/
node scripts/enrich-links.mjs   # fetch details for links in links.json
```

## Deploy

[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) runs on every push to `main`: fetch link details, lint, test, build, and publish to GitHub Pages. Pull requests run the checks only. One-time setup in the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

The build uses relative paths (`base: './'`), so it works at any `https://<user>.github.io/<repo>/` URL. If the repo is renamed, update [`src/config.ts`](src/config.ts).

## Code layout

| Path | What it is |
| --- | --- |
| `src/App.tsx` | Picks the screen, holds what they share, the dialogs, and paste/drop/`?add=` handling. |
| `src/components/*View.tsx` | One file per screen: Ideas, Idea (the recipe), Cook, Build, Day, Boosters, Learn, Lesson, Tastes, Saved. |
| `src/components/` | The parts they use, plus the swipe quiz and the dialogs. |
| `src/styles.css` | Colors, type, buttons, header and footer. Each screen's own CSS is in `src/styles/`. |
| `src/lib/app.ts` | What every screen can reach: the data, `save`, `toast`, and opening the dialogs. |
| `src/lib/route.ts`, `useRoute.ts` | Screen addresses, the move between screens, and scroll position on Back. |
| `src/lib/browse.ts` | Filtering, sorting and picking ideas. |
| `src/lib/bulk.ts` | Turns calories into how heavy the type is. |
| `src/lib/host.ts` | Whether this is the GitHub site or the claude.ai copy. |
| `src/lib/pantry.ts`, `sample.ts` | Data and recipe writing in the claude.ai copy. |
| `src/stickers/shapes.ts` | Every sticker as simple shapes with named color roles. |
| `src/stickers/Sticker.tsx` | Draws a sticker: white die-cut border, then ink outlines. |
| `src/data/ideas.ts` | The meal ideas and boosters. Tested against your preferences. |
| `src/data/foods.ts` | Foods for the swipe quiz and the picks after a thumbs up or down. |
| `src/data/hints.ts` | Suggestions for your tastes from patterns in your thumbs. |
| `src/data/portion.ts` | Scales ingredient lines for a bigger or smaller portion. |
| `src/data/day.ts` | Build a day: meal times, and picking ideas and portions that add up to the goals. |
| `src/data/build.ts` | Build: everything on the three shelves, with amounts, numbers and steps. Tested against your preferences. |
| `src/lib/build.ts` | Build: totals, names, the color of a shake, and turning a build into a recipe. |
| `src/lib/tumble.ts`, `stack.ts`, `useCarry.ts` | How stickers fall and float, how burger layers stack, and carrying a sticker around. |
| `src/stickers/layers.ts`, `vessels.ts` | Burger layers seen from the side, and the blender, bowl and board. |
| `src/data/learn.ts` | Learn: every lesson, trap, myth and source. Tested against your preferences. |
| `src/lib/learn.ts`, `useLearned.ts` | Learn: the calorie math, what the scale means, and what's been read (kept in the browser). |
| `src/data/stash.ts`, `src/lib/stash.ts` | Cheat codes: the kitchen's foods and quick meals, the freezer guide, and what your kitchen makes. |
| `src/lib/links.ts` | Link types, categories, URL cleanup, YouTube and display helpers. |
| `src/lib/github.ts` | Reading and committing data files through the GitHub API. |
| `src/lib/useRepoFile.ts` | Loads and commits one data file; shares the access key. |
| `src/lib/cook.ts` | Cook me something: what Claude is asked, and turning its reply into a checked recipe. |
| `src/lib/claude.ts` | The Claude key, the models and prices, and the request itself. |
| `src/lib/recipes.ts` | Reading, adding and removing saved recipes. |
| `src/lib/useLinks.ts` | Saved links on top of `useRepoFile`. |
| `src/lib/preferences.ts` | Preference and rating types, and Never-list matching. |
| `scripts/enrich-links.mjs` | Fetches link titles and thumbnails in the deploy workflow. |
