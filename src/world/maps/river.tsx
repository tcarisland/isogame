import { MapDefinition } from '../GameMap';

/*
 * A deep river running through the room, crossed at a shallow ford.
 * The only opening leads west to the forest.
 * Legends are in ../Tiles.tsx.
 */
const river: MapDefinition = {
    ground: [
        "ggggggWWggggg",
        "ggggggWWggggg",
        "gggggwWWwgggg",
        "ddddddwwwgggg",
        "ddddddwwwdddg",
        "gggggwWWwgggg",
        "ggggggWWggggg",
        "ggggggWWwgggg",
        "gggggwWWggggg",
        "ggggggWWggggg",
        "ggggggWWggggg",
        "ggggggWWggggg",
        "ggggggWWggggg",
    ],
    things: [
        "HHHHHH..HHHHH",
        "H...........H",
        "H.f.......f.H",
        "..........r.H",
        "...........fH",
        "H.t.........H",
        "H.....o.....H",
        "H..........GH",
        "H.r.....SS..H",
        "H.......S.f.H",
        "H.f....o....H",
        "H.........f.H",
        "HHHHHH..HHHHH",
    ],
};

export default river;
