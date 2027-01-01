# Surplus

A food ideas site for bulking: meal ideas, calorie boosters, the user's food preferences, and a library of saved links. Vite + React + TypeScript, published to GitHub Pages. `README.md` has the features, setup and code layout.

## Commands

- `npm run dev`: dev server at http://localhost:5173/
- `npm test`: Vitest (`src/**/*.test.ts` and `scripts/*.test.mjs`)
- `npm run lint`: oxlint
- `npm run build`: type-check and build to `dist/`
- `npm run build:artifact`: the claude.ai artifact copy, to `dist-artifact/`

Run `npm run lint && npm test && npm run build` before committing. CI runs the same.

## Food preferences come first

`public/data/preferences.json` is the user's food preferences: things to **avoid** (never include, in any form), things they **love**, and **notes**, plus `ratings` (thumbs up or down on ideas; a thumbs down can have `reasons` and a `note` saying why) and `goals` (daily `kcal`, `protein`, `carbs` and `fat`; any can be missing). The user edits it from the Tastes screen, the swipe quiz and the Yes or No on each recipe, so read the current file before writing anything.

- Read it before adding or changing any recipe, idea, booster, or meal suggestion, including suggestions made in chat.
- Never include anything an `avoid` entry covers: not as an ingredient, topping, garnish, flavor, or in a drawing. Its `detail` says what counts; its `terms` are what the site matches, and its `allow` lists phrases that are fine anyway (write them exactly that way, e.g. "lemon juice").
- Lean toward `love` entries and ideas rated `up`, steer away from what ideas rated `down` have in common and from the `reasons` and `note` given for them, and follow `notes`.
- When suggesting meals in chat, you can size them against `goals` ("about a third of your day").
- `src/data/ideas.test.ts` fails if any idea or booster mentions an avoided term. Never weaken that test or an `avoid` entry to make it pass. Change the recipe.
- Don't add, remove or edit preferences yourself unless the user asks.

## How it fits together

