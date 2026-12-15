import { ATTACK_FRAMES, OgreColour, attackFrame, deadFrame, loadOgreSprites, standingFrame, walkFrame, WALK_FRAMES } from './CharacterSprites';

const DIRECTIONS = [1, 2, 4, 5, 6, 8, 9, 10];

test.each<OgreColour>(["red", "yellow", "blue", "green"])('the %s ogre has every frame: standing, walking, attacking and knocked down', colour => {
    const { sprites } = loadOgreSprites(colour);
    const missing: string[] = [];
    DIRECTIONS.forEach(dir => {
        [
            standingFrame(dir),
            deadFrame(dir),
            ...Array.from({ length: WALK_FRAMES }, (_, i) => walkFrame(dir, i)),
            ...Array.from({ length: ATTACK_FRAMES }, (_, i) => attackFrame(dir, i)),
        ].forEach(name => {
            if (!sprites[name]) {
                missing.push(name);
            }
        });
    });
    expect(missing).toEqual([]);
});

test('colours load their own folder', () => {
    expect(loadOgreSprites("red").sprites[standingFrame(4)].src).toMatch(/ogre\/red\//);
    expect(loadOgreSprites("green").sprites[standingFrame(4)].src).not.toMatch(/\/(red|yellow|blue)\//);
});
