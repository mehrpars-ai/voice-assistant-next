'use client'

import { useState, useEffect } from 'react'
import { Mic, MicOff, UserPlus, Upload, ChevronDown, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import AddSpeakerModal from './AddSpeakerModal'
import UploadAudioModal from './UploadAudioModal'
import { useWebSocket } from '../hooks/useWebSocket'
import { useAudioRecording } from '../hooks/useAudioRecording'

export default function MicrophoneControls({
  speakers,
  selectedSpeaker,
  setSelectedSpeaker,
  onAddSpeaker,
  onTranscriptionUpdate
}) {
  const [showAddSpeaker, setShowAddSpeaker] = useState(false)
  const [showUploadAudio, setShowUploadAudio] = useState(false)
  const [sessionId] = useState(() => `session_${Date.now()}`)

  // WebSocket hook
  const {
    isConnected: wsConnected,
    isConnecting: wsConnecting,
    error: wsError,
    messages: wsMessages,
    connect: wsConnect,
    disconnect: wsDisconnect,
    sendAudioChunk
  } = useWebSocket()

  // Audio recording hook
  const {
    isRecording,
    isPaused,
    error: audioError,
    audioLevel,
    duration,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording
  } = useAudioRecording((audioData) => {
    // Send audio data through WebSocket
    sendAudioChunk(audioData)
  })

  // Handle WebSocket messages for transcription
  useEffect(() => {
    if (wsMessages.length > 0) {
      const latestMessage = wsMessages[wsMessages.length - 1]
      if (latestMessage.type === 'transcription' && onTranscriptionUpdate) {
        onTranscriptionUpdate({
          id: latestMessage.id,
          speaker: selectedSpeaker?.name || 'نامشخص',
          text: latestMessage.text,
          timestamp: latestMessage.timestamp
        })
      }
    }
  }, [wsMessages, selectedSpeaker, onTranscriptionUpdate])

  const handleMicrophoneClick = async () => {
    if (!selectedSpeaker) {
      alert('لطفاً ابتدا یک سخنران انتخاب کنید')
      return
    }

    if (isRecording) {
      // Stop recording and disconnect WebSocket
      stopRecording()
      wsDisconnect()
    } else {
      // Connect WebSocket first, then start recording
      wsConnect(sessionId, selectedSpeaker.id)
      
      // Wait a bit for WebSocket to connect
      setTimeout(async () => {
        const started = await startRecording()
        if (!started) {
          wsDisconnect()
        }
      }, 1000)
    }
  }

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  // Calculate microphone button style based on audio level
  const getMicrophoneStyle = () => {
    if (!selectedSpeaker) {
      return 'bg-pejvak-card border border-pejvak-muted opacity-50 cursor-not-allowed'
    }
    
    if (isRecording) {
      const intensity = Math.min(audioLevel * 2, 1) // Amplify the effect
      const glowSize = 20 + (intensity * 20) // 20px to 40px glow
      return `bg-pejvak-blue border border-pejvak-blue text-white transition-all duration-150 shadow-[0_0_${glowSize}px_rgba(18,166,255,0.6)]`
    }
    
    return 'bg-pejvak-card border border-pejvak-muted hover:border-white microphone-pulse'
  }

  return (
    <div className="h-full bg-pejvak-card rounded-2xl p-6 flex flex-col">
      {/* Title */}
      <h2 className="text-white text-2xl font-bold text-center mb-6">
        کنترل بلندگو و صدا
      </h2>

      {/* Speaker Selection */}
      <div className="mb-6">
        <Select
          value={selectedSpeaker?.id || ''}
          onValueChange={(value) => {
            const speaker = speakers.find(s => s.id === value)
            setSelectedSpeaker(speaker)
          }}
          disabled={isRecording}
        >
          <SelectTrigger className="bg-pejvak-bg border-pejvak-border text-white">
            <div className="flex items-center gap-2">
              <UserPlus className="h-4 w-4" />
              <SelectValue placeholder="انتخاب سخنران" />
            </div>
          </SelectTrigger>
          <SelectContent className="bg-pejvak-card border-pejvak-border">
            {speakers.map((speaker) => (
              <SelectItem key={speaker.id} value={speaker.id} className="text-white hover:bg-pejvak-bg">
                {speaker.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Action Buttons */}
      <div className="mb-8">
        <div className="flex gap-2">
          <Button
            onClick={() => setShowAddSpeaker(true)}
            disabled={isRecording}
            className="flex-1 bg-pejvak-bg hover:bg-pejvak-border text-white border-none h-12"
          >
            <UserPlus className="h-4 w-4 ml-2" />
            افزودن کاربر
          </Button>
          <Button
            onClick={() => setShowUploadAudio(true)}
            disabled={isRecording}
            className="flex-1 bg-pejvak-bg hover:bg-pejvak-border text-white border-none h-12"
          >
            <Upload className="h-4 w-4 ml-2" />
            آپلود فایل صوتی
          </Button>
        </div>
      </div>

      {/* Connection Status */}
      {wsConnecting && (
        <div className="mb-4 p-3 bg-yellow-900/20 border border-yellow-500/50 rounded-lg">
          <div className="flex items-center gap-2 text-yellow-400 text-sm">
            <div className="animate-spin w-4 h-4 border-2 border-yellow-400 border-t-transparent rounded-full"></div>
            در حال اتصال به سرور...
          </div>
        </div>
      )}

      {/* WebSocket Error */}
      {wsError && (
        <div className="mb-4 p-3 bg-red-900/20 border border-red-500/50 rounded-lg">
          <div className="flex items-center gap-2 text-red-400 text-sm">
            <AlertCircle className="h-4 w-4" />
            {wsError}
          </div>
        </div>
      )}

      {/* Audio Error */}
      {audioError && (
        <div className="mb-4 p-3 bg-red-900/20 border border-red-500/50 rounded-lg">
          <div className="flex items-center gap-2 text-red-400 text-sm">
            <AlertCircle className="h-4 w-4" />
            {audioError}
          </div>
        </div>
      )}

      {/* Microphone Button */}
      <div className="flex-1 flex flex-col items-center justify-center">
        <button
          onClick={handleMicrophoneClick}
          disabled={!selectedSpeaker || wsConnecting}
          className={`relative w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 mb-4 ${getMicrophoneStyle()}`}
        >
          {isRecording ? (
            <MicOff className="h-8 w-8 text-white" />
          ) : (
            <Mic className="h-8 w-8 text-white" />
          )}
          
          {/* Audio level indicator ring */}
          {isRecording && audioLevel > 0.1 && (
            <div 
              className="absolute inset-0 rounded-full border-2 border-pejvak-blue animate-ping"
              style={{
                transform: `scale(${1 + audioLevel * 0.5})`,
                opacity: audioLevel
              }}
            />
          )}
        </button>

        {/* Connection Status Indicator */}
        {wsConnected && (
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-green-400 text-xs">متصل به سرور</span>
          </div>
        )}

        {/* Recording Status */}
        {isRecording && (
          <div className="text-center">
            <p className="text-white text-sm mb-2">در حال ضبط</p>
            <p className="text-white text-2xl font-bold">
              {formatTime(duration)}
            </p>
            {audioLevel > 0.1 && (
              <div className="mt-2 w-16 h-1 bg-pejvak-bg rounded-full overflow-hidden">
                <div 
                  className="h-full bg-pejvak-blue transition-all duration-150"
                  style={{ width: `${audioLevel * 100}%` }}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modals */}
      <AddSpeakerModal
        isOpen={showAddSpeaker}
        onClose={() => setShowAddSpeaker(false)}
        onAddSpeaker={onAddSpeaker}
      />
      
      <UploadAudioModal
        isOpen={showUploadAudio}
        onClose={() => setShowUploadAudio(false)}
      />
    </div>
  )
}