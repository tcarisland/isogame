import GameMap from '../world/GameMap';

interface ISOLayerProps {
    map: GameMap;
    canvasRef: any;
    width: number;
    height: number;
    rows: number;
    columns: number;
    tileWidth: number;
    tileHeight: number;
}

export default ISOLayerProps;