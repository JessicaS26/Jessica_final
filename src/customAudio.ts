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

export type FighterCue = 'jump' | 'punch' | 'block' | 'hit' | 'win' | 'lose' | 'ultimate';
export function fighterCue(fighter: string, cue: FighterCue, fallback?: string): void {
    const stop = customClip(`sfx-${fighter}-${cue}`) ?? (fighter === 'sumin' ? customClip(`sfx-petal-${cue}`) : undefined);
    if (!stop && fallback) game.sound.play(fallback);
}
