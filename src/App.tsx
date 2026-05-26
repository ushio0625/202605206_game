import { useEffect, useRef, useState } from 'react'
import './App.css'

type GameState = 'ready' | 'waiting' | 'clickable' | 'finished' | 'tooEarly'

const BEST_TIME_KEY = 'reaction-game-best-time'
const TEXT = {
  title: '\u53cd\u5c04\u795e\u7d4c\u30af\u30ea\u30c3\u30af\u30b2\u30fc\u30e0',
  startPrompt: '\u30b9\u30bf\u30fc\u30c8\u3092\u62bc\u3057\u3066\u304f\u3060\u3055\u3044',
  waiting: '\u5f85\u3063\u3066\u304f\u3060\u3055\u3044...',
  now: '\u4eca\u3060\uff01',
  tooEarly: '\u65e9\u3059\u304e\u307e\u3059',
  result: '\u7d50\u679c',
  reactionTime: '\u53cd\u5fdc\u6642\u9593',
  bestTime: '\u30d9\u30b9\u30c8\u30bf\u30a4\u30e0',
  start: '\u30b9\u30bf\u30fc\u30c8',
  reset: '\u30ea\u30bb\u30c3\u30c8',
}

function App() {
  const [gameState, setGameState] = useState<GameState>('ready')
  const [message, setMessage] = useState(TEXT.startPrompt)
  const [reactionTime, setReactionTime] = useState<number | null>(null)
  const [bestTime, setBestTime] = useState<number | null>(null)

  const timeoutIdRef = useRef<number | null>(null)
  const startTimeRef = useRef<number | null>(null)

  useEffect(() => {
    const savedBestTime = localStorage.getItem(BEST_TIME_KEY)

    if (savedBestTime !== null) {
      setBestTime(Number(savedBestTime))
    }

    return () => {
      if (timeoutIdRef.current !== null) {
        clearTimeout(timeoutIdRef.current)
      }
    }
  }, [])

  const startGame = () => {
    if (timeoutIdRef.current !== null) {
      clearTimeout(timeoutIdRef.current)
    }

    const waitTime = 1000 + Math.random() * 2000

    setGameState('waiting')
    setMessage(TEXT.waiting)
    setReactionTime(null)
    startTimeRef.current = null

    timeoutIdRef.current = window.setTimeout(() => {
      setGameState('clickable')
      setMessage(TEXT.now)
      startTimeRef.current = performance.now()
      timeoutIdRef.current = null
    }, waitTime)
  }

  const handleReactionClick = () => {
    if (gameState === 'waiting') {
      if (timeoutIdRef.current !== null) {
        clearTimeout(timeoutIdRef.current)
        timeoutIdRef.current = null
      }

      setGameState('tooEarly')
      setMessage(TEXT.tooEarly)
      return
    }

    if (gameState === 'clickable' && startTimeRef.current !== null) {
      const currentReactionTime = Math.round(performance.now() - startTimeRef.current)

      setReactionTime(currentReactionTime)
      setGameState('finished')
      setMessage(TEXT.result)

      if (bestTime === null || currentReactionTime < bestTime) {
        setBestTime(currentReactionTime)
        localStorage.setItem(BEST_TIME_KEY, String(currentReactionTime))
      }
    }
  }

  const resetGame = () => {
    if (timeoutIdRef.current !== null) {
      clearTimeout(timeoutIdRef.current)
      timeoutIdRef.current = null
    }

    setGameState('ready')
    setMessage(TEXT.startPrompt)
    setReactionTime(null)
    startTimeRef.current = null
  }

  return (
    <main className="game">
      <section className="game-panel">
        <h1>{TEXT.title}</h1>

        <button
          className={`reaction-area reaction-area-${gameState}`}
          onClick={handleReactionClick}
          disabled={gameState === 'ready' || gameState === 'finished' || gameState === 'tooEarly'}
        >
          {message}
        </button>

        <div className="result-list">
          <p>
            {TEXT.reactionTime}: {reactionTime === null ? '-' : `${reactionTime}ms`}
          </p>
          <p>
            {TEXT.bestTime}: {bestTime === null ? '-' : `${bestTime}ms`}
          </p>
        </div>

        <div className="button-row">
          <button onClick={startGame} disabled={gameState === 'waiting' || gameState === 'clickable'}>
            {TEXT.start}
          </button>
          <button onClick={resetGame}>{TEXT.reset}</button>
        </div>
      </section>
    </main>
  )
}

export default App
