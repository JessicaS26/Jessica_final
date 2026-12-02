type Tone = {
    type: OscillatorType | 'noise';
    freq?: number; freqEnd?: number; duration?: number; volume?: number;
    notes?: number[] | string; tempo?: number;
    filter?: { type: BiquadFilterType; freq: number; freqEnd?: number };
};
type Asset = { key: string; url: string };
const tones = new Map<string, Tone | Tone[]>();
const samples = new Map<string, AudioBuffer>();
let context: AudioContext | undefined;
let master: GainNode | undefined;
let muted = false;
function audioContext() {
    if (!context) {
        context = new AudioContext();
        master = context.createGain();
        master.gain.value = muted ? 0 : .72;
        master.connect(context.destination);
    }
    return context;
}
export function unlockAudio(): void {
    const ctx = audioContext();
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {});
}
export function muteAudio(value: boolean): void {
    muted = value;
    if (master) master.gain.value = value ? 0 : .72;
}
function frequency(note: string): number {
    return 440 * 2 ** ((12 * (Number(note.at(-1)) + 1) + 'C D EF G A B'.indexOf(note[0]) - 69) / 12);
}
function synthesize(name: string, active?: Set<AudioScheduledSourceNode>): number {
    const spec = tones.get(name);
    if (!spec) return 0;
    const ctx = audioContext();
    const start = ctx.currentTime;
    let total = 0;
    for (const tone of Array.isArray(spec) ? spec : [spec]) {
        const notes = typeof tone.notes === 'string' ? tone.notes.split(/\s+/).map(note => note === '-' ? 0 : frequency(note)) : tone.notes ?? [tone.freq ?? 300];
        const beat = tone.tempo ? 60 / tone.tempo : (tone.duration ?? .2) / notes.length;
        total = Math.max(total, beat * notes.length);
        notes.forEach((hz, i) => {
            if (!hz) return;
            const at = start + i * beat;
            const gain = ctx.createGain();
            gain.gain.setValueAtTime(.001, at);
            gain.gain.linearRampToValueAtTime(tone.volume ?? .25, at + .008);
            gain.gain.exponentialRampToValueAtTime(.001, at + beat * .95);
            gain.connect(master!);
            let node: AudioScheduledSourceNode;
            if (tone.type === 'noise') {
                const buffer = ctx.createBuffer(1, Math.ceil(beat * ctx.sampleRate), ctx.sampleRate);
                const values = buffer.getChannelData(0);
                for (let j = 0; j < values.length; j++) values[j] = Math.random() * 2 - 1;
                const source = ctx.createBufferSource();
                source.buffer = buffer;
                node = source;
            } else {
                const oscillator = ctx.createOscillator();
                oscillator.type = tone.type;
                oscillator.frequency.setValueAtTime(hz, at);
                if (tone.freqEnd) oscillator.frequency.exponentialRampToValueAtTime(tone.freqEnd, at + beat);
                node = oscillator;
            }
            if (tone.filter) {
                const filter = ctx.createBiquadFilter();
                filter.type = tone.filter.type;
                filter.frequency.setValueAtTime(tone.filter.freq, at);
                if (tone.filter.freqEnd) filter.frequency.exponentialRampToValueAtTime(tone.filter.freqEnd, at + beat);
                node.connect(filter);
                filter.connect(gain);
                node.onended = () => { node.disconnect(); filter.disconnect(); gain.disconnect(); };
            } else {
                node.connect(gain);
                node.onended = () => { node.disconnect(); gain.disconnect(); };
            }
            const disconnect = node.onended;
            active?.add(node);
            node.onended = event => {
                active?.delete(node);
                disconnect?.call(node, event);
            };
            node.start(at);
            node.stop(at + beat);
        });
    }
    return total;
}
export const sound = {
    get muted() { return muted; },
    defineAll(specs: Record<string, Tone | Tone[]>) {
        for (const [key, value] of Object.entries(specs)) tones.set(key, value);
    },
    play(name: string) { if (!muted && context?.state === 'running') synthesize(name); },
    loop(name: string) {
        let timer: ReturnType<typeof setTimeout>;
        const active = new Set<AudioScheduledSourceNode>();
        const schedule = () => {
            const duration = context?.state === 'running' && !muted ? synthesize(name, active) : .2;
            timer = setTimeout(schedule, Math.max(.2, duration) * 1000);
        };
        schedule();
        return () => {
            clearTimeout(timer);
            for (const source of active) source.stop();
        };
    },
    sample(key: string) {
        const buffer = samples.get(key);
        if (!buffer) throw new Error('Missing audio: ' + key);
        const node = audioContext().createBufferSource();
        node.buffer = buffer;
        node.connect(master!);
        node.onended = () => node.disconnect();
        node.start();
        return () => { try { node.stop(); } catch { /* already ended */ } };
    },
};
export async function loadAudio(base: string, files: Asset[]) {
    await Promise.all(files.map(async ({key, url}) => {
        try {
            const response = await fetch(/^https?:\/\//.test(url) ? url : import.meta.env.BASE_URL + base + url);
            if (!response.ok) throw new Error(String(response.status));
            samples.set(key, await audioContext().decodeAudioData(await response.arrayBuffer()));
        } catch (error) { console.warn('Audio unavailable:', key, error); }
    }));
}
