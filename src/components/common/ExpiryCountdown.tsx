import React, { useState, useEffect } from 'react';
import { Clock, AlertTriangle, CheckCircle, ShieldAlert } from 'lucide-react';
import { getExpiryCountdown } from '../../lib/utils';

interface ExpiryCountdownProps {
  deadline: string;
  showIcon?: boolean;
  compact?: boolean;
}

export const ExpiryCountdown: React.FC<ExpiryCountdownProps> = ({
  deadline,
  showIcon = true,
  compact = false
}) => {
  const [countdown, setCountdown] = useState(() => getExpiryCountdown(deadline));

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(getExpiryCountdown(deadline));
    }, 1000);
    return () => clearInterval(timer);
  }, [deadline]);

  if (countdown.isExpired) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800 border border-red-200">
        <ShieldAlert className="w-3.5 h-3.5 text-red-600" />
        Deadline Passed (Unsafe)
      </span>
    );
  }

  let statusClass = 'bg-emerald-50 text-emerald-800 border-emerald-200';
  let Icon = CheckCircle;

  if (countdown.hours < 2) {
    statusClass = 'bg-red-50 text-red-800 border-red-200 animate-pulse';
    Icon = ShieldAlert;
  } else if (countdown.isUrgent) {
    statusClass = 'bg-amber-50 text-amber-800 border-amber-200';
    Icon = AlertTriangle;
  }

  if (compact) {
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${statusClass}`}>
        {showIcon && <Clock className="w-3 h-3" />}
        {countdown.hours}h {countdown.minutes}m
      </span>
    );
  }

  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border ${statusClass}`}>
      {showIcon && <Icon className="w-4 h-4 shrink-0" />}
      <div>
        <span className="font-bold tracking-tight">
          {String(countdown.hours).padStart(2, '0')}:{String(countdown.minutes).padStart(2, '0')}:{String(countdown.seconds).padStart(2, '0')}
        </span>
        <span className="ml-1 text-[11px] opacity-80">remaining</span>
      </div>
    </div>
  );
};