- Two builds come from this code. `IN_ARTIFACT` (declared in `src/lib/host.ts`, filled in by `vite.config.ts`) is true in the artifact copy, a private artifact called "Surplus" (find it with the artifact tools; don't put its link in this public repo). There, data is in the artifact's database (`src/lib/pantry.ts`: `links/<id>`, `tastes/<id>`, `ratings/<slug>`, `recipes/<slug>`, `settings/goals`) and recipes are written with the viewer's Claude account (`src/lib/sample.ts`). It can't reach GitHub, other sites' pictures or players, so guard those with `!IN_ARTIFACT`. Its data is separate from the JSON files: a change in one doesn't reach the other. To update it, build, then republish `index.html` and `assets/` to that artifact, removing the old `assets/` files; never reseed its database.
- The rest of this section is about the GitHub Pages build. There's no backend. The site's data is JSON in `public/data/` (`links.json`, `preferences.json`, `recipes.json`). With a GitHub access key (kept in `localStorage` as `surplus:github-token`) the site reads and commits those files through the GitHub API (`src/lib/github.ts`, `src/lib/useRepoFile.ts`). Without a key it reads the published copies.
- Screens are hash routes (`src/lib/route.ts`: `#ideas`, `#cook`, `#build`, `#day`, `#boosters`, `#learn`, `#tastes`, `#saved`, `#idea-<slug>` for a recipe and `#learn-<id>` for a lesson; letters, digits and hyphens only), one `*View.tsx` each. They share data, `save` and `toast` through `useApp()` (`src/lib/app.ts`). Shared CSS is in `src/styles.css`, each screen's own in `src/styles/`.
- Saves show at once and commit in the background, one at a time. The change functions passed to `useRepoFile` can run more than once, so they must be repeatable: make ids and dates outside them. Go through `save()` so a missing key, Undo and errors are handled.
- Cook me something (`src/components/CookView.tsx`, `src/lib/useCook.ts`) writes a new recipe with the Claude API, called straight from the browser with the user's own key, only when they press the button. `src/lib/cook.ts` builds the prompt from `preferences.json` and turns the reply into an `Idea`; `src/lib/cooking.ts` runs the write-check-retry loop for both builds; `src/lib/claude.ts` makes the request. The SDK is loaded only when it's used.
- Claude's reply is never trusted: `toRecipe` adds up the macros itself, checks all the text against the Never list and drops slider notches that don't work. A recipe with a problem goes back once, then fails with a message. Keep those checks when changing the prompt. Tests use a stand-in for the network, so they never call Claude or cost anything.
- Recipes the user keeps are in `recipes.json`, in the same shape as `IDEAS` plus `added`, and are shown before them. The last few cooked, kept or not, are in `localStorage` (`surplus:cooked`). `parseRecipes` skips entries it can't read. Don't add a test that fails on what's in `recipes.json`: it would block the deploy that publishes a save.
- The site hides ideas and boosters whose text matches an `avoid` preference (`src/lib/preferences.ts`), and ideas rated down.
- The swipe quiz, the "what did you love about it?" chips after a thumbs up and the Never picks in the No form all use the foods in `src/data/foods.ts`. A Never picked there gets that food's `terms`.
- The thumbs-down reasons are `REASONS` in `src/lib/preferences.ts`. `src/data/hints.ts` turns patterns across ratings into suggested Never, Love and note entries on the Tastes screen. The user adds them; nothing is added automatically.
- Build a day (`src/data/day.ts`, `src/components/DayView.tsx`) picks ideas from the visible ones (so Nevers and thumbs-down ideas never appear) and fits portions to `goals`. The built day lives in `localStorage` (`surplus:day`) only; it's for exploring, not tracking, so it's never committed.
- Build (`src/components/BuildView.tsx`) is dragging stickers into a shake, a burger or a bowl. Everything on its shelves is in `src/data/build.ts` and follows `preferences.json`; parts that match an `avoid` entry are hidden too. The shake and bowl run on `src/lib/tumble.ts` (circles inside straight edges, which nothing can get out of) in `TumbleStage`; the burger on `src/lib/stack.ts` in `StackStage`, with side-on drawings from `src/stickers/layers.ts`. `toRecipe` in `src/lib/build.ts` turns a build into an `Idea` with a `built-` slug, saved in `recipes.json` like a cooked one. Its `built` lists the parts, so draw ideas with `IdeaSticker`, not `Sticker`, and don't rename part ids. What's being built is in `localStorage` (`surplus:building`).
- Learn (`src/components/LearnView.tsx`, `LessonView.tsx`) is how to bulk. Every word is in `src/data/learn.ts`: lessons, traps, myths and `SOURCES`. Text takes `**bold**` and `[words](target)`, where the target is a source id or a screen like `#day`; the interactive parts are `{ tool }` blocks. The math is in `src/lib/learn.ts`. Lessons read, traps ticked and body stats are in `localStorage` (`surplus:learned`) only. Body stats must never be committed or sent anywhere; only the goals worked out from them are saved, when the user asks.
- The deploy workflow runs `scripts/enrich-links.mjs` to fill in `title`, `image`, `site` and `kind`, then commits the file back. The site never fetches link details itself.
- Stickers are shapes in `src/stickers/shapes.ts`, colored by named roles from `PALETTE`. Recolor a sticker by passing a `palette` override rather than copying its shapes.

## Rules

- Visual style is die-cut stickers on flat color: every screen is one flat ground, and stickers are the only things that look like objects (white border, thick ink outline, small shadow). Areas are divided by ink lines, not floating cards. Colors come from the tokens in `:root` in `src/styles.css`. Never use raw hex in components; sticker colors live in `PALETTE`.
- Type puts on weight. Calorie numbers get wider and heavier with calories: set `--bulk` (0 to 1, from `bulk()` in `src/lib/bulk.ts`) and use the `Kcal` component. Never foods are the opposite: thin, narrow and struck through. Keep that meaning; don't use very wide or very thin type as decoration.
- A colored area sets `data-ground` (`butter`, `tomato`, `cobalt`, `mint`, `pink`, `sky`, `lilac`), which also sets readable text and focus colors. Every idea in `src/data/ideas.ts` needs a `ground` its sticker stands out on.
- Desktop-first, but nothing should break on a phone. The save-link dialog in particular is used from the iPhone share sheet.
- New stickers go in `STICKERS` as a list of shapes in a 200×200 box. Keep them simple: a few flat shapes, ink outlines, no gradients.
- Calories and macros (`kcal`, `protein`, `carbs`, `fat`) in `src/data/ideas.ts` are rough estimates from typical ingredient values: tally them ingredient by ingredient. Keep the "rough estimates" note visible. They're for one portion, also on ideas written as a batch. Notches and boosters carry all four too. The tests check that 4 × protein + 4 × carbs + 9 × fat comes within 10% of the calories (12% for boosters, and a looser margin for notches); if it doesn't, a number is wrong, so fix the number rather than the test.
- Every idea has a `clean` score from 1 (Filthy) to 5 (Clean) and a one-line `why`. Score it on protein per calorie (6 g per 100 kcal or more is strong, under 4 is weak), whole vs. processed food, added sugar, fiber and plants, and where the fat comes from (olive oil, nuts and avocado vs. butter, cream, bacon and frying). Calories don't count. Compare with the existing scores so the scale stays consistent.
- `clean.cleaner` and `clean.dirtier` are the notches on the recipe's slider (see `Tweak` in `src/data/ideas.ts`): one to three each way, each landing strictly further along the scale, with a rough kcal and protein change per portion. Every idea below 5 needs at least one cleaner notch. A `swap` names a line exactly as it reads at that notch, after earlier notches; the tests check this. Notches follow `preferences.json` like everything else: creamy or cheesy pasta sauces go cleaner with blended cottage cheese, never Greek yogurt; Greek yogurt stands in for sour cream, mayo-based sauces and dips; and a dough goes cleaner as Greek yogurt dough (self-rising flour and Greek yogurt).
- Recipes can be scaled ½× to 2× (`src/data/portion.ts`), which rewrites the amounts in ingredient lines. Write amounts it can find: digits or fractions before the unit ("1 scoop whey", not "a scoop of whey"), "One"/"Two" only at the start of a line, and sizes hyphenated ("15-oz can", "12-inch") so they're left alone. `src/data/portion.test.ts` checks every line reads right at every portion.
- An idea's `ahead` says how to make it ahead (see `Ahead` in `src/data/ideas.ts`). Keep storage times conservative: cooked food 3–4 days in the fridge and at most 3 months frozen. Put anything that goes soggy or doesn't freeze well (avocado, sour cream, salsa, fried eggs, crunchy toppings) under `fresh`.
- Learn is health advice. A number or finding from research needs a source in `SOURCES` that you've read and that says it, described no more strongly than the source does. Keep the calculator closed to under-18s, and keep the notes on when to see a doctor. Food in it follows `preferences.json`, which `src/data/learn.test.ts` checks.
- Never commit an access key. Don't add code that sends the key anywhere except `api.github.com`.
- The Claude API key is kept in `localStorage` (`surplus:anthropic-key`) and goes only to `api.anthropic.com`. The same rule holds: never in the code, the repo, a log or anywhere else.
- `links.json`, `preferences.json` and `recipes.json` are user data. Changes to their shape must keep old entries loading.
