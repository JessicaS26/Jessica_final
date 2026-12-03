import { game } from './engine.js';
import readyUrl from './art/sumin-jump-01.png?url';
import jumpUrl from './art/sumin-jump-02.png?url';
import blockUrl from './art/sumin-block-01.png?url';
import snapUrl from './art/sumin-ultimate-impact-01.png?url';
import followThroughUrl from './art/sumin-ultimate-impact-02.png?url';
import petalsUrl from './art/sumin-ultimate-petals-01.png?url';

export const SUMIN_FRAMES = { ready: 0, jump: 1, block: 2, snap: 3, followThrough: 4 } as const;
export const SUMIN_PETALS = 'sumin-bloom-petals';
const SPRITE_SIZE = 256;
const SCALE = .66;
const SOURCE_FLOOR = 232;
const GAME_BASELINE = 154;

async function loadImage(url: string): Promise<HTMLImageElement> {
    const image = new Image();
    image.src = url;
    await image.decode();
    return image;
}

export async function paintSuminArt(): Promise<void> {
    const [ready, jump, block, snap, followThrough, petals] = await Promise.all(
        [readyUrl, jumpUrl, blockUrl, snapUrl, followThroughUrl, petalsUrl].map(loadImage),
    );
    const poses = [ready, jump, block, snap, followThrough];
    const size = SPRITE_SIZE * SCALE;
    game.paint('sumin', 220, 164, (context, frame) => {
        context.filter = 'drop-shadow(0 0 1px #fff8f3)';
        context.drawImage(poses[frame], 110 - size / 2, GAME_BASELINE - SOURCE_FLOOR * SCALE, size, size);
    }, { frames: poses.length });
    game.paint(SUMIN_PETALS, 166, 138, context => {
        context.filter = 'drop-shadow(0 0 1px #ffe4f2)';
        context.drawImage(petals, 6, 60, 166, 138, 0, 0, 166, 138);
    });
}
