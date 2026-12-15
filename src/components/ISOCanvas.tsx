import React from 'react';
import ISOSceneLayer from './ISOSceneLayer';
import World from '../world/World';
import ISOBackgroundLayer from './ISOBackgroundLayer';

export interface ISOCanvasProps {
    world: World,
    canvasRef: any,
    rows: number,
    columns: number,
    tileWidth: number,
    tileHeight: number
}

class ISOCanvas extends React.Component<ISOCanvasProps> {

    getWorldWidth(): number {
        return this.props.tileWidth * this.props.columns;        
    }
    getWorldHeight(): number {
        return this.props.tileHeight * this.props.rows;
    }
    getCanvasHeight(): number {
        return this.getWorldHeight();
    }
    render() {
        return(
            <div className={"isoCanvasWrapper"}>
                <ISOBackgroundLayer
                    world= { this.props.world }
                    canvasRef= { React.createRef() }
                    width=  { this.getWorldWidth() }
                    height= { this.getCanvasHeight() }
                    tileHeight= {this.props.tileHeight }
                    tileWidth= {this.props.tileWidth }
                    rows= { this.props.rows }
                    columns= { this.props.columns }>
                </ISOBackgroundLayer>
                <ISOSceneLayer
                    world= { this.props.world }
                    canvasRef= { React.createRef() }
                    width=  { this.getWorldWidth() }
                    height= { this.getCanvasHeight() }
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