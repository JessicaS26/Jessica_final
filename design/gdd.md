# black rose. Infection Survival

A kawaii paper-craft fighting game. As a round, blushing paper cutout, you duel rivals side-on on a flat cardboard craft mat, controlling the space between you and reading wind-ups to land punches and character-specific ultimates.

## The game

- **Platform:** Desktop.
- **Screen:** Landscape widescreen. It resizes with the window.
- **Graphics:** 2D, seen side-on.
- **Audience:** Adults. This only sets limits: there is no gore and no sexual content, and nothing is added because adults would allow it.
- **Length:** One short sitting, made of a single scene or a handful of levels.
- **Sound:** Music and sound effects.
- **Language:** English. Every word a player reads or hears is in English: the title, menus, buttons, HUD labels, tutorials, messages, the narration, and the names of fighters, items and places. The brief names no font and no special text direction, so text reads in normal English left-to-right.

## Decisions

1. **Ultimate meter.** Land, take or block punches to fill the meter. Each fighter has a unique ultimate.
2. **Tag-team duo dropped.** The brief's "Also in it" lists a tag-team craft duo. The decided "pure spacing and reads" game, the brief's controls (no input for a swap) and the pages (one fighter per side, one pick on the select screen) all leave no room for it. Each side has one fighter.
3. **Match length.** The pitch says "a two-round duel" but the brief's How it plays says "first to two rounds wins." Matches are best of three rounds: the first fighter to win two rounds takes the match.
4. **Round clock kept.** The brief only wins a round by emptying a health bar. The pages add a Paper Round Clock, where the fighter with more health wins when time runs out. It is kept as detail.
5. **Combat inputs.** Move to crouch, jump or block. Use Action to punch and the Ultimate input to spend a full meter.
6. **Second player in Local Duel.** The brief gives one control scheme. In a two-player Local Duel, the second player uses a plugged-in gamepad. Without a gamepad, Local Duel offers the single CPU match.
7. **Who the rivals are.** There are three rivals and four fighters. The rivals are the three roster fighters the player did not pick, met in order on Level 1, Level 2 and Level 3.
8. **Title screen.** The export says "No title screen yet," but the pages list a Title Screen. It is kept, and the build draws it.
9. **Combat feedback.** Wind-up poses, hit flashes, stars, shield bursts and round-end confetti make exchanges readable.

## The design

### What it is
Two round, blushing paper fighters face off on a single-screen cardboard stage. Duels reward spacing, blocking and timing each fighter’s ultimate.

### Core loop
1. Read your rival's spacing and wind-up.
2. Step in or back to control the distance.
3. Punch at close range, block an incoming strike, or spend a full meter on your ultimate.
4. Punish missed punches and read your rival’s ultimate.
5. Win two rounds to take the match, then advance.

### Rules

**Movement and spacing**
- Walking forward or back moves the fighter smoothly across the mat. Fighters always face each other.
- An invisible boundary at the stage edges keeps both fighters on the single-screen mat.
- Crouching tucks the fighter low. Jumping hops into the air to reposition or dodge.

**Strikes, wind-ups and recovery**
Every strike shows its wind-up before it can hit.
- **Fast Punch:** quick wind-up and short reach. It deals light damage and recovers fast enough to stay safe when blocked.
- **Clean hit:** the struck fighter flashes white, a Paper Star Hit Burst pops out, the stage shakes, and the fighter loses health from their Paper Health Bar.

**Blocking**
- Holding back against an incoming punch raises the Block Paper Shield and reduces damage to chip damage.
- A full meter unlocks Midnight Bloom for Sumin, Glue Trap for Pip, Cardboard Quake for Fold and Ribbon Rush for Snip. Pip and Fold can break a standing guard. The meter resets each round.

### Win, lose and score
- **Round:** empty the opponent's Paper Health Bar, or hold more health when the Paper Round Clock runs out. The winner gets a Pastel Confetti Round-Ender and one of their Origami Ribbon Tokens lights up.
- **Match:** the first fighter to win two rounds wins.
- **Arcade Ladder:** beat three CPU rivals in order to win the run. Losing a match to any rival ends the run in defeat.
- **Local Duel:** a single best-of-three match, after which players may rematch or switch fighters.
- **Score:** tracked as rounds won, remaining health, perfect rounds and win streak.

### Entities

**Playable fighters**
All four fighters are round, blushing kawaii paper cutouts. Each has expressive cutout eyes, squash-and-stretch limbs and a crisp white paper-edge border. Each carries a craft-table prop that sets their silhouette and reach.

