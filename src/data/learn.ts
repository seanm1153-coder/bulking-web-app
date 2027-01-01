import type { StickerName } from '../stickers/shapes'
import type { Ground } from './ideas'

// Everything on the Learn screen: the lessons, the traps, the true-or-false
// questions and where the facts come from. Text can have **bold** and
// [links](target), where a target is a source below or a screen (#boosters).
// It follows the Never list like the recipes do; learn.test.ts checks.

export const LESSON_IDS = ['surplus', 'numbers', 'food', 'appetite', 'cheats', 'training', 'traps', 'progress', 'plan'] as const
export type LessonId = (typeof LESSON_IDS)[number]

// The interactive parts, drawn by LessonView.tsx.
export type ToolId = 'numbers' | 'piles' | 'protein' | 'sorter' | 'gym' | 'traps' | 'chart' | 'scale' | 'phases' | 'stash' | 'proteins' | 'freezes'

export type Block = string | { list: string[] } | { tool: ToolId }

export interface Section {
  title: string
  body: Block[]
}

export interface Lesson {
  id: LessonId
  title: string
  blurb: string
  ground: Ground
  sticker: StickerName
  short: string[] // the lesson in a few lines
  sections: Section[]
}

export const LESSONS: Lesson[] = [
  {
    id: 'surplus',
    title: 'How bulking works',
    blurb: 'What a surplus is, how big it should be, and how fast to gain.',
    ground: 'butter',
    sticker: 'pancakes',
    short: [
      'Eat a bit more than you burn, every day, for months.',
      'Around 300 to 500 extra calories. More than that mostly adds fat.',
      'Gain 0.25 to 0.5% of your body weight a week.',
      'Lifting decides what the extra food turns into.',
    ],
    sections: [
      {
        title: 'Food is the building material',
        body: [
          'Your body burns a certain amount of energy a day just running you. Eat that much and your weight holds steady: that’s your **maintenance**. Eat more and you’re in a **surplus**, and the extra gets stored.',
          'Where it gets stored is the whole game. When lean young men were overfed for 100 days without lifting, they [gained two pounds of fat for every pound of lean mass](slater). Hard training is what tilts that toward muscle. So a bulk is two jobs at once: a steady surplus and lifting that gets harder, kept up long enough to show.',
        ],
      },
      {
        title: 'How much extra',
        body: [
          'Less than most people think. One review suggests starting [about 350 to 500 calories a day](slater) over maintenance. Another says [10 to 20% extra](iraki), and less than that once you’ve been lifting for years. Nobody has pinned down the perfect number, so treat it as a starting point and let the scale correct it.',
          { tool: 'piles' },
          'Going bigger doesn’t buy much muscle. In a study of [39 elite athletes](garthe), one group ate about 600 calories a day more than the other for 8 to 12 weeks. Both gained about the same lean mass. The bigger eaters’ body fat went up 15%, against 3% for the others. [A smaller trial in 2023](helms) comparing a 5% and a 15% surplus found much the same: faster weight gain was mostly fat.',
        ],
      },
      {
        title: 'How fast to gain',
        body: [
          'A good pace is [0.25 to 0.5% of your body weight a week](iraki). At 170 lb that’s roughly 0.4 to 0.9 lb a week, or 2 to 4 lb a month.',
          { list: [
            '**New to lifting:** aim for the top of that range. This is the fastest you’ll ever build.',
            '**A year or two in:** the middle.',
            '**Years in:** the bottom, or slower. There’s less new muscle to be had, so extra food has fewer good places to go.',
          ] },
          'It will feel slow. Across [111 studies of men](benito), a lifting program added about 3 lb of muscle on average. That’s one training block, not a lifetime limit, but it’s a good cure for expecting 20 lb by summer.',
        ],
      },
      {
        title: 'Why it sometimes doesn’t work',
        body: [
          'Eat more and your body often spends more. You fidget, pace and move around without noticing. When [16 people ate 1,000 extra calories a day](levine) for eight weeks, how much fat they gained varied tenfold, and most of that came down to everyday movement.',
          'So if a surplus on paper does nothing on the scale, you’re not broken. It just isn’t a surplus for you yet. Eat a little more and check again.',
        ],
      },
      {
        title: 'Do you need to bulk at all?',
        body: [
          'It suits you if you’re lean and want to be bigger, or if your lifts and your weight have both been stuck for a while.',
          'You may not need it yet if you’re new to lifting and carrying a fair bit of fat. People in that spot can [build muscle without a surplus](slater), even while losing weight. Eat around maintenance, get your protein, lift, and come back to this when progress slows.',
        ],
      },
    ],
  },
  {
    id: 'numbers',
    title: 'Your numbers',
    blurb: 'Work out your calories, protein and how fast to gain.',
    ground: 'sky',
    sticker: 'calculator',
    short: [],
    sections: [
      { title: 'About you', body: [{ tool: 'numbers' }] },
      {
        title: 'How the math works',
        body: [
          'It starts with the [Mifflin-St Jeor formula](mifflin), which estimates what you’d burn lying still all day from your weight, height, age and sex. Then it multiplies by how active you are, using [ranges from the UN’s food agency](fao). That’s your maintenance. The surplus on top is 8 to 15%, smaller the longer you’ve been lifting.',
          'Protein is set at 1.8 g per kilo of body weight, in the middle of the useful range. A quarter of the calories go to fat, and carbs get the rest.',
        ],
      },
      {
        title: 'It’s a first guess',
        body: [
          'This formula [lands within 10% more often than the others](frankenfield), but it can be well off for any one person, and picking how active you are is a guess on top of a guess. Being out by 200 or 300 calories is normal.',
          'There’s a better way if you have two weeks. Eat like you normally do and write it all down. Weigh yourself most mornings. If your weight holds, your average day **is** your maintenance. Add 300 and you’re bulking.',
        ],
      },
      {
        title: 'When to work it out again',
        body: [
          'Every 10 lb or so. A bigger body burns more, so the surplus that worked in month one quietly turns into maintenance by month four.',
          'Then turn it into food: [build a day](#day) adds up a full day of meals against your goals.',
        ],
      },
    ],
  },
  {
    id: 'food',
    title: 'What to eat',
    blurb: 'Protein, carbs, fat and fiber, and how clean it needs to be.',
    ground: 'pink',
    sticker: 'drumstick',
    short: [
      '0.7 to 1 g of protein per pound of body weight a day.',
      'Carbs are the fuel. Let them be the biggest share.',
      'Fat is the easiest place to find more calories.',
      'Mostly real cooking, with room for the fun stuff.',
    ],
    sections: [
      {
        title: 'Protein: enough, then stop',
        body: [
          'Pooling [49 studies and 1,863 people](morton), extra protein helped build muscle up to about 1.6 g per kilo of body weight a day (0.7 g per pound). Past that, more didn’t add more. Going up to [2.2 g per kilo](iraki), or 1 g per pound, is a sensible margin.',
          'Above that it’s mostly just filling, and you need the room for everything else. It [didn’t harm kidney function in healthy adults](devries) across 28 trials. If you have kidney disease, talk to your doctor before eating more.',
          'Spread it over three to six meals. The window after a workout [matters far less](timing) than getting your total for the day.',
          { tool: 'protein' },
        ],
      },
      {
        title: 'Carbs: what hard sets run on',
        body: [
          'Aim for at least [3 to 5 g per kilo](iraki) a day, around 1.5 to 2.3 g per pound. Rice, pasta, oats, potatoes, bread and tortillas do the job, and they’re easy to eat a lot of.',
          'If your sessions feel flat, this is the first thing to look at. A bowl of rice or oats an hour or two before lifting is a cheap upgrade.',
        ],
      },
      {
        title: 'Fat: small and mighty',
        body: [
          'A gram of fat has 9 calories. Protein and carbs have 4. That makes it the simplest way to add food without adding much to chew. [0.5 to 1.5 g per kilo](iraki) is a good range, or about a quarter to a third of your calories.',
          'Get plenty of it from olive oil, nuts, peanut butter, avocado and fish. Butter, cheese and bacon are welcome too, but they’re high in saturated fat, and [the usual advice](aha) is to keep that under 10% of your calories. On 2,600 calories that’s about 29 g a day.',
        ],
      },
      {
        title: 'Fiber: don’t forget it, don’t overdo it',
        body: [
          'The target is [14 g for every 1,000 calories](fiber), so roughly 35 g a day on a bulk. Beans, oats, potatoes with the skin on, whole-grain bread, vegetables and nuts get you there.',
          'It’s also very filling. If you’re struggling to finish your food, move some of the vegetables to the end of the meal instead of the start.',
        ],
      },
      {
        title: 'Clean or dirty?',
        body: [
          'When people were given all the [ultra-processed food](hall) they wanted, they ate about 500 calories a day more than when it was all unprocessed, and gained 2 lb in two weeks. If you can’t eat enough, a bit of that is a useful tool. As your whole diet, it’s a quick way to gain too fast and miss the fiber and vitamins.',
          'A rule of thumb that holds up: about four fifths real cooking, one fifth whatever you like. Every [recipe here](#ideas) has a slider to make it cleaner or dirtier.',
        ],
      },
    ],
  },
  {
    id: 'appetite',
    title: 'Eating enough',
    blurb: 'How to get it all in when you’re not hungry.',
    ground: 'lilac',
    sticker: 'shake',
    short: [
      'Drink some of it.',
      'Add fat to food you already eat.',
      'Eat by the clock, not by hunger.',
      'Make the lazy option a big one.',
    ],
    sections: [
      {
        title: 'Pick food that packs it in',
        body: [
          'People tend to eat about [the same amount of food whatever’s in it](density). That was the finding across 38 trials: swap in food with more calories per bite and people simply take in more, without eating a bigger plate. When you’re full all the time, that’s the lever to pull.',
          { tool: 'sorter' },
          'The filling side isn’t the bad side. You want vegetables, beans and lean meat on the plate. Just don’t build the whole meal out of them.',
        ],
      },
      {
        title: 'Drink some of it',
        body: [
          'Liquid calories [generally fill you up less](liquid) than solid ones, though [the evidence is mixed](liquid2). Either way, a shake takes two minutes when a plate would take twenty.',
          'Two cups of whole milk, half a cup of oats, two spoons of peanut butter and a scoop of whey is about 760 calories and 50 g of protein. Have it after a meal or between meals, so it adds to dinner instead of replacing it. You can [build your own](#build) and see what it comes to.',
        ],
      },
      {
        title: 'Hide it in what you already eat',
        body: [
          'The easiest calories are the ones you don’t notice.',
          { list: [
            'A tablespoon of olive oil over rice or pasta: **120**',
            'Two tablespoons of peanut butter in your oats: **190**',
            'Whole milk instead of water in anything: **150 a cup**',
            'A slice of cheddar on whatever’s in front of you: **115**',
            'Half an avocado on the side: **120**',
          ] },
          'Pick three and that’s most of your surplus, with no extra meals. There are more on [Boosters](#boosters).',
        ],
      },
      {
        title: 'Eat by the clock',
        body: [
          'Hunger is a bad guide on a bulk. By the time you feel like eating, you’ve missed your chance to fit it in. Set times and treat them like appointments: three meals and two snacks is easier on your stomach than two huge meals.',
          'Breakfast is the one to win. Get 600 or 700 calories in early and the rest of the day is easy. Skip it and you’re chasing the number at 10 pm.',
        ],
      },
      {
        title: 'Small tricks that add up',
        body: [
          { list: [
            '**Don’t dawdle.** People [eat less when they eat slowly](rate). Same food, a bit quicker, is an easy win. Still chew.',
            '**Protein and carbs first,** vegetables after.',
            '**Go easy on water right before you eat.** Drink with the meal and after it.',
            '**Season it properly.** Bland food is hard to finish. Hot sauce, garlic, salt and acid keep you going.',
            '**Cook once, eat four times.** Bulks fail on the nights there’s nothing in the fridge. [Cheat codes](#learn-cheats) is all about those nights.',
            '**Keep a floor.** On a bad day, have a shake and a peanut butter sandwich and call it saved.',
          ] },
        ],
      },
      {
        title: 'If your stomach complains',
        body: [
          'Don’t jump from 2,000 calories to 3,000 overnight. Go up by 200 or 300, stay there a week, then go again. If milk is the problem, try lactose-free. If it’s bloating, check whether you added a lot of fiber at once.',
          'Pain, vomiting, or trouble that doesn’t settle in a couple of weeks is one for a doctor.',
        ],
      },
    ],
  },
  {
    id: 'cheats',
    title: 'Cheat codes',
    blurb: 'How to always have food ready: a stocked freezer, five-minute meals and a lot of lazy shortcuts.',
    ground: 'tomato',
    sticker: 'fridge',
    short: [],
    sections: [
      {
        title: 'What could you eat right now?',
        body: [
          'If the hard part is having food around, you don’t need more willpower or better recipes. You need a kitchen where the lazy choice is already a big meal. Put in what you’ve usually got and see what it makes.',
          { tool: 'stash' },
          'You don’t need all of it. The same few things turn up in most of these meals, so buy those first and never run out of them.',
        ],
      },
      {
        title: 'Keep cooked protein in the freezer',
        body: [
          'Protein is the slow part of dinner. Rice, bread and cheese take care of themselves, but nobody wants to brown beef at 9 pm. So do it once, when you feel like it, and freeze it in bags.',
          { tool: 'proteins' },
          'You don’t have to give up a Sunday for this. **Cook one protein a week, and cook a lot of it.** Eat some that night and freeze the rest. In a month there are four kinds in there, and you never did any meal prep.',
        ],
      },
      {
        title: 'Freeze it so you’ll actually use it',
        body: [
          { list: [
            '**One bag, one meal.** Freeze [meal-size portions](freezemeat). A 3 lb brick of beef is no help on a Tuesday.',
            '**Freeze it flat.** Press the air out and lay the bag down. A thin sheet freezes fast, thaws fast and files like a book.',
            '**Get it cold quickly.** Cooked food goes in the fridge or freezer [within two hours](cold), or one if it’s over 90°F out. Small, shallow portions can go in the fridge while they’re still hot.',
            '**Write what it is and when.** Meat leftovers are at their best for [two or three months](keeps). After that they’re [still safe](thaw), just not as good.',
            '**Heat it from frozen.** Most cooked food [doesn’t need thawing first](thaw). Tip it into a bowl with a splash of water, cover it, stir halfway, and get it [to 165°F](cold), steaming all the way through.',
            '**Or move tomorrow’s bag tonight.** It takes about a day in the fridge. Never thaw it on the counter.',
            '**Eat what you don’t freeze.** Cooked meat keeps for [three or four days](keeps) in the fridge.',
          ] },
          '**Rice has stricter rules.** The [UK’s food agency](rice) says to chill it within an hour, eat fridge rice within a day, and reheat it only once. So freeze your own the same hour and thaw it in the fridge. Or buy the pouches and skip all that.',
        ],
      },
      {
        title: 'What’s worth freezing',
        body: [
          { tool: 'freezes' },
          'With most of the bad ones the trouble is [texture, not safety](nofreeze). Plain rice goes a bit soft too, but you won’t notice under chili. For whole meals that freeze well, make [beef and bean burritos](#idea-beef-bean-burritos), a [tray of ziti](#idea-baked-ziti) or a [pot of chili](#idea-beef-chili).',
        ],
      },
      {
        title: 'Cook less often',
        body: [
          { list: [
            '**Double it every time.** Twice as much beef isn’t twice the work. Bag up the second half before you sit down, or you’ll eat it.',
            '**Season it plain and change the sauce.** The same chicken is buffalo on Monday, gochujang on Wednesday and creamy pasta on Friday. You won’t get sick of it, and people [eat more when there’s variety](variety).',
            '**Cook at second-to-last.** When you take out the second-to-last bag of something, that’s what you cook this week. The freezer never hits empty.',
            '**Let the oven do it.** Two pans of chicken or meatballs is ten minutes of work and half an hour on the couch.',
            '**Dice six onions at once.** They [freeze raw](onions), and then dinner starts with the annoying part done.',
            '**Bag up shakes.** Oats and protein powder for five shakes in five bags. In the morning it’s one bag, milk and peanut butter.',
            '**Order two dinners.** If you’re getting takeout anyway, get tomorrow’s as well. It’s the laziest meal prep there is.',
          ] },
        ],
      },
      {
        title: 'Let the store do it',
        body: [
          'It costs more than doing it yourself and less than ordering in. Use it on any week you didn’t cook.',
          { list: [
            '**Rotisserie chicken.** Pull all the meat off while it’s warm. Eat half, freeze half.',
            '**Frozen meatballs and ready-cooked bacon.** Somebody already did the greasy part.',
            '**Microwave rice and canned beans.** That’s a burrito bowl with no pans.',
            '**Chopped onions and peppers from the freezer aisle.** No knife, no board.',
            '**Frozen pizza, upgraded.** Put a bag of your chicken and two handfuls of cheese on before it goes in. That adds about 480 calories and 49 g of protein.',
          ] },
        ],
      },
      {
        title: 'Make it hard not to eat',
        body: [
          'Nearly all the research on how much people eat is about eating less. Read it backwards and it’s a list of cheats.',
          { list: [
            '**Keep it in reach.** People [eat less of a food that’s put farther away](near), though the evidence isn’t strong. So leave the nuts on your desk and the peanut butter out on the counter.',
            '**Use the big bowl.** In [58 studies](portion) people ate more when the portion, the pack or the dish was bigger.',
            '**Eat with people.** They [eat more with friends](social) than alone.',
            '**Put something on.** People tend to [eat more when they’re distracted](distract). For once, dinner in front of the TV is a good idea.',
            '**Decide before you’re hungry.** “If I get home after eight, I have a freezer burrito.” Plans worded like that have [helped people add healthy food](ifthen) to their diets.',
            '**Hide some where you get stuck.** Nuts, jerky and protein bars last for weeks in a desk, a gym bag or a car. Keep anything with chocolate out of a hot one.',
          ] },
        ],
      },
      {
        title: 'If you only do one thing',
        body: [
          'This week, buy bread, milk, oats, peanut butter and protein powder. That’s three big meals with no cooking, and a bad day is covered.',
          'Then the next time you cook ground beef or chicken, cook 3 lb and freeze it in bags. That’s the whole trick. Everything else here is a bonus.',
        ],
      },
    ],
  },
  {
    id: 'training',
    title: 'Turn it into muscle',
    blurb: 'Lifting, sleep, cardio and the few supplements worth it.',
    ground: 'cobalt',
    sticker: 'dumbbell',
    short: [
      'Lift three or four days a week.',
      'Work up to 10 to 20 hard sets a week for each muscle.',
      'Add a rep or a little weight whenever you can.',
      'Sleep seven hours or more.',
    ],
    sections: [
      {
        title: 'Give the food a job',
        body: [
          'Muscle grows because you asked it to do something it couldn’t quite do before. Keep asking for the same thing and it has no reason to grow, however much you eat.',
          'So write your lifts down. If you did 8 reps last week, try for 9. When you reach the top of your rep range on every set, add the smallest weight you can and start again. If this month’s log looks like last month’s, the surplus is going to fat.',
        ],
      },
      {
        title: 'How much, how hard, how often',
        body: [
          { list: [
            '**How much:** more sets build more, up to a point. [Ten or more a week for each muscle](volume) tends to beat fewer, and [12 to 20](volume2) is a good range once you’re trained. New lifters can start with six to ten.',
            '**How hard:** finish most sets with one to three good reps left in you. [Closer to failure grows more](failure), but it also tires you out, so save true failure for the last set of something safe.',
            '**How many reps:** 6 to 15 is a practical range for most lifts.',
            '**How often:** [it doesn’t matter much](frequency) once your weekly sets are the same. Hitting each muscle twice a week is an easy way to fit them in.',
          ] },
        ],
      },
      {
        title: 'If you don’t have a plan',
        body: [
          'Here’s a simple one. Three days a week with a day off between, swapping A and B each time. Three sets of each, 6 to 12 reps. Add a set here and there once it feels easy to recover from.',
          { tool: 'gym' },
          'If a lift is new to you, start light and get someone who knows it to watch. Any sensible program you’ll stick to beats a perfect one you won’t.',
        ],
      },
      {
        title: 'Sleep is part of the program',
        body: [
          'Adults need [seven hours or more](sleep) a night. After [one night with no sleep at all](lamon), 13 healthy adults built muscle protein 18% more slowly the next day. That’s an extreme case, but short nights also mean worse sessions and a worse appetite for real food.',
          'Fix this before you buy anything.',
        ],
      },
      {
        title: 'Keep some cardio',
        body: [
          'It won’t eat your gains. Across [43 studies](cardio), people who did cardio as well as lifting gained just as much muscle and strength as people who only lifted. Explosive power dipped a little, mostly when both were done in the same session.',
          'The general advice for adults is [150 minutes of moderate activity a week](cdc), and brisk walking counts. It’s good for your heart and often for your appetite. Eat back what you burn.',
        ],
      },
      {
        title: 'Supplements, honestly',
        body: [
          { list: [
            '**Creatine** is the one worth buying. [3 to 5 g a day](creatine), any time, no loading needed. Your weight may go up a few pounds from water. It hasn’t harmed healthy kidneys at that dose.',
            '**Protein powder** is just food. It’s handy when you’re short, and not magic.',
            '**Caffeine** helps some people train harder. Have it early enough that it doesn’t cost you sleep.',
            '**Mass gainer** is mostly sugar and whey. A homemade shake is cheaper and tastes better.',
            '**Everything else** can wait until the basics are boring.',
          ] },
        ],
      },
      {
        title: 'Go easy on the drinks',
        body: [
          'In a small study, [about 12 drinks after training](parr) cut muscle building by 24%, even with protein alongside. One beer isn’t twelve. But a big night costs you the session you just did and usually the next day’s eating too.',
        ],
      },
    ],
  },
  {
    id: 'traps',
    title: 'Traps and mistakes',
    blurb: 'Thirteen ways bulks go wrong, and what to do about each.',
    ground: 'lilac',
    sticker: 'mousetrap',
    short: [],
    sections: [{ title: '', body: [{ tool: 'traps' }] }],
  },
  {
    id: 'progress',
    title: 'Is it working?',
    blurb: 'Reading the scale without letting it mess with you.',
    ground: 'mint',
    sticker: 'scale',
    short: [
      'Weigh in most mornings. Only the weekly average counts.',
      'Ignore the first two weeks.',
      'Then judge two weeks at a time, and change one thing.',
      'Lifts going up is the other half of the answer.',
    ],
    sections: [
      {
        title: 'One weigh-in means nothing',
        body: [
          'Your weight moves a pound or three a day from water, salt, and whatever’s still in your stomach. It also [creeps up over weekends and falls again in the week](weekends). Real gain is about a tenth of a pound a day, so you’ll never see it in one morning.',
          'Weigh yourself after the bathroom and before breakfast, at least four mornings a week. Average them. Compare this week’s average with last week’s, and ignore everything else.',
          { tool: 'chart' },
        ],
      },
      {
        title: 'The first two weeks lie',
        body: [
          'Start eating more and you can jump 2 to 5 lb almost at once. It’s mostly more food in your gut and more carbs stored in your muscles, which hold water. Creatine adds a bit too. Very little of it is fat, and it won’t keep going at that speed.',
          'Start counting from week three.',
        ],
      },
      {
        title: 'What’s yours doing?',
        body: ['Think about the last two weeks, by weekly average, and pick what fits.', { tool: 'scale' }],
      },
      {
        title: 'Look past the scale',
        body: [
          { list: [
            '**Your log.** Are most lifts up on last month? This is the best sign there is.',
            '**Your waist.** Measure at the belly button every two weeks. A slow rise is normal. If it’s growing faster than your lifts, ease off.',
            '**Photos.** Same light, same spot, once a month. You won’t see it day to day.',
            '**Your clothes.** Tight in the shoulders and thighs is the good kind of tight.',
          ] },
        ],
      },
      {
        title: 'If the scale gets to you',
        body: [
          'You can bulk without it. Go by your lifts, a tape measure and how your clothes fit. If weighing or counting starts running your day, or food starts to feel like something to control, stop and talk to someone you trust or a doctor. No amount of muscle is worth that.',
        ],
      },
    ],
  },
  {
    id: 'plan',
    title: 'Your first 12 weeks',
    blurb: 'What to do and when, and how to know when to stop.',
    ground: 'butter',
    sticker: 'calendar',
    short: [
      'A few days to set up, then twelve weeks of the same thing.',
      'Change one thing at a time, every two weeks at most.',
      'If it’s going well at twelve weeks, keep going.',
      'Finish by holding your weight, not by crash dieting.',
    ],
    sections: [
      { title: 'Week by week', body: [{ tool: 'phases' }] },
      {
        title: 'What a good twelve weeks looks like',
        body: [
          'At 170 lb, the scale is up something like 5 to 10 lb. Some of that is water and some is fat, and that’s fine: nobody builds only muscle. Nearly every lift is up. You have five or six meals you can make without thinking, and eating more has stopped feeling like a project.',
        ],
      },
      {
        title: 'When to stop',
        body: [
          'Most bulks run three to six months, sometimes longer. It’s time to wrap up when:',
          { list: [
            'You’re at the weight you were after.',
            'Your waist is growing faster than your lifts, two checks in a row.',
            'You’re sick of eating. Two weeks at maintenance often fixes that without ending the bulk.',
            'Life is about to get in the way. Better to hold on purpose than drift.',
          ] },
        ],
      },
      {
        title: 'How to finish',
        body: [
          'Drop back to maintenance and stay there for at least a month. You’ll lose a few pounds of water and food in the first week. That isn’t your muscle leaving.',
          'Keep lifting. Holding on to muscle takes much less work than building it: young adults [kept theirs on a third of the training](bickel) for 32 weeks. Stop altogether and you do lose it.',
          'If you want to get leaner afterwards, go slowly, keep your protein up and keep lifting heavy. Or don’t. Holding at your new weight is a perfectly good place to end up.',
        ],
      },
    ],
  },
]

