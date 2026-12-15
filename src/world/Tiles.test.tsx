import { pickVariant } from './Tiles';

test('mostly picks the main tile, sometimes an alternative, always the same per cell', () => {
    const counts = new Map<number, number>();
    for (let row = 0; row < 100; row++) {
        for (let column = 0; column < 100; column++) {
            const tile = pickVariant([1, 2, 3], row, column, 0.15);
            expect(pickVariant([1, 2, 3], row, column, 0.15)).toBe(tile);
            counts.set(tile, (counts.get(tile) ?? 0) + 1);
        }
    }
    const main = (counts.get(1) ?? 0) / 10000;
    expect(main).toBeGreaterThan(0.8);
    expect(main).toBeLessThan(0.9);
    expect(counts.get(2)).toBeGreaterThan(0);
    expect(counts.get(3)).toBeGreaterThan(0);
});

test('a single tile is always used', () => {
    expect(pickVariant([7], 3, 4)).toBe(7);
});