| Fighter | Prop | How they look |
| --- | --- | --- |
| **Sumin** | Rose Fan | Hand-drawn winged fighter with a halo. Her punch and ultimate share the same fan poses. Midnight Bloom sends a separate wave of petals. |
| **Pip** | Pastel Glue Stick | Cream paper with rosy cheeks and a pastel masking-tape headband. Wields a chunky, capped glue stick for brisk close-range jabs. |
| **Fold** | Heavy Cardboard Ruler | Sky-blue paper with neat origami fold lines. Carries an oversized corrugated ruler with bold tick marks for long-reach swings. |
| **Snip** | Rounded Safety Scissors | Mint paper with bright button-like eyes. Wields oversized rounded-tip safety scissors for snappy, balanced strikes. |

**Hit and attack effects**
- **Block Paper Shield:** a crisp folded origami barrier with crease lines. It pops up in front of a fighter while they hold block.
- **Paper Star Hit Burst:** tiny pastel cutout stars that pop outward, with a brief white flash on the struck fighter.
- **Pastel Confetti Round-Ender:** pastel paper confetti fluttering across the mat on the final hit of a round.

**HUD and screen icons**
- **Paper Health Bar:** a layered construction-paper bar at the top of the screen for each fighter. It drains cleanly as hits and chip wear land.
- **Origami Ribbon Token:** a folded flower-and-ribbon badge beside each health bar. It lights up in bright pastel for each round won.
- **Paper Round Clock:** a cutout paper medallion between the health bars showing the time left in the round.
- **Pause Button Icon:** a small craft-sticker pause icon in the top corner. It opens the Pause Overlay.
- **Mute / Sound Button Icon:** a craft-sticker speaker beside the pause icon. One press toggles sound, and the setting is remembered next time.
- **Random-Pick Card Icon:** a folded mystery card with a cutout question mark. Picking it chooses one of the four fighters at random.
- **Player / CPU Badges:** small paper-tag badges reading P1, P2 or CPU. They are pinned beside fighter cards and above fighters on the mat.

### Places
All stages are flat, side-on, single-screen craft arenas framed like a tabletop studio.

| Stage | Look | Used for |
| --- | --- | --- |
| **Level 1: Pastel Cutting Mat** | A clean mint-green self-healing mat with corrugated cardboard edges, taped pastel masking-tape corners and faint white pencil grid lines. | The first rival, the How to Play Stage, and the default Local Duel stage. |
| **Level 2: Sketchbook Desk** | A warm kraft-paper tabletop scattered with pastel chalk dust and folded scraps, with a taped-down cream sketchbook strip as the floor. | The second rival. Also selectable in Local Duel. |
| **Level 3: Black Rose Studio** | A dramatic charcoal-black craft board edged with pressed black-paper rose petals, silver ink smudges and crisp white chalk boundary lines. | The final rival. Also selectable in Local Duel. |

### Screens and flow
1. **Title Screen:** the game logo, paper-craft key art, and entry into play.
2. **Mode & Fighter Select:**
   - Choose Arcade Ladder or Local Duel.
   - Local Duel can be two players, or one player against a chosen CPU rival.
   - Pick Sumin, Pip, Fold, Snip or the Random-Pick Card Icon.
   - Player / CPU Badges show who controls whom.
   - For Local Duel, choose the stage.
3. **How to Play Stage:** played on the first entry (see below).
4. **Opening Narration / Story Card:** a brief illustrated paper card. A mysterious black-rose ink blight drifts across the craft table, and the fighters duel to prove who is sturdy enough to hold the studio. It plays before the ladder begins.
5. **Match Stage:** the live duel, with the health bars, ribbon tokens, round clock, pause icon and mute icon.
6. **Pause Overlay:** a compact paper-card menu with Resume, Restart, a Controls reminder, a Mute toggle and Return to Menu.
7. **End / Victory Screen:**
   - Announces the winner.
   - Summarizes rounds won, remaining health, perfect rounds and win streak.
   - Shows ladder progress.
   - Invites an immediate rematch or another run.

### Controls

| Action | Desktop | Gamepad | Touch (not the target platform) |
| --- | --- | --- | --- |
| Move | Arrow keys or WASD | Left stick | Virtual stick (left) |
| Punch | Space | A | Button A (right) |
| Ultimate | Q | Y | — |
| Pause | Escape or P | Start | On-screen pause button |

