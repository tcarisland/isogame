import React, { RefObject } from 'react';
import ArrowKeyProps from '../interfaces/ArrowKeyProps';
import input from '../input/InputState';

interface ArrowKeyButtonState {
  arrowColor: string
}

class ArrowsKeyButton extends React.Component<ArrowKeyProps, ArrowKeyButtonState> {

  arrowDivRef: RefObject<HTMLDivElement | null>;
  private static activeColor = "#FF0000";

  constructor(props: ArrowKeyProps) {
    super(props);
    this.state = {
      arrowColor: ""
    }
    this.arrowDivRef = React.createRef();
  }
  mouseDown() {
    // Arrow buttons hold a direction while pressed; the centre button has none and is the action button.
    if (this.props.dir) {
      input.setPointerDirection(this.props.dir);
    } else {
      input.pressAction();
    }
    this.setState({ arrowColor: ArrowsKeyButton.activeColor });
  }
  mouseUp() {
    if (this.props.dir) {
      input.setPointerDirection(0);
    }
    this.setState({ arrowColor: "" });
  }
  mouseLeave() {
    this.mouseUp();
  }
render() {
    return (<div
      id= {this.props.keyId}
      ref= {this.arrowDivRef}
      onTouchStart= { this.mouseDown.bind(this) }
      onTouchEnd= { this.mouseUp.bind(this) }
      onMouseLeave= {this.mouseLeave.bind(this) }
      onMouseDown= { this.mouseDown.bind(this) }
      onMouseUp= { this.mouseUp.bind(this) }
      className= "arrowsKeyPreview" 
      style= { Object.assign({ gridArea: this.props.position }, {cursor: "pointer"}, {color: this.state.arrowColor }) }>
      { this.props.symbol }
    </div>);
  }
}

export default ArrowsKeyButton;