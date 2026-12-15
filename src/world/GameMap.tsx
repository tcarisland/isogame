import { Circle, CollisionWorld } from './Collision';
import { GROUND, GroundType, THINGS, ThingType, pickVariant } from './Tiles';

/**
 * A map as text, one character per cell, indexed [row][column]. See the legends in Tiles.tsx:
 * GROUND for `ground`, THINGS for `things` ("." for nothing).
 */
export interface MapDefinition {
    ground: string[];
    things: string[];
    /** Where the player starts: the top-left corner of its tile, as in ISOTile. */
    start: { row: number, column: number };
}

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
    readonly start: { row: number, column: number };
    readonly ground: GroundCell[][];
    readonly things: (Thing | null)[][];

    constructor(definition: MapDefinition) {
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
            return true;
        }
        return !!this.ground[row][column].type.blocks || this.things[row][column]?.type.kind === "block";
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
