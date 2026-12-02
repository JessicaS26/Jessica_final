import { game } from './engine.js';
import { fighters } from './roster.js';
import { fighterCue } from './customAudio.js';

export const ROUND_TIME = 45;
export const run = {
    mode: 'arcade' as 'arcade' | 'cpu' | 'pad',
    player: 0, rival: 1, stage: 0, round: 1, clock: ROUND_TIME,
    health: [100, 100], wins: [0, 0], perfect: 0, streak: 0,
    result: 0, lastHealth: 100, tutorial: -1,
    freeze: false, invincible: false, oneHit: false, passive: false, slow: false,
};
export function rivalAt(stage: number): number {
    return fighters.map((_, i) => i).filter(i => i !== run.player)[stage] ?? 1;
}
export function resetRound(n = 1): void {
    run.round = n;
    run.clock = ROUND_TIME;
    run.health = [100, 100];
}
export function resetMatch(): void {
    run.wins = [0, 0];
    resetRound();
}
export function level(stage: number): void {
    run.mode = 'arcade';
    run.tutorial = -1;
    run.stage = stage;
    run.streak = stage;
    run.rival = rivalAt(stage);
    resetMatch();
    game.scenes.go('play');
}
export function start(tutorial: boolean): void {
    run.perfect = 0;
    run.streak = 0;
    if (run.mode === 'arcade') {
        run.stage = 0;
        run.rival = rivalAt(0);
    }
    run.tutorial = tutorial ? 0 : -1;
    resetMatch();
    game.scenes.go(run.mode === 'arcade' ? 'story' : 'play');
}
export function finish(winner: number): void {
    run.result = winner;
    run.lastHealth = run.health[winner];
    fighterCue(fighters[winner === 0 ? run.player : run.rival].key, 'win', winner === 0 ? 'win' : 'loss');
    fighterCue(fighters[winner === 0 ? run.rival : run.player].key, 'lose');
    game.scenes.go('gameover');
}
export function afterRound(winner: number): void {
    run.wins[winner] += 1;
    if (winner === 0 && run.health[0] === 100) run.perfect++;
    if (run.wins[winner] < 2) {
        resetRound(run.round + 1);
        game.scenes.go('play');
    } else if (run.mode === 'arcade' && winner === 0 && run.stage < 2) {
        level(run.stage + 1);
    } else {
        if (winner === 0) run.streak++;
        finish(winner);
    }
}