How Move and Action make every move:
- **Walk:** Move left or right.
- **Jump:** Move up.
- **Crouch:** Move down.
- **Block:** hold Move away from the opponent. This raises the Block Paper Shield when a strike comes in, and walks back otherwise.
- **Fast Punch:** Press the punch button while grounded.
- **Ultimate:** Press Q or Y while grounded with a full meter.

The on-screen Pause and Mute buttons also work with a click. A gamepad works if one is plugged in.

### How a new player learns
On the first entry, the How to Play Stage runs a short sparring sequence on Level 1: Pastel Cutting Mat, with a prompt for each action rather than a wall of text. The prompts, in order:
1. Walk in and out.
2. Hold block against a telegraphed punch.
3. Land a Fast Punch.

After the third lesson, the match begins. Arcade Ladder presents the narration before training. The game remembers tutorial completion for repeat runs.

## Difficulty & Feel

### Targets
- A new player learns to step into range, block an incoming punch and land a punch.
- Repeated punches from outside range leave an opening for the rival.
- Blocking builds charge, and chip damage creates pressure to act.
- A skilled player spaces punches, blocks at the right time and saves ultimates for clear openings.
- Local Duel feels fair and reactive from the first exchange, and rewards reads and spacing over mashing.

### What gets harder
The player's toolkit stays the same throughout. Each rival is more aggressive, more defensive and quicker to punish than the last.

| Rival | How they fight | What beats them |
| --- | --- | --- |
| **First rival** | Forgiving punch timing with generous openings. | Clean spacing and well-timed blocks. |
| **Second rival** | Quicker to block and contest punch range. | Varying your timing and using your ultimate. |
| **Final rival** | Pressures your space and punishes recovery. | Clear reads and well-timed counters. |

### Feel
- **Crisp response:** walking, crouching, jumping and blocking answer input at once.
- **Readable wind-ups:**
  - Fighters squash and lean forward during a wind-up, then snap back on recovery.
  - Punches snap out briskly.
  - Each ultimate has its own wind-up and visual effect.
- **Recovery:** Missed punches and ultimates leave the fighter open briefly.
- **Tactile hits:**
  - A clean hit flashes the fighter white, pops paper stars and shakes the stage.
- **Round-enders:** the final blow slows time for a heartbeat and bursts into pastel confetti before the winner's ribbon token lights up.
- **Ultimate charge:** Punch exchanges and blocks build charge.

## The look

- **Style:** kawaii paper-and-craft. Round, blushing cutout fighters with white paper-edge borders, set on flat cardboard and craft-mat stages.
- **Palette:**
  - Soft pastels: pale pink, cream, sky blue, mint.
  - Warm kraft brown.
  - The charcoal black, silver ink and white chalk of Black Rose Studio for the finale.
- **Key words:** paper cutout, origami folds, masking tape, construction paper, confetti, black rose, cute but tense.

---

## A prototype

This build is a prototype: the design's whole game, playable from the title to the win and lose screens, made quickly to find out whether it is fun. No art, sounds or music were made for it. `assets.json` loads nothing and the contact sheet is blank: everything the game shows and plays is made in code, with the engine, by this build. Wherever the briefs speak of the art, the art is what you draw.

