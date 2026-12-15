import { tileUrl } from './Tiles';

// One image per tile number, shared by every layer.
const images = new Map<number, HTMLImageElement>();

export function tileImage(id: number): HTMLImageElement {
    let img = images.get(id);
    if (!img) {
        img = new Image();
        img.src = tileUrl(id);
        images.set(id, img);
    }
    return img;
}

/** Resolves once the given tiles have loaded (or failed to; missing tiles are skipped when drawing). */
export function loadTiles(ids: number[]): Promise<void> {
    return Promise.all(ids.map(id => {
        const img = tileImage(id);
        if (img.complete) {
            return Promise.resolve();
        }
        return new Promise<void>(resolve => {
            img.addEventListener("load", () => resolve(), { once: true });
            img.addEventListener("error", () => resolve(), { once: true });
        });
    })).then(() => undefined);
}

export function isDrawable(img: HTMLImageElement): boolean {
    return img.complete && img.naturalWidth > 0;
}
