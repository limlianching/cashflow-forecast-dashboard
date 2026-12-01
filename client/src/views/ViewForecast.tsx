import { useState, useMemo } from 'react';
import { ComposedChart, Line, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { clsx } from 'clsx';
import type { Transaction } from '../types';
import { generateForecast } from '../utils/forecasting';
import { ChartWrapper } from '../components/ChartWrapper';
import { SummaryCard } from '../components/SummaryCard';
import { LiquiditySignal } from '../components/LiquiditySignal';
import { BacktestResult } from '../components/BacktestResult';
import { TrendingUp, TrendingDown, Activity } from 'lucide-react';
import { calculateBollingerBands, calculateVolatilityMetrics } from '../utils/financeUtils';

interface ViewForecastProps {
  data: Transaction[];
}

export const ViewForecast = ({ data }: ViewForecastProps) => {
  const [duration, setDuration] = useState<number>(6);
  const [selectedRegion, setSelectedRegion] = useState<string>('All');
  const [isBacktest, setIsBacktest] = useState<boolean>(false);

  // Extract unique regions
  const regions = useMemo(() => {
    return ['All', ...Array.from(new Set(data.map(t => t.Country_code))).sort()];
  }, [data]);

  const filteredData = useMemo(() => {
    if (selectedRegion === 'All') return data;
    return data.filter(t => t.Country_code === selectedRegion);
  }, [data, selectedRegion]);

  const rawForecastData = useMemo(() => {
    return generateForecast(filteredData, duration, isBacktest);
  }, [filteredData, duration, isBacktest]);

  // Transform data for Recharts to handle multi-line matching
  // We need distinct overlapping lines.
  const chartData = useMemo(() => {
      // Create a map by week
      const map = new Map<string, any>();
      rawForecastData.forEach(item => {
          if (!map.has(item.week)) {
              map.set(item.week, { week: item.week });
          }
          const entry = map.get(item.week);
          if (item.type === 'historical') {
              entry.historicalNet = item.net;
          } else if (item.type === 'forecast') {
              entry.forecastNet = item.net;
          } else if (item.type === 'actual') {
              entry.actualNet = item.net;
          }
      });
      return Array.from(map.values()).sort((a, b) => a.week.localeCompare(b.week));
  }, [rawForecastData]);

  const summaryStats = useMemo(() => {
    const historical = rawForecastData.filter(d => d.type === 'historical');
    const computedForecast = rawForecastData.filter(d => d.type === 'forecast');

    // Calculate Accuracy for Backtest
    let accuracy = 0;
    if (isBacktest) {
        // Match actual vs forecast by week
        const actuals = rawForecastData.filter(d => d.type === 'actual');
        const forecastMap = new Map(computedForecast.map(f => [f.week, f.net]));

        let totalError = 0;
        let count = 0;
        let totalActualAbs = 0;

        actuals.forEach(act => {
            if (forecastMap.has(act.week)) {
                const foreVal = forecastMap.get(act.week) || 0;
                totalError += Math.abs(act.net - foreVal);
                totalActualAbs += Math.abs(act.net);
                count++;
            }
        });

        // Simple Accuracy metric: 1 - (Total Error / Total Actual Amplitude)
        // Or MAPE. Let's do a "Deviation" based accuracy.
        // If Total Error > Total Actual, accuracy is 0.
        if (totalActualAbs > 0) {
            accuracy = Math.max(0, 100 * (1 - (totalError / totalActualAbs)));
        } else if (count > 0 && totalError === 0) {
            accuracy = 100; // Perfect match on zeros
        }
    }

    const avgHistNet = historical.reduce((ack, curr) => ack + curr.net, 0) / (historical.length || 1);
    const avgForeNet = computedForecast.reduce((ack, curr) => ack + curr.net, 0) / (computedForecast.length || 1);

    const growth = avgHistNet !== 0 ? ((avgForeNet - avgHistNet) / Math.abs(avgHistNet)) * 100 : 0;

    // Calculate volatility metrics for backtest
    const historicalNets = historical.map(h => h.net);
    const volatilityMetrics = calculateVolatilityMetrics(historicalNets);

    return {
        avgForeNet,
        growth,
        accuracy,
        volatility: volatilityMetrics.volatility,
        maxDrawdown: volatilityMetrics.maxDrawdown,
        sharpeRatio: volatilityMetrics.sharpeRatio
    };
  }, [rawForecastData, isBacktest]);

  // Calculate Bollinger Bands for trading signals
  const tradingSignal = useMemo(() => {
    const historical = rawForecastData.filter(d => d.type === 'historical');
    const forecast = rawForecastData.filter(d => d.type === 'forecast');

    if (historical.length === 0 || forecast.length === 0) {
      return { forecast: 0, upperBand: 0, lowerBand: 0 };
    }

    const historicalNets = historical.map(h => h.net);
    const bands = calculateBollingerBands(historicalNets, 4, 2);
    const lastBand = bands[bands.length - 1];

    // Use the first forecast value as the signal
    const forecastValue = forecast[0]?.net || 0;

    return {
      forecast: forecastValue,
      upperBand: lastBand?.upper || 0,
      lowerBand: lastBand?.lower || 0
    };
  }, [rawForecastData]);

  return (
    <div className="space-y-6">
        {/* Controls */}
      <div className="filters-container">
        {/* Region Filter */}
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

        {/* Duration Slider */}
        <div className="filter-group" style={{ flex: 1,  maxWidth: '300px' }}>
            <span className="filter-label">Forecast Horizon: {duration} Months</span>
            <input 
                type="range" 
                min="1" 
                max="24" 
                value={duration} 
                onChange={(e) => setDuration(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[var(--interaction)]"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>1 Month</span>
                <span>2 Years</span>
            </div>
        </div>

        {/* Backtest Toggle */}
        <div className="filter-group">
             <span className="filter-label">Mode</span>
             <button
                onClick={() => setIsBacktest(!isBacktest)}
                className={clsx(
                    "filter-btn border border-gray-300",
                    isBacktest && "active"
                )}
             >
                {isBacktest ? "Backtesting (Validation)" : "Live Forecast"}
             </button>
        </div>
      </div>

      {/* Trading Signal & Backtest Results */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Liquidity Trading Signal */}
        <LiquiditySignal
          forecast={tradingSignal.forecast}
          upperBand={tradingSignal.upperBand}
          lowerBand={tradingSignal.lowerBand}
        />

        {/* Backtest Scorecard */}
        {isBacktest && (
          <BacktestResult
            accuracy={summaryStats.accuracy}
            maxDrawdown={summaryStats.maxDrawdown}
            volatility={summaryStats.volatility}
          />
        )}

        {/* Summary Cards when not in backtest mode */}
        {!isBacktest && (
          <div className="grid grid-cols-2 gap-4">
            <SummaryCard
              title="Projected Avg Weekly Net Flow"
              value={summaryStats.avgForeNet}
              type={summaryStats.avgForeNet >= 0 ? "positive" : "negative"}
              icon={Activity}
              formatter={(val) => `$${val.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
            />
            <SummaryCard
              title="Predicted Growth vs Historical"
              value={summaryStats.growth}
              type={summaryStats.growth >= 0 ? "positive" : "negative"}
              icon={summaryStats.growth >= 0 ? TrendingUp : TrendingDown}
              formatter={(val) => `${val > 0 ? '+' : ''}${val.toFixed(1)}%`}
            />
          </div>
        )}
      </div>

      <ChartWrapper title={isBacktest ? "Model Validation: Actual vs Forecast"  : `Cash Flow Forecast (${duration} Month${duration > 1 ? 's' : ''} Ahead)`} height={500}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
            <XAxis 
                dataKey="week" 
                stroke="#9CA3AF" 
                tick={{fontSize: 12}}
                tickFormatter={(val) => val && val.length > 8 ? val.substring(5) : val}
                minTickGap={30}
            />
            <YAxis stroke="#9CA3AF" tickFormatter={(val) => `$${val/1000}k`} />
            <Tooltip 
                 contentStyle={{ borderRadius: '0.5rem', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                 formatter={((val: number, name: string) => {
                     const formatted = `$${(Number(val) || 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
                     if (name === 'historicalNet') return [formatted, 'Historical'];
                     if (name === 'forecastNet') return [formatted, 'Forecast'];
                     if (name === 'actualNet') return [formatted, 'Actual'];
                     return [formatted, name];
                 }) as any}
                 labelFormatter={(label) => `Week: ${label}`}
            />
            <Legend />
            
            {/* 3 Lines for Comparison */}
            <Line 
                type="monotone" 
                dataKey="historicalNet" 
                name="Historical" 
                stroke="#830051" 
                strokeWidth={2} 
                dot={false}
                connectNulls
            />

            <Line 
                type="monotone" 
                dataKey="forecastNet" 
                name="Forecast" 
                stroke="#C4D600" 
                strokeWidth={3} 
                strokeDasharray="5 5"
                dot={false}
                connectNulls
            />

            {isBacktest && (
                 <Line 
                    type="monotone" 
                    dataKey="actualNet" 
                    name="Actual (Validation)" 
                    stroke="#D0006F" 
                    strokeWidth={2} 
                    dot={{r: 2}}
                    connectNulls
                />
            )}

            {/* Reference Areas if needed, or keeping it clean */}

          </ComposedChart>
        </ResponsiveContainer>
      </ChartWrapper>
    </div>
  );
};
