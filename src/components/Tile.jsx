import { useState, useEffect } from 'react'

function Tile({ letter, pos, letterColors }) {
    const [color, setColor] = useState({
        backgroundColor: "#080808"
    })

    useEffect(() => {
        if (letter === '') {
            setColor({ backgroundColor: "#080808" });
            letterColors.current[pos] = 'g'
        }
    }, [letter]);

    function changeColor() {
        // #080808 = gray
        // #B59F3B = yellow
        // #538D4E = green
        if (letter === '') {
            return
        }

        if (color.backgroundColor === '#080808') {
            setColor({ backgroundColor:"#B59F3B" })
            letterColors.current[pos] = 'Y'
        } else if (color.backgroundColor === '#B59F3B') {
            setColor({ backgroundColor:"#538D4E" })
            letterColors.current[pos] = 'G'
        } else {
            setColor({ backgroundColor:"#080808" })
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
