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
  isRecording,
  onStartRecording,
  onStopRecording,
  recordingTime,
  formatTime,
  onAddSpeaker
}) {
  const [showAddSpeaker, setShowAddSpeaker] = useState(false)
  const [showUploadAudio, setShowUploadAudio] = useState(false)

  const handleMicrophoneClick = () => {
    if (isRecording) {
      onStopRecording()
    } else {
      onStartRecording()
    }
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

      {/* Microphone Button */}
      <div className="flex-1 flex flex-col items-center justify-center">
        <button
          onClick={handleMicrophoneClick}
          disabled={!selectedSpeaker}
          className={`
            relative w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 mb-4
            ${!selectedSpeaker 
              ? 'bg-pejvak-card border border-pejvak-muted opacity-50 cursor-not-allowed' 
              : isRecording
                ? 'bg-pejvak-blue border border-pejvak-blue microphone-recording'
                : 'bg-pejvak-card border border-pejvak-muted hover:border-white microphone-pulse'
            }
          `}
        >
          {isRecording ? (
            <MicOff className="h-8 w-8 text-white" />
          ) : (
            <Mic className="h-8 w-8 text-white" />
          )}
        </button>

        {/* Recording Status */}
        {isRecording && (
          <div className="text-center">
            <p className="text-white text-sm mb-2">در حال ضبط</p>
            <p className="text-white text-2xl font-bold">
              {formatTime(recordingTime)}
            </p>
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