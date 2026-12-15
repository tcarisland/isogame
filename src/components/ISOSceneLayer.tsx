import React from 'react';
import ISOTile from '../model/ISOTile';
import ISOGridConfig from '../model/ISOGridConfig';
import Color from '../interfaces/Color';
import ISOLayerProps from '../props/ISOLayerProps';
import { DEFAULT_CHOICE, Sprite, attackFrame, loadCharacterSprites, scaleOf, scaledAroundFeet, standingFrame, walkFrame } from '../sprites/CharacterSprites';
import { loadGameAssets } from '../world/GameAssets';
import { directionDelta } from '../model/Direction';
import input from '../input/InputState';
import { moveWithCollision } from '../world/Collision';
import { SPARKLE_TILES, THING_TOP, cellHash } from '../world/Tiles';
import { isDrawable, tileImage } from '../world/TileImages';
import GameMap, { Side } from '../world/GameMap';
import { defaultHighlights } from '../effects/Highlight';

// Player speed on normal ground, in tiles per second. Ground types can scale it (Tiles.tsx).
const SPEED = 3;
// On slippery ground, how quickly the ogre's velocity turns towards where it's steered:
// the fraction of the difference made up per second. Lower is more slippery.
const ICE_GRIP = 1.5;
// How long each walk-cycle frame is shown, in seconds.
const WALK_FRAME_SECONDS = 0.12;
// The club swing (Space): which attack frames to show, in order, and for how long each, in seconds.
// Wind back, raise overhead, then smash down and hold the hit for a moment.
const ATTACK_STEPS = [
    { frame: 1, seconds: 0.08 },
    { frame: 2, seconds: 0.1 },
    { frame: 0, seconds: 0.18 },
];
// How long each frame of water sparkle is shown, in seconds.
const SPARKLE_FRAME_SECONDS = 0.2;
// One water cell in this many sparkles.
const SPARKLE_EVERY = 3;
// How long fading out of one room, and into the next, each take, in seconds.
const FADE_SECONDS = 0.3;
// What the screen fades to: the page background (.App-header in App.css).
const FADE_COLOUR = "#282c34";
// Longest time step the loop simulates at once, in seconds. After a stall (or a background tab)
// the game picks up where it was instead of jumping ahead, and can't skip through walls.
const MAX_STEP_SECONDS = 0.05;

// Something that stands on the map: drawn in depth order with everything else.
interface SceneObject {
    row: number;
    column: number;
    draw(ctx: CanvasRenderingContext2D): void;
}

// Isometric draw order: things further down-screen (larger row + column) are nearer the viewer,
// so they are drawn later, on top. Ties are broken by row.
function depthOrder(a: SceneObject, b: SceneObject): number {
    return (a.row + a.column) - (b.row + b.column) || a.row - b.row;
}

/**
 * Everything that stands on the ground: walls, props and characters, on one canvas so they can
 * be drawn back to front. The ground itself is on ISOBackgroundLayer, underneath.
 */
class ISOSceneLayer extends React.Component<ISOLayerProps> {
    // One per mount, so a loop left over from an earlier mount knows to stop.
    private running?: { stopped: boolean, frameId: number, stopListening: () => void };
    // Swaps the player's frames, for a character chosen while the game runs.
    private setPlayerSprites?: (sprites: Record<string, Sprite>, scale: number) => void;

