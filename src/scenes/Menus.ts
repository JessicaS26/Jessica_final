import { game } from '../engine.js';
import { fighters, stages, ultimates } from '../roster.js';
import { resetMatch, rivalAt, run, start } from '../run.js';
import { controller } from '../controls.js';
import { customClip } from '../customAudio.js';
import { introCards } from '../storyText.js';

const WHITE = '#fff8f3';
export function label(msg: string, x: number, y: number, size = 22, color = WHITE) {
    return game.text(msg, x, y, { size, font: size >= 40 ? 'serif-bold' : 'sans-bold', color });
}
function button(text: string, x: number, y: number, onClick: () => void, style = 'flat') {
    return game.ui.button({ anchor: 'center', x: x - 640, y: y - 360, h: 47, text, style, onClick });
}
function panel(): void {
    game.background.color('#35283f');
    game.spawn({ texture: 'panel', x: 640, y: 365, layer: 'back' });
}
function goPlay(): void {
    resetMatch();
    game.scenes.go('play');
}
export const PaperTitle = {
    name: 'title',
    enter() {
        game.background.picture('arena-2', 'stretch');
        game.spawn({ texture: 'panel', x: 640, y: 347, layer: 'back', width: 1020 });
        const rose = game.spawn({ texture: 'rose', x: 640, y: 198, layer: 'world', scale: .5 });
        game.tween.to(rose, { y: 189 }, { duration: 1.5, yoyo: true, loop: true });
        label('black rose.', 640, 305, 90);
        label('INFECTION SURVIVAL', 640, 378, 29);
        label('A paper-craft fighting game', 640, 428, 22);
        for (const [i, spec] of fighters.entries()) {
            const s = game.spawn({ texture: spec.key, x: i < 2 ? 262 + i * 113 : 905 + (i - 2) * 113, y: 377, layer: 'world', scale: .65 });
            s.sx = i < 2 ? .65 : -.65;
        }
        const next = () => { game.sound.play('air'); game.scenes.go('select'); };
        button('Play', 640, 502, next, 'good');
        game.step('title-input', () => {
            if (game.input.keyPressed('Space') || game.input.keyPressed('Enter') || controller().action) next();
        });
    },
};

