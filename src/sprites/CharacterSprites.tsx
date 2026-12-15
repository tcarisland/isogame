// Sprite file names for a character facing a direction (see model/Direction), and its colours.

export const WALK_FRAMES = 4;
export const ATTACK_FRAMES = 3;

/**
 * Ogre colours. Green is the original art in resources/images/tiles/ogre; the others are
 * recoloured copies of it in the red, yellow and blue subfolders.
 */
export type OgreColour = "red" | "yellow" | "blue" | "green";

export const DEFAULT_OGRE_COLOUR: OgreColour = "red";

export function walkFrame(dir: number, frame: number): string {
    return "ogre_" + dir + "_" + (frame % WALK_FRAMES) + ".png";
}

export function standingFrame(dir: number): string {
    return "ogre_" + dir + ".png";
}

/** A club swing, frames 0 to 2 in the order of the original sprite sheet (low, wound back, raised). */
export function attackFrame(dir: number, frame: number): string {
    return "ogre_" + dir + "_attack_" + Math.min(Math.max(frame, 0), ATTACK_FRAMES - 1) + ".png";
}

/** Knocked down, lying on the ground. */
export function deadFrame(dir: number): string {
    return "ogre_" + dir + "_dead.png";
}

// Every ogre frame's URL, by colour and file name.
const urls: Record<OgreColour, Record<string, string>> = { red: {}, yellow: {}, blue: {}, green: {} };
Object.entries(import.meta.glob<string>("../resources/images/tiles/ogre/**/*.png", { eager: true, import: "default" }))
    .forEach(([path, url]) => {
        const parts = path.split("/");
        const name = parts[parts.length - 1];
        const folder = parts[parts.length - 2];
        const colour: OgreColour = folder === "ogre" ? "green" : folder as OgreColour;
        if (urls[colour]) {
            urls[colour][name] = url;
        }
    });

/** Starts loading one colour's frames. The promise resolves once they've all loaded (or failed to). */
export function loadOgreSprites(colour: OgreColour): { sprites: Record<string, HTMLImageElement>, ready: Promise<void> } {
    const sprites: Record<string, HTMLImageElement> = {};
    const loads = Object.entries(urls[colour]).map(([name, url]) => {
        const img = new Image();
        const loaded = new Promise<void>(resolve => { img.onload = img.onerror = () => resolve(); });
        img.src = url;
        sprites[name] = img;
        return loaded;
    });
    return { sprites, ready: Promise.all(loads).then(() => undefined) };
}
