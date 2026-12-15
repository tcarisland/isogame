import { MapDefinition } from '../GameMap';

/*
 * A formal flower garden: four flower beds and a pond inside a ring path,
 * with hedge rows along the sides. The only opening leads south to the meadow.
 * Legends are in ../Tiles.tsx.
 */
const garden: MapDefinition = {
    ground: [
        "gggggggggggggggggggggggg",
        "gggggggggggggggggggggggg",
        "gggggggggggggggggggggggg",
        "gggggggggggggggggggggggg",
        "ggggddddddddddddddddgggg",
        "ggggddddddddddddddddgggg",
        "ggggddgggggddgggggddgggg",
        "ggggddgggggddgggggddgggg",
        "ggggddgggggddgggggddgggg",
        "ggggddgggggddgggggddgggg",
        "ggggddggggwwwwggggddgggg",
        "ggggddddddwWWwddddddgggg",
        "ggggddddddwWWwddddddgggg",
        "ggggddggggwwwwggggddgggg",
        "ggggddgggggddgggggddgggg",
        "ggggddgggggddgggggddgggg",
        "ggggddgggggddgggggddgggg",
        "ggggddgggggddgggggddgggg",
        "ggggddddddddddddddddgggg",
        "ggggddddddddddddddddgggg",
        "ggggggggggggggddgggggggg",
        "ggggggggggggggddgggggggg",
        "ggggggggggggggddgggggggg",
        "ggggggggggggggddgggggggg",
    ],
    things: [
        "HHHHHHHHHHHHHHHHHHHHHHHH",
        "H......................H",
        "H..t....HHHHHHHH....f..H",
        "H....................f.H",
        "H......................H",
        "H......................H",
        "H......................H",
        "H......fff....fff......H",
        "H......fff....fff......H",
        "H......................H",
        "H......................H",
        "H..........o...........H",
        "H......................H",
        "H......................H",
        "H......................H",
        "H......fff....fff......H",
        "H......fff....fff......H",
        "H......................H",
        "H......................H",
        "H......................H",
        "H.f....................H",
        "H..fHHHHHHH.........t..H",
        "H......................H",
        "HHHHHHHHHHHHHH..HHHHHHHH",
    ],
};

export default garden;