![Concept art](https://cdn.phaser.games/projects/oekBKsPtp8h/concept/5e1a39a0750cb98f.jpg) (reference picture: look at it, it is not a game asset)

The concept art: one picture of how the game could look in play. Open it before you plan. Use it for the look, the layout and how much is on screen; the design decides what is in the game.

- **The look.** Draw the game the way The look describes and the concept art shows: its palette, its shapes, its mood. Keep one style throughout. Give every entity a clear silhouette and a color of its own, so a player tells everything apart at a glance, at phone size.
- **Pictures.** Paint each entity, tile, background, button and panel once, as the game starts, with `game.paint(name, width, height, ctx => …)` and the Canvas 2D API (an animation is `{ frames }`, drawn with `(ctx, i)`); a sprite shows it with `texture: name`, at its size. Name each picture for what it is (`player`, `enemy-bat`, `tile-grass`, `button-play`), as a full build's Assets section names its files: when real art is made later, it replaces your pictures by those names. `game.background` gives a scene its color, gradient or stars; `game.graphics()` draws what changes while the game runs (trails, glows, meters).
- **Words.** The title and every word on screen are `game.text`, with a stroke or shadow where they sit over the scene. The title screen is the game's name over a scene drawn like the rest of the game.
- **Effects.** `game.particles` (its shapes are `particle:spark`, `particle:soft` and more, or your own pictures), `game.tween` and `game.feel` add the juice the guides ask for.
- **Sound.** Define every sound effect by name as a synthesized sound with `game.sound.defineAll`, and play it by name. Where the design has music, it is a short chiptune in the audio pack's notation, played with `game.sound.loop`.
- **What stays whole.** Everything in the design above: every rule, entity, level, screen and control. A prototype is plain in its art, never in its game.

---

## Debug controls

These controls let the team and the designer reach any match, level or end screen at once, and set up any fight situation without playing through the ladder.

| Control | Takes | Does |
| --- | --- | --- |
| level | n: 1 to 3 | Jumps to the Arcade Ladder match against that rival on its stage. The player starts as a player would arrive there: the earlier rivals counted as beaten, with the win streak and score a player would have at that point, and the match at round one. |
| how-to-play | nothing | Jumps to the How to Play Stage on Level 1: Pastel Cutting Mat, starting at the first prompt. |
| story-card | nothing | Shows the Opening Narration / Story Card, and then continues into the first ladder match as it normally would. |
| duel | stage: 1 to 3; fighter: sumin, pip, fold, snip or random | Starts a Local Duel on that stage as the chosen fighter against a CPU rival, with fresh rounds and health. |
| round | n: 1 to 3 | Jumps to that round of the current match, with the round wins a player would have by then (the Origami Ribbon Tokens lit to match), and with full health and a full Paper Round Clock. |
| end-screen | result: win or lose | Opens the End / Victory Screen for a ladder win or for a defeat, with the summary of rounds won, remaining health, perfect rounds, win streak and ladder progress filled in as if that run had just ended. |
| win-round | nothing | Wins the current round through the game's own path: the final blow, the round-end slow-down, Pastel Confetti Round-Ender, Origami Ribbon Token lighting, score, and sounds. Winning the second round wins the match and moves on as normal. |
| lose-round | nothing | Loses the current round through the game's own path, with the rival taking the round and the same end-of-round effects. Losing the second round loses the match and ends the run in defeat. |
| end-run | result: win or lose | Ends the whole Arcade Ladder through the game's own path, ending in a victory or a defeat, with the End / Victory Screen, score and sounds. |
| set-health | side: player or rival; amount: 0 to 100 percent | Sets that fighter's Paper Health Bar to the given fraction of full. A value of 0 ends the round through the normal round-end path. |
| set-clock | amount: 0 to 100 percent | Sets the Paper Round Clock to that fraction of its full time left, to test the timeout rule where the fighter with more health wins. |
| freeze-clock | on or off | Switch: stops the Paper Round Clock from counting down. |
| invincible | on or off | Switch: the player takes no damage from hits and chip wear, while still showing the block, trip and hit effects. |
| one-hit-rival | on or off | Switch: any clean hit empties the rival's Paper Health Bar. |
| passive-rival | on or off | Switch: the CPU rival stands still and does not attack or block, so each strike and wind-up can be tested. |
| slow-motion | on or off | Switch: runs the game at a reduced speed for checking wind-ups, recoveries and effects. |

In the engine each is added once at boot with `game.cheats.add({ name, does, args, run })` (the kernel manual says how); `bake play` lists them with `cheat` and runs one with `cheat <name> [args]`; a person opens them in a panel with the backquote key (`), or with `?cheats` in the address.

---

## Recommended packs

| Pack | For | Notes |
| --- | --- | --- |
| `bars` | The Paper Health Bars for both fighters and the Paper Round Clock medallion. The bars drain as hits and chip wear land. | No fighting-game pack turned up in the searches, so the fighting rules are the game's own code. These rules are strikes, wind-ups, recovery, blocking, ultimates, round and match flow, and the CPU rivals. `bars` only draws the values. Style it in paper colours. Draw the medallion shape and the Origami Ribbon Tokens yourself. |

From a search of the pack library for this design, made before the build: recommendations for the lead, who checks each (`packs.mjs get <id>`), chooses, and adds what fits. A pack that doesn't fit the game is left out. `core-2d` and the packs it brings (maths, color, typography, audio, ui, tween, save, backdrops, backdrop-sky, backdrop-stars, feel, render-auto, world-screen, world-side, rig-follow, render-texture, particle-textures, particles-2d, collision, pointer) are in the game already.
