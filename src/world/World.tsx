import GameMap, { MapDefinition, OPPOSITE, SIDES, Side } from './GameMap';

/** One room: a map, placed on the world's grid of rooms. */
export interface RoomDefinition {
    name: string;
    /** Position on the world grid. Rooms next to each other on it are neighbours. */
    chunk: { row: number, column: number };
    map: MapDefinition;
}

export interface WorldDefinition {
    rooms: RoomDefinition[];
    /** The room the game starts in; its map must have a start. */
    startRoom: string;
}

export interface Room {
    name: string;
    chunk: { row: number, column: number };
    map: GameMap;
}

const STEP: Record<Side, { dRow: number, dColumn: number }> = {
    north: { dRow: -1, dColumn: 0 },
    south: { dRow: 1, dColumn: 0 },
    west: { dRow: 0, dColumn: -1 },
    east: { dRow: 0, dColumn: 1 },
};

/**
 * All the rooms, and which one the player is in.
 *
 * Every room has the same size, so a position carries straight across an edge. An opening in an
 * edge must line up with one in the neighbour's opposite edge; the constructor checks this, and
 * throws for openings that don't match or lead nowhere.
 */
export default class World {
    readonly rows: number;
    readonly columns: number;
    readonly rooms: Room[];
    private currentRoom: Room;
    private listeners = new Set<(room: Room) => void>();

    constructor(definition: WorldDefinition) {
        if (definition.rooms.length === 0) {
            throw new Error("World: no rooms");
        }
        const byChunk = new Map<string, RoomDefinition>();
        definition.rooms.forEach(room => {
            const key = chunkKey(room.chunk.row, room.chunk.column);
            if (byChunk.has(key)) {
                throw new Error(`World: rooms "${byChunk.get(key)!.name}" and "${room.name}" are both at chunk ${key}`);
            }
            byChunk.set(key, room);
        });

        this.rooms = definition.rooms.map(room => {
            const openSides = SIDES.filter(side =>
                byChunk.has(chunkKey(room.chunk.row + STEP[side].dRow, room.chunk.column + STEP[side].dColumn)));
            return { name: room.name, chunk: room.chunk, map: new GameMap(room.map, openSides) };
        });

        this.rows = this.rooms[0].map.rows;
        this.columns = this.rooms[0].map.columns;
        this.rooms.forEach(room => {
            if (room.map.rows !== this.rows || room.map.columns !== this.columns) {
                throw new Error(`World: room "${room.name}" is ${room.map.rows}×${room.map.columns}, `
                    + `but rooms must all be ${this.rows}×${this.columns}`);
            }
        });
        this.rooms.forEach(room => SIDES.forEach(side => {
            const openings = room.map.openings(side);
            const neighbour = this.neighbour(room, side);
            if (!neighbour) {
                if (openings.length > 0) {
                    throw new Error(`World: room "${room.name}" has an opening on its ${side} side, but no room there`);
                }
                return;
            }
            const matching = neighbour.map.openings(OPPOSITE[side]);
            if (openings.join() !== matching.join()) {
                throw new Error(`World: room "${room.name}" ${side} openings [${openings}] don't line up with `
                    + `room "${neighbour.name}" ${OPPOSITE[side]} openings [${matching}]`);
            }
        }));

        const start = this.rooms.find(room => room.name === definition.startRoom);
        if (!start) {
            throw new Error(`World: no start room "${definition.startRoom}"`);
        }
        if (!start.map.start) {
            throw new Error(`World: start room "${start.name}" has no start position`);
        }
        this.currentRoom = start;
    }

    get current(): Room {
        return this.currentRoom;
    }

    neighbour(room: Room, side: Side): Room | undefined {
        const row = room.chunk.row + STEP[side].dRow;
        const column = room.chunk.column + STEP[side].dColumn;
        return this.rooms.find(other => other.chunk.row === row && other.chunk.column === column);
    }

    /**
     * Moves the player into the room on the given side of the current one. Returns where a
     * position given in the old room's tiles is in the new room's, or undefined if there's no room.
     */
    enter(side: Side, position: { row: number, column: number }): { row: number, column: number } | undefined {
        const next = this.neighbour(this.currentRoom, side);
        if (!next) {
            return undefined;
        }
        this.currentRoom = next;
        this.listeners.forEach(listener => listener(next));
        return {
            row: position.row - STEP[side].dRow * this.rows,
            column: position.column - STEP[side].dColumn * this.columns,
        };
    }

    /** Calls listener whenever the current room changes. Returns a function that stops it. */
    onRoomChange(listener: (room: Room) => void): () => void {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    }

    /** Every tile any room uses, to load them all up front. */
    tilesUsed(): number[] {
        return [...new Set(this.rooms.flatMap(room => room.map.tilesUsed()))];
    }
}

function chunkKey(row: number, column: number): string {
    return row + "," + column;
}
