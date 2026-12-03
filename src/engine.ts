import Phaser from 'phaser';
import { loadAudio, muteAudio, sound, unlockAudio } from './audio.js';

const WIDTH = 1280;
const HEIGHT = 720;
type Depth = 'back' | 'world' | 'front' | 'hud';
const depth = { back: 0, world: 10, front: 20, hud: 30 };
type Screen = { name: string; enter(): void; exit?(): void };
type Scope = { screen: Screen; root: Phaser.GameObjects.Container; step?: (dt: number) => void };
let native: Phaser.Scene;
const screens = new Map<string, Screen>();
const stack: Scope[] = [];
const top = () => stack[stack.length - 1];
let pending: (() => void) | undefined;
let delay = 0;
const brushes: Array<(scene: Phaser.Scene) => void> = [];
const keys = new Set<string>();
let pressed = new Set<string>();
let nextPress = new Set<string>();
const textureFrames = new Set<string>();
const debug = new Map<string, (...args: string[]) => string>();
let inspect = () => ({});

function enter(name: string) {
    const screen = screens.get(name);
    if (!screen) throw new Error('Unknown screen: ' + name);
    stack.push({ screen, root: native.add.container(0, 0).setDepth(stack.length * 100) });
    screen.enter();
}
function leave() {
    const scope = stack.pop();
    scope?.screen.exit?.();
    scope?.root.destroy();
}
function settle() {
    const next = pending;
    pending = undefined;
    next?.();
}
function add<T extends Phaser.GameObjects.GameObject>(item: T, z: number): T {
    (item as T & {setDepth(n: number): T}).setDepth(z);
    const root = top().root;
    root.add(item);
    root.sort('depth');
    return item;
}
const rgb = (value: string) => Phaser.Display.Color.HexStringToColor(value).color;

export class Sprite {
    constructor(readonly image: Phaser.GameObjects.Image) {}
    face(direction: number) { this.image.setFlipX(direction < 0); }
    get x() { return this.image.x; }
    set x(value: number) { this.image.x = value; }
    get y() { return this.image.y; }
    set y(value: number) { this.image.y = value; }
    set sx(value: number) { this.image.scaleX = value; }
    set sy(value: number) { this.image.scaleY = value; }
    set rot(value: number) { this.image.rotation = value; }
    set tint(value: string) { this.image.setTint(rgb(value)); }
    set alpha(value: number) { this.image.alpha = value; }
    setFrame(frame: number) {
        if (textureFrames.has(this.image.texture.key)) this.image.setFrame(frame);
    }
}

type Bar = {
    x: number; y: number; width: number; height?: number; max: number; value?: number;
    shape?: string; thickness?: number; style: string; track: string; fill: string;
    borderColor?: string; direction?: string;
};
type Button = { x: number; y: number; anchor: string; h: number; text: string; style: string; onClick(): void };
type Burst = { x: number; y: number; count: number; frame: string; layer: Depth; speed: number[]; lifespan: number[]; color: string[] };
function button({ x, y, h, text, style, onClick }: Button) {
    const scope = top();
    const selected = style === 'good' || style === 'pink';
    const fill = selected ? 0xfff8f3 : 0x4d3b59;
    const caption = add(native.add.text(WIDTH / 2 + x, HEIGHT / 2 + y, text, {
        fontFamily: 'system-ui, sans-serif', fontSize: '19px', fontStyle: 'bold',
        color: selected ? '#34263f' : '#fff8f3',
    }).setOrigin(.5), 42);
    const plate = add(native.add.rectangle(caption.x, caption.y, Math.max(h, caption.width + 28), h, fill)
        .setStrokeStyle(2, 0xa795b2).setInteractive({ useHandCursor: true }), 41);
    plate.on('pointerover', () => plate.setFillStyle(selected ? 0xeadfed : 0x705982));
    plate.on('pointerout', () => plate.setFillStyle(fill));
    plate.on('pointerup', () => { if (top() === scope) onClick(); });
    return caption;
}

