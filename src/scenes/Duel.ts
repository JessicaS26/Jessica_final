import { game } from '../engine.js';
import { confetti, makeFighter, pose, updateFighters, type Fighter } from '../combat.js';
import { ai, controller, idle, keyboard } from '../controls.js';
import { fighters, floor, ink, stages, ultimates, ULTIMATE_CHARGE } from '../roster.js';
import { afterRound, ROUND_TIME, run } from '../run.js';
import { label } from './Menus.js';

const LESSONS = [
    'Walk toward Pip, then step back.  •  Arrows / WASD',
    'Hold away from Pip to block the incoming punch.',
    'Let go of movement and land a fast punch.  •  Space',
    'Hold toward Pip and land a heavy kick.  •  Forward + Space',
    'Break Pip’s standing guard.  •  Down + Space',
];

let active: { a: Fighter; b: Fighter; close: (winner: number, reason: string) => void } | undefined;
export function award(winner: number, reason = 'KO'): void {
    if (!active || run.tutorial >= 0) return;
    if (reason === 'KO') run.health[1 - winner] = 0;
    active.close(winner, reason);
}
export function chargeUltimate(side: number): void {
    if (active && run.tutorial < 0) (side ? active.b : active.a).charge = ULTIMATE_CHARGE;
}
export const Duel = {
    name: 'play',
    enter() {
        const training = run.tutorial >= 0;
        const stage = training ? 0 : run.stage;
        const a = makeFighter(0, run.player, training ? 510 : 412);
        const partner = run.player === 1 ? 0 : 1;
        const b = makeFighter(1, training ? partner : run.rival, training ? 644 : 868);
        const partnerName = fighters[partner].name;
        game.background.picture('arena-' + stage, 'stretch');
        const light = stage === 2 ? '#fff3dc' : ink;
        const hudText = '#fff8f3';
        label(stages[stage], 640, 148, 29, light);
        label(training ? 'HOW TO PLAY' : run.mode === 'arcade' ? 'ARCADE LADDER   •   RIVAL ' + (stage + 1) + ' / 3' : 'LOCAL DUEL', 640, 183, 16, light);
        label(a.spec.name, 302, 37, 27, hudText);
        label(b.spec.name, 948, 37, 27, hudText);
        const left = game.bars.create({ x: 302, y: 72, width: 406, height: 24, max: 100, style: 'fighter', fill: a.spec.color, track: '#714d5f', borderColor: '#fff3dc' });
        const right = game.bars.create({ x: 948, y: 72, width: 378, height: 24, max: 100, style: 'fighter', fill: b.spec.color, track: '#714d5f', borderColor: '#fff3dc', direction: 'left' });
        const timer = game.bars.create({ x: 640, y: 68, width: 85, shape: 'ring', thickness: 7, style: 'flat', fill: '#f7c187', track: '#997c8e', max: ROUND_TIME });
        const clock = label('', 640, 68, 31, hudText);
        const round = label('', 640, 119, 15, hudText);
        const ribbons = [245, 295, 985, 1035].map(x => game.spawn({ texture: 'ribbon', x, y: 112, layer: 'hud', scale: .64 }));
        const ultimateHud = training ? [] : [a, b].map((fighter, i) => {
            const x = i ? 863 : 419;
            const landed = ultimates[fighter.spec.key];
            const bar = game.bars.create({ x, y: 114, width: 148, height: 7, max: ULTIMATE_CHARGE, value: 0,
                style: 'flat', fill: landed.color, track: '#392941' });
            const name = label(landed.name, x, 98, 15, hudText);
            return { bar, name, fighter, landed };
        });
        const leftTag = game.text('P1', a.x, floor - 152, { size: 17, font: 'sans-bold', color: light, layer: 'world' });
        const rightTag = game.text(run.mode === 'pad' && !training ? 'P2' : 'CPU', b.x, floor - 152, { size: 17, font: 'sans-bold', color: light, layer: 'world' });
        const notice = label('', 640, 294, 51, light);
        const help = label('', 640, 619, 21, light);
        label(training ? 'Learn one move at a time' : 'Move  WASD / Arrows    •    Action  Space    •    Ultimate  Q / Y    •    Pause  Esc', 640, 674, 19, hudText);
        let badgeUntil = training ? 0 : 1.05;
        let time = 0;
        let ending = 0;
        let winner = 0;
        let walkedIn = false;
        let taught = 0;
        let cancelled = false;
        const rivalAI = ai(run.mode === 'arcade' ? run.stage : 1);
        const stopMusic = game.sound.loop('tune');
        game.ui.pauseButton();
        game.ui.muteButton();
        let muted = game.sound.muted;
        const close = (side: number, reason: string) => {
            if (ending) return;
            winner = side;
            ending = 1.6;
            notice.text = reason === 'Draw' ? 'TIME • DRAW' : reason + '  /  ' + (side ? b.spec.name : a.spec.name);
            if (side >= 0) {
                confetti(side ? b : a);
                game.sound.play('win');
                game.feel.hitstop(.17);
            }
        };
        active = { a, b, close };

        const endTraining = () => {
            run.tutorial = -1;
            run.clock = ROUND_TIME;
            run.health = [100, 100];
            game.save.write('tutorial-complete', true);
            game.scenes.go('play');
        };
        game.step('duel', realDt => {
            const pad = controller();
            if (pad.start || game.input.keyPressed('Escape') || game.input.keyPressed('KeyP')) {
                game.scenes.push('pause');
                return;
            }
            if (game.sound.muted !== muted) {
                muted = game.sound.muted;
                game.save.write('paper-muted', muted);
            }
            if (training && run.tutorial > 0 && game.save.read('tutorial-complete', false) && game.input.keyPressed('Enter')) {
                endTraining();
                return;
            }
            if (cancelled) return;
            const dt = realDt * (run.slow ? .32 : 1);
            time += dt;
            clock.text = training ? '--' : String(Math.ceil(run.clock));
            timer.value = run.clock;
            round.text = training ? 'PRACTICE' : 'ROUND ' + run.round;
            left.value = run.health[0];
            right.value = run.health[1];
            ribbons.forEach((sprite, i) => sprite.setFrame(run.wins[i < 2 ? 0 : 1] > i % 2 ? 1 : 0));
            if (ending) {
                ending -= realDt;
                if (ending <= 0) {
                    cancelled = true;
                    if (winner >= 0) afterRound(winner);
                    else {
                        run.health = [100, 100]; run.clock = ROUND_TIME;
                        game.scenes.go('play');
                    }
                }
                return;
            }
            if (badgeUntil > 0) {
                badgeUntil -= dt;
                notice.text = badgeUntil > .42 ? 'ROUND ' + run.round : badgeUntil > 0 ? 'DUEL!' : '';
                return;
            }
            const keys = keyboard();
            const player = run.mode === 'pad' ? keys : {
                x: keys.x || pad.x, y: keys.y || pad.y, action: keys.action || pad.action,
                ultimate: keys.ultimate || pad.ultimate,
            };
            let opponent = idle;
            if (training) {
                help.text = (LESSONS[run.tutorial] ?? '').replaceAll('Pip', partnerName);
                const distance = Math.abs(a.x - b.x);
                taught += dt;
                if (run.tutorial === 1) {
                    if (distance > 101) opponent = { ...idle, x: b.face };
                    else if (taught > .7 && !b.attack && !b.recover) {
                        opponent = { ...idle, action: true, strike: 'punch' };
                        taught = 0;
                    }
                } else if (run.tutorial === 4) opponent = { ...idle, guard: true };
                if (run.tutorial === 0) {
                    if (player.x * a.face > 0 && distance < 120) walkedIn = true;
                    if (walkedIn && player.x * a.face < 0 && distance > 140) { run.tutorial++; taught = 0; }
                }
            } else {
                opponent = run.mode === 'pad' ? pad : run.passive ? idle : rivalAI(b, a, dt);
                if (!run.freeze) run.clock = Math.max(0, run.clock - dt);
            }

            const practiceGuard = training && run.tutorial === 1 && player.x * a.face < -.25;
            const events = updateFighters(a, b, practiceGuard ? { ...player, x: 0, guard: true } : player, opponent, dt, training);
            pose(a, time, b);
            pose(b, time, a);
            for (const { bar, name, fighter, landed } of ultimateHud) {
                bar.value = fighter.charge;
                name.text = landed.name + (fighter.attack === 'ultimate' ? '!' : fighter.charge === ULTIMATE_CHARGE ? '  •  READY' : '');
                name.color = fighter.attack === 'ultimate' || fighter.charge === ULTIMATE_CHARGE ? landed.color : hudText;
            }
            leftTag.x = a.x; leftTag.y = a.sprite.y - 60;
            rightTag.x = b.x; rightTag.y = b.sprite.y - 60;
            if (training) {
                const goal = ['walk', 'block', 'punch', 'kick', 'sweep'][run.tutorial];
                if (events.some(e => e.event === goal && e.side === (goal === 'block' ? 1 : 0))) {
                    run.tutorial++;
                    if (run.tutorial === LESSONS.length) endTraining();
                }
            } else if (run.health[0] <= 0 || run.health[1] <= 0 || run.clock <= 0) {
                const side = Math.sign(run.health[0] - run.health[1]);
                close(side === 0 ? -1 : side > 0 ? 0 : 1, side === 0 ? 'Draw' : run.clock <= 0 ? 'TIME' : 'KO');
            }
        });
        stopDuel = () => { stopMusic(); active = undefined; };
    },
    exit() { stopDuel(); },
};
let stopDuel = () => {};

