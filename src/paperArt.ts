import { game } from './engine.js';
import { fighters, floor, ink, paper } from './roster.js';

const TAU = Math.PI * 2;
function oval(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string, edge?: string): void {
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, TAU);
    c.fillStyle = color;
    c.fill();
    if (edge) { c.strokeStyle = edge; c.lineWidth = 5; c.stroke(); }
}
function line(c: CanvasRenderingContext2D, x: number, y: number, a: number, b: number, color: string, width: number): void {
    c.beginPath(); c.moveTo(x, y); c.lineTo(a, b); c.strokeStyle = color; c.lineWidth = width; c.lineCap = 'round'; c.stroke();
}
function rose(c: CanvasRenderingContext2D, x: number, y: number, r: number): void {
    for (let i = 0; i < 7; i++) {
        const a = i * TAU / 7;
        oval(c, x + Math.cos(a) * r * .37, y + Math.sin(a) * r * .37, r * .53, r * .47, i % 2 ? '#453445' : '#302631');
    }
    oval(c, x, y, r * .32, r * .25, '#6a4a62');
}
export function paintPaperArt(): void {
    const palettes = [
        ['#f6dac4', '#acd7bf', '#72ab95', '#b48463'],
        ['#e9bb91', '#e5ad86', '#ffe9c3', '#a77452'],
        ['#514154', '#332a3b', '#5d4c60', '#271e2b'],
    ];
    palettes.forEach(([sky, board, mat, edge], stage) => {
        game.paint('arena-' + stage, 1280, 720, c => {
            const gradient = c.createLinearGradient(0, 0, 0, 720);
            gradient.addColorStop(0, sky); gradient.addColorStop(1, board);
            c.fillStyle = gradient; c.fillRect(0, 0, 1280, 720);
            c.fillStyle = board; c.beginPath(); c.roundRect(38, 119, 1204, 544, 26); c.fill();
            for (let i = 0; i < 550; i++) {
                c.fillStyle = i % 2 ? '#ffffff24' : '#28203016';
                c.fillRect((i * 173.17) % 1280, (i * 59.73) % 720, 3 + i % 10, 1);
            }
            c.strokeStyle = '#fff5de2e'; c.lineWidth = 1;
            for (let x = 68; x < 1230; x += 38) c.strokeRect(x, 136, 38, 491);
            for (let y = 136; y < 630; y += 38) c.strokeRect(68, y, 1140, 38);
            for (let i = 0; i < 13; i++) {
                const x = 83 + i * 92;
                if (stage === 2) rose(c, x, 622 + (i % 2) * 16, 22);
                else {
                    c.save(); c.translate(x, 637 - (i % 3) * 12); c.rotate((i % 5 - 2) * .15);
                    c.fillStyle = ['#f2bfd3', '#f7d99e', '#b3d8e7'][i % 3]; c.fillRect(-25, -8, 50, 16); c.restore();
                }
            }
            c.fillStyle = edge; c.fillRect(79, floor + 28, 1122, 26);
            for (let x = 85; x < 1200; x += 13) line(c, x, floor + 43, x + 5, floor + 34, '#20182755', 2);
            c.fillStyle = mat; c.fillRect(79, floor - 12, 1122, 41);
            line(c, 80, floor - 10, 1200, floor - 10, '#fff6e3ba', 3);
            for (const x of [115, 1165]) {
                line(c, x, floor - 5, x, floor + 18, '#fff6e3a0', 3);
                line(c, x - 12, floor + 7, x + 12, floor + 7, '#fff6e3a0', 3);
            }
            c.fillStyle = '#675273';
            c.fillRect(0, 0, 1280, 126);
            c.fillRect(0, 651, 1280, 69);
            line(c, 0, 126, 1280, 126, '#ad98bc', 2);
            line(c, 0, 651, 1280, 651, '#ad98bc', 2);
        });
    });
    game.paint('rose', 240, 256, c => {
        line(c, 114, 132, 127, 236, ink, 8);
        oval(c, 116, 178, 32, 10, '#53675a');
        oval(c, 145, 193, 29, 9, '#53675a');
        rose(c, 117, 85, 69);
        for (const [x, y] of [[31, 120], [202, 43], [205, 161], [176, 221]]) oval(c, x, y, 7, 3, '#805a76');
    });
    fighters.forEach((fighter, index) => game.paint(fighter.key, 220, 164, (c, frame) => {
        const extended = frame === 7 ? 28 : frame === 8 ? 45 : frame === 9 ? 41 : 0;
        const low = frame === 4 || frame === 9 ? 16 : 0;
        const lean = frame === 5 ? -9 : frame === 6 ? -15 : extended * .28;
        const walk = frame === 1 ? 14 : frame === 2 ? -14 : 0;
        c.translate(lean, low);
        const foot = 143 - low;
        oval(c, 88 + walk, foot, 19, 11, fighter.shade, paper);
        oval(c, 130 - walk + (frame === 8 || frame === 9 ? 33 : 0), foot - (frame === 8 ? 30 : 0), 20, 11, fighter.shade, paper);
        oval(c, 109, 83, 51, frame === 6 ? 39 : 47, frame === 10 ? '#ffffff' : fighter.color, '#fffaf0');
        oval(c, 108, 106, 32, 17, '#ffffff47');
        oval(c, 105, 77, 4, 7, ink); oval(c, 132, 76, 4, 7, ink);
        oval(c, 92, 90, 9, 5, '#ec7e98'); oval(c, 144, 88, 9, 5, '#ec7e98');
        c.beginPath(); c.arc(119, 86, 6, .2, Math.PI - .2); c.strokeStyle = ink; c.lineWidth = 2; c.stroke();
        oval(c, 67, 106, 13, 11, fighter.color, paper);
        const px = 147 + extended * .57;
        const py = frame === 9 ? 120 : frame === 8 ? 88 : 102;
        oval(c, px - 4, py, 13, 10, fighter.color, paper);
        if (index === 0) {
            rose(c, 82, 49, 12);
            c.beginPath(); c.moveTo(px, py + 10); c.arc(px, py + 10, 32, -1.4, -.42); c.closePath(); c.fillStyle = '#ffe6ef'; c.fill();
            for (const a of [-1.4, -1.14, -.9, -.65, -.42]) line(c, px, py + 10, px + Math.cos(a) * 31, py + 10 + Math.sin(a) * 31, fighter.shade, 2);
        } else if (index === 1) {
            line(c, 66, 62, 137, 51, '#e49bb6', 10);
            line(c, px, py, px + 29, py - 14, '#fff9e4', 14); line(c, px + 19, py - 9, px + 31, py - 15, '#bc8abc', 13);
        } else if (index === 2) {
            line(c, 78, 57, 99, 47, '#5c9bb9', 2); line(c, 99, 47, 124, 53, '#5c9bb9', 2);
            c.save(); c.translate(px - 3, py + 5); c.rotate(-.48); c.fillStyle = '#ad784b'; c.fillRect(0, -9, 48, 18);
            for (let i = 5; i < 48; i += 7) line(c, i, -8, i, i % 2 ? -2 : 3, '#fbe2a4', 1.5);
            c.restore();
        } else {
            oval(c, 106, 77, 2, 2, paper); oval(c, 133, 75, 2, 2, paper);
            line(c, px + 7, py, px + 36, py - 13, '#f0e8df', 6); line(c, px + 7, py, px + 37, py + 3, '#f0e8df', 6);
            oval(c, px + 1, py - 7, 6, 6, '#7caa92', paper); oval(c, px + 1, py + 7, 6, 6, '#7caa92', paper);
        }
    }, { frames: 11 }));
    game.paint('shield', 76, 108, c => {
        c.fillStyle = '#e2f0f5'; c.strokeStyle = '#fff9ec'; c.lineWidth = 5;
        c.beginPath(); c.moveTo(38, 5); c.lineTo(70, 23); c.lineTo(64, 70); c.lineTo(37, 101); c.lineTo(11, 72); c.lineTo(5, 23); c.closePath(); c.fill(); c.stroke();
        line(c, 38, 10, 37, 97, '#88a1b8', 2); line(c, 9, 26, 64, 70, '#a8bfce', 2); line(c, 68, 26, 12, 70, '#a8bfce', 2);
    });
    game.paint('ribbon', 44, 46, (c, f) => {
        c.fillStyle = f ? '#e990ac' : '#8c7886'; c.fillRect(12, 20, 8, 23); c.fillRect(24, 20, 8, 23);
        oval(c, 22, 17, 13, 13, f ? '#ffd486' : '#b6a4ad', paper);
        oval(c, 22, 17, 5, 5, f ? '#ef9e6e' : '#897384');
    }, { frames: 2 });
    game.paint('panel', 1020, 500, c => {
        c.fillStyle = '#3c273550'; c.beginPath(); c.roundRect(10, 17, 1000, 476, 22); c.fill();
        c.fillStyle = '#675273'; c.strokeStyle = '#ad98bc'; c.lineWidth = 5;
        c.beginPath(); c.roundRect(7, 5, 1000, 474, 22); c.fill(); c.stroke();
    });
    game.sound.defineAll({
        'ultimate-ready': { type: 'triangle', notes: [262, 392, 523], duration: .26, volume: .28 },
        bloom: { type: 'sine', notes: [784, 659, 523], duration: .37, volume: .42 },
        glue: { type: 'triangle', freq: 130, freqEnd: 480, duration: .32, volume: .38 },
        quake: { type: 'noise', duration: .31, filter: { type: 'lowpass', freq: 460, freqEnd: 90 }, volume: .65 },
        rush: { type: 'square', notes: [530, 920, 690], duration: .19, volume: .22 },
        punch: { type: 'triangle', freq: 440, freqEnd: 190, duration: .11, volume: .35 },
        kick: { type: 'triangle', freq: 175, freqEnd: 55, duration: .19, volume: .4 },
        sweep: { type: 'noise', duration: .19, filter: { type: 'lowpass', freq: 1350, freqEnd: 170 }, volume: .32 },
        block: { type: 'triangle', freq: 130, freqEnd: 66, duration: .14, volume: .35 },
        air: { type: 'triangle', freq: 380, freqEnd: 630, duration: .12, volume: .18 },
        win: { type: 'triangle', notes: [440, 550, 660, 880], duration: .45, volume: .28 },
        loss: { type: 'triangle', notes: [440, 370, 277], duration: .4, volume: .27 },
        tune: [{ type: 'triangle', tempo: 114, notes: 'C4 E4 G4 E4 A3 C4 E4 G4 F3 A3 C4 E4 G3 B3 D4 -', volume: .16 }],
    });
}

