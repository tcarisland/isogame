import React from 'react';
import ISOLayerProps from '../props/ISOLayerProps';
import ISOGridConfig from '../model/ISOGridConfig';
import ISOTile from '../model/ISOTile';
import GameMap from '../world/GameMap';
import { isDrawable, tileImage } from '../world/TileImages';
import { loadGameAssets } from '../world/GameAssets';
import { DEFAULT_CHOICE } from '../sprites/CharacterSprites';

/**
 * The current room's ground. It only changes when the player enters another room, so it's
 * drawn then, under the scene layer, instead of every frame.
 */
class ISOBackgroundLayer extends React.Component<ISOLayerProps> {
    private stopListening?: () => void;

    componentDidMount() {
        const world = this.props.world;
        const width = this.props.width;
        const height = this.props.height;
        const ctx: CanvasRenderingContext2D | null = this.props.canvasRef.current.getContext("2d");
        const gridConfig = new ISOGridConfig(this.props.rows, this.props.columns, this.props.tileWidth, this.props.tileHeight);
        let tilesLoaded = false;

        const draw = function(map: GameMap) {
            if (!ctx || !tilesLoaded) {
                return;
            }
            // Back to front, so each block's sides are covered by the blocks in front of it.
            const cells: { row: number, column: number }[] = [];
            for (let row = 0; row < map.rows; row++) {
                for (let column = 0; column < map.columns; column++) {
                    cells.push({ row, column });
                }
            }
            cells.sort((a, b) => (a.row + a.column) - (b.row + b.column) || a.row - b.row);

            ctx.clearRect(0, 0, width, height);
            ctx.imageSmoothingEnabled = false; // crisp pixel art
            cells.forEach(({ row, column }) => {
                const cell = map.ground[row][column];
                const img = tileImage(cell.tile);
                if (isDrawable(img)) {
                    new ISOTile(row, column).drawTileSprite(ctx, gridConfig, img, cell.type.surfaceTop);
                }
            });
        };

        this.stopListening = world.onRoomChange(room => draw(room.map));
        // Wait for everything the game draws, not just the ground: the scene layer waits for the same
        // load, so the ground, the walls and the player all appear together. Every room's tiles are in
        // it, so switching rooms never waits for images. Switching characters later doesn't redraw the ground.
        loadGameAssets(world, this.props.player ?? DEFAULT_CHOICE).ready.then(() => {
            tilesLoaded = true;
            draw(world.current.map);
        });
    }
    componentWillUnmount() {
        this.stopListening?.();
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
