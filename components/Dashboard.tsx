
import React, { useState, useMemo } from 'react';
import { JaapState } from '../types';
import { MALA_SIZE } from '../constants';

interface DashboardProps {
  state: JaapState;
}

const Dashboard: React.FC<DashboardProps> = ({ state }) => {
  const [activeTab, setActiveTab] = useState<'stats' | 'leaderboard'>('stats');
  const [lbType, setLbType] = useState<'daily' | 'weekly' | 'monthly' | 'total'>('total');
  const [viewUnit, setViewUnit] = useState<'chants' | 'malas'>('chants');

  const formatValue = (val: number) => {
    if (viewUnit === 'malas') {
      // Calculate full malas + partial as decimal for more accuracy, or just floor
      // Devotees usually prefer seeing decimal progress for Malas (e.g. 1.5 Malas)
      return (val / MALA_SIZE).toFixed(1);
    }
    return val.toLocaleString();
  };

  const statsGrid = [
    { label: 'Today', value: state.stats.daily, color: 'text-rose-500' },
    { label: 'This Week', value: state.stats.weekly, color: 'text-pink-600' },
    { label: 'This Month', value: state.stats.monthly, color: 'text-fuchsia-600' },
    { label: 'Total', value: state.overallTotal, color: 'text-slate-800' },
  ];

  const sortedData = useMemo(() => {
    const userCount = lbType === 'total' ? state.overallTotal : 
                     lbType === 'daily' ? state.stats.daily :
                     lbType === 'weekly' ? state.stats.weekly : state.stats.monthly;

    return [{ name: state.userName || 'Devotee', count: userCount, isUser: true }];
  }, [state, lbType]);

  return (
    <div className="w-full max-w-2xl mx-auto p-4 space-y-4 animate-in fade-in slide-in-from-bottom-4">
      {/* Unit Selector Toggle */}
      <div className="flex justify-center mb-2">
        <div className="bg-pink-50/50 p-1 rounded-full border border-pink-100 flex gap-1">
          <button 
            onClick={() => setViewUnit('chants')}
            className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all ${viewUnit === 'chants' ? 'bg-pink-500 text-white shadow-sm' : 'text-pink-300'}`}
          >
            Chants
          </button>
          <button 
            onClick={() => setViewUnit('malas')}
            className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all ${viewUnit === 'malas' ? 'bg-pink-500 text-white shadow-sm' : 'text-pink-300'}`}
          >
            Malas
          </button>
        </div>
      </div>

      <div className="flex bg-white/50 rounded-2xl p-1 shadow-inner">
        <button 
          onClick={() => setActiveTab('stats')}
          className={`flex-1 py-2 rounded-xl font-bold text-xs transition-all ${activeTab === 'stats' ? 'bg-white shadow-sm text-pink-600' : 'text-slate-400'}`}
        >
          My Stats
        </button>
        <button 
          onClick={() => setActiveTab('leaderboard')}
          className={`flex-1 py-2 rounded-xl font-bold text-xs transition-all ${activeTab === 'leaderboard' ? 'bg-white shadow-sm text-pink-600' : 'text-slate-400'}`}
        >
          Leaderboard
        </button>
      </div>

      {activeTab === 'stats' ? (
        <div className="grid grid-cols-2 gap-4">
          {statsGrid.map((stat, i) => (
            <div key={i} className="bg-white/80 backdrop-blur-sm p-5 rounded-3xl shadow-sm border border-pink-50 text-center">
              <p className="text-[10px] uppercase tracking-widest text-slate-400 font-bold mb-1">{stat.label}</p>
              <p className={`text-3xl font-bold tabular-nums ${stat.color}`}>
                {formatValue(stat.value)}
              </p>
              <p className="text-[9px] uppercase font-bold text-slate-300 tracking-tighter mt-1">{viewUnit}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-sm border border-pink-50 overflow-hidden min-h-[300px] flex flex-col">
          <div className="flex border-b border-pink-50">
            {(['daily', 'weekly', 'monthly', 'total'] as const).map(t => (
              <button 
                key={t}
                onClick={() => setLbType(t)}
                className={`flex-1 py-3 text-[9px] font-bold uppercase tracking-tighter ${lbType === t ? 'text-pink-600 border-b-2 border-pink-500' : 'text-slate-400'}`}
              >
                {t}
              </button>
            ))}
          </div>
          
          <div className="flex-1 p-2">
            {sortedData.map((entry, i) => (
              <div 
                key={i} 
                className="flex items-center justify-between p-4 rounded-2xl bg-pink-100 border border-pink-200 shadow-sm transition-all"
              >
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-pink-500 text-white flex items-center justify-center text-xs font-bold shadow-inner">1</span>
                  <span className="text-sm font-bold text-pink-700">
                    {entry.name} (You)
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-black text-pink-600 tabular-nums">
                    {formatValue(entry.count)}
                  </span>
                  <span className="block text-[8px] text-pink-400 font-bold uppercase tracking-tighter">
                    {viewUnit}
                  </span>
                </div>
              </div>
            ))}

            <div className="mt-8 px-6 py-10 text-center">
              <div className="mb-4 inline-flex items-center justify-center w-12 h-12 bg-slate-50 rounded-full text-slate-300">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h4 className="text-slate-800 text-sm font-bold mb-1">Waiting for Devotees</h4>
              <p className="text-slate-400 text-[10px] leading-relaxed max-w-[200px] mx-auto uppercase tracking-wider font-semibold">
                Leaderboard shows local data only. Connect with others to share your journey!
              </p>
            </div>
          </div>
          
          <div className="p-3 bg-pink-50/30 text-center border-t border-pink-50">
             <p className="text-[9px] text-pink-300 uppercase font-bold tracking-widest">
               Displaying real personal progress in {viewUnit}
             </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
