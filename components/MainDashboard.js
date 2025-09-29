'use client'

import { useState, useEffect } from 'react'
import Header from './Header'
import MicrophoneControls from './MicrophoneControls'
import LiveTranscription from './LiveTranscription'
import SummaryCards from './SummaryCards'

export default function MainDashboard({ onLogout }) {
  const [speakers, setSpeakers] = useState([])
  const [selectedSpeaker, setSelectedSpeaker] = useState(null)
  const [isRecording, setIsRecording] = useState(false)
  const [transcriptionData, setTranscriptionData] = useState([])
  const [summaryData, setSummaryData] = useState([])
  const [recordingTime, setRecordingTime] = useState(0)

  // Load speakers on component mount
  useEffect(() => {
    // This will be replaced with API call
    setSpeakers([
      { id: '1', name: 'محمد جوادی', description: 'مدیر پروژه' },
      { id: '2', name: 'علی مقدم فر', description: 'توسعه‌دهنده ارشد' }
    ])
  }, [])

  // Recording timer
  useEffect(() => {
    let interval
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingTime(prev => prev + 1)
      }, 1000)
    } else {
      setRecordingTime(0)
    }
    return () => clearInterval(interval)
  }, [isRecording])

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const handleStartRecording = () => {
    if (!selectedSpeaker) {
      alert('لطفاً ابتدا یک سخنران انتخاب کنید')
      return
    }
    setIsRecording(true)
    // WebSocket connection logic will be added here
  }

  const handleStopRecording = () => {
    setIsRecording(false)
    // Stop WebSocket connection
  }

  const addSpeaker = (speakerData) => {
    const newSpeaker = {
      id: Date.now().toString(),
      ...speakerData
    }
    setSpeakers(prev => [...prev, newSpeaker])
  }

  return (
    <div className="min-h-screen bg-pejvak-bg flex flex-col">
      {/* Header */}
      <Header onLogout={onLogout} />
      
      {/* Main Content */}
      <div className="flex-1 p-6">
        <div className="container mx-auto max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
            {/* Microphone Controls - Right Side */}
            <div className="lg:col-span-3 order-1 lg:order-1">
              <MicrophoneControls
                speakers={speakers}
                selectedSpeaker={selectedSpeaker}
                setSelectedSpeaker={setSelectedSpeaker}
                isRecording={isRecording}
                onStartRecording={handleStartRecording}
                onStopRecording={handleStopRecording}
                recordingTime={recordingTime}
                formatTime={formatTime}
                onAddSpeaker={addSpeaker}
              />
            </div>

            {/* Live Transcription - Center */}
            <div className="lg:col-span-6 order-3 lg:order-2">
              <LiveTranscription
                transcriptionData={transcriptionData}
                isRecording={isRecording}
              />
            </div>

            {/* Summary Cards - Left Side */}
            <div className="lg:col-span-3 order-2 lg:order-3">
              <SummaryCards summaryData={summaryData} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}