let randomPlayer = false;
let randomRival = false;
let selectedRival = 1;
let choosingRival = false;
export const Select = {
    name: 'select',
    enter() {
        game.background.gradient('#33263e', '#675273');
        game.spawn({ texture: 'panel', x: 640, y: 535, layer: 'back', width: 1110, height: 300 });
        label('Choose your fighters', 640, 62, 53);
        const redraw = () => game.scenes.go('select');
        button('Arcade Ladder', 400, 121, () => { run.mode = 'arcade'; choosingRival = false; redraw(); }, run.mode === 'arcade' ? 'good' : 'flat');
        button('Local vs CPU', 640, 121, () => { run.mode = 'cpu'; redraw(); }, run.mode === 'cpu' ? 'good' : 'flat');
        button('Local vs Gamepad', 880, 121, () => {
            if (game.input.gamepads[0]?.connected) { run.mode = 'pad'; redraw(); }
        }, run.mode === 'pad' ? 'good' : 'flat');
        const modeHelp = label('', 640, 165, 18);
        game.step('pad-availability', () => {
            const connected = Boolean(game.input.gamepads[0]?.connected);
            modeHelp.text = run.mode === 'arcade' ? 'Win two rounds against each of three rivals.'
                : connected ? 'Choose both fighters and a stage.' : 'Choose a CPU rival or connect a gamepad for player two.';
        });
        const rival = run.mode === 'arcade' ? rivalAt(0) : selectedRival;
        [run.player, rival].forEach((index, side) => {
            const x = side ? 925 : 355;
            const random = side ? run.mode !== 'arcade' && randomRival : randomPlayer;
            const fighter = fighters[index];
            if (random) label('?', x, 265, 109);
            else {
                const preview = game.spawn({ texture: fighter.key, x, y: 243, layer: 'world', scale: 1.25 });
                preview.sx = side ? -1.25 : 1.25;
            }
            label(side ? run.mode === 'pad' ? 'PLAYER 2' : 'CPU RIVAL' : 'PLAYER 1', x, 344, 17);
            label(random ? 'Mystery fighter' : fighter.name, x, 378, 38);
            if (!random) label(ultimates[fighter.key].name, x, 407, 17, fighter.color);
        });
        label('VS', 640, 274, 52);
        const choose = (index: number) => {
            if (choosingRival) {
                randomRival = index < 0;
                if (index >= 0) selectedRival = index;
            } else {
                randomPlayer = index < 0;
                if (index >= 0) run.player = index;
            }
            redraw();
        };
        fighters.forEach((f, i) => {
            const x = 328 + i * 154;
            const selected = choosingRival ? !randomRival && selectedRival === i : !randomPlayer && run.player === i;
            game.spawn({ texture: f.key, x, y: 454, layer: 'world', scale: .48,
                pointer: { onTap: () => choose(i) } });
            button(f.name, x, 523, () => choose(i), selected ? 'pink' : 'flat');
        });
        label('?', 944, 453, 43);
        button('Random', 944, 523, () => choose(-1), (choosingRival ? randomRival : randomPlayer) ? 'pink' : 'flat');
        if (run.mode !== 'arcade') {
            button(choosingRival ? 'Picking rival' : 'Picking player 1', 425, 593, () => { choosingRival = !choosingRival; redraw(); });
            button(stages[run.stage], 698, 593, () => { run.stage = (run.stage + 1) % stages.length; redraw(); });
        } else {
            label('Starts on the Pastel Cutting Mat', 550, 593, 22);
        }
        button('Back', 217, 643, () => game.scenes.go('title'));
        button('Start duel', 1004, 643, () => {
            if (run.mode === 'pad' && !game.input.gamepads[0]?.connected) return;
            if (randomPlayer) run.player = game.rng.int(0, 3);
            run.rival = randomRival ? game.rng.int(0, 3) : selectedRival;
            start(!game.save.read('tutorial-complete', false));
        }, 'good');
    },
};
let stopNarration: (() => void) | undefined;
export const Story = {
    name: 'story',
    enter() {
        panel();
        game.spawn({ texture: 'rose', x: 640, y: 245, layer: 'world', scale: .68 });
        let index = 0;
        const heading = label('', 640, 365, 52);
        const first = label('', 640, 427, 25);
        const second = label('', 640, 463, 25);
        const progress = label('', 640, 590, 19);
        const showCard = () => {
            const card = introCards[index];
            stopNarration?.();
            stopNarration = customClip(card.audio);
            heading.text = card.heading;
            first.text = card.lines[0];
            second.text = card.lines[1];
            progress.text = (index + 1) + ' / ' + introCards.length + '   •   Space to continue';
        };
        const advance = () => {
            if (index + 1 === introCards.length) goPlay();
            else { index++; showCard(); }
        };
        button('Continue', 640, 537, advance, 'good');
        button('Replay voice', 440, 537, showCard);
        button('Skip intro', 840, 537, goPlay);
        showCard();
        game.step('story-input', () => {
            if (game.input.keyPressed('Space') || game.input.keyPressed('Enter') || controller().action) advance();
        });
    },
    exit() { stopNarration?.(); stopNarration = undefined; },
};
export const Results = {
    name: 'gameover',
    enter() {
        panel();
        const roster = run.result === 0 ? run.player : run.rival;
        const win = run.result === 0;
        game.spawn({ texture: fighters[roster].key, x: 640, y: 248, layer: 'world' });
        label(run.mode === 'arcade' ? win ? 'Studio secured!' : 'Ladder over' : fighters[roster].name + ' wins!', 640, 351, 55);
        label(fighters[roster].name + ' won the match', 640, 399, 23);
        label('Rounds  ' + run.wins.join('–') + '     •     Winner health  ' + Math.ceil(run.lastHealth) + '%', 640, 444);
        label('Perfect rounds  ' + run.perfect + '     •     Win streak  ' + run.streak, 640, 480);
        if (run.mode === 'arcade') label('Rivals beaten  ' + (win ? 3 : run.stage) + ' / 3', 640, 516, 20);
        const retry = () => start(false);
        button(run.mode === 'arcade' ? 'New run' : 'Rematch', 560, 564, retry, 'good');
        button('Fighter select', 743, 564, () => game.scenes.go('select'));
    },
};
export const PaperPause = {
    name: 'pause',
    enter() {
        game.spawn({ texture: 'panel', x: 640, y: 360, layer: 'hud', width: 710 });
        label('Paused', 640, 256, 52);
        label('Arrows / WASD • Space   |   Stick • A', 640, 315, 22);
        label('Back blocks • Forward + Action kicks • Down + Action sweeps', 640, 351, 17);
        label('When the ultimate meter is full, press Q or gamepad Y.', 640, 376, 16);
        button('Resume', 500, 409, () => game.scenes.pop(), 'good');
        button('Restart', 640, 409, goPlay);
        button(game.sound.muted ? 'Unmute' : 'Mute', 779, 409, () => {
            if (game.sound.muted) game.commands.unmute(); else game.commands.mute();
            game.save.write('paper-muted', game.sound.muted);
            game.scenes.pop();
            game.scenes.push('pause');
        });
        button('Return to menu', 640, 466, () => game.scenes.go('select'));
        game.step('pause-input', () => {
            if (game.input.keyPressed('Escape') || game.input.keyPressed('KeyP') || controller().start) game.scenes.pop();
        });
    },
};

