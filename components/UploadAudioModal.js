'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { X, Upload, FileAudio, AlertCircle } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

export default function UploadAudioModal({ isOpen, onClose }) {
  const [selectedFile, setSelectedFile] = useState(null)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState('')

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    setError('')
    
    if (rejectedFiles.length > 0) {
      setError('فقط فایل‌های صوتی مجاز هستند')
      return
    }

    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0]
      if (file.size > 50 * 1024 * 1024) { // 50MB limit
        setError('حجم فایل نباید بیشتر از ۵۰ مگابایت باشد')
        return
      }
      setSelectedFile(file)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'audio/*': ['.mp3', '.wav', '.m4a', '.aac', '.ogg', '.flac']
    },
    maxFiles: 1
  })

  const handleUpload = async () => {
    if (!selectedFile) return

    setIsUploading(true)
    setError('')

    try {
      // In real app, this would upload to your API
      const formData = new FormData()
      formData.append('audio', selectedFile)

      // Simulate upload delay
      await new Promise(resolve => setTimeout(resolve, 2000))

      // Reset and close
      setSelectedFile(null)
      onClose()
    } catch (error) {
      setError('خطا در بارگذاری فایل. لطفاً دوباره تلاش کنید.')
    } finally {
      setIsUploading(false)
    }
  }

  const handleClose = () => {
    setSelectedFile(null)
    setError('')
    onClose()
  }

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-pejvak-card border-pejvak-border max-w-md">
        <DialogHeader>
          <DialogTitle className="text-white text-2xl font-bold text-right">
            بارگذاری فایل صوتی
          </DialogTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClose}
            className="absolute left-4 top-4 text-white hover:bg-pejvak-bg"
          >
            <X className="h-4 w-4" />
          </Button>
        </DialogHeader>

        <div className="space-y-6 pt-4">
          {/* Drag & Drop Area */}
          <div
            {...getRootProps()}
            className={`
              border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
              ${isDragActive 
                ? 'border-pejvak-blue bg-pejvak-blue/10' 
                : 'border-pejvak-border hover:border-pejvak-muted'
              }
            `}
          >
            <input {...getInputProps()} />
            
            <FileAudio className="mx-auto h-12 w-12 text-pejvak-muted mb-4" />
            
            {isDragActive ? (
              <p className="text-white">فایل را اینجا رها کنید...</p>
            ) : (
              <div>
                <p className="text-white mb-2">
                  فایل صوتی را اینجا بکشید یا کلیک کنید
                </p>
                <p className="text-pejvak-muted text-sm">
                  فرمت‌های مجاز: MP3, WAV, M4A, AAC, OGG, FLAC
                </p>
                <p className="text-pejvak-muted text-sm">
                  حداکثر حجم: ۵۰ مگابایت
                </p>
              </div>
            )}
          </div>

          {/* Selected File Info */}
          {selectedFile && (
            <div className="bg-pejvak-bg rounded-lg p-4 border border-pejvak-border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white text-sm font-medium">{selectedFile.name}</p>
                  <p className="text-pejvak-muted text-xs">{formatFileSize(selectedFile.size)}</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedFile(null)}
                  className="text-pejvak-muted hover:text-white"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="flex items-center gap-2 text-red-400 bg-red-900/20 border border-red-500/50 rounded-lg p-3">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <p className="text-sm">{error}</p>
            </div>
          )}

          {/* Upload Button */}
          <Button
            onClick={handleUpload}
            disabled={!selectedFile || isUploading}
            className="w-full bg-pejvak-blue-light hover:bg-pejvak-blue text-white h-12 font-medium disabled:opacity-50"
          >
            <Upload className="h-4 w-4 ml-2" />
            {isUploading ? 'در حال بارگذاری...' : 'بارگذاری فایل'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}