import { game, type Sprite } from './engine.js';
import { fighters, floor, ultimates, ULTIMATE_CHARGE } from './roster.js';
import { run } from './run.js';
import { fighterCue } from './customAudio.js';
import { SUMIN_FRAMES, SUMIN_PETALS } from './suminArt.js';

const PUNCH = { wind: .105, recovery: .23, miss: .27, reach: 112, damage: 12, pose: 7 };
type Strike = 'punch' | 'ultimate';
export type Move = { x: number; y: number; action: boolean; guard?: boolean; ultimate?: boolean };
export const punchReach = (rangeBonus: number) => PUNCH.reach + rangeBonus;
export type CombatEvent = 'block' | Strike;
const GRAVITY = 1250;
const JUMP_SPEED = 490;
const EDGE = 130;
const CONTACT = 78;
const CHIP = 2;
const SUMIN_SNAP_TIME = .055;
const SUMIN_FOLLOW_TIME = .105;
const FIGHTER_SCALE = 1.3 * 1.15;
const SUMIN_SCALE = FIGHTER_SCALE * 1.3;
const FOOT_OFFSET = 71;
const PASTELS = ['#ffd58e', '#f3aeca', '#b4e4c4', '#a7dbf3', '#fff3dc'];
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

export function makeFighter(side: number, roster: number, x: number) {
    const spec = fighters[roster];
    const scale = spec.key === 'sumin' ? SUMIN_SCALE : FIGHTER_SCALE;
    const sprite = game.spawn({ id: side ? 'rival' : 'player', texture: spec.key, x, y: floor - FOOT_OFFSET * scale, layer: 'world', scale });
    sprite.face(side === 0 ? 1 : -1);
    const shield = game.spawn({ id: side ? 'rival-shield' : 'player-shield', texture: 'shield', x, y: floor - 65 * scale, layer: 'front', alpha: 0, scale });
    return {
        side, spec, scale, sprite, shield, x, y: 0, vy: 0, face: side ? -1 : 1,
        attack: null as Strike | null, wind: 0, recover: 0, hurt: 0, trip: 0, hit: 0,
        walk: 0, crouch: false, guard: false, wobble: false, buffer: null as Strike | null, bufferedFor: 0,
        repeat: 0, last: null as Strike | null,
        charge: 0, suminSwing: 0,
    };
}
export type Fighter = ReturnType<typeof makeFighter>;

function footwork(f: Fighter, move: Move, enemy: Fighter, dt: number, teach: boolean): void {
    f.recover = Math.max(0, f.recover - dt);
    f.hurt = Math.max(0, f.hurt - dt);
    f.hit = Math.max(0, f.hit - dt);
    f.trip = Math.max(0, f.trip - dt);
    f.bufferedFor -= dt;
    f.suminSwing = Math.max(0, f.suminSwing - dt);
    if (f.y === 0 && move.ultimate && !teach && f.charge === ULTIMATE_CHARGE) {
        f.buffer = 'ultimate';
        f.bufferedFor = .18;
    } else if (move.action && f.y === 0) { f.buffer = 'punch'; f.bufferedFor = .16; }
    f.crouch = false;
    f.guard = false;
    f.walk = 0;
    if (f.y < 0 || f.vy < 0) {
        f.vy += GRAVITY * dt;
        f.y = Math.min(0, f.y + f.vy * dt);
        if (f.y === 0) f.vy = 0;
    }
    if (f.hurt || f.trip || f.attack || f.recover) return;
    f.crouch = move.y > .4 && f.y === 0;
    f.guard = f.y === 0 && !f.crouch && (move.guard === true || move.x * f.face < -.25);
    if (f.buffer && f.bufferedFor > 0) {
        f.attack = f.buffer;
        f.buffer = null;
        if (f.attack === 'ultimate') {
            f.charge = 0;
            f.wind = ultimates[f.spec.key].wind;
            game.sound.play('ultimate-ready');
        } else {
            f.wind = PUNCH.wind;
            f.wobble = false;
        }
        f.repeat = f.last === f.attack ? f.repeat + 1 : 1;
        f.last = f.attack;
        f.guard = false;
    } else if (move.y < -.4 && f.y === 0) {
        f.vy = -JUMP_SPEED;
        f.y = -1;
        f.guard = false;
        fighterCue(f.spec.key, 'jump', 'air');
    }
    if (!f.attack && !f.crouch && !(f.guard && (enemy.attack || move.guard))) {
        f.walk = move.x;
        f.x = clamp(f.x + move.x * f.spec.speed * dt, EDGE, 1280 - EDGE);
    }
}

