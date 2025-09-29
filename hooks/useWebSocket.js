'use client'

import { useState, useRef, useCallback, useEffect } from 'react'

export const useWebSocket = () => {
  const [isConnected, setIsConnected] = useState(false)
  const [isConnecting, setIsConnecting] = useState(false)
  const [error, setError] = useState(null)
  const [messages, setMessages] = useState([])
  
  const wsRef = useRef(null)
  const reconnectTimeoutRef = useRef(null)
  const reconnectAttempts = useRef(0)
  const maxReconnectAttempts = 3

  const connect = useCallback((sessionId, speakerId) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      console.log('WebSocket already connected')
      return
    }

    setIsConnecting(true)
    setError(null)

    try {
      // WebSocket URLs provided by the user
      const wsBaseUrl = 'wss://pejvak.mehrparsict.com'
      const wsUrl = `${wsBaseUrl}/ws?session_id=${sessionId}&speaker_id=${speakerId}`
      
      console.log('Connecting to WebSocket:', wsUrl)
      
      wsRef.current = new WebSocket(wsUrl)

      wsRef.current.onopen = () => {
        console.log('WebSocket connected')
        setIsConnected(true)
        setIsConnecting(false)
        setError(null)
        reconnectAttempts.current = 0

        // Send initial connection message
        const initMessage = {
          type: 'init',
          session_id: sessionId,
          speaker_id: speakerId,
          timestamp: new Date().toISOString()
        }
        wsRef.current.send(JSON.stringify(initMessage))
      }

      wsRef.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          console.log('WebSocket message received:', data)
          
          setMessages(prev => [...prev, {
            id: Date.now(),
            ...data,
            timestamp: new Date().toISOString()
          }])
        } catch (error) {
          console.error('Error parsing WebSocket message:', error)
        }
      }

      wsRef.current.onclose = (event) => {
        console.log('WebSocket closed:', event.code, event.reason)
        setIsConnected(false)
        setIsConnecting(false)
        
        // Auto-reconnect logic
        if (reconnectAttempts.current < maxReconnectAttempts) {
          reconnectAttempts.current++
          reconnectTimeoutRef.current = setTimeout(() => {
            console.log(`Attempting to reconnect (${reconnectAttempts.current}/${maxReconnectAttempts})`)
            connect(sessionId, speakerId)
          }, 2000 * reconnectAttempts.current)
        } else {
          setError('اتصال WebSocket قطع شد و امکان اتصال مجدد وجود ندارد')
        }
      }

      wsRef.current.onerror = (error) => {
        console.error('WebSocket error:', error)
        setError('خطا در اتصال WebSocket')
        setIsConnecting(false)
      }

    } catch (error) {
      console.error('Error creating WebSocket connection:', error)
      setError('خطا در ایجاد اتصال WebSocket')
      setIsConnecting(false)
    }
  }, [])

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current)
    }
    
    if (wsRef.current) {
      wsRef.current.close(1000, 'User disconnected')
      wsRef.current = null
    }
    
    setIsConnected(false)
    setIsConnecting(false)
    reconnectAttempts.current = 0
  }, [])

  const sendMessage = useCallback((message) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message))
      return true
    } else {
      console.warn('WebSocket is not connected')
      return false
    }
  }, [])

  const sendAudioChunk = useCallback((audioData) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      const message = {
        type: 'audio',
        data: audioData,
        timestamp: new Date().toISOString()
      }
      wsRef.current.send(JSON.stringify(message))
      return true
    }
    return false
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnect()
    }
  }, [disconnect])

  return {
    isConnected,
    isConnecting,
    error,
    messages,
    connect,
    disconnect,
    sendMessage,
    sendAudioChunk
  }
}