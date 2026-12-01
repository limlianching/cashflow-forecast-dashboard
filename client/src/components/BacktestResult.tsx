import { Activity, TrendingDown, Target } from 'lucide-react';

export interface BacktestResultProps {
  accuracy: number; // Model confidence percentage (0-100)
  maxDrawdown: number; // Maximum drawdown value (negative)
  volatility: number; // Standard deviation
}

export const BacktestResult = ({ accuracy, maxDrawdown, volatility }: BacktestResultProps) => {
  // Determine accuracy color
  const getAccuracyColor = (acc: number) => {
    if (acc >= 90) return 'text-green-400';
    if (acc >= 75) return 'text-lime-400';
    if (acc >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getAccuracyBg = (acc: number) => {
    if (acc >= 90) return 'bg-green-950';
    if (acc >= 75) return 'bg-lime-950';
    if (acc >= 60) return 'bg-yellow-950';
    return 'bg-red-950';
  };

  const getAccuracyBorder = (acc: number) => {
    if (acc >= 90) return 'border-green-500';
    if (acc >= 75) return 'border-lime-500';
    if (acc >= 60) return 'border-yellow-500';
    return 'border-red-500';
  };

  return (
    <div className="bg-gray-950 border-2 border-gray-700 rounded-lg p-6 font-mono shadow-2xl">
      {/* Header */}
      <div className="flex items-center gap-2 mb-6">
        <Target className="w-5 h-5 text-purple-400" />
        <h3 className="text-sm text-gray-400 uppercase tracking-wider">Backtest Scorecard</h3>
      </div>

      {/* Metrics Grid */}
      <div className="space-y-4">
        {/* Model Confidence */}
        <div className={`${getAccuracyBg(accuracy)} border ${getAccuracyBorder(accuracy)} rounded-md p-4`}>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Activity className={`w-4 h-4 ${getAccuracyColor(accuracy)}`} />
              <span className="text-xs text-gray-400 uppercase">Model Confidence (OOS)</span>
            </div>
          </div>
          <div className={`text-3xl font-bold ${getAccuracyColor(accuracy)}`}>
            {accuracy.toFixed(1)}%
          </div>
          <div className="mt-2 bg-gray-900 rounded-full h-2 overflow-hidden">
            <div 
              className={`h-full ${accuracy >= 90 ? 'bg-green-500' : accuracy >= 75 ? 'bg-lime-500' : accuracy >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}
              style={{ width: `${Math.min(100, accuracy)}%` }}
            ></div>
          </div>
        </div>

        {/* Max Drawdown & Volatility */}
        <div className="grid grid-cols-2 gap-4">
          {/* Max Drawdown */}
          <div className="bg-red-950 border border-red-900 rounded-md p-4">
            <div className="flex items-center gap-2 mb-2">
              <TrendingDown className="w-4 h-4 text-red-400" />
              <span className="text-xs text-gray-400 uppercase">Max Drawdown</span>
            </div>
            <div className="text-xl font-bold text-red-400">
              ${(maxDrawdown / 1000).toFixed(1)}k
            </div>
            <div className="text-xs text-gray-500 mt-1">
              Peak-to-Trough
            </div>
          </div>

          {/* Volatility */}
          <div className="bg-purple-950 border border-purple-900 rounded-md p-4">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-4 h-4 text-purple-400" />
              <span className="text-xs text-gray-400 uppercase">Volatility (σ)</span>
            </div>
            <div className="text-xl font-bold text-purple-400">
              ${(volatility / 1000).toFixed(1)}k
            </div>
            <div className="text-xs text-gray-500 mt-1">
              Std Deviation
            </div>
          </div>
        </div>

        {/* Risk Assessment */}
        <div className="bg-gray-900 border border-gray-800 rounded-md p-3">
          <div className="text-xs text-gray-500 mb-1">RISK ASSESSMENT</div>
          <div className="text-sm text-gray-300">
            {accuracy >= 90 && volatility < 50000 && 'Excellent model performance with low volatility'}
            {accuracy >= 90 && volatility >= 50000 && 'High accuracy but elevated volatility'}
            {accuracy >= 75 && accuracy < 90 && 'Good model performance, monitor closely'}
            {accuracy >= 60 && accuracy < 75 && 'Moderate accuracy, use with caution'}
            {accuracy < 60 && 'Low confidence, consider model refinement'}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-4 pt-3 border-t border-gray-800 flex justify-between items-center">
        <span className="text-xs text-gray-600">OUT-OF-SAMPLE</span>
        <span className="text-xs text-gray-600">VALIDATED</span>
      </div>
    </div>
  );
};

// Compact version for inline display
export const BacktestResultCompact = ({ accuracy, maxDrawdown, volatility }: BacktestResultProps) => {
  return (
    <div className="flex gap-4 items-center bg-gray-900 border border-gray-700 rounded-md p-3 font-mono">
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-500">Confidence:</span>
        <span className={`text-sm font-bold ${accuracy >= 90 ? 'text-green-400' : accuracy >= 75 ? 'text-lime-400' : 'text-yellow-400'}`}>
          {accuracy.toFixed(1)}%
        </span>
      </div>
      <div className="w-px h-6 bg-gray-700"></div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-500">Max DD:</span>
        <span className="text-sm font-bold text-red-400">
          ${(maxDrawdown / 1000).toFixed(1)}k
        </span>
      </div>
      <div className="w-px h-6 bg-gray-700"></div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-500">Vol (σ):</span>
        <span className="text-sm font-bold text-purple-400">
          ${(volatility / 1000).toFixed(1)}k
        </span>
      </div>
    </div>
  );
};