    componentDidMount() {
        const world = this.props.world;
        let map = world.current.map;
        const width = this.props.width;
        const height = this.props.height;
        const ctx: CanvasRenderingContext2D | null = this.props.canvasRef.current.getContext("2d");
        // Everything is loaded before the first frame, so drawing never waits on the network. The
        // ground layer waits for the same load, so both canvases start drawing together.
        const { sprites: initialSprites, ready } = loadGameAssets(world, this.props.player ?? DEFAULT_CHOICE);
        let playerSprites = initialSprites;
        let playerScale = scaleOf((this.props.player ?? DEFAULT_CHOICE).character);
        const gridConfig = new ISOGridConfig(this.props.rows, this.props.columns, this.props.tileWidth, this.props.tileHeight);

        const highlights = this.props.playerHighlights ?? defaultHighlights();
        let facing = 4;     // direction the ogre faces; starts facing down-left
        let walkTime = 0;   // seconds spent walking without stopping, drives the walk cycle
        let attackTime: number | null = null; // seconds into the current swing; null when not swinging
        let velocity = { row: 0, column: 0 }; // tiles per second; only carries over between frames on ice
        let playerImg: Sprite | undefined = playerSprites[standingFrame(facing)];
        let playerFrame = standingFrame(facing);
        // Switch the player to a frame, but only to one that has loaded: if a frame is missing, the
        // player keeps showing the last good one instead of vanishing for a moment.
        const show = (name: string) => {
            playerFrame = name;
            const img = playerSprites[name];
            if (isDrawable(img)) {
                playerImg = img;
            }
        };
        // A new character takes over in the same pose, where the old one stood.
        this.setPlayerSprites = (sprites, scale) => {
            playerSprites = sprites;
            playerScale = scale;
            show(playerFrame);
        };
        const start = map.start ?? { row: 0, column: 0 };
        const playerTile = new ISOTile(start.row, start.column, Color.WHITE);
        const player: SceneObject = {
            get row() { return playerTile.row; },
            get column() { return playerTile.column; },
            draw(ctx) {
                if (isDrawable(playerImg)) {
                    ctx.save();
                    ctx.imageSmoothingEnabled = true; // the ogre is scaled down from 256 pixels
                    const rect = scaledAroundFeet(playerTile.upwardSpriteRect(gridConfig), playerScale);
                    if (input.highlightsOn) {
                        const sprite = { img: playerImg, ...rect };
                        highlights.forEach(highlight => highlight.behindSprite?.(ctx, sprite, seconds));
                    }
                    ctx.drawImage(playerImg, rect.x, rect.y, rect.width, rect.height);
                    ctx.restore();
                }
            },
        };

        // The current room's walls and props, and its sparkling water cells.
        const thingsOf = (map: GameMap): SceneObject[] => map.allThings().map(thing => {
            const tile = new ISOTile(thing.row, thing.column, Color.WHITE);
            const img = tileImage(thing.tile);
            return {
                row: thing.row,
                column: thing.column,
                draw(ctx) {
                    if (isDrawable(img)) {
                        ctx.imageSmoothingEnabled = false; // crisp pixel art
                        tile.drawTileSprite(ctx, gridConfig, img, THING_TOP);
                    }
                },
            };
        });

        // Water cells that sparkle, each starting at its own point in the animation.
        const sparklesOf = (map: GameMap) => {
            const sparkles: { tile: ISOTile, phase: number, surfaceTop: number }[] = [];
            map.ground.forEach((cells, row) => cells.forEach((cell, column) => {
            const hash = cellHash(row, column);
            if (cell.type.water && hash % SPARKLE_EVERY === 0) {
                sparkles.push({ tile: new ISOTile(row, column), phase: hash % SPARKLE_TILES.length, surfaceTop: cell.type.surfaceTop });
            }
        }));
            return sparkles;
        };
        let things = thingsOf(map);
        let seconds = 0; // time of the frame being drawn, for animated highlights
        let sparkles = sparklesOf(map);
        const stopListening = world.onRoomChange(room => {
            map = room.map;
            things = thingsOf(map);
            sparkles = sparklesOf(map);
        });

        // Walking out through an opening: fade out, switch rooms, fade in. The game starts with a fade in.
        let fade: { phase: "out" | "in", time: number, side?: Side } | null = { phase: "in", time: 0 };

        // Advance the game by dt seconds, using what the player is pressing right now.
        const update = function(dt: number) {
            // Space starts a swing, unless one is already going or the room is fading out.
            if (input.takeAction() && attackTime === null && fade?.phase !== "out") {
                attackTime = 0;
            }
            const dir = input.direction;
            if (dir && attackTime === null) {
                facing = dir; // a swing keeps facing where it started
            }

            if (fade) {
                fade.time += dt;
                if (fade.phase === "out" && fade.time >= FADE_SECONDS) {
                    // Fully faded out: switch rooms; the position carries across the edge.
                    const moved = world.enter(fade.side!, { row: playerTile.row, column: playerTile.column });
                    if (moved) {
                        playerTile.row = moved.row;
                        playerTile.column = moved.column;
                    }
                    fade = { phase: "in", time: 0 };
                } else if (fade.phase === "in" && fade.time >= FADE_SECONDS) {
                    fade = null;
                }
            }
            if (fade?.phase === "out") {
                // Hold still while the room fades out, so the ogre can't turn back mid-switch.
                walkTime = dir ? walkTime + dt : 0;
                show(dir ? walkFrame(facing, Math.floor(walkTime / WALK_FRAME_SECONDS)) : standingFrame(facing));
                return;
            }
            if (attackTime !== null) {
                // Swinging: stand still and show the step of the swing we're in.
                attackTime += dt;
                let elapsed = 0;
                const step = ATTACK_STEPS.find(step => (elapsed += step.seconds) > attackTime!);
                if (step) {
                    velocity = { row: 0, column: 0 };
                    walkTime = 0;
                    show(attackFrame(facing, step.frame));
                    return;
                }
                attackTime = null; // the swing is over: walk or stand as usual
            }
            const ground = map.groundAt(playerTile.row + 0.5, playerTile.column + 0.5);
            const speed = SPEED * (ground?.speed ?? 1);

            // Where the player is steering, at full speed for this ground.
            let target = { row: 0, column: 0 };
            if (dir) {
                const { dRow, dColumn } = directionDelta(dir);
                const length = Math.hypot(dRow, dColumn);
                target = { row: dRow / length * speed, column: dColumn / length * speed };
            }
            if (ground?.slippery) {
                const grip = Math.min(1, ICE_GRIP * dt);
                velocity = {
                    row: velocity.row + (target.row - velocity.row) * grip,
                    column: velocity.column + (target.column - velocity.column) * grip,
                };
            } else {
                velocity = target;
            }

            const next = moveWithCollision(map, playerTile.row, playerTile.column, velocity.row * dt, velocity.column * dt);
            const movedRow = next.row - playerTile.row;
            const movedColumn = next.column - playerTile.column;
            playerTile.row = next.row;
            playerTile.column = next.column;
            // Bumping into something takes the momentum out of a slide.
            if (dt > 0) {
                velocity = { row: movedRow / dt, column: movedColumn / dt };
            }

            // The ogre's centre has crossed the edge through an opening: leave the room.
            const leaving = map.sideLeftBy(playerTile.row + 0.5, playerTile.column + 0.5);
            if (leaving && !fade) {
                fade = { phase: "out", time: 0, side: leaving };
            }

            const moved = Math.hypot(movedRow, movedColumn) > 1e-6;
            if (dir && moved) {
                walkTime += dt;
                show(walkFrame(facing, Math.floor(walkTime / WALK_FRAME_SECONDS)));
            } else {
                walkTime = 0;
                show(standingFrame(facing));
            }
        };

        // Clear and redraw everything back to front, all within one frame.
        const draw = function(time: number) {
            if (!ctx) {
                return;
            }
            ctx.clearRect(0, 0, width, height);
            // Sparkles lie flat on the water, under anything standing there.
            ctx.imageSmoothingEnabled = false;
            sparkles.forEach(sparkle => {
                const frame = (Math.floor(time / 1000 / SPARKLE_FRAME_SECONDS) + sparkle.phase) % SPARKLE_TILES.length;
                const img = tileImage(SPARKLE_TILES[frame]);
                if (isDrawable(img)) {
                    sparkle.tile.drawTileSprite(ctx, gridConfig, img, sparkle.surfaceTop);
                }
            });
            seconds = time / 1000;
            if (input.highlightsOn) {
                const feet = playerTile.centreOnScreen(gridConfig);
                highlights.forEach(highlight => highlight.under?.(ctx, feet, seconds));
            }
            [...things, player].sort(depthOrder).forEach(object => object.draw(ctx));
            if (fade) {
                // This canvas lies over the ground canvas, so covering it covers the whole room.
                const progress = Math.min(1, fade.time / FADE_SECONDS);
                ctx.globalAlpha = fade.phase === "out" ? progress : 1 - progress;
                ctx.fillStyle = FADE_COLOUR;
                ctx.fillRect(0, 0, width, height);
                ctx.globalAlpha = 1;
            }
        };

        const running = { stopped: false, frameId: 0, stopListening };
        this.running = running;
        let last: number | undefined;
        const frame = function(now: number) {
            if (running.stopped) {
                return;
            }
            const dt = last === undefined ? 0 : Math.min((now - last) / 1000, MAX_STEP_SECONDS);
            last = now;
            update(dt);
            draw(now);
            running.frameId = requestAnimationFrame(frame);
        };
        ready.then(() => {
            if (!running.stopped) {
                // Draw the first frame right away, in the same moment the ground layer draws its first,
                // rather than on the next animation frame, so the ground never shows on its own.
                frame(performance.now());
            }
        });
    }
    componentDidUpdate(previous: ISOLayerProps) {
        const choice = this.props.player ?? DEFAULT_CHOICE;
        const before = previous.player ?? DEFAULT_CHOICE;
        if (choice.character === before.character && choice.colour === before.colour) {
            return;
        }
        // Keep showing the current character until the new one's sheet has loaded, unless the
        // choice changes again before then.
        const { sprites, ready } = loadCharacterSprites(choice);
        ready.then(() => {
            const now = this.props.player ?? DEFAULT_CHOICE;
            if (now.character === choice.character && now.colour === choice.colour) {
                this.setPlayerSprites?.(sprites, scaleOf(choice.character));
            }
        });
    }
    componentWillUnmount() {
        if (this.running) {
            this.running.stopped = true;
            cancelAnimationFrame(this.running.frameId);
            this.running.stopListening();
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
