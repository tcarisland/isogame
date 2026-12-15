import React, { createRef } from 'react';
import './App.css';
import ISOCanvas from './components/ISOCanvas';
import ArrowsPreview from './components/ArrowsPreview';
import GameMap from './world/GameMap';
import meadow from './world/maps/meadow';

// 64 = twice the tileset's 32-pixel tiles, so the pixel art scales evenly and stays sharp.
const width = 64;
const height = width;
const map = new GameMap(meadow);

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <ISOCanvas
          map={map}
          tileWidth={width}
          tileHeight={height}
          rows={map.rows}
          columns={map.columns}
          canvasRef={createRef()}/>
        <ArrowsPreview side={130}/>
      </header>
    </div>
  );
}

export default App;
