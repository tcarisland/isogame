import { WorldDefinition } from '../World';
import garden from './garden';
import meadow from './meadow';
import quarry from './quarry';
import ruins from './ruins';
import lake from './lake';
import frozenLake from './frozenLake';
import marsh from './marsh';
import forest from './forest';
import river from './river';

/*
 * The rooms, on a grid: chunk row + 1 is the room to the south (down-left on screen),
 * chunk column + 1 the room to the east (down-right on screen). Neighbouring rooms connect
 * through matching openings in their shared edge.
 *
 *              garden
 *     meadow   quarry   ruins
 *     lake     frozen lake
 *     marsh    forest   river
 *
 * (The garden is north of the meadow, at chunk row −1, column 0.)
 */
const world: WorldDefinition = {
    rooms: [
        { name: "Garden", chunk: { row: -1, column: 0 }, map: garden },
        { name: "Meadow", chunk: { row: 0, column: 0 }, map: meadow },
        { name: "Quarry", chunk: { row: 0, column: 1 }, map: quarry },
        { name: "Ruins", chunk: { row: 0, column: 2 }, map: ruins },
        { name: "Lake", chunk: { row: 1, column: 0 }, map: lake },
        { name: "Frozen lake", chunk: { row: 1, column: 1 }, map: frozenLake },
        { name: "Marsh", chunk: { row: 2, column: 0 }, map: marsh },
        { name: "Forest", chunk: { row: 2, column: 1 }, map: forest },
        { name: "River", chunk: { row: 2, column: 2 }, map: river },
    ],
    startRoom: "Meadow",
};

export default world;
