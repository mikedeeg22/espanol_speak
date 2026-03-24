import { useState, useCallback, useRef } from 'react'

/**
 * Hook for Web Speech API speech recognition.
 * Uses es-ES locale. Designed for Chrome on Mac.
 */
export function useSpeechRecognition() {
  const [isRecording, setIsRecording] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [error, setError] = useState(null)
  const recognitionRef = useRef(null)

  const isSupported = !!(window.SpeechRecognition || window.webkitSpeechRecognition)

  const startRecording = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      setError('Speech recognition is not supported. Please use Chrome.')
      return
    }

    setError(null)
    setTranscript('')

    const recognition = new SpeechRecognition()
    recognition.lang = 'es-ES'
    recognition.continuous = false
    recognition.interimResults = false

    recognition.onstart = () => setIsRecording(true)

    recognition.onresult = event => {
      const result = event.results[0][0].transcript
      setTranscript(result)
    }

    recognition.onerror = event => {
      if (event.error !== 'no-speech') {
        setError(`Mic error: ${event.error}. Check mic permissions in Chrome.`)
      }
      setIsRecording(false)
    }

    recognition.onend = () => setIsRecording(false)

    recognitionRef.current = recognition
    recognition.start()
  }, [])

  const stopRecording = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }
  }, [])

  const clearTranscript = useCallback(() => setTranscript(''), [])
  const clearError = useCallback(() => setError(null), [])

  return {
    isRecording,
    transcript,
    error,
    isSupported,
    startRecording,
    stopRecording,
    clearTranscript,
    clearError,
  }
}
