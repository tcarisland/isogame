/**
 * What the player is pressing right now. Input handlers (keyboard, on-screen buttons) only
 * write here; the game loop reads it once per frame.
 *
 * Directions use the 4-bit encoding of the arrow buttons (see model/Direction): 0 means none.
 */
class InputState {
    private keyboardDirection = 0;
    private pointerDirection = 0;
    private actionPressed = false;
    /** Whether the player's highlight (shadow and contour) is shown. H toggles it. */
    highlightsOn = true;
    /** While a menu is open the game ignores the player: no moving, swinging or toggling. */
    paused = false;

    setPaused(paused: boolean) {
        this.paused = paused;
        this.actionPressed = false;
    }

    setKeyboardDirection(dir: number) {
        this.keyboardDirection = dir;
    }

    setPointerDirection(dir: number) {
        this.pointerDirection = dir;
    }

    /** The direction to move in: an on-screen button held down wins over the keyboard. */
    get direction(): number {
        return this.paused ? 0 : this.pointerDirection || this.keyboardDirection;
    }

    /** Space, or the centre button. Stays set until the game loop takes it. */
    pressAction() {
        if (this.paused) {
            return;
        }
        this.actionPressed = true;
    }

    toggleHighlights() {
        if (this.paused) {
            return;
        }
        this.highlightsOn = !this.highlightsOn;
    }

    takeAction(): boolean {
        const pressed = this.actionPressed;
        this.actionPressed = false;
        return pressed;
    }
}

const input = new InputState();
export default input;
