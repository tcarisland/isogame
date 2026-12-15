import World from '../world/World';
import { OgreColour } from '../sprites/CharacterSprites';
import { Highlight } from '../effects/Highlight';

interface ISOLayerProps {
    world: World;
    /** The player's ogre colour; red if left out. */
    playerColour?: OgreColour;
    /** Effects that make the player stand out; the defaults if left out, none if empty. */
    playerHighlights?: Highlight[];
    canvasRef: any;
    width: number;
    height: number;
    rows: number;
    columns: number;
    tileWidth: number;
    tileHeight: number;
}

export default ISOLayerProps;