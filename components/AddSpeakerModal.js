'use client'

import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { X, UserPlus } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'

const schema = yup.object({
  name: yup
    .string()
    .required('نام و نام خانوادگی الزامی است')
    .trim()
    .min(2, 'نام باید حداقل ۲ کاراکتر باشد')
    .max(100, 'نام نباید بیشتر از ۱۰۰ کاراکتر باشد'),
  description: yup
    .string()
    .trim()
    .max(500, 'توضیحات نباید بیشتر از ۵۰۰ کاراکتر باشد'),
})

export default function AddSpeakerModal({ isOpen, onClose, onAddSpeaker }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm({
    resolver: yupResolver(schema)
  })

  const onSubmit = async (data) => {
    try {
      // In real app, this would be an API call
      const speakerData = {
        name: data.name.trim(),
        description: data.description?.trim() || ''
      }
      
      onAddSpeaker(speakerData)
      reset()
      onClose()
    } catch (error) {
      console.error('Error adding speaker:', error)
    }
  }

  const handleClose = () => {
    reset()
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="bg-pejvak-card border-pejvak-border max-w-md">
        <DialogHeader>
          <DialogTitle className="text-white text-2xl font-bold text-right">
            افزودن کاربر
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

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pt-4">
          {/* Name Field */}
          <div className="space-y-2">
            <Label htmlFor="name" className="text-white text-sm font-medium">
              نام و نام خانوادگی
            </Label>
            <Input
              id="name"
              type="text"
              placeholder="نام کامل سخنران را وارد کنید"
              className="bg-pejvak-input border-pejvak-border text-white placeholder:text-pejvak-muted h-10"
              {...register('name')}
            />
            {errors.name && (
              <p className="text-red-400 text-sm">{errors.name.message}</p>
            )}
          </div>

          {/* Description Field */}
          <div className="space-y-2">
            <Label htmlFor="description" className="text-white text-sm font-medium">
              توضیحات
            </Label>
            <Textarea
              id="description"
              placeholder="توضیحات اختیاری در مورد سخنران..."
              className="bg-pejvak-input border-pejvak-border text-white placeholder:text-pejvak-muted h-24 resize-none"
              {...register('description')}
            />
            {errors.description && (
              <p className="text-red-400 text-sm">{errors.description.message}</p>
            )}
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full bg-pejvak-blue-light hover:bg-pejvak-blue text-white h-12 font-medium"
          >
            <UserPlus className="h-4 w-4 ml-2" />
            افزودن کاربر
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}