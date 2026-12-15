import { loadImage } from '../world/TileImages';

// The playable characters, their colours, and their frames, cut from the sprite sheets in art/.
//
// Every sheet is from "Isometric Hero and Creatures" by Clint Bellanger (CC BY 3.0) and has the same
// layout: an 8×8 grid of 256-pixel frames, one row per direction (SHEET_ROWS) and one column per
// frame: walk 0–3, attack 0–2, knocked down. The red, yellow and blue sheets are recoloured copies,
// made by shifting only the green tones.

export const WALK_FRAMES = 4;
export const ATTACK_FRAMES = 3;
export const FRAME_SIZE = 256;

/** The direction (see model/Direction) of each row of a sheet, from the top. */
export const SHEET_ROWS = [6, 2, 10, 8, 9, 1, 5, 4];
const WALK_COLUMN = 0;
const ATTACK_COLUMN = WALK_FRAMES;
const DEAD_COLUMN = WALK_FRAMES + ATTACK_FRAMES;

// scale: how much bigger than its frame a character is drawn in the game. The ogre nearly fills its
// frame; the others were drawn much smaller in theirs, the goblin smallest.
// figure: where the character is in its standing frame facing down-left (direction 4), in the
// frame's pixels, measured from the sheet. The picker fits its portraits to it.
export const CHARACTERS = [
    { id: "ogre", name: "Ogre", scale: 1.5, figure: { x: 57, y: 16, width: 115, height: 178 } },
    { id: "goblin", name: "Goblin", scale: 3, figure: { x: 86, y: 115, width: 72, height: 67 } },
    { id: "elemental", name: "Elemental", scale: 2, figure: { x: 107, y: 55, width: 47, height: 120 } },
    { id: "zombie", name: "Zombie", scale: 2, figure: { x: 107, y: 86, width: 37, height: 105 } },
    { id: "skeleton", name: "Skeleton", scale: 2, figure: { x: 83, y: 84, width: 70, height: 96 } },
    { id: "werewolf", name: "Werewolf", scale: 2, figure: { x: 80, y: 82, width: 93, height: 119 } },
    { id: "magician", name: "Magician", scale: 2, figure: { x: 107, y: 77, width: 44, height: 107 } },
] as const;

export type CharacterId = typeof CHARACTERS[number]["id"];

/** "original" is the sheet as drawn; the others are the recoloured copies, where a character has them. */
export const COLOURS = ["original", "red", "yellow", "blue"] as const;
export type Colour = typeof COLOURS[number];

export interface CharacterChoice {
    character: CharacterId;
    colour: Colour;
}

export const DEFAULT_CHOICE: CharacterChoice = { character: "ogre", colour: "red" };

/**
 * Where a character's feet are in its frame, as fractions of the frame's width and height: every sheet
 * has them near the middle, three quarters of the way down. A character is scaled around this point,
 * so it stays standing where it was.
 */
export const FEET = { x: 0.5, y: 0.75 };

export function scaleOf(character: CharacterId): number {
    return CHARACTERS.find(c => c.id === character)?.scale ?? 1;
}

/** A frame's rectangle on screen, made scale times bigger around the character's feet. */
export function scaledAroundFeet(rect: { x: number, y: number, width: number, height: number }, scale: number) {
    const feetX = rect.x + rect.width * FEET.x;
    const feetY = rect.y + rect.height * FEET.y;
    const width = rect.width * scale;
    const height = rect.height * scale;
    return { x: feetX - width * FEET.x, y: feetY - height * FEET.y, width, height };
}

/** A frame to draw: a cut-out of a sheet. Empty (0 wide) until the sheet has loaded. */
export type Sprite = HTMLCanvasElement;

export function walkFrame(dir: number, frame: number): string {
    return "walk_" + dir + "_" + (frame % WALK_FRAMES);
}

export function standingFrame(dir: number): string {
    return walkFrame(dir, 0);
}

/** An attack, frames 0 to 2 in the order of the sprite sheet. */
export function attackFrame(dir: number, frame: number): string {
    return "attack_" + dir + "_" + Math.min(Math.max(frame, 0), ATTACK_FRAMES - 1);
}

/** Knocked down, lying on the ground. */
export function deadFrame(dir: number): string {
    return "dead_" + dir;
}

/** Every frame on a sheet: its name and its column and row. */
export function sheetFrames(): { name: string, column: number, row: number }[] {
    return SHEET_ROWS.flatMap((dir, row) => [
        ...Array.from({ length: WALK_FRAMES }, (_, i) => ({ name: walkFrame(dir, i), column: WALK_COLUMN + i, row })),
        ...Array.from({ length: ATTACK_FRAMES }, (_, i) => ({ name: attackFrame(dir, i), column: ATTACK_COLUMN + i, row })),
        { name: deadFrame(dir), column: DEAD_COLUMN, row },
    ]);
}

// Every sheet's URL, by character and colour: art/<character>/<character>.png is the original,
// art/<character>/<character>_<colour>.png a recoloured copy. Only the playable characters' sheets are
// included in the build.
const sheets: Partial<Record<CharacterId, Partial<Record<Colour, string>>>> = {};
Object.entries(import.meta.glob<string>("../../art/{ogre,goblin,elemental,zombie,skeleton,werewolf,magician}/*.png", { eager: true, import: "default" }))
    .forEach(([path, url]) => {
        const match = path.match(/\/([a-z]+)\/\1(?:_(red|yellow|blue))?\.png$/);
        if (match) {
            const character = match[1] as CharacterId;
            (sheets[character] ??= {})[(match[2] ?? "original") as Colour] = url;
        }
    });

/** The colours a character comes in, original first. */
export function coloursOf(character: CharacterId): Colour[] {
    return COLOURS.filter(colour => sheets[character]?.[colour]);
}

export function sheetUrl(choice: CharacterChoice): string | undefined {
    return sheets[choice.character]?.[choice.colour];
}

/** The choice if the game has it, otherwise the default: for a choice saved by an older version, say. */
export function validChoice(choice: Partial<CharacterChoice> | null | undefined): CharacterChoice {
    return choice?.character && choice.colour && sheetUrl(choice as CharacterChoice) ? choice as CharacterChoice : DEFAULT_CHOICE;
}

/**
 * Starts loading a character's sheet. Every frame's sprite exists right away, empty, and is filled
 * in once the sheet has loaded and been decoded. The promise resolves then, or once the sheet has
 * been given up on after retries, in which case the sprites stay empty and aren't drawn.
 */
export function loadCharacterSprites(choice: CharacterChoice): { sprites: Record<string, Sprite>, ready: Promise<void> } {
    const frames = sheetFrames();
    const sprites: Record<string, Sprite> = {};
    frames.forEach(({ name }) => {
        const canvas = document.createElement("canvas");
        canvas.width = 0;
        canvas.height = 0;
        sprites[name] = canvas;
    });
    const url = sheetUrl(choice);
    if (!url) {
        return { sprites, ready: Promise.resolve() };
    }
    const sheet = new Image();
    const ready = loadImage(sheet, url).then(loaded => {
        if (!loaded) {
            return;
        }
        frames.forEach(({ name, column, row }) => {
            const canvas = sprites[name];
            canvas.width = FRAME_SIZE;
            canvas.height = FRAME_SIZE;
            canvas.getContext("2d")?.drawImage(sheet, column * FRAME_SIZE, row * FRAME_SIZE, FRAME_SIZE, FRAME_SIZE, 0, 0, FRAME_SIZE, FRAME_SIZE);
        });
    });
    return { sprites, ready };
}
