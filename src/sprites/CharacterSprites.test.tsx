import { ATTACK_FRAMES, CHARACTERS, DEFAULT_CHOICE, attackFrame, coloursOf, deadFrame, loadCharacterSprites, sheetFrames, sheetUrl, standingFrame, validChoice, walkFrame, WALK_FRAMES } from './CharacterSprites';

const DIRECTIONS = [1, 2, 4, 5, 6, 8, 9, 10];

test('a sheet has every frame once: standing, walking, attacking and knocked down, in every direction', () => {
    const names = sheetFrames().map(frame => frame.name);
    const expected = DIRECTIONS.flatMap(dir => [
        deadFrame(dir),
        ...Array.from({ length: WALK_FRAMES }, (_, i) => walkFrame(dir, i)),
        ...Array.from({ length: ATTACK_FRAMES }, (_, i) => attackFrame(dir, i)),
    ]);
    expect([...names].sort()).toEqual([...expected].sort());
    expect(names).toContain(standingFrame(4));
});

test('frames fill the 8×8 grid', () => {
    const cells = new Set(sheetFrames().map(({ column, row }) => column + "," + row));
    expect(cells.size).toBe(64);
    sheetFrames().forEach(({ column, row }) => {
        expect(column).toBeGreaterThanOrEqual(0);
        expect(column).toBeLessThan(8);
        expect(row).toBeGreaterThanOrEqual(0);
        expect(row).toBeLessThan(8);
    });
});

test.each(CHARACTERS.map(c => c.id))('the %s has its original sheet', character => {
    expect(coloursOf(character)[0]).toBe("original");
    expect(sheetUrl({ character, colour: "original" })).toBeTruthy();
});

test.each(["ogre", "goblin", "elemental", "zombie"] as const)('the %s comes in red, yellow and blue too', character => {
    expect(coloursOf(character)).toEqual(["original", "red", "yellow", "blue"]);
    expect(sheetUrl({ character, colour: "red" })).toMatch(/_red/);
});

test('every frame has a sprite right away, empty until the sheet has loaded', () => {
    const { sprites } = loadCharacterSprites(DEFAULT_CHOICE);
    sheetFrames().forEach(({ name }) => {
        expect(sprites[name]).toBeInstanceOf(HTMLCanvasElement);
        expect(sprites[name].width).toBe(0);
    });
});

test('a choice the game no longer has falls back to the default', () => {
    expect(validChoice(null)).toEqual(DEFAULT_CHOICE);
    expect(validChoice({ character: "slime" as never, colour: "red" })).toEqual(DEFAULT_CHOICE);
    expect(validChoice({ character: "skeleton", colour: "blue" })).toEqual(DEFAULT_CHOICE);
    expect(validChoice({ character: "skeleton", colour: "original" })).toEqual({ character: "skeleton", colour: "original" });
});
