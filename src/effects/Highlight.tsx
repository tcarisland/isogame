/**
 * Highlights: small effects that make a character stand out from the scene.
 *
 * A highlight can hook into the scene's drawing at two points, and needs only the ones it uses:
 * - under: on the ground beneath the character, before walls and props are drawn, so anything
 *   standing in front still covers it;
 * - behindSprite: just before the character's sprite, so it shows only around the sprite's edges.
 *
 * To add an effect, write a class with one or both methods and add it to the list the scene gets.
 * To turn highlighting off, pass an empty list, or press H in the game.
 */

/** A point on the canvas, in pixels: where the character's feet touch the ground. */
export interface ScreenPoint {
    x: number;
    y: number;
}

/** The character's current frame and where on the canvas it's about to be drawn. */
export interface SpriteOnScreen {
    img: HTMLImageElement | HTMLCanvasElement;
    x: number;
    y: number;
    width: number;
    height: number;
}

export interface Highlight {
    under?(ctx: CanvasRenderingContext2D, feet: ScreenPoint, seconds: number): void;
    behindSprite?(ctx: CanvasRenderingContext2D, sprite: SpriteOnScreen, seconds: number): void;
}

/** A soft pool of bluish light on the ground under the character, gently pulsing. */
export class GroundGlow implements Highlight {
    constructor(
        private readonly colour = "140, 190, 255", // r, g, b
        private readonly opacity = 0.55,
        private readonly radius = 34,             // pixels, half the ellipse's width
        private readonly pulseSeconds = 2,        // one full pulse; 0 for a steady glow
        private readonly solid = 0,               // share of the radius at full strength before fading: 0 soft, near 1 hard-edged
    ) {}

    under(ctx: CanvasRenderingContext2D, feet: ScreenPoint, seconds: number) {
        const pulse = this.pulseSeconds ? 0.85 + 0.15 * Math.sin(seconds * 2 * Math.PI / this.pulseSeconds) : 1;
        ctx.save();
        // Squash a circle to half height, so it lies flat on the isometric ground.
        ctx.translate(feet.x, feet.y);
        ctx.scale(1, 0.5);
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, this.radius);
        gradient.addColorStop(0, `rgba(${this.colour}, ${this.opacity * pulse})`);
        gradient.addColorStop(this.solid, `rgba(${this.colour}, ${this.opacity * pulse})`);
        gradient.addColorStop(1, `rgba(${this.colour}, 0)`);
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, 2 * Math.PI);
        ctx.fill();
        ctx.restore();
    }
}

/**
 * A soft dark shadow on the ground under the character: the standard way isometric games ground a
 * character and set it apart from the floor. A steady, dark, slightly smaller GroundGlow.
 */
export class GroundShadow extends GroundGlow {
    constructor(opacity = 0.4, radius = 20, solid = 0.55) {
        super("0, 0, 0", opacity, radius, 0, solid);
    }
}

/**
 * A thin contour around the character: the sprite's silhouette in one colour, drawn shifted by
 * `thickness` pixels up, down, left and right behind the sprite, so only a rim shows around its edge.
 */
export class Halo implements Highlight {
    // Silhouettes already made, per frame image and size, so each is only made once.
    private readonly silhouettes = new WeakMap<HTMLImageElement | HTMLCanvasElement, HTMLCanvasElement>(); // weak: a character switched away from lets its go

    constructor(
        private readonly colour = "rgba(200, 225, 255, 0.5)",
        private readonly thickness = 1, // pixels
    ) {}

    behindSprite(ctx: CanvasRenderingContext2D, sprite: SpriteOnScreen) {
        const silhouette = this.silhouetteOf(sprite);
        const t = this.thickness;
        for (const [dx, dy] of [[-t, 0], [t, 0], [0, -t], [0, t]]) {
            ctx.drawImage(silhouette, sprite.x + dx, sprite.y + dy, sprite.width, sprite.height);
        }
    }

    private silhouetteOf(sprite: SpriteOnScreen): HTMLCanvasElement {
        const width = Math.round(sprite.width);
        const height = Math.round(sprite.height);
        let silhouette = this.silhouettes.get(sprite.img);
        if (!silhouette || silhouette.width !== width || silhouette.height !== height) {
            silhouette = document.createElement("canvas");
            silhouette.width = width;
            silhouette.height = height;
            const sctx = silhouette.getContext("2d")!;
            sctx.drawImage(sprite.img, 0, 0, width, height);
            // Keep the sprite's shape, replace its colours.
            sctx.globalCompositeOperation = "source-in";
            sctx.fillStyle = this.colour;
            sctx.fillRect(0, 0, width, height);
            this.silhouettes.set(sprite.img, silhouette);
        }
        return silhouette;
    }
}

/** What the player gets unless told otherwise. */
export function defaultHighlights(): Highlight[] {
    return [new GroundShadow(), new Halo()];
}
