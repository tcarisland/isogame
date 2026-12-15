/**
 * The size of the isometric grid on screen, and the canvas that fits it.
 *
 * A tile's diamond is tileWidth wide and tileHeight / 2 tall, so a grid of rows × columns
 * is a diamond (rows + columns) × tileWidth / 2 wide. The canvas fits that diamond plus a
 * margin above, for walls, props and characters that stick up from the top rows, and below,
 * for the sides of the front ground blocks.
 */
export default class ISOGridConfig {

    rows: number;
    columns: number;
    tileWidth: number;
    tileHeight: number;
    /** Canvas size, in pixels. */
    width: number;
    height: number;
    /** Where the grid's top corner (row 0, column 0) is on the canvas. */
    originX: number;
    originY: number;

    constructor(rows: number, columns: number, tileWidth: number, tileHeight: number) {
        this.rows = rows;
        this.columns = columns;
        this.tileWidth = tileWidth;
        this.tileHeight = tileHeight;
        const marginTop = tileHeight * 0.75;
        const marginBottom = tileHeight * 0.375;
        this.width = (rows + columns) * tileWidth / 2;
        this.height = (rows + columns) * tileHeight / 4 + marginTop + marginBottom;
        this.originX = rows * tileWidth / 2;
        this.originY = marginTop;
    }

    public getTileWidth(): number {
        return this.tileWidth;
    }

    public getTileHeight(): number {
        return this.tileHeight;
    }

}
