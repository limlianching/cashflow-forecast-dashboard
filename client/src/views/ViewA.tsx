import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { ArrowDownRight, ArrowUpRight, DollarSign } from 'lucide-react';
import type { Transaction } from '../types';
import { calculateSummary, getNetCashFlowByCountry } from '../utils/dataProcessing';
import { SummaryCard } from '../components/SummaryCard';
import { ChartWrapper } from '../components/ChartWrapper';

interface ViewAProps {
  data: Transaction[];
}

export const ViewA = ({ data }: ViewAProps) => {
  const summary = useMemo(() => calculateSummary(data), [data]);
  const countryData = useMemo(() => getNetCashFlowByCountry(data), [data]);

  return (
    <div className="space-y-6">
      <div className="grid-cols-3">
        <SummaryCard
          title="Total Inflow"
          value={summary.totalInflow}
          type="positive"
          icon={ArrowDownRight}
          formatter={(val) => `$${val.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
        />
        <SummaryCard
          title="Total Outflow"
          value={summary.totalOutflow}
          type="negative"
          icon={ArrowUpRight}
          formatter={(val) => `$${val.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
        />
        <SummaryCard
          title="Net Cash Flow"
          value={summary.netCashFlow}
          type={summary.netCashFlow >= 0 ? 'positive' : 'negative'}
          icon={DollarSign}
          formatter={(val) => `$${val.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
        />
      </div>

      <ChartWrapper title="Net Cash Flow by Country">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={countryData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#374151" />
            <XAxis type="number" stroke="#9CA3AF" tickFormatter={(val) => `$${val / 1000}k`} />
            <YAxis dataKey="country" type="category" stroke="#9CA3AF" width={80} />
            <Tooltip
              contentStyle={{ borderRadius: '0.5rem', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              formatter={((val: number) => [`$${val.toLocaleString()}`, 'Net Flow']) as any}
            />
            <Bar dataKey="netCashFlow" fill="#830051">
                {countryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.netCashFlow >= 0 ? '#C4D600' : '#D0006F'} />
                ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartWrapper>
    </div>
  );
};
