import { useState, useEffect } from 'react'
import { useTheme } from '@mui/material/styles';

function Tile({ letter, pos, letterColors, heldKeys }) {
    const theme = useTheme().palette.mode

    const gray = '#121213'
    const yellow = '#B59F3B'
    const green = '#538D4E'

    const [color, setColor] = useState({
        backgroundColor: gray
    })


    useEffect(() => {
        if (letter === '') {
            setColor({ backgroundColor: gray });
            letterColors.current[pos] = 'g'
        }

        if (letter !== '') {
            if (heldKeys.current.gt) {
                setColor({ backgroundColor: green })
                letterColors.current[pos] = 'G'
            } else if (heldKeys.current.lt) {
                setColor({ backgroundColor: yellow })
                letterColors.current[pos] = 'Y'
            }
        }

    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [letter]);

    function changeColor() {
        // #121213 = gray
        // #B59F3B = yellow
        // #538D4E = green
        if (letter === '') {
            return
        }

        if (color.backgroundColor === gray) {
            setColor({ backgroundColor:yellow })
            letterColors.current[pos] = 'Y'
        } else if (color.backgroundColor === yellow) {
            setColor({ backgroundColor:green })
            letterColors.current[pos] = 'G'
        } else {
            setColor({ backgroundColor:gray })
            letterColors.current[pos] = 'g'
        }
    }

    return (
        <div
        className={`tile ${theme==='light'?'tile-light':''}`}
        style={color}
        onClick={changeColor}
        >
            {letter}
        </div>
    )
}

export default Tile
