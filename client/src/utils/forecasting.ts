import type { Transaction, WeeklyFlow } from '../types';
import { getWeeklyFlow } from './dataProcessing';

export interface ForecastPoint extends WeeklyFlow {
    type: 'historical' | 'forecast' | 'actual';
}

// Simple Linear Regression to project next n weeks
const predictNext = (values: number[], n: number): number[] => {
    const x = values.map((_, i) => i);
    const y = values;
    
    const n_points = x.length;
    if (n_points < 2) return Array(n).fill(y[0] || 0);

    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
    const sumXX = x.reduce((sum, xi) => sum + xi * xi, 0);

    const slope = (n_points * sumXY - sumX * sumY) / (n_points * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n_points;

    return Array.from({ length: n }, (_, i) => {
        const nextX = n_points + i;
        return slope * nextX + intercept;
    });
};

export const generateForecast = (transactions: Transaction[], months: number, backtest: boolean = false): ForecastPoint[] => {
    // 1. Get historical weekly data
    const historical = getWeeklyFlow(transactions, 'week');
    
    // Sort by date to be sure
    historical.sort((a, b) => a.week.localeCompare(b.week));

    // Determine cutoff for training data
    const weeksToProject = months * 4;
    let trainingData = historical;
    let validationData: WeeklyFlow[] = [];

    if (backtest) {
        // Ensure we have enough data to backtest
        if (historical.length > weeksToProject) {
            trainingData = historical.slice(0, historical.length - weeksToProject);
            validationData = historical.slice(historical.length - weeksToProject);
        } else {
            // Not enough data to backtest this duration
            return historical.map(h => ({ ...h, type: 'historical' }));
        }
    }

    // 2. Extract series from TRAINING data
    const inflows = trainingData.map(d => d.inflow);
    const outflows = trainingData.map(d => d.outflow);

    // 3. Project next N weeks
    // Use last X weeks for trend
    const lookback = Math.min(trainingData.length, 24); 
    
    const projectedInflows = predictNext(inflows.slice(-lookback), weeksToProject);
    const projectedOutflows = predictNext(outflows.slice(-lookback), weeksToProject);

    // 4. Construct Forecast Data
    const lastDate = new Date(trainingData[trainingData.length - 1].week);
    
    const forecast: ForecastPoint[] = [];

    // Add last historical point as transition
    forecast.push({
        ...trainingData[trainingData.length - 1],
        type: 'historical'
    });

    for (let i = 0; i < weeksToProject; i++) {
        // Increment week
        lastDate.setDate(lastDate.getDate() + 7);
        const nextWeek = lastDate.toISOString().split('T')[0];

        // Ensure values aren't negative if standard regression dips below zero
        const inf = Math.max(0, projectedInflows[i]);
        const out = Math.max(0, projectedOutflows[i]);

        forecast.push({
            week: nextWeek,
            inflow: inf,
            outflow: out,
            net: inf - out,
            type: 'forecast'
        });
    }

    const result = [
        ...trainingData.map(h => ({ ...h, type: 'historical' } as ForecastPoint)),
        ...forecast.slice(1) 
    ];

    // If backtesting, add the ACTUAL data for the forecasted period (but mark it as 'actual')
    // We can merge this or append it. Recharts handles overlapping lines if they have different dataKeys or if we structure data carefully.
    // Easier approach for Recharts ComposedChart: 
    // Return a combined array where the "validation" period has both 'forecast' values AND 'actual' values?
    // The current structure implies separate rows. 
    // Let's stick to separate rows for now and see if we can render multiple lines.
    // Actually, distinct rows with same 'week' might cause issues if Recharts expects unique XAxis keys per tick.
    // Better: Return unique rows by week, with optional 'actualInflow', 'actualNet' etc?
    // Changing the return type structure might break ViewForecast.
    // Let's keep separate rows but maybe 'actual' rows come after? No, XAxis needs sorted unique keys usually.
    
    // REVISION: The simplest way for Recharts is to output a single array of objects, 
    // where each object has { week, historicalNet, forecastNet, actualNet }.
    // But currently `ForecastPoint` extends `WeeklyFlow` which has `net`.
    // Let's adapt ViewForecast to handle the 'type' field to split data, OR we stick to the current "List of Points" 
    // and rely on Recharts finding the points.
    
    if (backtest && validationData.length > 0) {
        // We append the validation data as type 'actual'
        // CAUTION: This means we have DUPLICATE weeks in the array (one 'forecast', one 'actual').
        // Recharts might handle this or dedupe. 
        // A safer way for visual comparison in Recharts is typically one object per label.
        // Let's try appending for now, if it breaks we refactor to wide format.
        
        // Actually, let's just use the 'forecast' points we generated, 
        // and if there's matching actual data, maybe we shouldn't return separate objects if we want a clean line comparison on one X-axis?
        // Wait, 'actual' is just the historical data we hid.
        
        return [
            ...result,
            ...validationData.map(h => ({ ...h, type: 'actual' } as ForecastPoint))
        ].sort((a, b) => {
            // Sort by week, then by type to ensure consistent layering?
             return a.week.localeCompare(b.week);
        });
    }

    return result;
};
