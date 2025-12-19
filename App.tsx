
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import Header from './components/Header';
import CounterDisplay from './components/CounterDisplay';
import MalaStats from './components/MalaStats';
import InspirationCard from './components/InspirationCard';
import Dashboard from './components/Dashboard';
import TodoList from './components/TodoList';
import { JaapState, SadhanaTask } from './types';
import { MALA_SIZE, STORAGE_KEY } from './constants';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'chant' | 'dashboard' | 'sadhana'>('chant');
  const [state, setState] = useState<JaapState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const now = new Date();
        const last = new Date(parsed.stats?.lastUpdated || 0);
        
        const isNewDay = now.toDateString() !== last.toDateString();
        const isNewMonth = now.getMonth() !== last.getMonth() || now.getFullYear() !== last.getFullYear();
        
        const getWeekNumber = (d: Date) => {
          const date = new Date(d.getTime());
          date.setHours(0, 0, 0, 0);
          date.setDate(date.getDate() + 3 - (date.getDay() + 6) % 7);
          const week1 = new Date(date.getFullYear(), 0, 4);
          return 1 + Math.round(((date.getTime() - week1.getTime()) / 86400000 - 3 + (week1.getDay() + 6) % 7) / 7);
        };
        const isNewWeek = getWeekNumber(now) !== getWeekNumber(last);

        return {
          ...parsed,
          stats: {
            daily: isNewDay ? 0 : (parsed.stats?.daily || 0),
            weekly: isNewWeek ? 0 : (parsed.stats?.weekly || 0),
            monthly: isNewMonth ? 0 : (parsed.stats?.monthly || 0),
            lastUpdated: now.toISOString()
          },
          userName: parsed.userName || '',
          tasks: parsed.tasks || []
        };
      } catch (e) {
        console.error("Failed to parse saved state", e);
      }
    }
    return {
      currentMalaCount: 0,
      totalMalas: 0,
      overallTotal: 0,
      stats: { daily: 0, weekly: 0, monthly: 0, lastUpdated: new Date().toISOString() },
      userName: '',
      tasks: []
    };
  });

  const [showMalaAnimation, setShowMalaAnimation] = useState(false);
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const [showProfileModal, setShowProfileModal] = useState(!state.userName);
  const [nameInput, setNameInput] = useState(state.userName);
  const saveTimeoutRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  const ensureAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      audioContextRef.current = new AudioContextClass();
    }
    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }
    return audioContextRef.current;
  }, []);

  const playMelodiousChime = useCallback(() => {
    if (!isSoundEnabled) return;
    const ctx = ensureAudioContext();
    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(440, now);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(880, now);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.2, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.8);
    osc2.stop(now + 0.8);
  }, [isSoundEnabled, ensureAudioContext]);

  const persistState = useCallback((latestState: JaapState) => {
    if (saveTimeoutRef.current) window.clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = window.setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(latestState));
    }, 500);
  }, []);

  const handleIncrement = useCallback(() => {
    try { playMelodiousChime(); } catch (e) {}
    setState(prev => {
      const nextCount = prev.currentMalaCount + 1;
      const isMalaComplete = nextCount >= MALA_SIZE;
      const newState: JaapState = {
        ...prev,
        currentMalaCount: isMalaComplete ? 0 : nextCount,
        totalMalas: isMalaComplete ? prev.totalMalas + 1 : prev.totalMalas,
        overallTotal: prev.overallTotal + 1,
        stats: {
          daily: prev.stats.daily + 1,
          weekly: prev.stats.weekly + 1,
          monthly: prev.stats.monthly + 1,
          lastUpdated: new Date().toISOString()
        }
      };
      if (isMalaComplete) {
        setShowMalaAnimation(true);
        setTimeout(() => setShowMalaAnimation(false), 3500);
      }
      persistState(newState);
      return newState;
    });
  }, [persistState, playMelodiousChime]);

  const updateTasks = (newTasks: SadhanaTask[]) => {
    setState(prev => {
      const newState = { ...prev, tasks: newTasks };
      persistState(newState);
      return newState;
    });
  };

  const saveName = () => {
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    setState(prev => {
      const newState = { ...prev, userName: trimmed };
      persistState(newState);
      return newState;
    });
    setShowProfileModal(false);
  };

  useEffect(() => {
    const unlock = () => { ensureAudioContext(); };
    window.addEventListener('pointerdown', unlock);
    return () => window.removeEventListener('pointerdown', unlock);
  }, [ensureAudioContext]);

  return (
    <div className="relative min-h-screen pb-36 overflow-x-hidden flex flex-col items-center transform-gpu">
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-pink-100/50 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-rose-100/50 rounded-full blur-3xl pointer-events-none" />

      <Header 
        onReset={() => {
          const fresh = { ...state, currentMalaCount: 0, totalMalas: 0, overallTotal: 0, stats: { daily: 0, weekly: 0, monthly: 0, lastUpdated: new Date().toISOString() } };
          setState(fresh);
          persistState(fresh);
        }} 
        isSoundEnabled={isSoundEnabled} 
        onToggleSound={() => setIsSoundEnabled(!isSoundEnabled)} 
      />

      <div className="w-full flex justify-center py-2">
        <button 
          onClick={() => { setNameInput(state.userName); setShowProfileModal(true); }}
          className="text-[10px] font-bold text-pink-400 bg-white/40 px-3 py-1 rounded-full border border-pink-50 uppercase tracking-widest hover:bg-white/60 transition-colors"
        >
          {state.userName || 'Identify Yourself'}
        </button>
      </div>
      
      <main className="flex-1 w-full max-w-4xl px-4 flex flex-col items-center">
        {activeTab === 'chant' && (
          <div className="flex flex-col items-center w-full animate-in zoom-in duration-300">
            <CounterDisplay currentCount={state.currentMalaCount} onIncrement={handleIncrement} />
            <InspirationCard />
          </div>
        )}
        
        {activeTab === 'dashboard' && <Dashboard state={state} />}
        
        {activeTab === 'sadhana' && <TodoList tasks={state.tasks} onUpdate={updateTasks} />}
      </main>

      <nav className="fixed bottom-20 left-1/2 -translate-x-1/2 w-[90%] max-w-md bg-white/80 backdrop-blur-xl border border-pink-100 p-2 rounded-2xl shadow-2xl z-40 flex gap-2">
        {(['chant', 'dashboard', 'sadhana'] as const).map(tab => (
          <button 
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-3 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all ${activeTab === tab ? 'bg-pink-500 text-white shadow-lg shadow-pink-200' : 'text-slate-400 hover:bg-pink-50'}`}
          >
            {tab === 'chant' ? 'Chant' : tab === 'dashboard' ? 'Stats' : 'Sadhana'}
          </button>
        ))}
      </nav>

      <MalaStats totalMalas={state.totalMalas} overallTotal={state.overallTotal} />

      {showProfileModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-white/90 backdrop-blur-xl animate-in fade-in">
          <div className="bg-white rounded-[2.5rem] p-10 w-full max-w-sm shadow-[0_35px_60px_-15px_rgba(244,63,94,0.3)] border border-pink-50 flex flex-col items-center text-center">
            <div className="w-20 h-20 bg-pink-50 rounded-full flex items-center justify-center mb-6">
              <span className="text-4xl radha-gradient spiritual-font">रा</span>
            </div>
            <h3 className="text-2xl font-black text-slate-800 mb-2">Welcome, Devotee</h3>
            <p className="text-slate-400 text-xs mb-8 uppercase tracking-[0.2em] font-bold">Please enter your name</p>
            
            <input 
              autoFocus
              value={nameInput}
              onChange={e => setNameInput(e.target.value)}
              onKeyPress={e => e.key === 'Enter' && saveName()}
              className="w-full px-6 py-4 rounded-3xl bg-pink-50/50 border-2 border-pink-100 text-xl text-center mb-8 outline-none focus:border-pink-300 transition-all placeholder:text-pink-100"
              placeholder="Your Name..."
            />
            
            <button 
              onClick={saveName} 
              disabled={!nameInput.trim()}
              className={`w-full py-5 rounded-3xl font-black text-sm uppercase tracking-widest transition-all ${nameInput.trim() ? 'bg-pink-500 text-white shadow-xl shadow-pink-200 active:scale-95' : 'bg-slate-100 text-slate-300 cursor-not-allowed'}`}
            >
              Start My Journey
            </button>
            
            {state.userName && (
              <button 
                onClick={() => setShowProfileModal(false)} 
                className="mt-4 text-[10px] text-slate-400 font-bold uppercase tracking-widest"
              >
                Keep Current Name
              </button>
            )}
          </div>
        </div>
      )}

      {showMalaAnimation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/60 backdrop-blur-md pointer-events-none transition-all duration-500 animate-in fade-in">
          <div className="flex flex-col items-center">
            <h2 className="text-[10rem] md:text-[15rem] radha-gradient spiritual-font animate-bounce drop-shadow-2xl">राधा</h2>
            <div className="mt-[-2rem] bg-pink-500 text-white px-8 py-2 rounded-full font-bold tracking-[0.4em] uppercase text-sm shadow-xl animate-pulse">Mala Complete</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
