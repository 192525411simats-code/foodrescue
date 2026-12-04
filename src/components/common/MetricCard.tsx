import React from 'react';
import { LucideIcon, ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  accentColor?: 'green' | 'blue' | 'amber' | 'purple' | 'red';
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  accentColor = 'green'
}) => {
  const colorMap = {
    green: {
      bg: 'bg-emerald-50 text-emerald-600',
      border: 'border-emerald-100',
      gradient: 'from-emerald-50/50 to-transparent'
    },
    blue: {
      bg: 'bg-blue-50 text-blue-600',
      border: 'border-blue-100',
      gradient: 'from-blue-50/50 to-transparent'
    },
    amber: {
      bg: 'bg-amber-50 text-amber-600',
      border: 'border-amber-100',
      gradient: 'from-amber-50/50 to-transparent'
    },
    purple: {
      bg: 'bg-purple-50 text-purple-600',
      border: 'border-purple-100',
      gradient: 'from-purple-50/50 to-transparent'
    },
    red: {
      bg: 'bg-red-50 text-red-600',
      border: 'border-red-100',
      gradient: 'from-red-50/50 to-transparent'
    }
  };

  const scheme = colorMap[accentColor];

  return (
    <div className={`relative overflow-hidden bg-white rounded-xl border border-navy-100 p-5 shadow-soft hover:shadow-soft-lg transition-all duration-200 bg-gradient-to-br ${scheme.gradient}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-navy-500 mb-1">
            {title}
          </p>
          <h3 className="text-2xl font-extrabold text-navy-950 tracking-tight">
            {value}
          </h3>
        </div>
        <div className={`p-2.5 rounded-xl ${scheme.bg} shadow-sm`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      {(subtitle || trend) && (
        <div className="mt-3 pt-3 border-t border-navy-50 flex items-center justify-between text-xs text-navy-500">
          {subtitle && <span>{subtitle}</span>}
          {trend && (
            <span className={`inline-flex items-center gap-0.5 font-semibold ${trend.isPositive ? 'text-emerald-600' : 'text-red-500'}`}>
              {trend.isPositive ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
              {trend.value}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