// ---------- Traps ----------

export type TrapKind = 'food' | 'scale' | 'gym' | 'head'

export const TRAP_KINDS: { id: TrapKind; title: string }[] = [
  { id: 'food', title: 'With food' },
  { id: 'scale', title: 'With the scale' },
  { id: 'gym', title: 'In the gym' },
  { id: 'head', title: 'In your head' },
]

export interface Trap {
  id: string
  kind: TrapKind
  title: string
  why: string
  fix: string
  short: string // for the fix list
}

export const TRAPS: Trap[] = [
  {
    id: 'everything', kind: 'food', title: 'Eating everything in sight',
    why: 'It feels like commitment. But your body can only build so much muscle in a week, and food past that point is stored as fat. In [one study](garthe), eating 600 calories a day more bought no extra lean mass and five times the rise in body fat.',
    fix: 'Keep the surplus to 300 to 500. If you’re gaining more than about 0.5% a week after the first two weeks, take 200 off.',
    short: 'Hold the surplus to 300 to 500 calories.',
  },
  {
    id: 'guessing', kind: 'food', title: '“I eat loads”',
    why: 'Everyone remembers the big days. People are [bad at judging what they eat](report), and worse at judging how much they’ve changed it. Usually there’s one huge dinner and two skipped meals behind it.',
    fix: 'Write down everything for one ordinary week, weekend included. You only have to do it once to know your real number.',
    short: 'Write down one full week of eating.',
  },
  {
    id: 'weekends', kind: 'food', title: 'Bulking only on good days',
    why: 'Five days 400 over and two days 1,000 under comes out to nothing. Busy days, travel and hungover Sundays quietly cancel the week.',
    fix: 'Have [a fallback that needs no cooking](#learn-cheats): a shake, a freezer burrito, peanut butter toast. A decent bad day beats a perfect good one.',
    short: 'Keep a no-cook fallback ready for bad days.',
  },
  {
    id: 'empty', kind: 'food', title: 'Nothing ready to eat',
    why: 'It’s 8 pm, you’re hungry, and all you’ve got is raw chicken and good intentions. So dinner is cereal, or nothing. It isn’t laziness. There was just no easy option.',
    fix: 'Keep cooked protein in the freezer and the makings of one five-minute meal. [Cheat codes](#learn-cheats) has the whole setup.',
    short: 'Keep cooked protein in the freezer.',
  },
  {
    id: 'too-clean', kind: 'food', title: 'All chicken and broccoli',
    why: 'It’s healthy, and it’s nearly impossible to bulk on. Lean meat and vegetables fill you up long before you’ve eaten enough.',
    fix: 'Keep them, and add the dense stuff: rice, oil, cheese, avocado, nuts, whole milk.',
    short: 'Add oil, cheese, rice or avocado to every lean meal.',
  },
  {
    id: 'one-weigh-in', kind: 'scale', title: 'Believing one weigh-in',
    why: 'A salty dinner can put 2 lb on you by morning. Cut your food because of it and you’ve ended a bulk that was working.',
    fix: 'Average the week. Compare averages. Never change anything over a single number.',
    short: 'Only ever compare weekly averages.',
  },
  {
    id: 'first-week', kind: 'scale', title: 'Panicking in week one',
    why: 'Up 4 lb in six days looks like disaster. It’s mostly food and water. People see it, decide bulking makes them fat, and quit before it’s begun.',
    fix: 'Expect the jump. Start judging from week three.',
    short: 'Don’t judge the scale before week three.',
  },
  {
    id: 'no-adjust', kind: 'scale', title: 'Never changing the plan',
    why: 'You worked out a number once and stuck to it. But you weigh more now and burn more, so the scale has been flat for a month.',
    fix: 'Check every two weeks. Flat? Add 200 calories a day and look again in another two.',
    short: 'If two weeks are flat, add 200 calories a day.',
  },
  {
    id: 'same-weights', kind: 'gym', title: 'Eating more, lifting the same',
    why: 'The surplus only becomes muscle if training asks for it. Same weights, same reps, same result, with a bigger belt.',
    fix: 'Keep a log and beat something in it every session, even by one rep.',
    short: 'Log every session and beat one thing in it.',
  },
  {
    id: 'hopping', kind: 'gym', title: 'A new program every two weeks',
    why: 'Each change resets you to learning the lifts. You feel busy and sore, and never find out whether anything worked.',
    fix: 'Pick one sensible plan and run it for the whole twelve weeks.',
    short: 'Stay on one program for twelve weeks.',
  },
  {
    id: 'no-cardio', kind: 'gym', title: 'Quitting cardio to save gains',
    why: 'Cardio [doesn’t cost you muscle](cardio) at normal amounts. Dropping it costs you fitness, and often your appetite.',
    fix: 'Keep two or three easy sessions or a daily walk, and eat back what you burn.',
    short: 'Keep a daily walk or two easy sessions a week.',
  },
  {
    id: 'ping-pong', kind: 'head', title: 'Cutting the moment you look soft',
    why: 'Four weeks up, three weeks down, and a year later you weigh the same. You never stay anywhere long enough to build.',
    fix: 'Decide on an end date before you start, at least twelve weeks out. Until then, a bit of softness is the plan working.',
    short: 'Set an end date and don’t cut before it.',
  },
  {
    id: 'comparing', kind: 'head', title: 'Expecting year three in month three',
    why: 'The people online have been at it for years, picked the best light, and some of them are on drugs. Your 3 lb of new muscle looks like nothing next to that. It’s about [what a good program gives you](benito).',
    fix: 'Compare yourself with your own log and your own photos from last month.',
    short: 'Compare with last month’s you, nobody else.',
  },
]

