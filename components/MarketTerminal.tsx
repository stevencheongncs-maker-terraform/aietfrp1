
import React, { useEffect, useState, useRef } from 'react';
import { AssetType, MarketAnalysis, PricePoint, WeeklyStat, TrendItem } from '../types';
import { getMarketAnalysis } from '../services/geminiService';

declare const Chart: any;

const MarketTerminal: React.FC = () => {
  const [asset, setAsset] = useState<AssetType>('BTC');
  const [analysis, setAnalysis] = useState<MarketAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [simulating, setSimulating] = useState(true);
  const [livePrice, setLivePrice] = useState<number>(0);
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<any>(null);

  // Auto-polling effect to refresh deep AI analysis every 2 minutes
  useEffect(() => {
    const pollInterval = setInterval(() => {
      if (!loading) fetchData(asset, false); // Poll without showing full-screen loader
    }, 120000);
    return () => clearInterval(pollInterval);
  }, [asset, loading]);

  const fetchData = async (selectedAsset: AssetType, showLoader = true) => {
    if (showLoader) setLoading(true);
    setError(null);
    try {
      const result = await getMarketAnalysis(selectedAsset);
      setAnalysis(result);
      setLivePrice(result.currentPrice);
      updateChart(result.historicalSeries);
    } catch (err: any) {
      console.error(err);
      const errorMsg = err.message || "";
      if (errorMsg.includes('429') || errorMsg.includes('RESOURCE_EXHAUSTED')) {
        setError("Rate limit exceeded. The market data provider is currently throttled. Retrying shortly...");
      } else {
        setError("Failed to fetch market data. Retrying...");
      }
    } finally {
      if (showLoader) setLoading(false);
    }
  };

  const updateChart = (data: PricePoint[]) => {
    if (!chartRef.current) return;
    
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    const ctx = chartRef.current.getContext('2d');
    if (!ctx) return;

    const gradient = ctx.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, asset === 'BTC' ? 'rgba(245, 158, 11, 0.4)' : 'rgba(59, 130, 246, 0.4)');
    gradient.addColorStop(1, 'rgba(2, 6, 23, 0)');

    chartInstance.current = new Chart(ctx, {
      type: 'line',
      data: {
        labels: data.map(p => p.date),
        datasets: [{
          label: asset,
          data: data.map(p => p.price),
          borderColor: asset === 'BTC' ? '#f59e0b' : '#3b82f6',
          borderWidth: 3,
          pointRadius: 0,
          pointHoverRadius: 6,
          fill: true,
          backgroundColor: gradient,
          tension: 0.4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            mode: 'index',
            intersect: false,
            backgroundColor: '#0f172a',
            titleColor: '#94a3b8',
            bodyColor: '#f8fafc',
            borderColor: '#334155',
            borderWidth: 1
          }
        },
        scales: {
          x: { 
            grid: { display: false },
            ticks: { color: '#475569', font: { size: 10 } }
          },
          y: { 
            grid: { color: '#1e293b' },
            ticks: { color: '#475569', font: { size: 10 } }
          }
        }
      }
    });
  };

  useEffect(() => {
    fetchData(asset);
  }, [asset]);

  // Real-time Simulation / Tick Polling Effect
  useEffect(() => {
    let interval: any;
    if (simulating && livePrice > 0) {
      interval = setInterval(() => {
        setLivePrice(prev => {
          const volatility = asset === 'BTC' ? 40 : 0.4;
          const change = (Math.random() - 0.48) * volatility; // Slight bullish bias for simulation
          const next = Math.max(0.01, prev + change);
          
          if (chartInstance.current) {
            const dataset = chartInstance.current.data.datasets[0];
            dataset.data[dataset.data.length - 1] = next;
            chartInstance.current.update('none');
          }
          return next;
        });
      }, 500); // High frequency tick simulation
    }
    return () => clearInterval(interval);
  }, [simulating, asset, livePrice]);

  return (
    <div className="space-y-12 animate-in fade-in duration-500">
      {/* Controls */}
      <div className="flex justify-center">
        <div className="flex bg-slate-900/80 p-1.5 rounded-2xl border border-slate-800 backdrop-blur-xl shadow-2xl">
          <button 
            onClick={() => setAsset('BTC')}
            disabled={loading}
            className={`px-10 py-3 rounded-xl font-black transition-all flex items-center gap-3 ${asset === 'BTC' ? 'bg-amber-500 text-slate-950 shadow-xl shadow-amber-500/20' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <span className={`w-2 h-2 rounded-full ${asset === 'BTC' ? 'bg-slate-950 animate-pulse' : 'bg-amber-500'}`}></span>
            BITCOIN
          </button>
          <button 
            onClick={() => setAsset('QQQ')}
            disabled={loading}
            className={`px-10 py-3 rounded-xl font-black transition-all flex items-center gap-3 ${asset === 'QQQ' ? 'bg-blue-600 text-white shadow-xl shadow-blue-500/20' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <span className={`w-2 h-2 rounded-full ${asset === 'QQQ' ? 'bg-white animate-pulse' : 'bg-blue-500'}`}></span>
            NASDAQ QQQ
          </button>
        </div>
      </div>

      {error && (
        <div className="max-w-4xl mx-auto bg-amber-500/10 border border-amber-500/20 p-4 rounded-2xl flex items-center gap-4 animate-in fade-in slide-in-from-top-4">
          <div className="bg-amber-500/20 p-2 rounded-lg">
            <svg className="w-6 h-6 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <p className="text-amber-400 font-bold text-sm tracking-wide flex-1">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Live Chart & Primary Metrics */}
        <div className="lg:col-span-8 space-y-8">
          <div className="bg-slate-900/40 border border-slate-800 rounded-[2.5rem] p-10 relative overflow-hidden">
            <div className={`absolute inset-0 bg-blue-600/5 transition-opacity duration-1000 ${loading ? 'opacity-100' : 'opacity-0'}`}></div>
            
            <div className="flex justify-between items-start mb-10 relative z-10">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                  <span className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em]">Live Feed / AI Analytics</span>
                </div>
                <h2 className={`text-6xl font-mono font-black text-white tracking-tighter transition-all ${loading ? 'opacity-30 blur-md' : 'opacity-100'}`}>
                  <span className="text-slate-500 text-3xl">$</span>{livePrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </h2>
              </div>
              <div className="bg-slate-950/80 backdrop-blur border border-slate-800 rounded-2xl p-4 flex gap-6">
                <div className="text-center">
                  <span className="text-[9px] font-black text-slate-600 uppercase block mb-1">RSI</span>
                  <span className={`text-sm font-bold ${analysis?.rsiStatus === 'Overbought' ? 'text-red-400' : analysis?.rsiStatus === 'Oversold' ? 'text-green-400' : 'text-blue-400'}`}>
                    {analysis?.rsiStatus || '---'}
                  </span>
                </div>
                <div className="text-center">
                  <span className="text-[9px] font-black text-slate-600 uppercase block mb-1">MACD</span>
                  <span className={`text-sm font-bold ${analysis?.macdTrend === 'Bullish' ? 'text-green-400' : 'text-red-400'}`}>
                    {analysis?.macdTrend || '---'}
                  </span>
                </div>
              </div>
            </div>

            <div className={`h-80 mb-10 relative z-10 transition-all duration-700 ${loading ? 'opacity-20 scale-95' : 'opacity-100 scale-100'}`}>
              <canvas ref={chartRef}></canvas>
            </div>

            <div className="grid grid-cols-4 gap-4 relative z-10">
              {['VOL', 'VIX', 'ALPHA', 'BETA'].map((metric, i) => (
                <div key={metric} className="bg-slate-950/50 p-4 rounded-2xl border border-slate-800 group hover:border-slate-700 transition-colors">
                  <span className="text-[9px] text-slate-500 font-black uppercase block mb-1 tracking-widest">{metric} INDEX</span>
                  <span className="text-base font-black text-slate-200">
                    {(Math.random() * 100).toFixed(2)}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* New Section: Top 8 Trend Analysis */}
          <div className="space-y-6">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.4em] flex items-center gap-3">
              <span className="h-px bg-slate-800 flex-1"></span>
              Top 8 Trend Intelligence
              <span className="h-px bg-slate-800 flex-1"></span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {loading && !analysis ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="bg-slate-900/20 border border-slate-800/50 rounded-2xl h-32 animate-pulse"></div>
                ))
              ) : (
                analysis?.trendAnalysis.map((trend, i) => (
                  <div key={i} className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 hover:bg-slate-800/40 transition-all group relative overflow-hidden">
                    <div className={`absolute top-0 right-0 w-1 h-full ${trend.status === 'Bullish' ? 'bg-green-500' : trend.status === 'Bearish' ? 'bg-red-500' : 'bg-slate-700'}`}></div>
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-tighter truncate max-w-[80%]">{trend.name}</span>
                      <span className={`w-2 h-2 rounded-full ${trend.status === 'Bullish' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : trend.status === 'Bearish' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,44,44,0.6)]' : 'bg-slate-600'}`}></span>
                    </div>
                    <p className="text-[11px] text-slate-300 font-medium leading-relaxed line-clamp-3">
                      {trend.description}
                    </p>
                    <div className="mt-3 flex items-center gap-1.5">
                       <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${trend.status === 'Bullish' ? 'bg-green-500/10 text-green-500' : trend.status === 'Bearish' ? 'bg-red-500/10 text-red-500' : 'bg-slate-800 text-slate-500'}`}>
                         {trend.status}
                       </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right: Sidebar Metrics & Outlook */}
        <div className="lg:col-span-4 space-y-8">
          <div className="bg-gradient-to-br from-blue-600/10 to-transparent border border-blue-500/20 rounded-[2rem] p-8">
            <h3 className="text-xl font-black text-white mb-6 flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-600/20">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              Predictive Outlook
            </h3>
            <div className={`transition-all duration-1000 ${loading ? 'opacity-30 blur-sm' : 'opacity-100'}`}>
              <p className="text-slate-300 leading-relaxed font-medium text-sm">
                {analysis?.futureOutlook || "Synthesizing market vectors..."}
              </p>
            </div>
          </div>

          <div className="bg-slate-900/40 border border-slate-800 rounded-[2rem] p-8">
            <h4 className="text-[10px] font-black text-indigo-400 mb-6 uppercase tracking-[0.3em] flex items-center gap-3">
              <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse"></span>
              Liquid Resistance
            </h4>
            <div className="space-y-3">
              {analysis?.keyLevels.resistance.map((lvl, i) => (
                <div key={i} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex justify-between items-center hover:border-indigo-500/30 transition-all">
                  <span className="text-[10px] font-black text-slate-500">RES-0{i+1}</span>
                  <span className="font-mono text-sm font-black text-indigo-300">${lvl.toLocaleString()}</span>
                </div>
              ))}
            </div>

            <h4 className="text-[10px] font-black text-green-500 mt-10 mb-6 uppercase tracking-[0.3em] flex items-center gap-3">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
              Demand Support
            </h4>
            <div className="space-y-3">
              {analysis?.keyLevels.support.map((lvl, i) => (
                <div key={i} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex justify-between items-center hover:border-green-500/30 transition-all">
                  <span className="text-[10px] font-black text-slate-500">SUP-0{i+1}</span>
                  <span className="font-mono text-sm font-black text-green-400">${lvl.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Historical Data Ticker */}
          <div className="bg-slate-950/50 rounded-3xl p-6 border border-slate-800/50">
             <span className="text-[9px] font-black text-slate-600 uppercase block mb-4 tracking-widest">Cycle Drawdowns</span>
             <div className="space-y-4">
               {analysis?.weeklyStats.slice(0, 3).map((stat, i) => (
                 <div key={i} className="flex items-center justify-between">
                   <span className="text-[11px] font-bold text-slate-500">{stat.week}</span>
                   <span className="text-[11px] font-black text-red-500">-{stat.percentDrawdown.toFixed(1)}%</span>
                 </div>
               ))}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MarketTerminal;
