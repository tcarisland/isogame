import React, { createRef } from 'react';
import './App.css';
import ISOCanvas from './components/ISOCanvas';
import ArrowsPreview from './components/ArrowsPreview';
import World from './world/World';
import worldDefinition from './world/maps/world';

// 64 = twice the tileset's 32-pixel tiles, so the pixel art scales evenly and stays sharp.
const width = 64;
const height = width;
const world = new World(worldDefinition);

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <ISOCanvas
          world={world}
          tileWidth={width}
          tileHeight={height}
          rows={world.rows}
          columns={world.columns}
          canvasRef={createRef()}/>
        <ArrowsPreview side={130}/>
      </header>
    </div>
  );
}

export default App;
