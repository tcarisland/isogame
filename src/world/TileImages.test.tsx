import { loadImage } from './TileImages';

// An image that fails the first `failures` loads, then loads.
function flakyImage(failures: number) {
    const requested: string[] = [];
    const img = {
        onload: null as (() => void) | null,
        onerror: null as (() => void) | null,
        set src(url: string) {
            requested.push(url);
            const fail = requested.length <= failures;
            setTimeout(() => (fail ? img.onerror : img.onload)?.(), 0);
        },
    };
    return { img: img as unknown as HTMLImageElement, requested };
}

test('a failed load is retried with a fresh URL', async () => {
    const { img, requested } = flakyImage(1);
    expect(await loadImage(img, "/assets/ogre_4.png")).toBe(true);
    expect(requested).toEqual(["/assets/ogre_4.png", "/assets/ogre_4.png?retry=2"]);
});

test('it gives up after the last try', async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { img, requested } = flakyImage(5);
    expect(await loadImage(img, "/assets/ogre_4.png", 2)).toBe(false);
    expect(requested).toHaveLength(2);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
});
