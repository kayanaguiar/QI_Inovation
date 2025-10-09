"use client";

import { Clock } from 'lucide-react';

interface TimerBadgeProps {
  timeRemaining: number;
  className?: string;
}

export function TimerBadge({ timeRemaining, className = "" }: TimerBadgeProps) {
  const minutes = Math.floor(timeRemaining / 60);
  const seconds = timeRemaining % 60;
  
  const isLowTime = timeRemaining <= 30;
  
  return (
    <div className={`inline-flex items-center gap-2 px-3 py-2 rounded-full backdrop-blur-sm ${
      isLowTime 
        ? 'bg-red-500/20 border border-red-500/30 text-red-400' 
        : 'bg-white/10 border border-white/20 text-[#AAB2C8]'
    } ${className}`}>
      <Clock className="w-4 h-4" />
      <span className="text-sm font-mono font-medium">
        {minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
      </span>
    </div>
  );
}