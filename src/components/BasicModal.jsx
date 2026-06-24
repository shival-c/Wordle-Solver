import { useState } from "react";
import '../App.css'
import { useTheme } from '@mui/material/styles';

export default function BasicModal() {
  const [open, setOpen] = useState(false);
  const theme = useTheme()

  return (
    <div>
      <p className={`instructions-text ${theme.palette.mode==='light'?'instructions-text-light':''}`} 
      onClick={() => setOpen(true)}>How to Use?</p>

      {open && (<div className="overlay" onClick={() => setOpen(false)}>
        <div className="modal" onClick={(e) => e.stopPropagation()}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <h3 style={ {textDecoration: 'underline'} }>Instructions</h3>
            <p className="close-text"
            onClick={() => setOpen(false)}
            >
            Close
            </p>
          </div>
          <p>1. Press letter keys to begin typing (The submit button will activate once all tiles are filled)</p>
          <p>2. Click on a tile to change its color</p>
          <p>NOTE: You can also hold '[' for yellow letters and ']' for green letters</p>
          <p>3. Repeat steps 1 and 2 until word is found</p>
          <p>4. Press reset to refill the word bank for a new game</p>
        </div>
      </div>)}
    </div>
  );
}
