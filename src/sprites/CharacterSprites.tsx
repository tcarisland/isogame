// Sprite file names for a character facing a direction (see model/Direction).

export const WALK_FRAMES = 4;

export function walkFrame(dir: number, frame: number): string {
    return "ogre_" + dir + "_" + (frame % WALK_FRAMES) + ".png";
}

export function standingFrame(dir: number): string {
    return "ogre_" + dir + ".png";
}
