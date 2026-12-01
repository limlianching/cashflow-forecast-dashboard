import { useState } from 'react';
import { LayoutDashboard, TrendingUp, PieChart, LogOut, LineChart } from 'lucide-react';
import { clsx } from 'clsx';
import type { Transaction } from '../types';
import { ViewA } from '../views/ViewA';
import { ViewB } from '../views/ViewB';
import { ViewC } from '../views/ViewC';
import { ViewForecast } from '../views/ViewForecast';
import '../App.css'; // Import global styles

interface DashboardLayoutProps {
  data: Transaction[];
  onReset: () => void;
}

type ViewType = 'summary' | 'trends' | 'categories' | 'forecast';

export const DashboardLayout = ({ data, onReset }: DashboardLayoutProps) => {
  const [currentView, setCurrentView] = useState<ViewType>('summary');

  const renderView = () => {
    switch (currentView) {
      case 'summary':
        return <ViewA data={data} />;
      case 'trends':
        return <ViewB data={data} />;
      case 'categories':
        return <ViewC data={data} />;
      case 'forecast':
        return <ViewForecast data={data} />;
      default:
        return <ViewA data={data} />;
    }
  };

  const tabs = [
    { id: 'summary', label: 'Summary', icon: LayoutDashboard },
    { id: 'trends', label: 'Trends', icon: TrendingUp },
    { id: 'categories', label: 'Categories', icon: PieChart },
    { id: 'forecast', label: 'Forecast', icon: LineChart },
  ] as const;

  return (
    <div className="dashboard-container">
      {/* Main Content */}
      <main className="main-content">
        
        {/* Top Section: Title & Controls */}
        <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
                <h1 className="app-title text-3xl">
                    Cash Flow Dashboard
                </h1>
                <span className="version-badge">v1.0</span>
            </div>

            <button 
                onClick={onReset}
                className="btn-reset bg-white border border-gray-200 shadow-sm px-4 py-2 rounded-lg hover:bg-gray-50"
                title="Upload new file"
            >
                <LogOut className="w-4 h-4" />
                <span>Change File</span>
            </button>
        </div>

        {/* Tabs */}
        <div className="tabs-container">
            {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = currentView === tab.id;
                return (
                    <button
                        key={tab.id}
                        onClick={() => setCurrentView(tab.id)}
                        className={clsx(
                            "tab-btn",
                            isActive && "active"
                        )}
                    >
                        <Icon className="w-4 h-4" />
                        {tab.label}
                    </button>
                );
            })}
        </div>

        {/* View Content */}
        <div className="animate-fade-in">
            {renderView()}
        </div>
      </main>
    </div>
  );
};