function contact(a: Fighter, b: Fighter, strike: Strike, teach: boolean): { event: CombatEvent; side: number } | null {
    if (a.spec.key === 'sumin') a.suminSwing = SUMIN_SNAP_TIME + SUMIN_FOLLOW_TIME;
    if (strike === 'ultimate') {
        resolveUltimate(a, b);
        return null;
    }
    fighterCue(a.spec.key, 'punch', 'punch');
    const miss = Math.abs(a.x - b.x) > punchReach(a.spec.reach) || b.y < -58 || b.trip > .28;
    a.recover = miss ? PUNCH.miss : PUNCH.recovery;
    if (miss) return null;
    const blocked = b.guard;
    const damage = blocked ? CHIP : Math.round(PUNCH.damage * a.spec.power);
    if (!teach) {
        a.charge = Math.min(ULTIMATE_CHARGE, a.charge + (blocked ? 12 : 26));
        b.charge = Math.min(ULTIMATE_CHARGE, b.charge + (blocked ? 20 : 22));
    }
    if (!teach && !(b.side === 0 && run.invincible)) {
        run.health[b.side] = Math.max(0, run.health[b.side] - (!blocked && b.side === 1 && run.oneHit ? 100 : damage));
    }
    if (blocked) {
        fighterCue(b.spec.key, 'block', 'block');
        burst(b.x - a.face * 43, floor - 64, 5, 'particle:square');
    } else {
        fighterCue(b.spec.key, 'hit');
        b.hit = .12;
        b.attack = null;
        b.hurt = .17;
        b.x = clamp(b.x + a.face * 12, EDGE, 1280 - EDGE);
        burst(b.x, floor + b.y - 69, 10, 'particle:star');
        game.feel.shake(3, .16);
        game.feel.hitstop(.035);
    }
    return { event: blocked ? 'block' : strike, side: a.side };
}

function resolveUltimate(a: Fighter, b: Fighter): void {
    const key = a.spec.key;
    const ultimate = ultimates[key];
    const distance = Math.abs(a.x - b.x);
    if (key === 'snip') a.x = clamp(a.x + a.face * Math.min(94, Math.max(0, distance - CONTACT)), EDGE, 1280 - EDGE);
    const ground = key === 'pip' || key === 'fold';
    const hits = Math.abs(a.x - b.x) <= ultimate.reach && b.y >= (ground ? -22 : -70) && b.trip <= .28;
    const blocked = hits && b.guard && !ground;
    a.recover = hits ? .55 : .78;
    a.wobble = !hits;
    fighterCue(key, 'ultimate', key === 'sumin' ? 'bloom' : key === 'pip' ? 'glue' : key === 'fold' ? 'quake' : 'rush');
    const impactX = hits ? b.x : clamp(a.x + a.face * ultimate.reach * .7, EDGE, 1280 - EDGE);
    if (key === 'sumin') {
        const bloom = game.spawn({ texture: SUMIN_PETALS, x: a.x + a.face * 82, y: floor - 79, layer: 'front' });
        bloom.face(a.face);
        game.tween.to(bloom, { x: impactX + a.face * 38, y: floor - 111, alpha: 0 }, { duration: .5, destroyOnComplete: true });
    } else {
        game.particles.burst({
            x: impactX, y: ground ? floor - 12 : floor - 68, count: key === 'snip' ? 44 : 32,
            frame: 'particle:' + ultimate.frame, layer: 'front', speed: [45, 290], lifespan: [.28, .7],
            color: [ultimate.color, '#fff8f3', '#675273'],
        });
    }
    if (!hits) return;
    if (!(b.side === 0 && run.invincible)) {
        const damage = blocked ? 5 : b.side === 1 && run.oneHit ? 100 : ultimate.damage;
        run.health[b.side] = Math.max(0, run.health[b.side] - damage);
    }
    if (blocked) {
        fighterCue(b.spec.key, 'block', 'block');
        return;
    }
    b.hit = .18;
    b.attack = null;
    b.hurt = key === 'pip' ? .82 : .32;
    if (key === 'fold') b.trip = .72;
    if (key === 'sumin') b.x = clamp(b.x + a.face * 76, EDGE, 1280 - EDGE);
    fighterCue(b.spec.key, 'hit');
    game.feel.shake(ground ? 11 : 7, .22);
    game.feel.hitstop(.105);
}

