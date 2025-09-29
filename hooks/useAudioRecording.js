'use client'

import { useState, useRef, useCallback, useEffect } from 'react'

export const useAudioRecording = (onAudioData) => {
  const [isRecording, setIsRecording] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [error, setError] = useState(null)
  const [audioLevel, setAudioLevel] = useState(0)
  const [duration, setDuration] = useState(0)
  
  const mediaRecorderRef = useRef(null)
  const audioContextRef = useRef(null)
  const analyserRef = useRef(null)
  const streamRef = useRef(null)
  const intervalRef = useRef(null)
  const animationRef = useRef(null)
  const startTimeRef = useRef(null)

  // Initialize audio context and analyzer
  const initializeAudio = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 16000,
        }
      })

      streamRef.current = stream

      // Create audio context for level detection
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)()
      analyserRef.current = audioContextRef.current.createAnalyser()
      
      const source = audioContextRef.current.createMediaStreamSource(stream)
      source.connect(analyserRef.current)
      
      analyserRef.current.fftSize = 256
      
      // Create MediaRecorder
      mediaRecorderRef.current = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus',
      })

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0 && onAudioData) {
          // Convert blob to base64 for WebSocket transmission
          const reader = new FileReader()
          reader.onloadend = () => {
            const base64Data = reader.result.split(',')[1]
            onAudioData(base64Data)
          }
          reader.readAsDataURL(event.data)
        }
      }

      return true
    } catch (err) {
      console.error('Error initializing audio:', err)
      if (err.name === 'NotAllowedError') {
        setError('دسترسی به میکروفون رد شد. لطفاً دسترسی را مجاز کنید.')
      } else if (err.name === 'NotFoundError') {
        setError('میکروفون یافت نشد. لطفاً میکروفون را وصل کنید.')
      } else {
        setError('خطا در دسترسی به میکروفون')
      }
      return false
    }
  }, [onAudioData])

  // Start recording
  const startRecording = useCallback(async () => {
    setError(null)
    
    const initialized = await initializeAudio()
    if (!initialized) return false

    try {
      mediaRecorderRef.current.start(100) // Send data every 100ms
      setIsRecording(true)
      setIsPaused(false)
      startTimeRef.current = Date.now()
      
      // Start duration timer
      intervalRef.current = setInterval(() => {
        if (startTimeRef.current && !isPaused) {
          setDuration(Math.floor((Date.now() - startTimeRef.current) / 1000))
        }
      }, 1000)
      
      // Start audio level monitoring
      const monitorAudioLevel = () => {
        if (analyserRef.current && isRecording) {
          const bufferLength = analyserRef.current.frequencyBinCount
          const dataArray = new Uint8Array(bufferLength)
          analyserRef.current.getByteFrequencyData(dataArray)
          
          // Calculate average audio level
          const sum = dataArray.reduce((a, b) => a + b, 0)
          const average = sum / bufferLength
          const level = average / 255 // Normalize to 0-1
          
          setAudioLevel(level)
          
          if (isRecording) {
            animationRef.current = requestAnimationFrame(monitorAudioLevel)
          }
        }
      }
      
      monitorAudioLevel()
      return true
    } catch (err) {
      console.error('Error starting recording:', err)
      setError('خطا در شروع ضبط')
      return false
    }
  }, [initializeAudio, isRecording, isPaused])

  // Stop recording
  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
    }
    
    setIsRecording(false)
    setIsPaused(false)
    setDuration(0)
    setAudioLevel(0)
    
    // Clear intervals and animations
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
    }
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current)
    }
    
    // Stop all audio tracks
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
    
    // Close audio context
    if (audioContextRef.current) {
      audioContextRef.current.close()
      audioContextRef.current = null
    }
    
    startTimeRef.current = null
  }, [isRecording])

  // Pause recording
  const pauseRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.pause()
      setIsPaused(true)
      
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [isRecording])

  // Resume recording
  const resumeRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording && isPaused) {
      mediaRecorderRef.current.resume()
      setIsPaused(false)
      
      // Resume audio level monitoring
      const monitorAudioLevel = () => {
        if (analyserRef.current && isRecording && !isPaused) {
          const bufferLength = analyserRef.current.frequencyBinCount
          const dataArray = new Uint8Array(bufferLength)
          analyserRef.current.getByteFrequencyData(dataArray)
          
          const sum = dataArray.reduce((a, b) => a + b, 0)
          const average = sum / bufferLength
          const level = average / 255
          
          setAudioLevel(level)
          
          if (isRecording && !isPaused) {
            animationRef.current = requestAnimationFrame(monitorAudioLevel)
          }
        }
      }
      
      monitorAudioLevel()
    }
  }, [isRecording, isPaused])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopRecording()
    }
  }, [stopRecording])

  return {
    isRecording,
    isPaused,
    error,
    audioLevel,
    duration,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording
  }
}