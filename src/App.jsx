import { useState, useEffect, useRef } from 'react';
import './App.css';
import Tile from './components/Tile.jsx'

function App() {
  const [guess, setGuess] = useState(["", "", "", "", ""]);
  const [validAnswersList, setValidAnswersList] = useState("")
  // For letterColors
    // G = green
    // Y = yellow
    // g = gray
  const letterColors = useRef(["", "", "", "", ""])
  const allWords = useRef([])
  let validAnswers = useRef([])
  const validAnswersCopy = useRef([])

  // Fetching txt files
  useEffect(() => {
    Promise.all([
      fetch("/allWords.txt").then(res => res.text()),
      fetch("/validAnswers.txt").then(res => res.text())
    ]).then(([text1, text2]) => {
      allWords.current = text1.split(/\r?\n/).filter(Boolean);
      validAnswers.current = text2.split(/\r?\n/).filter(Boolean);
      validAnswersCopy.current = [...validAnswers.current]

      console.log(allWords.current)
      console.log(validAnswersCopy.current)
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
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  function shouldRemove(arr, grayLetters, yellowLetters) {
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
    }

    return true
  }

  function handleCalc() {
    // console.log(letterColors.current)
    // console.log(guess)
    // console.log(validAnswers.current.length)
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

    validAnswers.current = validAnswers.current.filter((inner) => {
      return shouldRemove(inner, grayLetters, yellowLetters)
    })

    // Present words in appropriate order
    // First get the most used letters from each position
    const firstLetterCount = new Map([
      ["a", 0], ["b", 0], ["c", 0], ["d", 0], ["e", 0], ["f", 0], ["g", 0], ["h", 0], ["i", 0], ["j", 0], ["k", 0], ["l", 0], ["m", 0], ["n", 0], ["o", 0], ["p", 0], ["q", 0], ["r", 0], ["s", 0], ["t", 0], ["u", 0], ["v", 0], ["w", 0], ["x", 0], ["y", 0], ["z", 0]
    ])
    const secondLetterCount = new Map(firstLetterCount)
    const thirdLetterCount = new Map(firstLetterCount)
    const fourthLetterCount = new Map(firstLetterCount)
    const fifthLetterCount = new Map(firstLetterCount)

    for (const x of validAnswers.current) {
      for (const y in x) {
        if (y === '0') {
          firstLetterCount.set(x[y], firstLetterCount.get(x[y]) + 1)
        } else if (y === '1') {
          secondLetterCount.set(x[y], secondLetterCount.get(x[y]) + 1)
        } else if (y === '2') {
          thirdLetterCount.set(x[y], thirdLetterCount.get(x[y]) + 1)
        } else if (y === '3') {
          fourthLetterCount.set(x[y], fourthLetterCount.get(x[y]) + 1)
        } else if (y === '4') {
          fifthLetterCount.set(x[y], fifthLetterCount.get(x[y]) + 1)
        }
      }
    }

    // Set green letters to 0 so it doesnt skew scores of words (not useful yet)
    greenLetters.forEach(e => {
      firstLetterCount.set(e, 0)
      secondLetterCount.set(e, 0)
      thirdLetterCount.set(e, 0)
      fourthLetterCount.set(e, 0)
      fifthLetterCount.set(e, 0)
    })

    // Get top 10 best scoring words from validAnswers
    let bestWords = new Map()
    validAnswers.current.forEach((inner) => {
      let score = 0

      for (const x in inner) {
        if (x === '0') {
          score += firstLetterCount.get(inner[x])
        } else if (x === '1') {
          score += secondLetterCount.get(inner[x])
        } else if (x === '2') {
          score += thirdLetterCount.get(inner[x])
        } else if (x === '3') {
          score += fourthLetterCount.get(inner[x])
        } else if (x === '4') {
          score += fifthLetterCount.get(inner[x])
        }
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

  return (
    <div style={{ backgroundColor:'#080808', height:"100vh" }}>
      <div className="tile-container">
        {guess.map((letter, index) => (
          <Tile
          key={index}
          className="tile"
          letter={letter}
          pos={index}
          letterColors={letterColors}
          />
        ))}
      </div>

      <h3>Best Answer (will likely narrow down possible answers the most)</h3>

      <h3>Best Answer from Wordle Answer List</h3>
      <p>{validAnswersList}</p>

      <button onClick={handleCalc}>submit</button>
    </div>
  );
}

export default App;
