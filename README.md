# Twelvemonth

[![make.fun: best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/kailorks/every-place-is-a-date/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/kailorks/every-place-is-a-date/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

**Walk round the lake and a year goes by. Walk back and it is last year.**

An open world laid round a lake, exactly one year long. January is at the top, June is across the water, and every place in between is a date. Go once round clockwise and it is next year everywhere. Turn back and it is last year. Everything you carry, plant or meet has the age that date and year give it, and so do you.

You are Tib, born on St Tib's Eve. In Year I you are eight. In Year XII you are nineteen, unless you walk back.

![20 July, Year V, from the hill above the mill: the whole lake, with autumn on the left, winter on the far shore and spring on the right. Every landmark has its name over it and tells its year. The Candle Keeper wants fresh beeswax and yours is 75 days too old. Three ways to her: on, and it is older still; back or over the lake, and it is a new cake of beeswax](screenshots/1-walk-round-the-lake.jpg)

![26 January, Year VI, on the ice, looking over at July through the spyglass. The lens is split: on the left the mill as you would find it by walking back, whole; on the right as you would find it by walking on, in flames](screenshots/2-one-look-two-years.jpg)

![The book: the land in the middle and a ring round it for each of the twelve years, white where winter is, a gold star for every Labour done](screenshots/3-the-book-of-twelve-years.jpg)

![The thirteenth New Year, from the dragon's back, with all twelve months below](screenshots/4-fly-out-by-the-last-gate.jpg)

## Play

```sh
node serve.ts      # then open http://localhost:8365 in desktop Chrome
```

| Keys | Does |
| --- | --- |
| W A S D or arrows, mouse | go, and look |
| Shift | hurry |
| Space | leap; on the hare, hold and let go for a great leap; on the dragon, rise |
| E | take, give, talk, climb on |
| Q | choose between the three ways round |
| R | follow another wish |
| 1 to 6 | on foot, hare, snail, swan, sledge, dragon |
| V, held | spyglass: a landmark in two years at once |
| X | put a thing down |
| M | the book: the map with a ring for every year |
| P, N | pause, sound |

## The one rule, and what comes of it

- **A route is a choice of year.** Any date can be reached three ways: on, back, or straight over the lake. They cost different time and different cold, and they land you in different years with different things in your hands. The card on the right prices all three.
- **What you carry ages as you walk.** An egg is a gosling after 34 days, a fat goose after 122, an old gander after two years and a grey quill after seven. The May Bride wants the gosling. The Lord's Bailiff wants the goose. Fourteen kinds of thing have a life like this.
- **You can always see where you are going.** A flag flies over the place, even on the far shore, and gold arrows lie along the way you chose.
- **The far shore is half a year away.** Stand in September and look over the water at March. What you see there is this year's March, so the horizon is a calendar. Every landmark on it has its name over it and tells you its year: six of twelve windows lit, eight stones standing, a candle burned down to 80 m.
- **One look, two years.** Hold V and rest your eye on a landmark. The lens splits down the middle: left is how you would find it by walking back, right is by walking on. In January of Year VI the mill over the water stands on the left and burns on the right, and there is still ice about.
- **Winter grows.** It is three months long in Year I and gets sixteen days longer every year. Each of the twelve Labours of the Months holds it back again from the year you did it. Cross the last New Year and you see how it came out: there are four endings.
- **Everything you do counts for something.** A Labour holds winter back sixteen days a year. A small wish answered is a friend by a fire, and winter bites a little less. A sight noticed (a star by a landmark's name says there is one) means you know the land better, and you go half a hundredth faster. The card on the right reckons with all of it.
- **Look up.** Now and then a skein of wild geese comes up from behind you. Whichever way they fly is the short way round to spring, and as long as you keep under them you go a quarter faster on their wind.
- **Deeds stay done in later years.** Plant the King Oak in Year I and it is a sapling in Year III and a king in Year XII. Walk back and it is an acorn. Take ice to the windmill before Year VI or it burns. What you gave somebody stays beside them and goes on ageing: the Bride's gosling is an old gander two years on.

## What is in it

- One seamless land, 1.2 km across, with a road of 2.1 km round it, a towpath, 19 lanes, two rivers, a gorge, an April flood, a November fen and a lake that freezes from the winter side.
- 14 landmarks that can be seen from the opposite shore, most on a hill of their own, and changing with the years: a candle that burns down, a maypole wound once a year, a ring of giants that loses a stone, an egg that hatches in Year VII.
- 12 villages round a fire, each with something of its month on the green: a snowman, a stack of pancakes, a goose pond, a fair, a wine press, a heap of pumpkins. 36 people who each want one thing at one age, 52 sights to notice through the spyglass, 144 pages of the book to fill.
- Somebody at work in every field, at what the month asks for, as in an old almanac: digging in March, mowing in June, picking grapes in September, beating down acorns for the pigs in November, skating in January. They look up and wave when you ride by.
- 6 ways to go, each best somewhere: the March Hare on dry land, the April Snail up any cliff, the July Swan over open water, the January Sledge on snow and ice, and St George's Dragon from Year IX, if you kept its egg warm.
- Mounts with weight: each has its own run-up, turning circle and way of coming down, and leaves its own tracks in the snow, the sand and the water.
- Weather by the date of the spot you stand on: snow, blossom, seeds on the wind, falling leaves, and smoke from the chimneys, thickest where it is winter.
- A band that plays the month you are in.
- The journey is kept in the browser and carries on where you left it.

## How it is made

Plain ES modules, no build step, no network. three.js draws; everything else is written here. There are no pictures, models or recordings in the game: people and mounts are modelled in code as clay and skinned with a net, buildings are laid by a small mason, and the paint, the ink line, the sky and the music are worked out as you go.

| Folder | Its one job |
| --- | --- |
| `date` | where a date is, what year it is, how old you are |
| `ripen` | what a carried thing is on any date |
| `route` | three ways to any date, and what each costs and gives |
| `winter` | when winter comes and what holds it back |
| `wishes` | the 12 Labours, the 24 small wishes, and how one is answered |
| `land` | heights, road, rivers, villages, where you can stand |
| `landmarks` | the 14 landmarks and what each is in each year |
| `rides`, `people` | who carries you, who you meet |
| `feel` | movement, tracks, camera, hands |
| `notice`, `map` | sights on the far shore, the dial and the book of rings |
| `look`, `sound`, `screens` | paint and ink, music, the page over the picture |

## Checks

```sh
node proof/every-wish-can-be-answered.mjs       # plays the rules alone: all 36 wishes can be met
node proof/ride-each-way-and-time-it.mjs        # rides the real land: every way arrives, near the time on its card
node proof/wild-geese-go-the-short-way.mjs      # follows 219 skeins home to March
node proof/one-look-two-years.mjs               # the spyglass tells the truth about both ways round
node tools/give-everyone-what-they-asked-for.mjs    # the real game and the real E key, all 36 people, then the ending
node tools/follow-the-arrows-with-real-keys.mjs 75 sep   # follows the gold arrows with real keys only
node tools/is-anybody-standing-in-a-wall.mjs    # drops a line on every person, thing and mount in three different years
node tools/photograph-the-game.mjs out/a.jpg cover  # the pictures in screenshots/
```

The last four drive Chrome; set `CHROME` if it is not in the usual place.

## Licence

MIT, see [LICENSE](LICENSE). three.js is MIT; Grenze Gotisch and Alegreya Sans are under the SIL Open Font License. Their licences are beside them in `game/vendor`.
