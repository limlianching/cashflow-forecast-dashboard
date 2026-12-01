import { AlertTriangle, TrendingUp, TrendingDown, Minus } from 'lucide-react';

export type SignalType = 'OVERSUPPLY' | 'CRITICAL_RISK' | 'HOLD';

export interface LiquiditySignalProps {
  forecast: number;
  upperBand: number;
  lowerBand: number;
}

export const LiquiditySignal = ({ forecast, upperBand, lowerBand }: LiquiditySignalProps) => {
  // Determine signal type
  let signalType: SignalType;
  let signalText: string;
  let actionText: string;
  let bgColor: string;
  let textColor: string;
  let borderColor: string;
  let Icon: typeof TrendingUp;

  if (forecast > upperBand) {
    signalType = 'OVERSUPPLY';
    signalText = 'OVERSUPPLY';
    actionText = 'Invest in Money Market';
    bgColor = 'bg-green-950';
    textColor = 'text-green-400';
    borderColor = 'border-green-500';
    Icon = TrendingUp;
  } else if (forecast < lowerBand) {
    signalType = 'CRITICAL_RISK';
    signalText = 'CRITICAL RISK';
    actionText = 'Drawdown Credit Facility';
    bgColor = 'bg-red-950';
    textColor = 'text-red-400';
    borderColor = 'border-red-500';
    Icon = TrendingDown;
  } else {
    signalType = 'HOLD';
    signalText = 'HOLD';
    actionText = 'Neutral Position';
    bgColor = 'bg-gray-900';
    textColor = 'text-gray-400';
    borderColor = 'border-gray-500';
    Icon = Minus;
  }

  return (
    <div className={`${bgColor} border-2 ${borderColor} rounded-lg p-6 font-mono shadow-2xl`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${signalType === 'OVERSUPPLY' ? 'bg-green-500' : signalType === 'CRITICAL_RISK' ? 'bg-red-500' : 'bg-gray-500'} animate-pulse`}></div>
          <span className="text-xs text-gray-500 uppercase tracking-wider">Liquidity Trading Signal</span>
        </div>
        <Icon className={`w-5 h-5 ${textColor}`} />
      </div>

      {/* Signal Display */}
      <div className="space-y-3">
        <div>
          <div className="text-xs text-gray-500 mb-1">SIGNAL STATUS</div>
          <div className={`text-2xl font-bold ${textColor} tracking-wide`}>
            {signalText}
          </div>
        </div>

        <div>
          <div className="text-xs text-gray-500 mb-1">RECOMMENDED ACTION</div>
          <div className={`text-lg ${textColor}`}>
            {actionText}
          </div>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-700">
          <div>
            <div className="text-xs text-gray-500 mb-1">FORECAST</div>
            <div className="text-sm text-white font-semibold">
              ${(forecast / 1000).toFixed(1)}k
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-500 mb-1">UPPER BAND</div>
            <div className="text-sm text-green-400 font-semibold">
              ${(upperBand / 1000).toFixed(1)}k
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-500 mb-1">LOWER BAND</div>
            <div className="text-sm text-red-400 font-semibold">
              ${(lowerBand / 1000).toFixed(1)}k
            </div>
          </div>
        </div>
      </div>

      {/* Bloomberg-style footer */}
      <div className="mt-4 pt-3 border-t border-gray-800 flex justify-between items-center">
        <span className="text-xs text-gray-600">LIVE</span>
        <span className="text-xs text-gray-600">
          {new Date().toLocaleTimeString('en-US', { hour12: false })}
        </span>
      </div>
    </div>
  );
};

// Standalone alert badge version for compact display
export const LiquiditySignalBadge = ({ forecast, upperBand, lowerBand }: LiquiditySignalProps) => {
  let signalType: SignalType;
  let bgColor: string;
  let textColor: string;

  if (forecast > upperBand) {
    signalType = 'OVERSUPPLY';
    bgColor = 'bg-green-600';
    textColor = 'text-white';
  } else if (forecast < lowerBand) {
    signalType = 'CRITICAL_RISK';
    bgColor = 'bg-red-600';
    textColor = 'text-white';
  } else {
    signalType = 'HOLD';
    bgColor = 'bg-gray-600';
    textColor = 'text-white';
  }

  return (
    <div className={`inline-flex items-center gap-2 ${bgColor} ${textColor} px-4 py-2 rounded-md font-mono text-sm font-bold shadow-lg`}>
      <div className="w-2 h-2 rounded-full bg-white animate-pulse"></div>
      <span>SIGNAL: {signalType}</span>
    </div>
  );
};

