'use client'

import { useState, useRef, useEffect } from 'react'
import { ChevronUp } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function LiveTranscription({ transcriptionData }) {
  const [showScrollButton, setShowScrollButton] = useState(false)
  const scrollRef = useRef(null)

  // Sample transcription data for demo when no real data is available
  const sampleData = [
    {
      id: '1',
      speaker: 'محمد جوادی',
      text: 'سلام و خوش آمدید به جلسه امروز. امروز قراره در مورد پیشرفت پروژه‌های جاری صحبت کنیم و مسائل موجود رو بررسی کنیم.'
    },
    {
      id: '2', 
      speaker: 'علی مقدم فر',
      text: 'متشکرم جناب جوادی. من گزارش کاملی از وضعیت فعلی سیستم‌ها آماده کردم که می‌خوام باهاتون به اشتراک بذارم. همچنین چند مشکل فنی هم داریم که نیاز به بررسی داره.'
    },
    {
      id: '3',
      speaker: 'محمد جوادی', 
      text: 'عالیه. لطفاً ادامه بدید و مسائل رو مطرح کنید تا بتونیم راه‌حل‌های مناسب پیدا کنیم.'
    }
  ]

  const displayData = transcriptionData.length > 0 ? transcriptionData : sampleData
  const isRecording = transcriptionData.length > 0 // Show recording indicator if we have live data

  // Handle scroll to detect if user scrolled up
  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = scrollRef.current
      const isNearBottom = scrollHeight - scrollTop - clientHeight < 100
      setShowScrollButton(!isNearBottom && isRecording)
    }
  }

  // Auto scroll to bottom when new data arrives (only if already at bottom)
  useEffect(() => {
    if (scrollRef.current && !showScrollButton) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [displayData, showScrollButton])

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
      setShowScrollButton(false)
    }
  }

  return (
    <div className="h-full bg-pejvak-card rounded-2xl p-6 flex flex-col relative">
      {/* Title */}
      <h2 className="text-white text-2xl font-bold text-center mb-6">
        زیرنویس سخنرانی
      </h2>

      {/* Transcription Content */}
      <div 
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto custom-scrollbar space-y-4"
      >
        {displayData.map((item) => (
          <div key={item.id} className="text-right">
            {/* Speaker Name */}
            <p className="text-pejvak-blue text-sm font-bold mb-2">
              {item.speaker} :
            </p>
            
            {/* Transcription Text */}
            <div 
              className="text-pejvak-text text-sm leading-6 mb-2"
              dangerouslySetInnerHTML={{ __html: item.text }}
            />
          </div>
        ))}
        
        {/* Recording Indicator */}
        {isRecording && (
          <div className="text-center py-4">
            <div className="inline-flex items-center gap-2 text-pejvak-blue">
              <div className="w-2 h-2 bg-pejvak-blue rounded-full animate-pulse"></div>
              <span className="text-sm">در حال ضبط...</span>
            </div>
          </div>
        )}
      </div>

      {/* Scroll to Bottom Button */}
      {showScrollButton && (
        <Button
          onClick={scrollToBottom}
          className="absolute bottom-6 left-6 w-12 h-12 rounded-full bg-pejvak-border hover:bg-pejvak-muted p-0"
        >
          <ChevronUp className="h-5 w-5 text-white rotate-180" />
        </Button>
      )}
    </div>
  )
}