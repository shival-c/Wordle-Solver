import { useState, useEffect } from 'react'

function Tile({ letter, pos, letterColors }) {
    const [color, setColor] = useState({
        backgroundColor: "#121213"
    })

    useEffect(() => {
        if (letter === '') {
            setColor({ backgroundColor: "#121213" });
            letterColors.current[pos] = 'g'
        }
    }, [letter]);

    function changeColor() {
        // #121213 = gray
        // #B59F3B = yellow
        // #538D4E = green
        if (letter === '') {
            return
        }

        if (color.backgroundColor === '#121213') {
            setColor({ backgroundColor:"#B59F3B" })
            letterColors.current[pos] = 'Y'
        } else if (color.backgroundColor === '#B59F3B') {
            setColor({ backgroundColor:"#538D4E" })
            letterColors.current[pos] = 'G'
        } else {
            setColor({ backgroundColor:"#121213" })
            letterColors.current[pos] = 'g'
        }
    }

    return (
        <div
        className="tile"
        style={color}
        onClick={changeColor}
        >
            {letter}
        </div>
    )
}

export default Tile