// ---------- True or false ----------

export interface Myth {
  says: string
  answer: boolean
  because: string
}

export const MYTHS: Myth[] = [
  { says: 'A bigger surplus builds more muscle.', answer: false, because: 'Past a few hundred calories a day it’s [mostly extra fat](helms). Your body can only build so fast.' },
  { says: 'You can gain 2 lb overnight without gaining any fat.', answer: true, because: 'Water, salt and dinner. To gain 2 lb of fat you’d need to eat about 7,000 calories over what you burn.' },
  { says: 'You have to get protein in within 30 minutes of lifting.', answer: false, because: 'Once your daily total is there, [timing makes little difference](timing). Eat when you’re hungry.' },
  { says: 'Cardio kills your gains.', answer: false, because: 'In [43 studies](cardio), lifters who also did cardio gained just as much muscle.' },
  { says: 'Creatine can make the scale go up without any new muscle.', answer: true, because: 'It draws [some water into your muscles](creatine), often a few pounds if you start with big doses. That’s normal.' },
  { says: 'Every set should go until you can’t move the weight.', answer: false, because: '[Close to failure](failure) is where growth is. Stopping a rep or two short gets you most of it and leaves you fit for the next set.' },
  { says: 'A new lifter can build muscle without gaining weight.', answer: true, because: 'It’s [most likely](slater) if you’re new and have some body fat to draw on. Leaner and more trained, you’ll need the surplus.' },
  { says: 'The more protein, the more muscle.', answer: false, because: 'It [levels off](morton) around 1.6 g per kilo of body weight a day, or 0.7 g per pound.' },
]

