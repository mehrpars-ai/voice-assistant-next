'use client'

import { useState, useEffect } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import Cookies from 'js-cookie'
import LoginPage from '../components/LoginPage'
import MainDashboard from '../components/MainDashboard'

const queryClient = new QueryClient()

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check if user is logged in by checking for access token
    const token = Cookies.get('access_token')
    setIsAuthenticated(!!token)
    setIsLoading(false)

    // Register service worker for PWA
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then((registration) => {
          console.log('SW registered: ', registration)
        })
        .catch((registrationError) => {
          console.log('SW registration failed: ', registrationError)
        })
    }
  }, [])

  const handleLogin = (token, refreshToken) => {
    Cookies.set('access_token', token, { expires: 1 }) // 1 day
    Cookies.set('refresh_token', refreshToken, { expires: 7 }) // 7 days
    setIsAuthenticated(true)
  }

  const handleLogout = () => {
    Cookies.remove('access_token')
    Cookies.remove('refresh_token')
    setIsAuthenticated(false)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-pejvak-bg">
        <div className="text-white text-xl">در حال بارگیری...</div>
      </div>
    )
  }

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-pejvak-bg">
        {isAuthenticated ? (
          <MainDashboard onLogout={handleLogout} />
        ) : (
          <LoginPage onLogin={handleLogin} />
        )}
      </div>
    </QueryClientProvider>
  )
}