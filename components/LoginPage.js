'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import axios from 'axios'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Eye, EyeOff, User, Lock } from 'lucide-react'

const schema = yup.object({
  username: yup
    .string()
    .required('نام کاربری الزامی است')
    .min(3, 'نام کاربری باید حداقل ۳ کاراکتر باشد')
    .max(50, 'نام کاربری نباید بیشتر از ۵۰ کاراکتر باشد'),
  password: yup
    .string()
    .required('رمز عبور الزامی است')
    .min(6, 'رمز عبور باید حداقل ۶ کاراکتر باشد')
    .max(100, 'رمز عبور نباید بیشتر از ۱۰۰ کاراکتر باشد'),
})

export default function LoginPage({ onLogin }) {
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(schema)
  })

  const onSubmit = async (data) => {
    setIsLoading(true)
    setErrorMessage('')
    
    try {
      // For demo purposes, allow demo credentials to work
      if (data.username.trim() === 'demo' && data.password === 'demo123') {
        // Mock successful login
        onLogin('demo_access_token', 'demo_refresh_token')
        return
      }

      const response = await axios.post(
        '/api/auth/login',
        {
          username: data.username.trim(),
          password: data.password
        }
      )
      
      if (response.data.access_token && response.data.refresh_token) {
        onLogin(response.data.access_token, response.data.refresh_token)
      }
    } catch (error) {
      if (error.response?.status === 401) {
        setErrorMessage('نام کاربری یا رمز عبور اشتباه است')
      } else {
        setErrorMessage('خطا در ورود به سیستم. لطفاً دوباره تلاش کنید.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-4 relative"
      style={{
        backgroundImage: 'linear-gradient(rgba(26, 30, 38, 0.8), rgba(26, 30, 38, 0.8)), url(/login-bg.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}
    >
      <Card className="w-full max-w-md bg-pejvak-card/95 backdrop-blur-sm border-pejvak-border">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-white">
            ورود به پژواک
          </CardTitle>
          <p className="text-pejvak-text mt-2">
            دستیار هوش مصنوعی سخنرانی
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="username" className="text-white text-sm font-medium">
                نام کاربری
              </Label>
              <div className="relative mt-2">
                <Input
                  id="username"
                  type="text"
                  placeholder="نام کاربری خود را وارد کنید"
                  className="bg-pejvak-input border-pejvak-border text-white placeholder:text-pejvak-muted pr-10"
                  {...register('username')}
                />
                <User className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-pejvak-muted" />
              </div>
              {errors.username && (
                <p className="text-red-400 text-sm mt-1">{errors.username.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="password" className="text-white text-sm font-medium">
                رمز عبور
              </Label>
              <div className="relative mt-2">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="رمز عبور خود را وارد کنید"
                  className="bg-pejvak-input border-pejvak-border text-white placeholder:text-pejvak-muted pr-10 pl-10"
                  {...register('password')}
                />
                <Lock className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-pejvak-muted" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-pejvak-muted hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-red-400 text-sm mt-1">{errors.password.message}</p>
              )}
            </div>

            {errorMessage && (
              <div className="bg-red-900/20 border border-red-500/50 text-red-400 p-3 rounded-md text-sm text-center">
                {errorMessage}
              </div>
            )}

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-pejvak-blue-light hover:bg-pejvak-blue text-white font-medium py-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'در حال ورود...' : 'ورود'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}