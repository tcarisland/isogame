import React from 'react';
import ArrowKeyButton from './ArrowKeyButton';
import ArrowKeyPress from '../interfaces/ArrowKeyPress';
import ArrowKeyProps from '../interfaces/ArrowKeyProps';
import input from '../input/InputState';
import ArrowKeyButtons from '../resources/ArrowKeyButtons.json';
import KeyPressType from '../enums/KeyPressType';

interface ArrowsPreviewProps {
  side: number;
}

/**
nw = n
n = ne
ne = e
e = se
se = s
s = sw
sw = w
w = nw
10
8
9
1
5
4
6
2
 */

let NW: ArrowKeyPress = { dir: 2, ndir: 10, active: false, id: "nwArrowKey", type: KeyPressType.ARROW };
let N: ArrowKeyPress = { dir: 10, ndir: 8, code: 38, active: false, id: "upArrowKey", type: KeyPressType.ARROW};
let NE: ArrowKeyPress = { dir: 8, ndir: 9, active: false, id: "neArrowKey", type: KeyPressType.ARROW };
let E: ArrowKeyPress = { dir: 9, ndir: 1, code: 39, active: false, id: "rightArrowKey", type: KeyPressType.ARROW };
let SE: ArrowKeyPress = { dir: 1, ndir: 5, active: false, id: "seArrowKey", type: KeyPressType.ARROW };
let S: ArrowKeyPress = { dir: 5, ndir: 4, code: 40, active: false, id: "downArrowKey", type: KeyPressType.ARROW };
let SW: ArrowKeyPress = { dir: 4, ndir: 6, active: false, id: "swArrowKey", type: KeyPressType.ARROW };
let W: ArrowKeyPress = { dir: 6, ndir: 2, code: 37, active: false, id: "leftArrowKey", type: KeyPressType.ARROW };
let SPACE: ArrowKeyPress = { dir: 0, ndir: 0, code: 32, active: false, id: "spaceKey", type: KeyPressType.SPACE };

const directions = [N, W, S, E];
const allDirections = [N, W, S, E, NW, NE, SW, SE];

class ArrowsPreview extends React.Component<ArrowsPreviewProps> {
  private keyListener?: (e: KeyboardEvent) => void;
  private blurListener?: () => void;

  componentDidMount() {
    function highlight(keyPress: ArrowKeyPress, on: boolean) {
      let keyButton = document.getElementById(keyPress.id);
      if (keyButton != null) {
        keyButton.style.color = on ? "red" : "black";
      }
    }

    // Combine the held arrow keys into one of the 8 directions (two keys give a diagonal),
    // light up its button, and hand it to the game loop.
    function updateDirection() {
      let naturalDirection = 0b0000;
      directions.forEach(keyPress => {
        if (keyPress.active) {
          naturalDirection |= keyPress.ndir;
        }
      });
      const held = allDirections.find(element => element.ndir === naturalDirection);
      allDirections.forEach(element => highlight(element, element === held));
      input.setKeyboardDirection(held ? held.dir : 0);
    }

    const keyListener = function(e: KeyboardEvent) {
      const keyDown = e.type === "keydown";
      // A menu is open: leave its keys alone. Releases still count, so a key let go meanwhile isn't stuck.
      if (input.paused && keyDown) {
        return;
      }
      if (SPACE.code === e.keyCode) {
        e.preventDefault(); // don't scroll the page
        highlight(SPACE, keyDown);
        if (keyDown && !e.repeat) {
          input.pressAction();
        }
        return;
      }
      if (e.key === "h" || e.key === "H") {
        if (keyDown && !e.repeat) {
          input.toggleHighlights();
        }
        return;
      }
      const key = directions.find(keyPress => keyPress.code === e.keyCode);
      if (key) {
        e.preventDefault();
        key.active = keyDown;
        updateDirection();
      }
    };
    // Keys released while the window is in the background never send keyup: let go of everything.
    const blurListener = function() {
      directions.forEach(keyPress => { keyPress.active = false; });
      updateDirection();
    };
    this.keyListener = keyListener;
    this.blurListener = blurListener;
    document.addEventListener("keydown", keyListener, false);
    document.addEventListener("keyup", keyListener, false);
    window.addEventListener("blur", blurListener, false);
  }
  componentWillUnmount() {
    if (this.keyListener) {
      document.removeEventListener("keydown", this.keyListener, false);
      document.removeEventListener("keyup", this.keyListener, false);
    }
    if (this.blurListener) {
      window.removeEventListener("blur", this.blurListener, false);
    }
  }
  render() {
    const arrowsPreviewStyle = Object.assign({ width: this.props.side + "px" }, { height: this.props.side + "px" });
    return (<div className="arrowsPreview" style={arrowsPreviewStyle}>
      {
        ArrowKeyButtons.map((element) => React.createElement(ArrowKeyButton, element as ArrowKeyProps, null))
      }
    </div>);
  }
}

export default ArrowsPreview;