import { game } from './engine.js';
import assets from './assets.json';
import { paintPaperArt } from './paperArt.js';
import { paintSuminArt } from './suminArt.js';
import { registerDebug } from './controlsDebug.js';
import { PaperTitle, Select, Story, Results, PaperPause } from './scenes/Menus.js';
import { Duel } from './scenes/Duel.js';

paintPaperArt();
await paintSuminArt();
await game.assets.load(assets, { pack: 'title' });
await game.assets.load(assets, { pack: 'game' });

for (const scene of [PaperTitle, Select, Story, Results, PaperPause, Duel]) game.scenes.register(scene);
registerDebug();

await game.start();
if (game.save.read('paper-muted', false)) game.commands.mute();
game.scenes.go('title');

