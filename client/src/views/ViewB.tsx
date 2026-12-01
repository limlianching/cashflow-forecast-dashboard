import { useMemo, useState } from 'react';
import { ComposedChart, Bar, Line, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';
import { clsx } from 'clsx';
import type { Transaction } from '../types';
import { getWeeklyFlow } from '../utils/dataProcessing';
import { ChartWrapper } from '../components/ChartWrapper';
import { calculateBollingerBands } from '../utils/financeUtils';

interface ViewBProps {
  data: Transaction[];
}

type FlowFilter = 'all' | 'inflow' | 'outflow';

export const ViewB = ({ data }: ViewBProps) => {
  const [selectedRegion, setSelectedRegion] = useState<string>('All');
  const [flowFilter, setFlowFilter] = useState<FlowFilter>('all');
  const [showNet, setShowNet] = useState<boolean>(true);
  const [showRiskBands, setShowRiskBands] = useState<boolean>(true);
  const [stopLossThreshold] = useState<number>(0); // Configurable stop-loss threshold

  // Extract unique regions
  const regions = useMemo(() => {
     return ['All', ...Array.from(new Set(data.map(t => t.Country_code))).sort()];
  }, [data]);

  const filteredData = useMemo(() => {
    if (selectedRegion === 'All') return data;
    return data.filter(t => t.Country_code === selectedRegion);
  }, [data, selectedRegion]);

  const weeklyData = useMemo(() => {
    const flows = getWeeklyFlow(filteredData);

    // Calculate Bollinger Bands for risk overlay
    const netFlows = flows.map(f => f.net);
    const bollingerBands = calculateBollingerBands(netFlows, 4, 2); // 4-week window, 2 std dev

    return flows.map((item, index) => ({
      ...item,
      outflowNeg: -item.outflow,
      upperBand: bollingerBands[index]?.upper || 0,
      middleBand: bollingerBands[index]?.middle || 0,
      lowerBand: bollingerBands[index]?.lower || 0
    }));
  }, [filteredData]);

  return (
    <div className="space-y-6">
       {/* Controls */}
       <div className="filters-container">
        {/* Region Filter */}
        <div className="filter-group">
            <span className="filter-label">Region</span>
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

        {/* Flow Type Filter */}
        <div className="filter-group">
            <span className="filter-label">Flow Type</span>
            <div className="filter-btn-group">
                <button 
                  onClick={() => setFlowFilter('all')} 
                  className={clsx("filter-btn", flowFilter === 'all' && "active")}
                >
                  All
                </button>
                <button 
                  onClick={() => setFlowFilter('inflow')} 
                  className={clsx("filter-btn", flowFilter === 'inflow' && "active active-inflow")}
                >
                  Inflow
                </button>
                <button 
                  onClick={() => setFlowFilter('outflow')} 
                  className={clsx("filter-btn", flowFilter === 'outflow' && "active active-outflow")}
                >
                  Outflow
                </button>
            </div>
        </div>

        {/* Net Flow Toggle */}
         <div className="filter-group">
             <span className="filter-label">Overlay</span>
             <div className="filter-btn-group">
               <button
                  onClick={() => setShowNet(!showNet)}
                  className={clsx(
                      "filter-btn border border-gray-300",
                      showNet && "active"
                  )}
               >
                  Net Flow
               </button>
               <button
                  onClick={() => setShowRiskBands(!showRiskBands)}
                  className={clsx(
                      "filter-btn border border-gray-300",
                      showRiskBands && "active"
                  )}
               >
                  Risk Bands
               </button>
             </div>
        </div>
      </div>

      <ChartWrapper title="Liquidity Volatility & Risk Bands">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={weeklyData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }} stackOffset="sign">
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" />
            <XAxis
              dataKey="week"
              stroke="#9CA3AF"
              tickFormatter={(val) => val.substring(5)}
              tick={{ fontSize: 12 }}
            />
            <YAxis stroke="#9CA3AF" tickFormatter={(val) => `$${Math.abs(val) / 1000}k`} />
            <Tooltip
              contentStyle={{ borderRadius: '0.5rem', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              formatter={((val: number, name: string) => {
                 const absVal = Math.abs(val);
                 if (name === 'outflowNeg') return [`$${absVal.toLocaleString()}`, 'Outflow'];
                 if (name === 'upperBand') return [`$${val.toLocaleString()}`, 'Upper Band'];
                 if (name === 'lowerBand') return [`$${val.toLocaleString()}`, 'Lower Band'];
                 if (name === 'middleBand') return [`$${val.toLocaleString()}`, 'SMA'];
                 return [`$${absVal.toLocaleString()}`, name];
              }) as any}
              labelFormatter={(label) => `Week: ${label}`}
              cursor={{ fill: 'rgba(107, 114, 128, 0.1)' }}
            />
            <Legend verticalAlign="top" height={36} />

            {/* Stop-Loss Threshold Line */}
            <ReferenceLine
              y={stopLossThreshold}
              stroke="#EF4444"
              strokeDasharray="5 5"
              strokeWidth={2}
              label={{ value: 'Stop-Loss', position: 'right', fill: '#EF4444', fontSize: 12 }}
            />
            <ReferenceLine y={0} stroke="#9CA3AF" strokeWidth={1} />

            {/* Bollinger Bands - Shaded Area */}
            {showRiskBands && (
              <Area
                type="monotone"
                dataKey="upperBand"
                stroke="none"
                fill="#22C55E"
                fillOpacity={0.1}
                name="Risk Band"
              />
            )}

            {showRiskBands && (
              <Area
                type="monotone"
                dataKey="lowerBand"
                stroke="none"
                fill="#EF4444"
                fillOpacity={0.1}
              />
            )}

            {/* Bollinger Band Lines */}
            {showRiskBands && (
              <>
                <Line
                  type="monotone"
                  dataKey="upperBand"
                  name="Upper Band"
                  stroke="#22C55E"
                  strokeWidth={1.5}
                  strokeDasharray="3 3"
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="middleBand"
                  name="SMA"
                  stroke="#A855F7"
                  strokeWidth={1}
                  strokeDasharray="2 2"
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="lowerBand"
                  name="Lower Band"
                  stroke="#EF4444"
                  strokeWidth={1.5}
                  strokeDasharray="3 3"
                  dot={false}
                />
              </>
            )}

            {(flowFilter === 'all' || flowFilter === 'inflow') && (
               <Bar dataKey="inflow" name="Inflow" fill="#C4D600" stackId="a" />
            )}

            {(flowFilter === 'all' || flowFilter === 'outflow') && (
               <Bar dataKey="outflowNeg" name="Outflow" fill="#D0006F" stackId="a" />
            )}

            {showNet && (
               <Line
                  type="monotone"
                  dataKey="net"
                  name="Net Liquidity"
                  stroke="#830051"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#830051' }}
               />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </ChartWrapper>
    </div>
  );
};
