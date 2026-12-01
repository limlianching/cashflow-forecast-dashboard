import { useState, useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { Transaction } from '../types';
import { getCategorySummary } from '../utils/dataProcessing';
import { ChartWrapper } from '../components/ChartWrapper';

interface ViewCProps {
  data: Transaction[];
}

const COLORS = ['#830051', '#C4D600', '#D0006F', '#830051', '#C4D600', '#D0006F', '#830051', '#C4D600'];

export const ViewC = ({ data }: ViewCProps) => {
  const [selectedRegion, setSelectedRegion] = useState<string>('All');

  // Extract unique regions
  const regions = useMemo(() => {
    return ['All', ...Array.from(new Set(data.map(t => t.Country_code))).sort()];
  }, [data]);

  // Filter Data
  const filteredData = useMemo(() => {
    if (selectedRegion === 'All') return data;
    return data.filter(t => t.Country_code === selectedRegion);
  }, [data, selectedRegion]);

  const inflowData = useMemo(() => getCategorySummary(filteredData, 'Inflow'), [filteredData]);
  const outflowData = useMemo(() => getCategorySummary(filteredData, 'Outflow'), [filteredData]);

  const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    // Only show label if percentage > 5% to avoid clutter
    if (percent < 0.05) return null;
    
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
  
    return (
      <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize={12}>
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="filters-container">
        <div className="filter-group">
            <span className="filter-label">Region / Country</span>
            <select
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="filter-select"
            >
                {regions.map(r => (
                    <option key={r} value={r}>{r}</option>
                ))}
            </select>
        </div>
      </div>

      <div className="grid-cols-2">
      <ChartWrapper title="Inflow Categories" height={400}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={inflowData as any}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={renderCustomLabel}
              outerRadius={120}
              innerRadius={60}
              fill="#8884d8"
              dataKey="value"
              nameKey="name"
              paddingAngle={2}
            >
              {inflowData.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip 
                contentStyle={{ borderRadius: '0.5rem', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                formatter={((val: number) => `$${val.toLocaleString()}`) as any}
            />
            <Legend layout="vertical" align="right" verticalAlign="middle" wrapperStyle={{fontSize: '12px'}} />
          </PieChart>
        </ResponsiveContainer>
      </ChartWrapper>

      <ChartWrapper title="Outflow Categories" height={400}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={outflowData as any}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={renderCustomLabel}
              outerRadius={120}
              innerRadius={60}
              fill="#8884d8"
              dataKey="value"
              nameKey="name"
              paddingAngle={2}
            >
              {outflowData.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip 
                  contentStyle={{ borderRadius: '0.5rem', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                 formatter={((val: number) => `$${val.toLocaleString()}`) as any}
            />
            <Legend layout="vertical" align="right" verticalAlign="middle" wrapperStyle={{fontSize: '12px'}} />
          </PieChart>
        </ResponsiveContainer>
      </ChartWrapper>
    </div>
    </div>
  );
};
