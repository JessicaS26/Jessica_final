import { game } from './engine.js';
import assets from './assets.json';

const uploaded = new Set(
    Object.values(assets.packs).flat().map((asset: { key: string }) => asset.key),
);

export function customClip(key: string): (() => void) | undefined {
    if (!uploaded.has(key) || game.sound.muted) return;
    try { return game.sound.sample(key); }
    catch { return; }
}

export type FighterCue = 'jump' | 'punch' | 'kick' | 'sweep' | 'block' | 'hit' | 'win' | 'lose' | 'ultimate';
export function fighterCue(fighter: string, cue: FighterCue, fallback?: string): void {
    if (!customClip(`sfx-${fighter}-${cue}`) && fallback) game.sound.play(fallback);
}
