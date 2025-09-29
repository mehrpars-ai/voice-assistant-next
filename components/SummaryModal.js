'use client'

import { X } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

export default function SummaryModal({ summary, onClose }) {
  if (!summary) return null

  return (
    <Dialog open={!!summary} onOpenChange={onClose}>
      <DialogContent className="bg-pejvak-card border-pejvak-border max-w-2xl max-h-[80vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="text-white text-2xl font-bold text-right flex items-center gap-2">
            <span>{summary.speaker}</span>
            {summary.description && (
              <span className="text-pejvak-text-muted text-base font-normal">
                ( {summary.description} )
              </span>
            )}
          </DialogTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="absolute left-4 top-4 text-white hover:bg-pejvak-bg"
          >
            <X className="h-4 w-4" />
          </Button>
        </DialogHeader>

        <div className="pt-4 overflow-y-auto custom-scrollbar max-h-[60vh]">
          <div className="bg-pejvak-bg rounded-2xl border border-pejvak-border p-6">
            <div 
              className="text-white text-sm leading-7 text-right"
              dangerouslySetInnerHTML={{ __html: summary.fullText || summary.summary }}
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}