// ---------- Before you start ----------

export const DOCTOR: string[] = [
  'You’ve lost weight without trying, or can’t gain however much you eat.',
  'You have diabetes, high blood pressure, or heart, kidney or gut problems.',
  'You take medicine that affects your appetite or blood sugar.',
  'You’ve had an eating disorder, or counting food makes you anxious.',
  'You’re pregnant, breastfeeding, or under 18.',
]

// The whole thing, for anyone who reads nothing else.
export const BASICS: { text: string; lesson: LessonId }[] = [
  { text: 'Eat 300 to 500 calories a day more than you burn.', lesson: 'surplus' },
  { text: 'Get 0.7 to 1 g of protein per pound of body weight.', lesson: 'food' },
  { text: 'Keep cooked food in the freezer, so there’s always something.', lesson: 'cheats' },
  { text: 'Lift three or four days a week, and keep beating your log.', lesson: 'training' },
  { text: 'Sleep seven hours or more.', lesson: 'training' },
  { text: 'Weigh in most mornings, average the week, adjust every two.', lesson: 'progress' },
]

// ---------- The parts the tools show ----------

// Boosters that add up to about this much, by id.
export const PILES: { kcal: number; says: string; piles: string[][] }[] = [
  { kcal: 300, says: 'A good place to start. Any one of these, on top of a normal day.', piles: [['milk', 'milk'], ['pb', 'cheese'], ['oil', 'butter', 'honey']] },
  { kcal: 500, says: 'As much as most people need. Any one of these a day.', piles: [['nuts', 'granola'], ['pb', 'milk', 'milk'], ['avocado', 'oil', 'milk']] },
  { kcal: 1000, says: 'More than you can turn into muscle. This is how bulks get out of hand.', piles: [['granola', 'avocado', 'nuts', 'pb', 'butter'], ['pb', 'pb', 'milk', 'milk', 'nuts', 'cheese']] },
]

