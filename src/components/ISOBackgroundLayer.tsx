import React from 'react';
import ISOLayerProps from '../props/ISOLayerProps';
import ISOGridConfig from '../model/ISOGridConfig';
import ISOTile from '../model/ISOTile';
import { isDrawable, loadTiles, tileImage } from '../world/TileImages';

/** The map's ground. It never changes, so it's drawn once, under the scene layer. */
class ISOBackgroundLayer extends React.Component<ISOLayerProps> {
    componentDidMount() {
        const map = this.props.map;
        const width = this.props.width;
        const height = this.props.height;
        const ctx: CanvasRenderingContext2D | null = this.props.canvasRef.current.getContext("2d");
        const gridConfig = new ISOGridConfig(this.props.rows, this.props.columns, width, height);

        // Back to front, so each block's sides are covered by the blocks in front of it.
        const cells: { row: number, column: number }[] = [];
        for (let row = 0; row < map.rows; row++) {
            for (let column = 0; column < map.columns; column++) {
                cells.push({ row, column });
            }
        }
        cells.sort((a, b) => (a.row + a.column) - (b.row + b.column) || a.row - b.row);

        loadTiles(map.ground.flat().map(cell => cell.tile)).then(() => {
            if (!ctx) {
                return;
            }
            ctx.clearRect(0, 0, width, height);
            ctx.imageSmoothingEnabled = false; // crisp pixel art
            cells.forEach(({ row, column }) => {
                const cell = map.ground[row][column];
                const img = tileImage(cell.tile);
                if (isDrawable(img)) {
                    new ISOTile(row, column).drawTileSprite(ctx, gridConfig, img, cell.type.surfaceTop);
                }
            });
        });
    }
    render() {
        return(<canvas
            ref={ this.props.canvasRef }
            width=  { this.props.width }
            height= { this.props.height }
            className= { "isoCanvas" }
        ></canvas>);
    }
}

export default ISOBackgroundLayer;