export const game = {
    start() {
        return new Promise<void>(resolve => {
            new Phaser.Game({
                type: Phaser.AUTO, width: WIDTH, height: HEIGHT, parent: 'game',
                backgroundColor: '#2e2336',
                scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
                scene: {
                    create(this: Phaser.Scene) {
                        native = this;
                        for (const paint of brushes) paint(this);
                        window.addEventListener('keydown', event => {
                            if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.code)) event.preventDefault();
                            if (!keys.has(event.code)) nextPress.add(event.code);
                            keys.add(event.code);
                            unlockAudio();
                        });
                        window.addEventListener('keyup', event => keys.delete(event.code));
                        window.addEventListener('blur', () => { keys.clear(); nextPress.clear(); });
                        this.input.on('pointerdown', unlockAudio);
                        if (import.meta.env.DEV && new URLSearchParams(location.search).has('debug')) {
                            Object.assign(window, { blackRose: {
                                command(name: string, ...args: string[]) { return debug.get(name)?.(...args); },
                                state: () => ({ screen: top()?.screen.name, ...inspect() }),
                            } });
                        }
                        resolve();
                    },
                    update(_time: number, ms: number) {
                        const dt = Math.min(.033, ms / 1000);
                        settle();
                        if (delay > 0) { delay -= dt; return; }
                        pressed = nextPress;
                        nextPress = new Set();
                        top()?.step?.(dt);
                        settle();
                    },
                },
            });
        });
    },
    scenes: {
        register(screen: Screen) { screens.set(screen.name, screen); },
        go(name: string) { pending = () => { while (stack.length) leave(); enter(name); }; },
        push(name: string) { pending = () => enter(name); },
        pop() { pending = () => { if (stack.length > 1) leave(); }; },
    },
    step(_id: string, callback: (dt: number) => void) { top().step = callback; },
    paint(name: string, w: number, h: number, draw: (ctx: CanvasRenderingContext2D, frame: number) => void, options?: {frames: number}) {
        brushes.push(scene => {
            const frames = options?.frames ?? 1;
            const texture = scene.textures.createCanvas(name, w * frames, h)!;
            const ctx = texture.getContext();
            for (let i = 0; i < frames; i++) {
                ctx.save();
                ctx.translate(i * w, 0);
                ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
                draw(ctx, i);
                ctx.restore();
                if (options) texture.add(i, 0, i * w, 0, w, h);
            }
            if (options) textureFrames.add(name);
            texture.refresh();
        });
    },
    spawn(o: { id?: string; x: number; y: number; texture: string; layer?: Depth; scale?: number; width?: number; height?: number; alpha?: number; pointer?: {onTap(): void} }) {
        const scope = top();
        const image = add(native.add.image(o.x, o.y, o.texture, textureFrames.has(o.texture) ? 0 : undefined), depth[o.layer ?? 'world']);
        image.setName(o.id ?? o.texture).setScale(o.scale ?? 1).setAlpha(o.alpha ?? 1);
        if (o.width || o.height) image.setDisplaySize(o.width ?? image.width * o.height! / image.height, o.height ?? image.height * o.width! / image.width);
        if (o.pointer) image.setInteractive({useHandCursor: true}).on('pointerup', () => { if (top() === scope) o.pointer?.onTap(); });
        return new Sprite(image);
    },
    text(text: string, x: number, y: number, o: {size: number; font: string; color: string; layer?: Depth}) {
        const label = add(native.add.text(x, y, text, {
            fontFamily: o.font.startsWith('serif') ? 'Georgia, serif' : 'system-ui, sans-serif',
            fontStyle: 'bold', color: o.color, fontSize: o.size + 'px',
        }).setOrigin(.5), depth[o.layer ?? 'hud'] + 1);
        return {
            get text() { return label.text; }, set text(value: string) { if (value !== label.text) label.setText(value); },
            set x(value: number) { label.x = value; }, set y(value: number) { label.y = value; },
            set color(value: string) { if (value !== label.style.color) label.setColor(value); },
        };
    },
    background: {
        picture(key: string, _fit: string) { add(native.add.image(WIDTH / 2, HEIGHT / 2, key).setDisplaySize(WIDTH, HEIGHT), -10); },
        color(color: string) { add(native.add.rectangle(0, 0, WIDTH, HEIGHT, rgb(color)).setOrigin(0), -10); },
        gradient(a: string, b: string) {
            const key = a + b;
            if (!native.textures.exists(key)) {
                const t = native.textures.createCanvas(key, 8, HEIGHT)!;
                const ctx = t.getContext(), brush = ctx.createLinearGradient(0, 0, 0, HEIGHT);
                brush.addColorStop(0, a); brush.addColorStop(1, b);
                ctx.fillStyle = brush; ctx.fillRect(0, 0, 8, HEIGHT); t.refresh();
            }
            this.picture(key, 'stretch');
        },
    },
    ui: {
        button,
        pauseButton() { button({ x: 595, y: -318, h: 41, anchor: 'center', text: 'Ⅱ', style: 'flat', onClick: () => game.scenes.push('pause') }); },
        muteButton() {
            const caption = button({x: 522, y: -318, h: 41, anchor: 'center', text: sound.muted ? 'Off' : 'Sound', style: 'flat',
                onClick: () => { muteAudio(!sound.muted); caption.setText(sound.muted ? 'Off' : 'Sound'); }});
        },
    },
    bars: {
        create(o: Bar) {
            const g = add(native.add.graphics(), 30);
            let value = Number.NaN;
            function redraw(amount: number) {
                if (amount === value) return;
                value = amount;
                const pct = Phaser.Math.Clamp(amount / o.max, 0, 1);
                g.clear();
                if (o.shape === 'ring') {
                    const radius = (o.width - o.thickness!) / 2;
                    g.lineStyle(o.thickness!, rgb(o.track)); g.strokeCircle(o.x, o.y, radius);
                    if (pct > 0) {
                        g.lineStyle(o.thickness!, rgb(o.fill)); g.beginPath();
                        g.arc(o.x, o.y, radius, -Math.PI / 2, (pct * 2 - .5) * Math.PI);
                        g.strokePath();
                    }
                } else {
                    const h = o.height!, x = o.x - o.width / 2, y = o.y - h / 2, w = o.width * pct;
                    g.fillStyle(rgb(o.track)); g.fillRoundedRect(x, y, o.width, h, h / 3);
                    if (w > 0) {
                        g.fillStyle(rgb(o.fill)); g.fillRoundedRect(o.direction === 'left' ? x + o.width - w : x, y, w, h, Math.min(h / 3, w / 2));
                    }
                    if (o.borderColor) { g.lineStyle(2, rgb(o.borderColor)); g.strokeRoundedRect(x, y, o.width, h, h / 3); }
                }
            }
            redraw(o.value ?? o.max);
            return { set value(amount: number) { redraw(amount); } };
        },
    },
    input: {
        keyDown(code: string) { return keys.has(code); },
        keyPressed(code: string) { return pressed.has(code); },
        get gamepads() {
            const buttons: Record<string, number> = {a: 0, y: 3, start: 9};
            return Array.from(navigator.getGamepads?.() ?? []).filter(p => p?.connected).map(pad => ({
                connected: true,
                axis(name: 'lx' | 'ly') { return pad!.axes[name === 'lx' ? 0 : 1] ?? 0; },
                button(name: string) { return pad!.buttons[buttons[name]]?.pressed ?? false; },
            }));
        },
    },
    rng: { between: Phaser.Math.FloatBetween, int: Phaser.Math.Between },
    save: {
        read<T>(key: string, fallback: T): T {
            try { const raw = localStorage.getItem('black-rose-v4:' + key); return raw === null ? fallback : JSON.parse(raw); } catch { return fallback; }
        },
        write(key: string, value: unknown) {
            try { localStorage.setItem('black-rose-v4:' + key, JSON.stringify(value)); } catch { /* storage unavailable */ }
        },
    },
    tween: {
        to(sprite: Sprite, target: {x?: number; y?: number; alpha?: number}, o: {duration: number; yoyo?: boolean; loop?: boolean; destroyOnComplete?: boolean}) {
            const tween = native.tweens.add({ targets: sprite.image, ...target, duration: 1000 * o.duration, yoyo: o.yoyo, repeat: o.loop ? -1 : 0,
                onComplete: () => { if (o.destroyOnComplete) sprite.image.destroy(); } });
            sprite.image.once('destroy', () => tween.remove());
        },
    },
    particles: {
        burst(o: Burst) {
            const g = add(native.add.graphics(), depth[o.layer]);
            const pieces = Array.from({ length: o.count }, () => {
                const angle = Math.random() * Math.PI * 2, speed = Phaser.Math.FloatBetween(o.speed[0], o.speed[1]);
                return {vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, color: rgb(Phaser.Utils.Array.GetRandom(o.color)), size: Phaser.Math.Between(2, 6)};
            });
            const life = o.lifespan[1];
            const effect = { time: 0 };
            const draw = () => {
                g.clear();
                for (const piece of pieces) {
                    g.fillStyle(piece.color, 1 - effect.time / life);
                    const x = o.x + piece.vx * effect.time, y = o.y + piece.vy * effect.time + 70 * effect.time ** 2;
                    if (o.frame.endsWith('square')) g.fillRect(x, y, piece.size, piece.size);
                    else if (o.frame.endsWith('spark')) g.fillEllipse(x, y, piece.size * 3, piece.size);
                    else if (o.frame.endsWith('petal')) g.fillEllipse(x, y, piece.size, piece.size * 2);
                    else g.fillCircle(x, y, piece.size);
                }
            };
            draw();
            const tween = native.tweens.add({targets: effect, time: life, duration: life * 1000, onUpdate: draw, onComplete: () => g.destroy()});
            g.once('destroy', () => tween.remove());
        },
    },
    feel: {
        shake(force: number, seconds: number) { native.cameras.main.shake(seconds * 1000, force / WIDTH); },
        hitstop(seconds: number) { delay = Math.max(delay, seconds); },
    },
    sound,
    commands: { mute() { muteAudio(true); }, unmute() { muteAudio(false); } },
    assets: {
        load(assets: { baseURL: string; packs: Record<string, {key: string; url: string}[]> }, o: {pack: string}) {
            return loadAudio(assets.baseURL, assets.packs[o.pack] ?? []);
        },
    },
    cheats: { add(entry: {name: string; does: string; args: string; run: (...args: string[]) => string}) { debug.set(entry.name, entry.run); } },
    inspect: { state(read: () => object) { inspect = read; } },
};