// Grams of protein in one of each, cooked where it matters.
export const PROTEIN_FOODS: { name: string; one: string; many: string; each: number; step: number; sticker: StickerName }[] = [
  { name: 'chicken breast', one: 'oz', many: 'oz', each: 8.8, step: 0.5, sticker: 'drumstick' },
  { name: 'lean ground beef', one: 'oz', many: 'oz', each: 7.4, step: 0.5, sticker: 'beef' },
  { name: 'eggs', one: '', many: '', each: 6.3, step: 1, sticker: 'egg' },
  { name: 'cottage cheese', one: 'cup', many: 'cups', each: 25, step: 0.25, sticker: 'dollop' },
  { name: 'whey', one: 'scoop', many: 'scoops', each: 24, step: 0.5, sticker: 'tub' },
  { name: 'whole milk', one: 'cup', many: 'cups', each: 8, step: 0.5, sticker: 'milk' },
]

// For the sorting game, in kcal per 100 g as eaten.
export interface SortFood { id: string; name: string; kcal: number; dense: boolean; sticker: StickerName; because: string }
export const SORT_FOODS: SortFood[] = [
  { id: 'nuts', name: 'Mixed nuts', kcal: 607, dense: true, sticker: 'nuts', because: 'A small handful is around 200 calories.' },
  { id: 'mushroom', name: 'Mushrooms', kcal: 22, dense: false, sticker: 'mushroom', because: 'Mostly water. Fry them in butter and it’s another story.' },
  { id: 'oil', name: 'Olive oil', kcal: 884, dense: true, sticker: 'oil', because: 'Nothing packs in more. A spoonful is 120.' },
  { id: 'pb', name: 'Peanut butter', kcal: 590, dense: true, sticker: 'pbJar', because: 'Two spoons is 190, and they’re gone in a bite.' },
  { id: 'chicken', name: 'Chicken breast', kcal: 165, dense: false, sticker: 'drumstick', because: 'Great protein, but it fills you up fast.' },
  { id: 'cheese', name: 'Cheddar', kcal: 403, dense: true, sticker: 'cheese', because: 'Melts into anything without adding bulk.' },
  { id: 'beans', name: 'Black beans', kcal: 132, dense: false, sticker: 'beans', because: 'All that fiber is good for you and very filling.' },
  { id: 'tomato', name: 'Tomatoes', kcal: 18, dense: false, sticker: 'tomato', because: 'You’d need about 5 lb of them to reach 400 calories.' },
]

