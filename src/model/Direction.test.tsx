import { directionDelta } from './Direction';

test('decodes the 4-bit directions', () => {
    expect(directionDelta(10)).toEqual({ dRow: -1, dColumn: -1 }); // up
    expect(directionDelta(5)).toEqual({ dRow: 1, dColumn: 1 });    // down
    expect(directionDelta(9)).toEqual({ dRow: -1, dColumn: 1 });   // right
    expect(directionDelta(6)).toEqual({ dRow: 1, dColumn: -1 });   // left
    expect(directionDelta(8)).toEqual({ dRow: -1, dColumn: 0 });   // up-right
    expect(directionDelta(0)).toEqual({ dRow: 0, dColumn: 0 });
});
