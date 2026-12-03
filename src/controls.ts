import { game } from './engine.js';
import { punchReach, type Fighter, type Move } from './combat.js';
import { ultimates, ULTIMATE_CHARGE } from './roster.js';

export const idle: Move = { x: 0, y: 0, action: false };
export function keyboard(): Move {
    const key = (...codes: string[]) => codes.some(code => game.input.keyDown(code));
    return {
        x: Number(key('ArrowRight', 'KeyD')) - Number(key('ArrowLeft', 'KeyA')),
        y: Number(key('ArrowDown', 'KeyS')) - Number(key('ArrowUp', 'KeyW')),
        action: game.input.keyPressed('Space'),
        ultimate: game.input.keyPressed('KeyQ'),
    };
}
let lastAction = false;
let lastStart = false;
let lastUltimate = false;
export function controller() {
    const pad = game.input.gamepads[0];
    const x = pad?.axis('lx') ?? 0;
    const y = pad?.axis('ly') ?? 0;
    const held = pad?.button('a') ?? false;
    const start = pad?.button('start') ?? false;
    const ultimate = pad?.button('y') ?? false;
    const result = { x: Math.abs(x) > .28 ? x : 0, y: Math.abs(y) > .4 ? y : 0, start: start && !lastStart, action: held && !lastAction, ultimate: ultimate && !lastUltimate };
    lastAction = held;
    lastStart = start;
    lastUltimate = ultimate;
    return result;
}
export function ai(stage: number) {
    let next = .55;
    let plan: Move = idle;
    return (self: Fighter, opponent: Fighter, dt: number): Move => {
        const distance = Math.abs(self.x - opponent.x);
        next -= dt;
        if (self.attack || self.recover || self.trip || self.hurt) return idle;
        if (next > 0) return { ...plan, action: false, ultimate: false };
        next = game.rng.between(.2, .52) - stage * .06;
        const chance = game.rng.between(0, 1);
        if (self.charge === ULTIMATE_CHARGE && distance < ultimates[self.spec.key].reach + (self.spec.key === 'snip' ? 94 : 0) && chance < .5) {
            return plan = { ...idle, ultimate: true };
        }
        if (opponent.attack && distance < 168 && chance < .15 + .28 * stage) {
            return plan = { ...idle, guard: true };
        }
        const reach = punchReach(self.spec.reach);
        if (distance > reach - 4) return plan = { ...idle, x: self.face };
        if (opponent.attack || opponent.recover || chance < .52 + stage * .12) {
            return plan = { ...idle, action: true };
        }
        if (stage && opponent.repeat > 1 && chance < .9) return plan = { ...idle, x: -self.face };
        return plan = { ...idle, x: distance > reach - 14 ? self.face : -self.face * .5 };
    };
}