export const GYM_DAYS: { name: string; lifts: string[] }[] = [
  { name: 'Day A', lifts: ['Squat or leg press', 'Bench press', 'Row', 'Leg curl', 'Biceps curl'] },
  { name: 'Day B', lifts: ['Romanian deadlift', 'Overhead press', 'Pull-up or pulldown', 'Split squat', 'Triceps pushdown'] },
]

export const PHASES: { when: string; title: string; dos: string[] }[] = [
  { when: 'Before', title: 'Set up', dos: ['Work out [your numbers](#learn-numbers) and set them as your goals.', 'Weigh yourself for three mornings and measure your waist. Take a photo.', 'Pick a lifting plan and three days for it.', 'Choose four or five meals and [shop for them](#ideas).'] },
  { when: 'Weeks 1 and 2', title: 'Find your feet', dos: ['Go up by 200 or 300 calories, not all of it at once.', 'Start light enough in the gym that you leave wanting more.', 'Expect the scale to jump. Ignore it.'] },
  { when: 'Weeks 3 and 4', title: 'First check', dos: ['Compare the two weekly averages.', 'Too slow? Add 200 a day. Too fast? Take 200 off. In range? Touch nothing.', 'Make a double batch of something [for the freezer](#learn-cheats).'] },
  { when: 'Weeks 5 to 8', title: 'Settle in', dos: ['Same food, same plan, heavier weights.', 'Add a set or two to anything that’s stalled.', 'If you’re sick of a meal, swap it before you start skipping it. [Cook](#cook) can write you a new one.'] },
  { when: 'Weeks 9 to 12', title: 'Keep pushing', dos: ['If everything feels heavy, take one easy week, then carry on.', 'You weigh more now, so run your numbers again.', 'Take the photo and the waist measurement and compare with the first.'] },
]

