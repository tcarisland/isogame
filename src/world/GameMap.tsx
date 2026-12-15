import { Circle, CollisionWorld } from './Collision';
import { GROUND, GroundType, THINGS, ThingType, pickVariant } from './Tiles';

/**
 * A map as text, one character per cell, indexed [row][column]. See the legends in Tiles.tsx:
 * GROUND for `ground`, THINGS for `things` ("." for nothing).
 */
export interface MapDefinition {
    ground: string[];
    things: string[];
    /** Where the player starts, if the game starts in this map: the top-left corner of its tile, as in ISOTile. */
    start?: { row: number, column: number };
}

/**
 * The four edges of a map, named on the grid: north is row −1, south is row + 1,
 * west is column −1, east is column + 1. On screen, north is up-right and west is up-left.
 */
export type Side = "north" | "south" | "west" | "east";

export const SIDES: Side[] = ["north", "south", "west", "east"];

export const OPPOSITE: Record<Side, Side> = { north: "south", south: "north", west: "east", east: "west" };

export interface Thing {
    type: ThingType;
    tile: number;
    row: number;
    column: number;
}

export interface GroundCell {
    type: GroundType;
    tile: number;
}

export default class GameMap implements CollisionWorld {
    readonly rows: number;
    readonly columns: number;
    readonly start?: { row: number, column: number };
    /** Sides the player may walk out of, through the openings in that edge. */
    readonly openSides: ReadonlySet<Side>;
    readonly ground: GroundCell[][];
    readonly things: (Thing | null)[][];

    constructor(definition: MapDefinition, openSides: Side[] = []) {
        this.openSides = new Set(openSides);
        this.rows = definition.ground.length;
        this.columns = definition.ground[0]?.length ?? 0;
        this.start = definition.start;
        if (definition.things.length !== this.rows) {
            throw new Error(`Map: ground has ${this.rows} rows but things has ${definition.things.length}`);
        }
        this.ground = definition.ground.map((line, row) => this.parseRow(line, row, "ground").map((symbol, column) => {
            const type = GROUND[symbol];
            if (!type) {
                throw new Error(`Map: unknown ground "${symbol}" at row ${row}, column ${column}`);
            }
            return { type, tile: pickVariant(type.tiles, row, column) };
        }));
        this.things = definition.things.map((line, row) => this.parseRow(line, row, "things").map((symbol, column) => {
            if (symbol === ".") {
                return null;
            }
            const type = THINGS[symbol];
            if (!type) {
                throw new Error(`Map: unknown thing "${symbol}" at row ${row}, column ${column}`);
            }
            return { type, tile: pickVariant(type.tiles, row, column), row, column };
        }));
    }

    private parseRow(line: string, row: number, layer: string): string[] {
        const symbols = Array.from(line);
        if (symbols.length !== this.columns) {
            throw new Error(`Map: ${layer} row ${row} has ${symbols.length} cells, expected ${this.columns}`);
        }
        return symbols;
    }

    isInside(row: number, column: number): boolean {
        return row >= 0 && row < this.rows && column >= 0 && column < this.columns;
    }

    /** The ground under a point given in tiles (for example a character's centre). */
    groundAt(row: number, column: number): GroundType | undefined {
        const r = Math.floor(row);
        const c = Math.floor(column);
        return this.isInside(r, c) ? this.ground[r][c].type : undefined;
    }

    isCellBlocked(row: number, column: number): boolean {
        if (!this.isInside(row, column)) {
            // Just past an open side, in line with an opening, the player can step out of the map.
            const side = this.sideJustOutside(row, column);
            if (side && this.openSides.has(side)) {
                const r = Math.min(Math.max(row, 0), this.rows - 1);
                const c = Math.min(Math.max(column, 0), this.columns - 1);
                return this.isCellBlocked(r, c);
            }
            return true;
        }
        return !!this.ground[row][column].type.blocks || this.things[row][column]?.type.kind === "block";
    }

    /** The side a cell one step outside the map is on; undefined further out or diagonally off a corner. */
    private sideJustOutside(row: number, column: number): Side | undefined {
        const inRows = row >= 0 && row < this.rows;
        const inColumns = column >= 0 && column < this.columns;
        if (row === -1 && inColumns) return "north";
        if (row === this.rows && inColumns) return "south";
        if (column === -1 && inRows) return "west";
        if (column === this.columns && inRows) return "east";
        return undefined;
    }

    /**
     * The openings in an edge: positions along it (columns for north and south, rows for west
     * and east) whose edge cell isn't blocked.
     */
    openings(side: Side): number[] {
        const alongRows = side === "west" || side === "east";
        const length = alongRows ? this.rows : this.columns;
        const open: number[] = [];
        for (let i = 0; i < length; i++) {
            const row = side === "north" ? 0 : side === "south" ? this.rows - 1 : i;
            const column = side === "west" ? 0 : side === "east" ? this.columns - 1 : i;
            if (!this.isCellBlocked(row, column)) {
                open.push(i);
            }
        }
        return open;
    }

    /** Which side, if any, a point given in tiles has left the map by. */
    sideLeftBy(row: number, column: number): Side | undefined {
        if (row < 0) return "north";
        if (row >= this.rows) return "south";
        if (column < 0) return "west";
        if (column >= this.columns) return "east";
        return undefined;
    }

    obstaclesNear(row: number, column: number): Circle[] {
        const obstacles: Circle[] = [];
        const r0 = Math.floor(row);
        const c0 = Math.floor(column);
        for (let r = r0 - 1; r <= r0 + 1; r++) {
            for (let c = c0 - 1; c <= c0 + 1; c++) {
                const thing = this.isInside(r, c) ? this.things[r][c] : null;
                if (thing && thing.type.kind === "prop" && thing.type.radius) {
                    obstacles.push({ row: r + 0.5, column: c + 0.5, radius: thing.type.radius });
                }
            }
        }
        return obstacles;
    }

    /** Every thing on the map, for drawing. */
    allThings(): Thing[] {
        return this.things.flat().filter((thing): thing is Thing => thing !== null);
    }

    /** Every tile number the map uses, so they can be loaded up front. */
    tilesUsed(): number[] {
        const tiles = new Set<number>();
        this.ground.flat().forEach(cell => tiles.add(cell.tile));
        this.allThings().forEach(thing => tiles.add(thing.tile));
        return [...tiles];
    }
}
