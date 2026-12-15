import React, { createRef, useState } from 'react';
import './App.css';
import ISOCanvas from './components/ISOCanvas';
import ArrowsPreview from './components/ArrowsPreview';
import CharacterPicker from './components/CharacterPicker';
import World from './world/World';
import worldDefinition from './world/maps/world';
import { CharacterChoice, validChoice } from './sprites/CharacterSprites';

// 64 = twice the tileset's 32-pixel tiles, so the pixel art scales evenly and stays sharp.
const width = 64;
const height = width;
const world = new World(worldDefinition);
const canvasRef = createRef();

// The chosen character is remembered in the browser between visits.
const CHOICE_KEY = "isogame.character";

function savedChoice(): CharacterChoice {
  try {
    return validChoice(JSON.parse(localStorage.getItem(CHOICE_KEY) ?? "null"));
  } catch {
    return validChoice(null);
  }
}

function App() {
  const [player, setPlayer] = useState<CharacterChoice>(savedChoice);
  const choose = (choice: CharacterChoice) => {
    setPlayer(choice);
    try {
      localStorage.setItem(CHOICE_KEY, JSON.stringify(choice));
    } catch {
      // Storage can be off (private browsing): the choice then lasts until the page is reloaded.
    }
  };
  return (
    <div className="App">
      <header className="App-header">
        <ISOCanvas
          world={world}
          player={player}
          tileWidth={width}
          tileHeight={height}
          rows={world.rows}
          columns={world.columns}
          canvasRef={canvasRef}/>
        <ArrowsPreview side={130}/>
        <CharacterPicker current={player} onChoose={choose}/>
      </header>
    </div>
  );
}

export default App;
