import React from 'react';
import ISOTile from '../model/ISOTile';
import ISOGridConfig from '../model/ISOGridConfig';
import Color from '../interfaces/Color';
import ISOLayerProps from '../props/ISOLayerProps';
import { standingFrame, walkFrame } from '../sprites/CharacterSprites';
import { moveWithCollision, walls } from '../model/ISOMap';
import { directionDelta } from '../model/Direction';
import input from '../input/InputState';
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

// Player speed, in tiles per second.
const SPEED = 3;
// How long each walk-cycle frame is shown, in seconds.
const WALK_FRAME_SECONDS = 0.12;
// Longest time step the loop simulates at once, in seconds. After a stall (or a background tab)
// the game picks up where it was instead of jumping ahead, and can't skip through walls.
const MAX_STEP_SECONDS = 0.05;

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
    // One per mount, so a loop left over from an earlier mount knows to stop.
    private running?: { stopped: boolean, frameId: number };

    componentDidMount() {
        let width = this.props.width;
        let height = this.props.height;
        let ctx = this.props.canvasRef.current.getContext("2d");
        let gridConfig = new ISOGridConfig(this.props.rows, this.props.columns, width, height);

        let facing = 4;     // direction the ogre faces; starts facing down-left
        let walkTime = 0;   // seconds spent walking without stopping, drives the walk cycle
        let player: SceneObject = { tile: new ISOTile(1, 0, Color.WHITE), img: ogreSprites[standingFrame(facing)] };
        let wallObjects: SceneObject[] = [];
        walls.forEach((cells, row) => cells.forEach((cell, column) => {
            if (cell) {
                wallObjects.push({ tile: new ISOTile(row, column, Color.WHITE), img: wallSprite });
            }
        }));

        // Advance the game by dt seconds, using what the player is pressing right now.
        const update = function(dt: number) {
            if (input.takeAction()) {
                console.log("space pressed");
            }
            const dir = input.direction;
            let moved = false;
            if (dir) {
                facing = dir;
                const { dRow, dColumn } = directionDelta(dir);
                // Same speed in every direction: on-screen straight moves change both row and column.
                const step = SPEED * dt / Math.hypot(dRow, dColumn);
                const tile = player.tile;
                const next = moveWithCollision(tile.row, tile.column, dRow * step, dColumn * step);
                moved = next.row !== tile.row || next.column !== tile.column;
                tile.row = next.row;
                tile.column = next.column;
            }
            if (moved) {
                walkTime += dt;
                player.img = ogreSprites[walkFrame(facing, Math.floor(walkTime / WALK_FRAME_SECONDS))] ?? player.img;
            } else {
                walkTime = 0;
                player.img = ogreSprites[standingFrame(facing)] ?? player.img;
            }
        };

        // Clear and redraw everything back to front, all within one frame.
        const draw = function() {
            ctx.clearRect(0, 0, width, height);
            [...wallObjects, player].sort(depthOrder).forEach(object => {
                if (object.img.complete && object.img.naturalWidth > 0) {
                    object.tile.drawUpwardSprite(ctx, gridConfig, object.img);
                }
            });
        };

        const running = { stopped: false, frameId: 0 };
        this.running = running;
        let last: number | undefined;
        const frame = function(now: number) {
            if (running.stopped) {
                return;
            }
            const dt = last === undefined ? 0 : Math.min((now - last) / 1000, MAX_STEP_SECONDS);
            last = now;
            update(dt);
            draw();
            running.frameId = requestAnimationFrame(frame);
        };
        spritesReady.then(() => {
            if (!running.stopped) {
                running.frameId = requestAnimationFrame(frame);
            }
        });
    }
    componentWillUnmount() {
        if (this.running) {
            this.running.stopped = true;
            cancelAnimationFrame(this.running.frameId);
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