function burst(x: number, y: number, count: number, frame: string): void {
    game.particles.burst({ x, y, count, frame, layer: 'front', speed: [35, 175], lifespan: [.16, .45], color: PASTELS });
}
export function confetti(f: Fighter): void {
    game.particles.burst({ x: f.x, y: floor - 100, count: 65, frame: 'particle:square', layer: 'front', speed: [60, 440], lifespan: [.5, 1.35], color: PASTELS });
}
function faceEachOther(a: Fighter, b: Fighter): void {
    if (a.x !== b.x) a.face = a.x < b.x ? 1 : -1;
    b.face = -a.face;
}
export function updateFighters(a: Fighter, b: Fighter, am: Move, bm: Move, dt: number, teach: boolean) {
    faceEachOther(a, b);
    footwork(a, am, b, dt, teach);
    footwork(b, bm, a, dt, teach);
    if (a.face * (b.x - a.x) < CONTACT && Math.abs(a.y - b.y) < 70) {
        const middle = clamp((a.x + b.x) / 2, EDGE + CONTACT / 2, 1280 - EDGE - CONTACT / 2);
        a.x = middle - a.face * CONTACT / 2;
        b.x = middle + a.face * CONTACT / 2;
    }
    faceEachOther(a, b);
    const ready = [a, b].filter(f => {
        if (!f.attack) return false;
        f.wind -= dt;
        return f.wind <= 0;
    }).sort((left, right) => left.wind - right.wind);
    const events = [];
    for (const f of ready) {
        if (!f.attack) continue;
        const strike = f.attack;
        f.attack = null;
        const e = contact(f, f === a ? b : a, strike, teach);
        if (e) events.push(e);
    }
    faceEachOther(a, b);
    return events;
}

export function pose(f: Fighter, time: number, enemy: Fighter): void {
    const sprite: Sprite = f.sprite;
    const isSumin = f.spec.key === 'sumin';
    const blocking = f.guard && (enemy.attack || enemy.recover || !f.walk);
    const heightScale = isSumin || f.attack !== 'ultimate' ? 1 : .82;
    const tripAngle = isSumin ? .72 : 1.38;
    const tripProgress = f.trip > 0 ? Math.min(1, f.trip / .22) : 0;
    const tripOffset = isSumin ? 19 * tripProgress : f.trip ? 44 : 0;
    sprite.x = f.x;
    sprite.y = floor - FOOT_OFFSET * f.scale * heightScale + f.y + tripOffset * f.scale
        + (f.walk || f.attack || f.crouch ? 0 : Math.sin(time * 5) * 2);
    // Sumin's guard drawing faces the opposite way from her other poses.
    sprite.face(isSumin && blocking ? -f.face : f.face);
    sprite.sx = f.scale * (f.wobble && f.recover ? 1.15 : 1);
    sprite.sy = f.scale * heightScale;
    sprite.tint = f.attack === 'ultimate' ? ultimates[f.spec.key].color : '#ffffff';
    sprite.rot = f.trip ? -f.face * tripAngle * (isSumin ? tripProgress : 1) : f.wobble && f.recover ? Math.sin(time * 35) * .13 : 0;
    if (isSumin) {
        let frame: number = SUMIN_FRAMES.idle;
        if (f.trip || blocking || f.crouch) frame = SUMIN_FRAMES.block;
        else if (f.y < 0) frame = f.vy <= -340 || (f.vy >= 0 && f.y >= -16) ? SUMIN_FRAMES.takeoff : SUMIN_FRAMES.jump;
        else if (f.attack || (!f.hit && f.suminSwing > SUMIN_FOLLOW_TIME)) frame = SUMIN_FRAMES.snap;
        else if (!f.hit && f.suminSwing > 0) frame = SUMIN_FRAMES.followThrough;
        else if (f.walk) frame = SUMIN_FRAMES.walk;
        sprite.setFrame(frame);
    } else {
        sprite.setFrame(f.hit ? 10 : f.trip ? 4 : f.attack ? (f.attack === 'punch' ? 5 : 6)
            : f.recover && f.last ? (f.last === 'ultimate' ? ultimates[f.spec.key].pose : PUNCH.pose) : f.crouch ? 4 : f.y < 0 ? 3 : f.walk ? 1 + Math.floor(time * 9) % 2 : 0);
    }
    f.shield.x = f.x + f.face * 51 * f.scale;
    f.shield.y = floor - 65 * f.scale;
    f.shield.alpha = blocking ? (isSumin ? .35 : .86) : 0;
}

