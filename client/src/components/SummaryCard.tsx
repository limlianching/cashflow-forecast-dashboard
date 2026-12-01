import type { LucideIcon } from 'lucide-react';
import { clsx } from 'clsx';

interface SummaryCardProps {
  title: string;
  value: number;
  icon?: LucideIcon;
  trend?: number; // Optional trend percentage
  type?: 'neutral' | 'positive' | 'negative';
  formatter?: (val: number) => string;
}

export const SummaryCard = ({ title, value, icon: Icon, type = 'neutral', formatter }: SummaryCardProps) => {
  const formattedValue = formatter ? formatter(value) : value.toLocaleString();

  const colorClass = clsx({
    'text-neutral': type === 'neutral',
    'text-positive': type === 'positive',
    'text-negative': type === 'negative',
  });

  return (
    <div className="summary-card">
      <div className="card-header">
        <span className="card-title">{title}</span>
        {Icon && <Icon className="w-5 h-5 text-gray-500" />}
      </div>
      <div className={clsx("card-value", colorClass)}>
        {formattedValue}
      </div>
    </div>
  );
};
