import World from '../world/World';
import { CharacterChoice } from '../sprites/CharacterSprites';
import { Highlight } from '../effects/Highlight';

interface ISOLayerProps {
    world: World;
    /** The player's character and colour; the red ogre if left out. Can change while the game runs. */
    player?: CharacterChoice;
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