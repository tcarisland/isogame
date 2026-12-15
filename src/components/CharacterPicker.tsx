import React, { useEffect, useRef, useState } from 'react';
import { CHARACTERS, CharacterChoice, CharacterId, Colour, FRAME_SIZE, SHEET_ROWS, coloursOf, sheetUrl } from '../sprites/CharacterSprites';
import input from '../input/InputState';

// Facing down-left, standing: the first walk frame in the row for direction 4.
const PORTRAIT_ROW = SHEET_ROWS.indexOf(4);

const COLOUR_NAMES: Record<Colour, string> = { original: "Original", red: "Red", yellow: "Yellow", blue: "Blue" };

// How much of a portrait's box the character fills, and where its feet stand, as fractions of the box.
const PORTRAIT_FILL = 0.86;
const PORTRAIT_FEET = 0.93;

/**
 * A character standing, cut from its sheet with CSS, so the picker needs no canvas. Every character is
 * zoomed to fill the box (see figure in CHARACTERS), centred, with its feet on the same line, so small
 * ones can be told apart. Only the character's own frame shows, never a neighbouring one.
 */
function Portrait({ choice, size }: { choice: CharacterChoice, size: number }) {
    const url = sheetUrl(choice);
    const figure = CHARACTERS.find(c => c.id === choice.character)!.figure;
    // The zoom, and the part of the frame that shows (in frame pixels), kept inside the frame.
    const zoom = Math.max(size * PORTRAIT_FILL / Math.max(figure.width, figure.height), size / FRAME_SIZE);
    const shown = size / zoom;
    const clamp = (start: number) => Math.min(Math.max(start, 0), FRAME_SIZE - shown);
    const left = clamp(figure.x + figure.width / 2 - shown / 2);
    const top = clamp(figure.y + figure.height - shown * PORTRAIT_FEET);
    return <span className="portrait" aria-hidden="true" style={{
        width: size,
        height: size,
        backgroundImage: url ? `url(${url})` : undefined,
        backgroundSize: `${8 * FRAME_SIZE * zoom}px ${8 * FRAME_SIZE * zoom}px`,
        backgroundPosition: `${-left * zoom}px ${-(PORTRAIT_ROW * FRAME_SIZE + top) * zoom}px`,
    }}/>;
}

interface CharacterPickerProps {
    current: CharacterChoice;
    onChoose: (choice: CharacterChoice) => void;
}

/**
 * The button in the top-left corner, and the dialog it opens for picking a character and its
 * colour. The game ignores the player while the dialog is open.
 */
export default function CharacterPicker({ current, onChoose }: CharacterPickerProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const [open, setOpen] = useState(false);
    const [character, setCharacter] = useState<CharacterId>(current.character);
    const [colour, setColour] = useState<Colour>(current.colour);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) {
            return;
        }
        if (open && !dialog.open) {
            dialog.showModal?.();
        } else if (!open && dialog.open) {
            dialog.close?.();
        }
        input.setPaused(open);
    }, [open]);

    const openPicker = () => {
        setCharacter(current.character);
        setColour(current.colour);
        setOpen(true);
    };
    // A character keeps the colour chosen, if it comes in it, and is otherwise shown in its first colour.
    const pickCharacter = (id: CharacterId) => {
        setCharacter(id);
        const colours = coloursOf(id);
        if (!colours.includes(colour)) {
            setColour(colours.includes(current.colour) ? current.colour : colours[0]);
        }
    };
    const choose = () => {
        onChoose({ character, colour });
        setOpen(false);
    };
    const name = CHARACTERS.find(c => c.id === character)?.name;

    return <>
        <button type="button" className="characterButton" onClick={openPicker} title="Choose character">
            <Portrait choice={current} size={48}/>
            <span>Character</span>
        </button>
        {/* Escape, or a click on the backdrop, closes it without changing anything. */}
        <dialog ref={dialogRef} className="characterPicker" aria-labelledby="characterPickerTitle"
                onClose={() => setOpen(false)}
                onClick={e => { if (e.target === dialogRef.current) setOpen(false); }}>
            <h2 id="characterPickerTitle">Choose a character</h2>
            <div className="characterGrid" role="radiogroup" aria-label="Character">
                {CHARACTERS.map(c => {
                    const colours = coloursOf(c.id);
                    const shown = colours.includes(colour) ? colour : colours[0];
                    return <button key={c.id} type="button" role="radio" aria-checked={c.id === character}
                                   className={"characterCard" + (c.id === character ? " selected" : "")}
                                   onClick={() => pickCharacter(c.id)}>
                        <Portrait choice={{ character: c.id, colour: shown }} size={112}/>
                        <span>{c.name}</span>
                    </button>;
                })}
            </div>
            <div className="colourRow" role="radiogroup" aria-label={`${name} colour`}>
                {coloursOf(character).map(c =>
                    <button key={c} type="button" role="radio" aria-checked={c === colour}
                            className={"colourCard" + (c === colour ? " selected" : "")}
                            onClick={() => setColour(c)}>
                        <Portrait choice={{ character, colour: c }} size={72}/>
                        <span>{COLOUR_NAMES[c]}</span>
                    </button>)}
            </div>
            <div className="pickerActions">
                <button type="button" onClick={() => setOpen(false)}>Cancel</button>
                <button type="button" className="primary" onClick={choose}>Play as {name}</button>
            </div>
        </dialog>
    </>;
}
