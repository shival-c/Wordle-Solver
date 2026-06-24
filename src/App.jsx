import { useState, useEffect, useRef } from 'react';
import './App.css';
import Tile from './components/Tile.jsx'
import Buttons from './components/Button.jsx'
import BasicModal from './components/BasicModal.jsx'
import Slider from './components/Slider.jsx'
import { createTheme, ThemeProvider } from '@mui/material/styles';

function App() {
  // Setup for light mode
  const [mode, setMode] = useState('dark')

  const theme = createTheme({
    palette: {
      mode
    }
  })

  const [guess, setGuess] = useState(["", "", "", "", ""]);
  const [validAnswersList, setValidAnswersList] = useState("")
  const [bestAnswer, setBestAnswer] = useState("")
  // For letterColors
    // G = green
    // Y = yellow
    // g = gray
  const letterColors = useRef(["", "", "", "", ""])
  const allWords = useRef([])
  let validAnswers = useRef([])
  const validAnswersCopy = useRef([])

  const heldKeys = useRef({
    lt: false,
    gt: false,
  });

  // Fetching txt files
  useEffect(() => {
    Promise.all([
      fetch("/allWords.txt").then(res => res.text()),
      fetch("/validAnswers.txt").then(res => res.text())
    ]).then(([text1, text2]) => {
      allWords.current = text1.split(/\r?\n/).filter(Boolean);
      validAnswers.current = text2.split(/\r?\n/).filter(Boolean);
      validAnswersCopy.current = [...validAnswers.current]
    });
  }, []);

  // Event Listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (/^[a-z]$/i.test(e.key)) {
        setGuess(prev => {
          const next = [...prev];
          const emptyIndex = next.findIndex(letter => letter === "");

          if (emptyIndex !== -1) {
            next[emptyIndex] = e.key.toUpperCase();
          }

          return next;
        });
      }

      if (e.key === "Backspace") {
        setGuess(prev => {
          const next = [...prev];
          const lastFilled = next.findLastIndex(letter => letter !== "");

          if (lastFilled !== -1) {
            next[lastFilled] = "";
          }

          return next;
        });
      }

      if (e.key === '[') heldKeys.current.lt = true
      if (e.key === ']') heldKeys.current.gt = true
    };

    const handleKeyUp = (e) => {
      if (e.key === "[") heldKeys.current.lt = false;
      if (e.key === "]") heldKeys.current.gt = false;
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  // This function is used to check what words should be removed from validGuesses
  function shouldRemove(arr, grayLetters, yellowLetters, greenLetters) {
    // Remove words that don't contain all yellow letters or contain any gray letters
    if (!yellowLetters.every(item => arr.includes(item))) {
      return false
    }

    if (grayLetters.some(item => arr.includes(item))) {
      return false
    }

    // Remove letters that have green and yellow in wrong position
    for (const index in arr) {
      if (arr[index] === guess[index].toLowerCase()
        && letterColors.current[index] === 'Y') {
        return false
      }
      if (arr[index] !== guess[index].toLowerCase()
        && letterColors.current[index] === 'G') {
        return false
      }

      // Remove words with repeated letters
      if (arr[index] === guess[index].toLowerCase()
        && greenLetters.includes(arr[index])
        && letterColors.current[index] !== 'G'
      ) {
        return false
      }
    }

    return true
  }

  function handleCalc() {
    // Store gray and yellow letters separately for word removal
    // Store green letters separately for maps
    let grayLetters = []
    let yellowLetters = []
    let greenLetters = []
    letterColors.current.forEach((e, i) => {
      if (e === 'g') {
        grayLetters.push(guess[i].toLowerCase())
      }
      if (e === 'Y') {
        yellowLetters.push(guess[i].toLowerCase())
      }
      if (e === 'G') {
        greenLetters.push(guess[i].toLowerCase())
      }
    })

    // Make set incase repeated letters
    grayLetters = new Set(grayLetters)
    yellowLetters = new Set(yellowLetters)
    greenLetters = new Set(greenLetters)

    // Remove common elements of green and gray from gray letters, so letters with gray arent instantly deleted if they are also in green
    for (const x of greenLetters) {
      grayLetters.delete(x)
    }

    // Remove common elements of yellow and gray for same reason above
    for (const x of yellowLetters) {
      grayLetters.delete(x)
    }

    // Make into list again for later
    grayLetters = [...grayLetters]
    yellowLetters = [...yellowLetters]
    greenLetters = [...greenLetters]

    validAnswers.current = validAnswers.current.filter((inner) => {
      return shouldRemove(inner, grayLetters, yellowLetters, greenLetters)
    })

    // Present words in appropriate order
    // First get the most used letters from each position
    const letterCount = new Map([
      ["a", 0], ["b", 0], ["c", 0], ["d", 0], ["e", 0], ["f", 0], ["g", 0], ["h", 0], ["i", 0], ["j", 0], ["k", 0], ["l", 0], ["m", 0], ["n", 0], ["o", 0], ["p", 0], ["q", 0], ["r", 0], ["s", 0], ["t", 0], ["u", 0], ["v", 0], ["w", 0], ["x", 0], ["y", 0], ["z", 0]
    ])

    for (const x of validAnswers.current) {
      for (const y of x) {
        letterCount.set(y, letterCount.get(y) + 1)
      }
    }

    // Set green letters to 0 so it doesnt skew scores of words (not useful yet)
    greenLetters.forEach(e => {
      letterCount.set(e, 0)
    })

    // Find best word from allWords
    let bestScore = -1
    let bestScoreUniq = -1
    let bestWordUniq = ""
    let bestWord = ""
    allWords.current.forEach(inner => {
      let score = 0

      const isUniq = (new Set(inner).size === inner.length)

      for (const x of inner) {
        score += letterCount.get(x)
      }

      if (isUniq && score > bestScoreUniq) {
        bestScoreUniq = score
        bestWordUniq = inner
      } else if (score > bestScore) {
        bestScore = score
        bestWord = inner
      }
    })

    setBestAnswer(bestScoreUniq === "" ? bestWord : bestWordUniq)

    // Arrange words from validAnswers best to worst
    let bestWords = new Map()
    validAnswers.current.forEach((inner) => {
      let score = 0

      for (const x of inner) {
        score += letterCount.get(x)
      }

      bestWords.set(inner, score)
    })

    bestWords = new Map(
      [...bestWords.entries()].sort((a, b) => b[1] - a[1])
    );

    let tempStr = ""
    bestWords.keys().forEach(e => tempStr += `${e}, `)
    setValidAnswersList(tempStr)

    // reset the entry
    setGuess(['','','','',''])
  }

  function handleReset() {
    setGuess(['','','','',''])
    validAnswers.current = [...validAnswersCopy.current]
    setBestAnswer('')
    setValidAnswersList([])
  }

  return (
    <ThemeProvider theme={theme}>
    <div className={`outer-container ${mode==='light'?'outer-container-light':''}`}>
      <div className={`header-container`}>
        <Slider handleFunc={setMode} />
        <BasicModal />
      </div>
      <div className={`title-container`}>
        <h1 className={`title ${mode==='light'?'title-light':''}`}>WORDLE SOLVER</h1>
      </div>
      <div className={`tile-container`}>
        {guess.map((letter, index) => (
          <Tile
          key={index}
          className="tile"
          letter={letter}
          pos={index}
          letterColors={letterColors}
          heldKeys={heldKeys}
          />
        ))}
      </div>

      <div className={`body-text ${mode==='light'?'body-text-light':''}`}>
        <h3>Best Answer (will likely narrow down possible answers the most)</h3>
        <div className='text-container'>
          <p>{bestAnswer}</p>
        </div>
      </div>

      <div className={`body-text ${mode==='light'?'body-text-light':''}`}>
        <h3>Best Answer from Wordle Answer List (ordered best to worst)</h3>
        <div className='text-container'>
          <p>{validAnswersList}</p>
        </div>
      </div>

      <div className='buttons-container'>
        <Buttons props={{ name: 'submit', handleFunc: handleCalc, guess: guess }}/>
        <Buttons props={{ name: 'reset', handleFunc: handleReset }}/>
      </div>
    </div>
    </ThemeProvider>
  );
}

export default App;
