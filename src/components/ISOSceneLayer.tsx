import React from 'react';
import KeyPressEventQueue from '../events/KeyPressEventQueue';
import ISOTile from '../model/ISOTile';
import ISOGridConfig from '../model/ISOGridConfig';
import ISOCanvas from './ISOCanvas';
import KeyPressType from '../enums/KeyPressType';
import ArrowKeyPress from '../interfaces/ArrowKeyPress';
import Color from '../interfaces/Color';
import ISOLayerProps from '../props/ISOLayerProps';
import CharacterSprites from '../sprites/CharacterSprites';
import EventQueueListener from '../interfaces/EventQueueListener';
import { canStandAt, walls } from '../model/ISOMap';
import wallUrl from '../resources/images/tiles/grass0006.png';

function loadImage(url: string): HTMLImageElement {
    const img = new Image();
    img.src = url;
    return img;
}

function whenLoaded(img: HTMLImageElement): Promise<void> {
    return new Promise<void>(resolve => { img.onload = img.onerror = () => resolve(); });
}

// Load every ogre frame once, keyed by file name, so drawing never waits on the network.
const ogreSprites: Record<string, HTMLImageElement> = Object.fromEntries(
    Object.entries(import.meta.glob<string>("../resources/images/tiles/ogre/*.png", { eager: true, import: "default" }))
        .map(([path, url]) => [path.substring(path.lastIndexOf("/") + 1), loadImage(url)])
);
const wallSprite = loadImage(wallUrl);
const spritesReady = Promise.all([wallSprite, ...Object.values(ogreSprites)].map(whenLoaded));

// Something that stands on the map and is drawn as an upward sprite.
interface SceneObject {
    tile: ISOTile;
    img: HTMLImageElement;
}

// Isometric draw order: tiles further down-screen (larger row + column) are nearer the viewer,
// so they are drawn later, on top. Ties are broken by row.
function depthOrder(a: SceneObject, b: SceneObject): number {
    return (a.tile.row + a.tile.column) - (b.tile.row + b.tile.column) || a.tile.row - b.tile.row;
}

/**
 * Walls and characters on one canvas, so they can be drawn back to front.
 * With separate canvases, whichever canvas is on top always covers the other.
 */
class ISOSceneLayer extends React.Component<ISOLayerProps> {
    private queueListener?: EventQueueListener;

    componentDidMount() {
        let width = this.props.width;
        let height = this.props.height;
        let ctx = this.props.canvasRef.current.getContext("2d");
        let rows = this.props.rows;
        let columns = this.props.columns;
        let gridConfig = new ISOGridConfig(rows, columns, width, height);

        let player: SceneObject = { tile: new ISOTile(1, 0, Color.WHITE), img: ogreSprites["ogre_0100.png"] };
        let wallObjects: SceneObject[] = [];
        walls.forEach((cells, row) => cells.forEach((cell, column) => {
            if (cell) {
                wallObjects.push({ tile: new ISOTile(row, column, Color.WHITE), img: wallSprite });
            }
        }));

        // Clear and redraw everything in the same task: the browser never paints a half-drawn frame.
        const redraw = function() {
            ctx.clearRect(0, 0, width, height);
            [...wallObjects, player].sort(depthOrder).forEach(object => {
                if (object.img.complete && object.img.naturalWidth > 0) {
                    object.tile.drawUpwardSprite(ctx, gridConfig, object.img);
                }
            });
        }
        spritesReady.then(redraw);

        this.queueListener = {
            source: this,
            run: function(keyPress: ArrowKeyPress) {
                switch(keyPress.type) {
                    case KeyPressType.ARROW:
                        let active = player.tile;
                        let direction = ISOCanvas.zeroPad(parseInt(keyPress.dir.toString(2)), 4);
                        let dX = (-1 * parseInt(direction.substring(0, 1)) + parseInt(direction.substring(1, 2)));
                        let dY = (-1 * parseInt(direction.substring(2, 3)) + parseInt(direction.substring(3, 4)));
                        let rY = active.row + dX * ISOCanvas.VELOCITY;
                        let rX = active.column + dY * ISOCanvas.VELOCITY;
                        player.img = ogreSprites[CharacterSprites.getInstance().getNext(keyPress.dir)] ?? player.img;
                        // Move if the new spot is free. If a diagonal move is blocked, slide along the wall
                        // on whichever axis is still free. Map edges count as walls.
                        if (canStandAt(rY, rX)) {
                            active.row = rY;
                            active.column = rX;
                        } else if (rY !== active.row && canStandAt(rY, active.column)) {
                            active.row = rY;
                        } else if (rX !== active.column && canStandAt(active.row, rX)) {
                            active.column = rX;
                        }
                        redraw();
                        break;
                    case KeyPressType.SPACE:
                        console.log("space pressed")
                        break;
                  }
            }
        };
        KeyPressEventQueue.getInstance().addEventListener(this.queueListener);
    }
    componentWillUnmount() {
        if (this.queueListener) {
            KeyPressEventQueue.getInstance().removeEventListener(this.queueListener);
        }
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

export default ISOSceneLayer;
