'use client'

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import SummaryModal from './SummaryModal'

export default function SummaryCards({ summaryData }) {
  const [selectedSummary, setSelectedSummary] = useState(null)

  // Sample summary data for demo
  const sampleData = [
    {
      id: '1',
      speaker: 'محمد جوادی',
      description: 'مدیر پروژه',
      summary: 'بررسی وضعیت کلی پروژه و تعیین اولویت‌های آینده. تاکید بر اهمیت هماهنگی بین تیم‌ها و رفع موانع موجود.',
      fullText: 'جناب جوادی در این بخش از جلسه به بررسی جامع وضعیت پروژه‌های جاری پرداختند و اهمیت هماهنگی میان تیم‌های مختلف را مورد تاکید قرار دادند. ایشان همچنین بر ضرورت شناسایی و رفع موانع موجود در مسیر پیشرفت پروژه تاکید کردند و خواستار ارائه راهکارهای عملی برای بهبود فرآیندها شدند.'
    },
    {
      id: '2',
      speaker: 'علی مقدم فر',
      description: 'توسعه‌دهنده ارشد',
      summary: 'ارائه گزارش فنی از وضعیت سیستم‌ها و طرح مشکلات فنی موجود. پیشنهاد راه‌حل‌هایی برای بهینه‌سازی عملکرد.',
      fullText: 'آقای مقدم فر گزارش تفصیلی از وضعیت فنی سیستم‌های موجود ارائه داده و چالش‌های پیش روی تیم توسعه را تشریح کردند. ایشان همچنین راهکارهای عملی برای بهینه‌سازی عملکرد سیستم‌ها و رفع مشکلات فنی موجود را پیشنهاد دادند و بر اهمیت به‌روزرسانی زیرساخت‌های فنی تاکید کردند.'
    }
  ]

  const displayData = summaryData.length > 0 ? summaryData : sampleData

  return (
    <div className="h-full bg-pejvak-card rounded-2xl p-6 flex flex-col">
      {/* Title */}
      <h2 className="text-white text-2xl font-bold text-center mb-6">
        خلاصه سخنرانی‌ها
      </h2>

      {/* Cards Container */}
      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4">
        {displayData.map((item) => (
          <Card 
            key={item.id}
            onClick={() => setSelectedSummary(item)}
            className="bg-pejvak-bg border-pejvak-border cursor-pointer hover:bg-pejvak-border/50 transition-colors"
          >
            <CardContent className="p-4 flex flex-col gap-2">
              {/* Speaker Name */}
              <h3 className="text-pejvak-blue text-sm font-bold text-right">
                {item.speaker}
              </h3>
              
              {/* Summary Preview */}
              <p className="text-pejvak-text text-sm text-right leading-5 line-clamp-3">
                {item.summary}
              </p>
            </CardContent>
          </Card>
        ))}
        
        {/* Empty State */}
        {displayData.length === 0 && (
          <div className="flex-1 flex items-center justify-center text-center">
            <div className="text-pejvak-muted">
              <p className="text-lg mb-2">هنوز خلاصه‌ای ایجاد نشده</p>
              <p className="text-sm">پس از شروع ضبط، خلاصه‌ها اینجا نمایش داده می‌شوند</p>
            </div>
          </div>
        )}
      </div>

      {/* Summary Modal */}
      <SummaryModal
        summary={selectedSummary}
        onClose={() => setSelectedSummary(null)}
      />
    </div>
  )
}