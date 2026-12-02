# Black Rose prototype

## Play

- Title opens fighter select. Pick Arcade Ladder, Local vs CPU, or Local vs Gamepad with a controller connected. Select your fighter, then choose the rival and stage for Local Duel.
- Move with WASD or the arrows. Up jumps, down crouches, and holding back guards incoming high strikes.
- Tap Space alone to punch, toward + Space to heavy kick, or down + Space to sweep through a standing block.
- Land, take or block hits to fill the ultimate meter each round. Press Q or gamepad Y at full charge. Petal pushes back from range, Pip holds a target in place, Fold trips grounded targets, and Snip dashes into close range.
- In a gamepad duel, the first player uses the keyboard and the second uses the left stick and A. Start pauses. A single player can use a gamepad against the CPU.
- P or Escape pauses. Use the pause card to resume, restart the match, toggle sound, or return to select.
- Arcade Ladder opens with three story cards, then the first-time tutorial and three matches. A match takes two round wins. Equal health at timeout replays that round.

## Custom audio and narration

- Attach an MP3, WAV or OGG and say which fighter or story card it belongs to. Phaser AE's upload command registers it by key and currently requires a plan that supports uploads.
- Fighter clips use `sfx-<fighter>-<cue>`, for example `sfx-petal-punch`. Fighter keys are petal, pip, fold and snip. Cues are jump, punch, kick, sweep, block, hit, win, lose and ultimate.
- Story voice clips use `intro-01`, `intro-02` and `intro-03`. Card titles, captions and clip keys live in `storyText.ts`.

## Debug

Open with the backquote key or `?cheats`. The runner accepts `cheat <name> [arguments]`.

- `screen title|select|story|play|gameover`
- `level 1|2|3`, `how-to-play`, `story-card`, `duel <stage> <fighter-or-random>`
- `round 1|2|3`, `end-screen win|lose`, `end-run win|lose`
- `win-round`, `lose-round`, `set-health player|rival <percent>`, `set-clock <percent>`
- `charge-ultimate player|rival` fills one meter for testing.
- `freeze-clock`, `invincible`, `one-hit-rival`, `passive-rival`, `slow-motion` take `on|off`.

The play scene shows names and health across the top, timer in the center, and instructions along the bottom. Inspect the fighters as `player` and `rival`, and inspect the run for the round, score and debug flags.

## Source map

- `main.ts` boots the art, menus, duel and debug controls.
- `paperArt.ts` paints the fighter frames, arenas, HUD stickers and menus. It also defines synthesized audio.
- `roster.ts` lists fighters and stages. `run.ts` owns round, match and ladder progression.
- `combat.ts` resolves spacing, strikes, defense, recovery and effects. `controls.ts` maps the keyboard and gamepad and drives the CPU.
- `scenes/Menus.ts` renders title, select, story, pause and results. `scenes/Duel.ts` runs sparring, the match HUD and outcomes.
- `controlsDebug.ts` registers the design's debug commands.

Art and music are generated at runtime. Local two-player uses a single controller and a keyboard. Initial tuning uses a 45-second clock.

