import ISOGridConfig from "../model/ISOGridConfig";
import Color from "../interfaces/Color";
import ISOTileVertices from "./ISOTileVertices";
import { TILE_SIZE } from "../world/Tiles";

export default class ISOTile {
    row: number;
    column: number;
    color: Color;
    zoom: number = 2;
    activeImg: any;

    constructor(row: number, column: number, color?: Color) {
        this.row = row;
        this.column = column;
        this.color = color !== undefined ? color : Color.WHITE;
    }

    public getColor(): Color {
        if((this.row % 2 === 0 && this.column % 2 === 0) || (this.row % 2 === 1 && this.column % 2 === 1)) {
            return this.color.opaque(0.2);
        } else {
            return this.color.opaque(0.1);
        }
    }

    public create2DVertices(gridConfig: ISOGridConfig): ISOTileVertices {
        return new ISOTileVertices(this.row, this.column, gridConfig.getTileWidth(), gridConfig.getTileHeight());
    }

    public render2D(ctx: CanvasRenderingContext2D, gridConfig: ISOGridConfig, color: Color) {
        ctx.beginPath();
        let v = this.create2DVertices(gridConfig);
        let vertices = v.getIsoVertices();
        for(let _i = 0; _i < vertices.length; _i++) {
            let vertex = vertices[_i];
            ctx.lineTo(this.isoXToWorldSpace(vertex.x, gridConfig), this.isoYToWorldSpace(vertex.y, gridConfig));
        }
        ctx.fillStyle = color.getRgbaString();
        ctx.fill();
    }

    public isoXToWorldSpace(x: number, gridConfig: ISOGridConfig) {
        return (x / this.zoom) + gridConfig.originX;
    }

    public isoYToWorldSpace(y: number, gridConfig: ISOGridConfig) {
        return (y / this.zoom) + gridConfig.originY;
    }

    public drawImage(ctx: CanvasRenderingContext2D, gridConfig: ISOGridConfig, img: HTMLImageElement[]) {
        let vertices = this.create2DVertices(gridConfig).getEnclosingBox();
        let rectWidth = this.isoXToWorldSpace(vertices[1].x, gridConfig) - this.isoXToWorldSpace(vertices[0].x, gridConfig);
        let imgNo = 0;
        if((this.row % 2 === 0 && this.column % 2 === 0) || (this.row % 2 === 1 && this.column % 2 === 1)) {
            imgNo = 1;
        }
        let current = this;
        ctx.drawImage(img[imgNo],
            current.isoXToWorldSpace(vertices[0].x, gridConfig),
            current.isoYToWorldSpace(vertices[0].y, gridConfig),
            rectWidth,
            rectWidth
            );    
    }

    /** Where the middle of this tile is drawn on the canvas, in pixels. */
    public centreOnScreen(gridConfig: ISOGridConfig): { x: number, y: number } {
        const x = (this.column + 0.5) * gridConfig.getTileWidth();
        const y = (this.row + 0.5) * gridConfig.getTileHeight();
        return { x: this.isoXToWorldSpace(x - y, gridConfig), y: this.isoYToWorldSpace((x + y) / 2, gridConfig) };
    }

    /** Where a character's sprite standing on this tile is drawn: a square rising above the tile. */
    public upwardSpriteRect(gridConfig: ISOGridConfig): { x: number, y: number, width: number, height: number } {
        const vertices = this.create2DVertices(gridConfig).getEnclosingBox();
        const left = this.isoXToWorldSpace(vertices[0].x, gridConfig);
        const top = this.isoYToWorldSpace(vertices[0].y, gridConfig);
        const width = this.isoXToWorldSpace(vertices[1].x, gridConfig) - left;
        const tileHeight = this.isoYToWorldSpace(vertices[3].y, gridConfig) - top;
        return { x: left, y: top - tileHeight, width, height: width };
    }

    public drawUpwardSprite(ctx: CanvasRenderingContext2D, gridConfig: ISOGridConfig, img: HTMLImageElement | HTMLCanvasElement) {
        const rect = this.upwardSpriteRect(gridConfig);
        ctx.drawImage(img, rect.x, rect.y, rect.width, rect.height);
    }

    /**
     * Draws a tileset tile (see world/Tiles) on this cell, scaled so its 32-pixel diamond matches
     * the cell. sourceTop is the y, in the tile image, that lands on the top corner of the cell.
     */
    public drawTileSprite(ctx: CanvasRenderingContext2D, gridConfig: ISOGridConfig, img: HTMLImageElement, sourceTop: number) {
        let vertices = this.create2DVertices(gridConfig).getEnclosingBox();
        let left = this.isoXToWorldSpace(vertices[0].x, gridConfig);
        let top = this.isoYToWorldSpace(vertices[0].y, gridConfig);
        let width = this.isoXToWorldSpace(vertices[1].x, gridConfig) - left;
        let scale = width / TILE_SIZE;
        ctx.drawImage(img, left, top - sourceTop * scale, width, width);
    }

    public renderEnclosingBox(ctx: CanvasRenderingContext2D, gridConfig: ISOGridConfig) {
        let vertices = this.create2DVertices(gridConfig).getEnclosingBox();
        ctx.beginPath();
        let vertex = vertices[vertices.length - 1];
        ctx.moveTo(
            this.isoXToWorldSpace(vertex.x, gridConfig),
            this.isoYToWorldSpace(vertex.y, gridConfig)
            );
        for(let _i = 0; _i < vertices.length; _i++) {
            vertex = vertices[_i];
            ctx.lineTo(
                this.isoXToWorldSpace(vertex.x, gridConfig),
                this.isoYToWorldSpace(vertex.y, gridConfig)
                );
        }
        ctx.strokeStyle = new Color(64, 64, 255, 1).getRgbaString();
        ctx.stroke();
    }

}