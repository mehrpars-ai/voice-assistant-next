'use client'

import { LogOut, Mic } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

export default function Header({ onLogout }) {
  return (
    <header className="h-[98px] bg-pejvak-dark border-b border-pejvak-border">
      <div className="container mx-auto px-6 h-full flex items-center justify-between">
        {/* Logo & Brand */}
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-12 h-12 bg-pejvak-blue rounded-lg">
            <Mic className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-white text-2xl font-bold">پژواک</h1>
        </div>

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-12 w-12 rounded-full">
              <Avatar className="h-12 w-12">
                <AvatarFallback className="bg-pejvak-blue text-white text-lg font-bold">
                  ک
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent 
            className="w-56 bg-pejvak-card border-pejvak-border" 
            align="start"
          >
            <DropdownMenuItem 
              onClick={onLogout}
              className="text-white hover:bg-pejvak-bg cursor-pointer"
            >
              <LogOut className="ml-2 h-4 w-4" />
              خروج از حساب کاربری
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}