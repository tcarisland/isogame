import World from '../world/World';

interface ISOLayerProps {
    world: World;
    canvasRef: any;
    width: number;
    height: number;
    rows: number;
    columns: number;
    tileWidth: number;
    tileHeight: number;
}

export default ISOLayerProps;