// ---------- Where it comes from ----------

export interface Source { by: string; what: string; url: string }

export const SOURCES = {
  slater: { by: 'Slater and others, 2019', what: 'Review: is a surplus needed to build muscle, and how big?', url: 'https://doi.org/10.3389/fnut.2019.00131' },
  iraki: { by: 'Iraki and others, 2019', what: 'Review of off-season nutrition for natural bodybuilders', url: 'https://doi.org/10.3390/sports7070154' },
  garthe: { by: 'Garthe and others, 2013', what: 'Trial: 39 elite athletes gaining weight for 8 to 12 weeks', url: 'https://doi.org/10.1080/17461391.2011.643923' },
  helms: { by: 'Helms and others, 2023', what: 'Trial: small against large surpluses in 17 trained lifters', url: 'https://doi.org/10.1186/s40798-023-00651-y' },
  benito: { by: 'Benito and others, 2020', what: 'Pooled results of 111 studies on muscle gain in men', url: 'https://doi.org/10.3390/ijerph17041285' },
  levine: { by: 'Levine and others, 1999', what: 'Trial: 16 people overfed by 1,000 calories a day', url: 'https://doi.org/10.1126/science.283.5399.212' },
  mifflin: { by: 'Mifflin and others, 1990', what: 'The resting-calorie formula, from 498 adults', url: 'https://doi.org/10.1093/ajcn/51.2.241' },
  frankenfield: { by: 'Frankenfield and others, 2005', what: 'Review of how accurate the calorie formulas are', url: 'https://doi.org/10.1016/j.jada.2005.02.005' },
  fao: { by: 'FAO, WHO and UNU', what: 'Human energy requirements: activity levels', url: 'https://www.fao.org/4/y5686e/y5686e07.htm' },
  morton: { by: 'Morton and others, 2018', what: 'Pooled results of 49 trials on protein and lifting', url: 'https://doi.org/10.1136/bjsports-2017-097608' },
  timing: { by: 'Schoenfeld and others, 2013', what: 'Pooled results on protein timing', url: 'https://doi.org/10.1186/1550-2783-10-53' },
  devries: { by: 'Devries and others, 2018', what: 'Pooled results of 28 trials on protein and healthy kidneys', url: 'https://doi.org/10.1093/jn/nxy197' },
  fiber: { by: 'Academy of Nutrition and Dietetics, 2015', what: 'Position paper on dietary fiber', url: 'https://doi.org/10.1016/j.jand.2015.09.003' },
  aha: { by: 'American Heart Association', what: 'Saturated fat, including its own stricter limit of 6%', url: 'https://www.heart.org/en/healthy-living/healthy-eating/eat-smart/fats/saturated-fats' },
  hall: { by: 'Hall and others, 2019', what: 'Trial: 20 adults on ultra-processed and unprocessed diets', url: 'https://doi.org/10.1016/j.cmet.2019.05.008' },
  density: { by: 'Klos and others, 2023', what: 'Pooled results of 38 trials on calories per bite', url: 'https://doi.org/10.1007/s00394-022-03054-z' },
  liquid: { by: 'Pan and Hu, 2011', what: 'Review: liquid against solid carbohydrates', url: 'https://doi.org/10.1097/mco.0b013e328346df36' },
  liquid2: { by: 'Almiron-Roig and others, 2003', what: 'Review: how good is the evidence on liquid calories?', url: 'https://doi.org/10.1046/j.1467-789x.2003.00112.x' },
  rate: { by: 'Robinson and others, 2014', what: 'Pooled results of 22 studies on eating speed', url: 'https://doi.org/10.3945/ajcn.113.081745' },
  report: { by: 'Schoeller, 1995', what: 'Review: how well people report what they eat', url: 'https://doi.org/10.1016/0026-0495(95)90204-x' },
  volume: { by: 'Schoenfeld and others, 2017', what: 'Pooled results of 15 studies on weekly sets', url: 'https://doi.org/10.1080/02640414.2016.1210197' },
  volume2: { by: 'Baz-Valle and others, 2022', what: 'Review of training volume in trained young men', url: 'https://doi.org/10.2478/hukin-2022-0017' },
  frequency: { by: 'Schoenfeld and others, 2019', what: 'Pooled results of 25 studies on training frequency', url: 'https://doi.org/10.1080/02640414.2018.1555906' },
  failure: { by: 'Robinson and others, 2024', what: 'Pooled results on how close to failure to train', url: 'https://doi.org/10.1007/s40279-024-02069-2' },
  cardio: { by: 'Schumann and others, 2022', what: 'Pooled results of 43 studies on cardio with lifting', url: 'https://doi.org/10.1007/s40279-021-01587-7' },
  cdc: { by: 'CDC', what: 'Physical activity guidelines for adults', url: 'https://www.cdc.gov/physical-activity-basics/guidelines/adults.html' },
  sleep: { by: 'American Academy of Sleep Medicine, 2015', what: 'Expert consensus on sleep for adults', url: 'https://doi.org/10.5664/jcsm.4758' },
  lamon: { by: 'Lamon and others, 2021', what: 'Trial: 13 adults after a night without sleep', url: 'https://doi.org/10.14814/phy2.14660' },
  creatine: { by: 'Antonio and others, 2021', what: 'Review of common questions about creatine', url: 'https://doi.org/10.1186/s12970-021-00412-w' },
  parr: { by: 'Parr and others, 2014', what: 'Trial: 8 men drinking heavily after exercise', url: 'https://doi.org/10.1371/journal.pone.0088384' },
  weekends: { by: 'Orsama and others, 2014', what: 'Daily weigh-ins from 80 adults', url: 'https://doi.org/10.1159/000356147' },
  bickel: { by: 'Bickel and others, 2011', what: 'Trial: how little training keeps muscle, in 70 adults', url: 'https://doi.org/10.1249/mss.0b013e318207c15d' },
  cold: { by: 'CDC', what: 'Preventing food poisoning: cooling, thawing and safe temperatures', url: 'https://www.cdc.gov/food-safety/prevention/index.html' },
  keeps: { by: 'University of Nebraska–Lincoln', what: 'Home food storage chart', url: 'https://food.unl.edu/free-resource/food-storage/' },
  thaw: { by: 'National Center for Home Food Preservation', what: 'Thawing and preparing frozen foods', url: 'https://nchfp.uga.edu/how/freeze/freeze-general-information/thawing-and-preparing-foods-for-serving/' },
  nofreeze: { by: 'National Center for Home Food Preservation', what: 'Foods that do not freeze well', url: 'https://nchfp.uga.edu/how/freeze/freeze-general-information/foods-that-do-not-freeze-well/' },
  freezemeat: { by: 'National Center for Home Food Preservation', what: 'Freezing meats', url: 'https://nchfp.uga.edu/how/freeze/meat-and-poultry-products/freezing-meats/' },
  onions: { by: 'National Center for Home Food Preservation', what: 'Freezing onions', url: 'https://nchfp.uga.edu/how/freeze/vegetable/freezing-onions/' },
  rice: { by: 'UK Food Standards Agency', what: 'Home food fact checker, including rice', url: 'https://www.gov.uk/government/publications/home-food-fact-checker/home-food-fact-checker' },
  variety: { by: 'Embling and others, 2021', what: 'Pooled results of 30 studies on variety in a meal', url: 'https://doi.org/10.1093/ajcn/nqaa352' },
  near: { by: 'Hollands and others, 2019', what: 'Cochrane review: moving food closer or farther away', url: 'https://doi.org/10.1002/14651858.CD012573.pub3' },
  portion: { by: 'Hollands and others, 2015', what: 'Cochrane review: portion, package and tableware size', url: 'https://doi.org/10.1002/14651858.CD011045.pub2' },
  social: { by: 'Ruddock and others, 2019', what: 'Review of 42 studies on eating with other people', url: 'https://doi.org/10.1093/ajcn/nqz155' },
  distract: { by: 'Robinson and others, 2013', what: 'Review of 24 studies on attention and eating', url: 'https://doi.org/10.3945/ajcn.112.045245' },
  ifthen: { by: 'Adriaanse and others, 2011', what: 'Review of 23 studies on if-then plans and diet', url: 'https://doi.org/10.1016/j.appet.2010.10.012' },
} satisfies Record<string, Source>
export type SourceId = keyof typeof SOURCES

export const lessonOf = (id: LessonId) => LESSONS.find((l) => l.id === id)!
