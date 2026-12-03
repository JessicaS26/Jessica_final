import { game } from './engine.js';
import { fighters } from './roster.js';
import { finish, level, resetMatch, resetRound, ROUND_TIME, run } from './run.js';
import { award, chargeUltimate } from './scenes/Duel.js';

function add(name: string, does: string, args: string, action: (...values: string[]) => void): void {
    game.cheats.add({ name, does, args, run: (...values) => { action(...values); return name + ' ' + values.join(' '); } });
}
function number(value: string, fallback: number, min: number, max: number): number {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? Math.min(max, Math.max(min, parsed)) : fallback;
}
function stage(n: string): number { return Math.floor(number(n, 1, 1, 3)) - 1; }
function outcome(result: string): void {
    const lose = result === 'lose';
    run.mode = 'arcade';
    run.tutorial = -1;
    run.stage = lose ? run.stage : 2;
    run.streak = lose ? run.stage : 3;
    run.wins = lose ? [1, 2] : [2, 1];
    finish(Number(lose));
}
export function registerDebug(): void {
    add('screen', 'Open a game screen', 'name', (name = 'title') => game.scenes.go(name));
    add('level', 'Jump to an Arcade Ladder match', 'n', n => { run.perfect = 0; level(stage(n)); });
    add('how-to-play', 'Begin the tutorial', '', () => { run.tutorial = 0; run.mode = 'arcade'; run.stage = 0; resetMatch(); game.scenes.go('play'); });
    add('story-card', 'Open the story card', '', () => { run.tutorial = -1; run.mode = 'arcade'; run.stage = 0; resetMatch(); game.scenes.go('story'); });
    add('duel', 'Start a Local Duel versus CPU', 'stage fighter', (n, key) => {
        run.mode = 'cpu'; run.stage = stage(n); run.tutorial = -1;
        const index = fighters.findIndex(f => f.key === (key === 'petal' ? 'sumin' : key));
        run.player = key === 'random' ? game.rng.int(0, 3) : Math.max(0, index);
        run.rival = (run.player + 1) % fighters.length;
        run.perfect = 0; run.streak = 0; resetMatch(); game.scenes.go('play');
    });
    add('round', 'Set the current match round', 'n', n => {
        const round = stage(n) + 1; run.tutorial = -1; resetRound(round);
        run.wins = [Number(round >= 2), Number(round === 3)]; game.scenes.go('play');
    });
    add('end-screen', 'Show the victory or defeat summary', 'win|lose', outcome);
    add('end-run', 'Complete the ladder run', 'win|lose', outcome);
    add('win-round', 'Win the current round', '', () => award(0));
    add('lose-round', 'Lose the current round', '', () => award(1));
    add('charge-ultimate', 'Fill a fighter’s ultimate meter', 'player|rival', side => chargeUltimate(Number(side === 'rival')));
    add('set-health', 'Change health as a percentage', 'player|rival amount', (side, amount) => {
        const i = Number(side === 'rival');
        run.health[i] = number(amount, 100, 0, 100);
        if (run.health[i] === 0) award(1 - i);
    });
    add('set-clock', 'Change clock as a percentage', 'amount', amount => { run.clock = ROUND_TIME * number(amount, 100, 0, 100) / 100; });
    const switches = {
        'freeze-clock': 'freeze', invincible: 'invincible', 'one-hit-rival': 'oneHit',
        'passive-rival': 'passive', 'slow-motion': 'slow',
    } as const;
    for (const [name, key] of Object.entries(switches)) add(name, 'Toggle ' + name, 'on|off', value => { run[key] = value === 'on'; });
    game.inspect.state(() => run);
}

