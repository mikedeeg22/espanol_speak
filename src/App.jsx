import { useState, useEffect } from 'react'
import { useSpeechRecognition } from './hooks/useSpeechRecognition'
import { generatePrompt } from './api/promptGenerator'
import { evaluateResponse } from './api/evaluator'
import './App.css'

const MAX_RECENT_PHRASES = 12

export default function App() {
  // App phase
  const [phase, setPhase] = useState('setup') // 'setup' | 'practice' | 'reviewing'

  // Session settings
  const [difficulty, setDifficulty] = useState('beginner')

  // Current exercise
  const [currentPrompt, setCurrentPrompt] = useState('')
  const [userInput, setUserInput] = useState('')
  const [feedback, setFeedback] = useState('')
  const [recentPhrases, setRecentPhrases] = useState([])

  // Loading states
  const [isLoadingPrompt, setIsLoadingPrompt] = useState(false)
  const [isEvaluating, setIsEvaluating] = useState(false)
  const [appError, setAppError] = useState('')

  const {
    isRecording,
    transcript: speechTranscript,
    error: speechError,
    isSupported: speechSupported,
    startRecording,
    stopRecording,
    clearTranscript,
  } = useSpeechRecognition()

  // When speech recognition produces a result, populate the input field
  useEffect(() => {
    if (speechTranscript) {
      setUserInput(speechTranscript)
    }
  }, [speechTranscript])

  useEffect(() => {
    if (speechError) {
      setAppError(speechError)
    }
  }, [speechError])

  async function fetchPrompt(currentRecentPhrases) {
    setIsLoadingPrompt(true)
    setAppError('')
    try {
      const prompt = await generatePrompt({ difficulty }, currentRecentPhrases)
      setCurrentPrompt(prompt)
    } catch (err) {
      setAppError(`Couldn't generate prompt: ${err.message}`)
    } finally {
      setIsLoadingPrompt(false)
    }
  }

  async function handleStart() {
    setUserInput('')
    clearTranscript()
    setFeedback('')
    setPhase('practice')
    await fetchPrompt(recentPhrases)
  }

  function handleMicClick() {
    setAppError('')
    if (isRecording) {
      stopRecording()
    } else {
      setUserInput('')
      clearTranscript()
      startRecording()
    }
  }

  async function handleSubmit() {
    if (!userInput.trim()) return
    setIsEvaluating(true)
    setAppError('')
    try {
      const result = await evaluateResponse({
        englishPrompt: currentPrompt,
        spanishResponse: userInput.trim(),
        difficulty,
      })
      setFeedback(result)
      setRecentPhrases(prev => [currentPrompt, ...prev].slice(0, MAX_RECENT_PHRASES))
      setPhase('reviewing')
    } catch (err) {
      setAppError(`Couldn't evaluate response: ${err.message}`)
    } finally {
      setIsEvaluating(false)
    }
  }

  async function handleNext() {
    const updatedRecent = [currentPrompt, ...recentPhrases].slice(0, MAX_RECENT_PHRASES)
    setUserInput('')
    clearTranscript()
    setFeedback('')
    setPhase('practice')
    await fetchPrompt(updatedRecent)
  }

  function handleChangeDifficulty() {
    setPhase('setup')
    setUserInput('')
    setFeedback('')
    setCurrentPrompt('')
    clearTranscript()
    setAppError('')
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="app">
      <header className="app-header">
        <h1>🇪🇸 Español Speak</h1>
        {phase !== 'setup' && (
          <button className="btn-ghost" onClick={handleChangeDifficulty}>
            Change level
          </button>
        )}
      </header>

      {appError && (
        <div className="error-banner">
          {appError}
          <button onClick={() => setAppError('')}>✕</button>
        </div>
      )}

      {/* ── Setup ── */}
      {phase === 'setup' && (
        <div className="card setup-card">
          <h2>Select your level</h2>
          <p className="subtitle">You'll receive English prompts to respond to in Spanish.</p>

          <div className="difficulty-buttons">
            <button
              className={`btn-difficulty ${difficulty === 'beginner' ? 'active' : ''}`}
              onClick={() => setDifficulty('beginner')}
            >
              <span className="level-icon">🌱</span>
              <span className="level-name">Beginner</span>
              <span className="level-desc">Simple phrases, present tense</span>
            </button>
            <button
              className={`btn-difficulty ${difficulty === 'intermediate' ? 'active' : ''}`}
              onClick={() => setDifficulty('intermediate')}
            >
              <span className="level-icon">🌿</span>
              <span className="level-name">Intermediate</span>
              <span className="level-desc">Past tense, idioms, varied topics</span>
            </button>
          </div>

          <button className="btn-primary btn-large" onClick={handleStart}>
            Start Practicing →
          </button>
        </div>
      )}

      {/* ── Practice ── */}
      {phase === 'practice' && (
        <div className="card practice-card">
          <div className="difficulty-badge">{difficulty}</div>

          <div className="prompt-section">
            <p className="section-label">Say this in Spanish:</p>
            {isLoadingPrompt ? (
              <div className="prompt-loading">
                <span className="spinner" />
                Generating prompt...
              </div>
            ) : (
              <blockquote className="prompt-text">{currentPrompt}</blockquote>
            )}
          </div>

          <div className="response-section">
            <p className="section-label">Your response:</p>

            {speechSupported ? (
              <button
                className={`btn-mic ${isRecording ? 'recording' : ''}`}
                onClick={handleMicClick}
                disabled={isLoadingPrompt}
              >
                {isRecording ? (
                  <>
                    <span className="mic-pulse" />
                    Recording… click to stop
                  </>
                ) : (
                  <>🎤 Click to speak</>
                )}
              </button>
            ) : (
              <p className="speech-unsupported">
                Speech recognition unavailable — please use Chrome. Type your response below.
              </p>
            )}

            <textarea
              className="response-input"
              placeholder="Type your Spanish response here, or use the mic button above…"
              value={userInput}
              onChange={e => setUserInput(e.target.value)}
              disabled={isRecording || isLoadingPrompt}
              rows={3}
            />
          </div>

          <button
            className="btn-primary"
            onClick={handleSubmit}
            disabled={!userInput.trim() || isEvaluating || isLoadingPrompt}
          >
            {isEvaluating ? (
              <><span className="spinner" /> Evaluating…</>
            ) : (
              'Submit →'
            )}
          </button>
        </div>
      )}

      {/* ── Reviewing ── */}
      {phase === 'reviewing' && (
        <div className="card reviewing-card">
          <div className="difficulty-badge">{difficulty}</div>

          <div className="review-prompt">
            <p className="section-label">Prompt</p>
            <blockquote className="prompt-text">{currentPrompt}</blockquote>
          </div>

          <div className="review-response">
            <p className="section-label">Your response</p>
            <p className="user-response-text">{userInput}</p>
          </div>

          <div className="feedback-section">
            <p className="section-label">Feedback</p>
            <div className="feedback-text">
              {feedback.split('\n').map((line, i) => {
                if (!line.trim()) return <br key={i} />
                // Render **bold** markdown
                const parts = line.split(/(\*\*[^*]+\*\*)/)
                return (
                  <p key={i}>
                    {parts.map((part, j) =>
                      part.startsWith('**') && part.endsWith('**') ? (
                        <strong key={j}>{part.slice(2, -2)}</strong>
                      ) : (
                        part
                      )
                    )}
                  </p>
                )
              })}
            </div>
          </div>

          <button className="btn-primary btn-large" onClick={handleNext}>
            Next Prompt →
          </button>
        </div>
      )}
    </div>
  )
}
