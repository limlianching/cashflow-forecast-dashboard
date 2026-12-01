import type { ReactNode } from 'react';

interface ChartWrapperProps {
  title: string;
  children: ReactNode;
  height?: number | string;
}

export const ChartWrapper = ({ title, children, height = 300 }: ChartWrapperProps) => {
  return (
    <div className="chart-card flex flex-col">
      <h3 className="chart-title mb-4">{title}</h3>
      <div style={{ height }} className="w-full">
        {children}
      </div>
    </div>
  );
};
