"use client";

interface ProgressBarProps {
  current: number;
  total: number;
  className?: string;
}

export function ProgressBar({ current, total, className = "" }: ProgressBarProps) {
  const percentage = (current / total) * 100;
  
  return (
    <div className={`w-full ${className}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-[#AAB2C8]">
          Pergunta {current} de {total}
        </span>
        <span className="text-sm font-medium text-[#00D1B2]">
          {Math.round(percentage)}%
        </span>
      </div>
      <div className="w-full bg-white/10 rounded-full h-3 backdrop-blur-sm">
        <div 
          className="bg-gradient-to-r from-[#6C5CE7] to-[#00D1B2] h-3 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}