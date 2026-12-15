import React from 'react';
import ISOSceneLayer from './ISOSceneLayer';
import World from '../world/World';
import ISOBackgroundLayer from './ISOBackgroundLayer';
import ISOGridConfig from '../model/ISOGridConfig';
import { OgreColour } from '../sprites/CharacterSprites';
import { Highlight } from '../effects/Highlight';

export interface ISOCanvasProps {
    world: World,
    playerColour?: OgreColour,
    playerHighlights?: Highlight[],
    canvasRef: any,
    rows: number,
    columns: number,
    tileWidth: number,
    tileHeight: number
}

class ISOCanvas extends React.Component<ISOCanvasProps> {

    render() {
        // Both canvases are sized to fit the isometric grid.
        const grid = new ISOGridConfig(this.props.rows, this.props.columns, this.props.tileWidth, this.props.tileHeight);
        return(
            <div className={"isoCanvasWrapper"}>
                <ISOBackgroundLayer
                    world= { this.props.world }
                    playerColour= { this.props.playerColour }
                    canvasRef= { React.createRef() }
                    width=  { grid.width }
                    height= { grid.height }
                    tileHeight= {this.props.tileHeight }
                    tileWidth= {this.props.tileWidth }
                    rows= { this.props.rows }
                    columns= { this.props.columns }>
                </ISOBackgroundLayer>
                <ISOSceneLayer
                    world= { this.props.world }
                    playerColour= { this.props.playerColour }
                    playerHighlights= { this.props.playerHighlights }
                    canvasRef= { React.createRef() }
                    width=  { grid.width }
                    height= { grid.height }
                    tileHeight= {this.props.tileHeight }
                    tileWidth= {this.props.tileWidth }
                    rows= { this.props.rows }
                    columns= { this.props.columns }>
                </ISOSceneLayer>
            </div>
        );
    }
};

export default ISOCanvas;