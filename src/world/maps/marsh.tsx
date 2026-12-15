import { MapDefinition } from '../GameMap';

/*
 * A marsh: mud and pools slow you down, but a dirt trail winds through it.
 * Openings lead north to the lake and east to the forest.
 * Legends are in ../Tiles.tsx.
 */
const marsh: MapDefinition = {
    ground: [
        "ggggddgggggggggggggggggg",
        "gmmmddmmmmmmmmmmmmmmmmmg",
        "gmmmddmmmmmmmmmmmmmmmmmg",
        "gmmmddmmmmmmmwmmmmmmmmmg",
        "gmmmddmmmmmwwWwwmmmmmmmg",
        "gmmmddmmmmwwWWWwwmmmmmmg",
        "gmmmddmmmmmwwWwwmmmmmmmg",
        "gmmmddmmmmmmmwmmmmwmmmmg",
        "gmmmdddddddddddmmwwwmmmg",
        "gmmmdddddddddddmwwWwwmmg",
        "gmmmmwwwmmmmmddmwWWWwmmg",
        "gmmmmwWwmmmmmddmwwWwwmmg",
        "gmmmwwWwwmmmmddmmwwwmmmg",
        "gmmmmwWwmmmmmddmmmwmmmmg",
        "gmmmmwwwmmmmmddmmmmmmmmg",
        "gmmmmmmmmmmmmddddddddddd",
        "gmmmmmmmmwmmmddddddddddd",
        "gmmmmmmwwWwwmmmmmmmmmmmg",
        "gmmmmmwWWWWWwmmmmmwwwmmg",
        "gmmmmmmwwWwwmmmmmmwwwmmg",
        "gmmmmmmmmwmmmmmmmmwwwmmg",
        "gmmmmmmmmmmmmmmmmmmmmmmg",
        "gmmmmmmmmmmmmmmmmmmmmmmg",
        "gggggggggggggggggggggggg",
    ],
    things: [
        "HHHH..HHHHHHHHHHHHHHHHHH",
        "H......................H",
        "H......................H",
        "H...................t..H",
        "H......................H",
        "H............o.........H",
        "H...................l..H",
        "H......................H",
        "H......................H",
        "H......................H",
        "H.................o....H",
        "H......................H",
        "H.....o................H",
        "H......................H",
        "H.t....................H",
        "H.......................",
        "H.......................",
        "H......................H",
        "H........o.............H",
        "H......................H",
        "H...t..................H",
        "H.............t......l.H",
        "H......................H",
        "HHHHHHHHHHHHHHHHHHHHHHHH",
    ],
};

export default marsh;
