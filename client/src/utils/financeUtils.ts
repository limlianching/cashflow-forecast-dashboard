/**
 * Financial & Statistical Utilities for Liquidity Risk Trading
 * Provides volatility, risk band, and trading signal calculations
 */

export interface BollingerBands {
  upper: number;
  middle: number;
  lower: number;
}

export interface VolatilityMetrics {
  volatility: number;
  sharpeRatio: number;
  maxDrawdown: number;
}

/**
 * Calculate Simple Moving Average (SMA)
 * @param values - Array of numeric values
 * @param window - Window size for moving average
 * @returns Array of SMA values
 */
export const calculateSMA = (values: number[], window: number): number[] => {
  if (values.length < window) {
    return values.map(() => values.reduce((a, b) => a + b, 0) / values.length);
  }

  const sma: number[] = [];
  for (let i = 0; i < values.length; i++) {
    if (i < window - 1) {
      // For initial values, use available data
      const slice = values.slice(0, i + 1);
      sma.push(slice.reduce((a, b) => a + b, 0) / slice.length);
    } else {
      const slice = values.slice(i - window + 1, i + 1);
      sma.push(slice.reduce((a, b) => a + b, 0) / window);
    }
  }
  return sma;
};

/**
 * Calculate Rolling Volatility (Standard Deviation)
 * @param values - Array of net flow values
 * @param window - Rolling window size (e.g., 4 weeks)
 * @returns Array of rolling standard deviations
 */
export const calculateRollingVolatility = (values: number[], window: number = 4): number[] => {
  if (values.length < 2) {
    return values.map(() => 0);
  }

  const volatility: number[] = [];
  
  for (let i = 0; i < values.length; i++) {
    const startIdx = Math.max(0, i - window + 1);
    const slice = values.slice(startIdx, i + 1);
    
    // Calculate mean
    const mean = slice.reduce((a, b) => a + b, 0) / slice.length;
    
    // Calculate variance
    const variance = slice.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / slice.length;
    
    // Standard deviation
    volatility.push(Math.sqrt(variance));
  }
  
  return volatility;
};

/**
 * Calculate Bollinger Bands
 * @param values - Array of net flow values
 * @param window - Window size for SMA (default: 4 weeks)
 * @param numStdDev - Number of standard deviations (default: 2)
 * @returns Array of Bollinger Band objects
 */
export const calculateBollingerBands = (
  values: number[], 
  window: number = 4, 
  numStdDev: number = 2
): BollingerBands[] => {
  const sma = calculateSMA(values, window);
  const volatility = calculateRollingVolatility(values, window);
  
  return sma.map((middle, i) => ({
    upper: middle + (numStdDev * volatility[i]),
    middle,
    lower: middle - (numStdDev * volatility[i])
  }));
};

/**
 * Calculate Z-Score for current value compared to historical data
 * @param currentValue - Current week's net flow
 * @param historicalValues - Last N weeks of data (e.g., 12 weeks)
 * @returns Z-Score
 */
export const calculateZScore = (currentValue: number, historicalValues: number[]): number => {
  if (historicalValues.length === 0) return 0;
  
  const mean = historicalValues.reduce((a, b) => a + b, 0) / historicalValues.length;
  const variance = historicalValues.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / historicalValues.length;
  const stdDev = Math.sqrt(variance);
  
  if (stdDev === 0) return 0;
  
  return (currentValue - mean) / stdDev;
};

/**
 * Calculate Liquidity Efficiency (Sharpe Ratio)
 * Measures risk-adjusted return: Mean(NetFlow) / StdDev(NetFlow)
 * @param netFlows - Array of net flow values
 * @returns Sharpe Ratio (annualized approximation)
 */
export const calculateSharpeRatio = (netFlows: number[]): number => {
  if (netFlows.length < 2) return 0;
  
  const mean = netFlows.reduce((a, b) => a + b, 0) / netFlows.length;
  const variance = netFlows.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / netFlows.length;
  const stdDev = Math.sqrt(variance);
  
  if (stdDev === 0) return 0;
  
  // Weekly Sharpe Ratio
  const sharpe = mean / stdDev;
  
  // Annualize (approximately 52 weeks per year)
  return sharpe * Math.sqrt(52);
};

/**
 * Calculate Maximum Drawdown
 * Largest peak-to-trough decline in net flow
 * @param netFlows - Array of net flow values
 * @returns Maximum drawdown (negative value)
 */
export const calculateMaxDrawdown = (netFlows: number[]): number => {
  if (netFlows.length === 0) return 0;
  
  let maxDrawdown = 0;
  let peak = netFlows[0];
  
  for (const value of netFlows) {
    if (value > peak) {
      peak = value;
    }
    
    const drawdown = value - peak;
    if (drawdown < maxDrawdown) {
      maxDrawdown = drawdown;
    }
  }
  
  return maxDrawdown;
};

/**
 * Calculate comprehensive volatility metrics
 * @param netFlows - Array of net flow values
 * @returns Object containing volatility, Sharpe ratio, and max drawdown
 */
export const calculateVolatilityMetrics = (netFlows: number[]): VolatilityMetrics => {
  const variance = netFlows.reduce((sum, val) => {
    const mean = netFlows.reduce((a, b) => a + b, 0) / netFlows.length;
    return sum + Math.pow(val - mean, 2);
  }, 0) / netFlows.length;
  
  return {
    volatility: Math.sqrt(variance),
    sharpeRatio: calculateSharpeRatio(netFlows),
    maxDrawdown: calculateMaxDrawdown(netFlows)
  };
};

