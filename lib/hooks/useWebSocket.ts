import { useEffect, useRef, useState } from 'react'
import io, { Socket } from 'socket.io-client'
import { WebSocketMessage } from '@/lib/types'

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3001'

export const useWebSocket = (onMessage?: (message: WebSocketMessage) => void) => {
  const [connected, setConnected] = useState(false)
  const [lastMessage, setLastMessage] = useState<WebSocketMessage | null>(null)
  const socketRef = useRef<Socket | null>(null)

  useEffect(() => {
    // Initialize socket connection
    socketRef.current = io(WS_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    })

    const socket = socketRef.current

    // Connection handlers
    socket.on('connect', () => {
      console.log('WebSocket connected')
      setConnected(true)
    })

    socket.on('disconnect', () => {
      console.log('WebSocket disconnected')
      setConnected(false)
    })

    socket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error)
      setConnected(false)
    })

    // Message handlers
    socket.on('rfid_scanned', (data) => {
      const message: WebSocketMessage = { type: 'rfid_scanned', data }
      setLastMessage(message)
      onMessage?.(message)
    })

    socket.on('transaction_complete', (data) => {
      const message: WebSocketMessage = { type: 'transaction_complete', data }
      setLastMessage(message)
      onMessage?.(message)
    })

    socket.on('error', (data) => {
      const message: WebSocketMessage = { type: 'error', data, message: data.message }
      setLastMessage(message)
      onMessage?.(message)
    })

    // Cleanup on unmount
    return () => {
      socket.disconnect()
    }
  }, [onMessage])

  const emit = (event: string, data: any) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit(event, data)
    }
  }

  return {
    connected,
    lastMessage,
    emit,
    socket: socketRef.current,
  }
}