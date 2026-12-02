[Play the live game](https://jessica-final-black-rose.week-11-team-chat.workers.dev)

# black rose. Infection Survival

A standalone Phaser 4.2.1 and TypeScript port of the Black Rose prototype.

## Run the game

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. For a production build, run `npm run build`, then serve the generated `dist/` directory via HTTP. The included `dist/` can be uploaded to a static host such as Cloudflare Pages. Use `npm run preview` to preview that build locally.

## Controls

Move with WASD or the arrow keys. Press Space to punch, toward + Space to kick, and down + Space to sweep. Hold away from the opponent to block. Press Q when the ultimate meter is full. Press Escape or P to pause. Local Duel supports a keyboard for player one and a gamepad for player two. On a gamepad, use the left stick, A for attacks, Y for ultimates, and Start to pause.

## Edit the game

- `src/roster.ts` holds fighter names, stats and ultimates. `src/combat.ts` handles timing, collisions, damage and effects.
- `src/storyText.ts` holds the three introduction cards.
- `src/paperArt.ts` draws the current sprite frames and stages. The port uses procedural art and audio from the prototype.
- For audio, put files in `public/audio/` and add entries like `{"key":"sfx-petal-punch","url":"petal-punch.mp3"}` to the `game` array in `src/assets.json`. Setting the key to `intro-01`, `intro-02`, or `intro-03` supplies voiceover to that story card.
- `design/gdd.md` contains the original design notes. The newer ultimate rules and controls are reflected in the running game and `src/NOTES.md`.

The local dev server exposes the prototype's debug commands at `?debug`, through `window.blackRose.command(name, ...args)` and `window.blackRose.state()`. Online matches are outside the scope of this port.
