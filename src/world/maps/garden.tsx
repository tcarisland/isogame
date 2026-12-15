import { MapDefinition } from '../GameMap';

/*
 * A flower garden: beds of flowers around a small pond, ringed by a path.
 * The only opening leads south to the meadow.
 * Legends are in ../Tiles.tsx.
 */
const garden: MapDefinition = {
    ground: [
        "ggggggggggggg",
        "ggggggggggggg",
        "ggdddddddddgg",
        "ggdgggggggdgg",
        "ggdggwwwggdgg",
        "ggdggwWwggdgg",
        "ggdggwwwggdgg",
        "ggdgggggggdgg",
        "ggdddddddddgg",
        "ggggggggdgggg",
        "ggggggggdgggg",
        "ggggggggddggg",
        "ggggggggddggg",
    ],
    things: [
        "HHHHHHHHHHHHH",
        "H...........H",
        "H...........H",
        "H...fff.ff..H",
        "H..f.....f..H",
        "H..f..o..f..H",
        "H..f.....f..H",
        "H...ff.fff..H",
        "H...........H",
        "H.t....f...tH",
        "H.f.......f.H",
        "H...........H",
        "HHHHHHHH..HHH",
    ],
};

export default garden;
