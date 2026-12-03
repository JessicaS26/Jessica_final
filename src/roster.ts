export const fighters = [
    { name: 'Sumin', key: 'sumin', color: '#f6aec6', shade: '#a84666', prop: 'Rose fan', speed: 244, reach: 0, power: 1 },
    { name: 'Pip', key: 'pip', color: '#fce0a3', shade: '#966535', prop: 'Glue stick', speed: 270, reach: -12, power: 0.96 },
    { name: 'Fold', key: 'fold', color: '#9bd9f0', shade: '#376884', prop: 'Cardboard ruler', speed: 210, reach: 20, power: 1.12 },
    { name: 'Snip', key: 'snip', color: '#aee5bf', shade: '#367058', prop: 'Safety scissors', speed: 250, reach: 7, power: 1 },
] as const;
export const stages = ['Pastel Cutting Mat', 'Sketchbook Desk', 'Black Rose Studio'];
export const ultimates = {
    sumin: { name: 'Midnight Bloom', wind: .48, reach: 295, damage: 26, frame: 'petal', color: '#ec91be', pose: 7 },
    pip: { name: 'Glue Trap', wind: .34, reach: 143, damage: 24, frame: 'soft', color: '#ffe5a1', pose: 9 },
    fold: { name: 'Cardboard Quake', wind: .64, reach: 236, damage: 36, frame: 'square', color: '#9bd9f0', pose: 8 },
    snip: { name: 'Ribbon Rush', wind: .29, reach: 129, damage: 30, frame: 'spark', color: '#aee5bf', pose: 7 },
} as const;
export const ULTIMATE_CHARGE = 100;
export const ink = '#412d3e';
export const paper = '#fff3dc';
export const floor = 543;

