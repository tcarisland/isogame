import { tileUrl } from './Tiles';

// How many times to try loading an image before giving up on it.
const LOAD_TRIES = 3;

/**
 * Loads url into img, retrying a failed load a couple of times (a dropped request on a slow
 * connection shouldn't leave a sprite missing for the whole game), then decodes it so the first
 * time it's drawn doesn't stall a frame. Resolves true once it's drawable, false if it never loaded.
 */
export async function loadImage(img: HTMLImageElement, url: string, tries = LOAD_TRIES): Promise<boolean> {
    for (let attempt = 1; attempt <= tries; attempt++) {
        // A retry asks for a fresh copy, in case the failed response was cached. Inlined data: URLs can't fail that way.
        const src = attempt === 1 || url.startsWith("data:") ? url : url + (url.includes("?") ? "&" : "?") + "retry=" + attempt;
        const loaded = await new Promise<boolean>(resolve => {
            img.onload = () => resolve(true);
            img.onerror = () => resolve(false);
            img.src = src;
        });
        if (loaded) {
            try {
                await img.decode?.();
            } catch {
                // Decoding up front is only an optimisation: the browser decodes on first draw anyway.
            }
            return true;
        }
        await new Promise(resolve => setTimeout(resolve, 250 * attempt));
    }
    console.warn(`Couldn't load ${url} after ${tries} tries`);
    return false;
}

// One image per tile number, shared by every layer, and its load.
const images = new Map<number, HTMLImageElement>();
const loads = new Map<number, Promise<boolean>>();

export function tileImage(id: number): HTMLImageElement {
    let img = images.get(id);
    if (!img) {
        img = new Image();
        images.set(id, img);
        loads.set(id, loadImage(img, tileUrl(id)));
    }
    return img;
}

/** Resolves once the given tiles have loaded (or given up; missing tiles are skipped when drawing). */
export function loadTiles(ids: number[]): Promise<void> {
    return Promise.all(ids.map(id => {
        tileImage(id);
        return loads.get(id);
    })).then(() => undefined);
}

/** Whether an image has loaded, or a sprite cut from a sheet (see sprites/CharacterSprites) has been filled in. */
export function isDrawable<T extends HTMLImageElement | HTMLCanvasElement>(img: T | undefined): img is T {
    if (!img) {
        return false;
    }
    if (img instanceof HTMLCanvasElement) {
        return img.width > 0;
    }
    return img.complete && img.naturalWidth > 0;
}
