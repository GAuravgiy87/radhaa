import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleGenAI } from "@google/genai";

// --- Configuration & Constants ---
const MALA_SIZE = 108;
const STORAGE_KEY = 'radha_jaap_v5_all_in_one';
const DEVOTIONAL_PHRASES = [
  "राधे राधे गोविंदा, गोपाल तेरा नाम।",
  "राधा मेरी स्वामिनी, मैं राधे का दास।",
  "राधा नाम की महिमा न्यारी, लागे मोहे सबसे प्यारी।",
  "जहाँ राधा वहाँ माधव, जहाँ प्रेम वहाँ भक्ति।",
  "राधा नाम जपो रे भाई, भवसागर से मुक्ति पाई।"
];

// --- Types & Interfaces ---
interface SadhanaTask {
  id: string;
  text: string;
  completed: boolean;
}

interface JaapState {
  currentMalaCount: number;
  totalMalas: number;
  overallTotal: number;
  userName: string;
  tasks: SadhanaTask[];
  stats: {
    daily: number;
    weekly: number;
    monthly: number;
    lastUpdated: string;
  };
}

// --- Gemini Service ---
const fetchInspiration = async (): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Write a short, beautiful, and heart-touching spiritual quote (under 15 words) about the power of chanting Radha's name.",
      config: { temperature: 0.9 }
    });
    return response.text?.trim() || "Radha's name is the essence of all divine love.";
  } catch (e) {
    return "The simplest path to the divine is through the name of Radha.";
  }
};

// --- App Component ---
const App = () => {
  // --- State Initialization ---
  const [activeTab, setActiveTab] = useState<'chant' | 'dashboard' | 'sadhana'>('chant');
  const [viewUnit, setViewUnit] = useState<'chants' | 'malas'>('chants');
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const [showMalaAnimation, setShowMalaAnimation] = useState(false);
  const [quote, setQuote] = useState("Radha's name is the heart of devotion.");
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [showNameModal, setShowNameModal] = useState(false);
  const [nameInput, setNameInput] = useState('');

  const [state, setState] = useState<JaapState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    const now = new Date();
    const defaultState: JaapState = {
      currentMalaCount: 0,
      totalMalas: 0,
      overallTotal: 0,
      userName: '',
      tasks: [],
      stats: { daily: 0, weekly: 0, monthly: 0, lastUpdated: now.toISOString() }
    };
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const last = new Date(parsed.stats?.lastUpdated || 0);
        const isNewDay = now.toDateString() !== last.toDateString();
        return {
          ...parsed,
          stats: {
            ...parsed.stats,
            daily: isNewDay ? 0 : (parsed.stats?.daily || 0),
            lastUpdated: now.toISOString()
          }
        };
      } catch (e) { return defaultState; }
    }
    return defaultState;
  });

  // --- Audio Engine ---
  const audioCtx = useRef<AudioContext | null>(null);
  const playTapSound = useCallback(() => {
    if (!isSoundEnabled) return;
    if (!audioCtx.current) audioCtx.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    const ctx = audioCtx.current;
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, ctx.currentTime);
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.1, ctx.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 0.3);
  }, [isSoundEnabled]);

  // --- Effects ---
  useEffect(() => {
    if (!state.userName) setShowNameModal(true);
    fetchInspiration().then(setQuote);
    const interval = setInterval(() => setPhraseIndex(i => (i + 1) % DEVOTIONAL_PHRASES.length), 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  // --- Handlers ---
  const handleChant = useCallback(() => {
    playTapSound();
    if (window.navigator.vibrate) window.navigator.vibrate(15);
    setState(prev => {
      const nextCount = prev.currentMalaCount + 1;
      const complete = nextCount >= MALA_SIZE;
      if (complete) {
        setShowMalaAnimation(true);
        setTimeout(() => setShowMalaAnimation(false), 3000);
      }
      return {
        ...prev,
        currentMalaCount: complete ? 0 : nextCount,
        totalMalas: complete ? prev.totalMalas + 1 : prev.totalMalas,
        overallTotal: prev.overallTotal + 1,
        stats: {
          ...prev.stats,
          daily: prev.stats.daily + 1,
          weekly: prev.stats.weekly + 1,
          monthly: prev.stats.monthly + 1,
          lastUpdated: new Date().toISOString()
        }
      };
    });
  }, [playTapSound]);

  const progressOffset = (2 * Math.PI * 45) * (1 - state.currentMalaCount / MALA_SIZE);

  return (
    <div className="flex flex-col items-center min-h-screen relative pb-40">
      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[40%] bg-pink-100/40 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[40%] bg-rose-100/40 rounded-full blur-[100px]" />
      </div>

      {/* Header */}
      <header className="w-full max-w-2xl px-6 py-8 flex items-center justify-between z-10">
        <div>
          <h1 className="text-3xl font-bold text-pink-600 spiritual-font">Shri Radha Jaap</h1>
          <button 
            onClick={() => { setNameInput(state.userName); setShowNameModal(true); }}
            className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1"
          >
            {state.userName || 'Identify Yourself'} • Change
          </button>
        </div>
        <div className="flex gap-4">
          <button onClick={() => setIsSoundEnabled(!isSoundEnabled)} className={`p-2 rounded-full ${isSoundEnabled ? 'bg-pink-50 text-pink-500' : 'bg-slate-50 text-slate-400'}`}>
            {isSoundEnabled ? <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217z" /></svg> : <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM12.293 7.293a1 1 0 011.414 0L15 8.586l1.293-1.293a1 1 0 111.414 1.414L16.414 10l1.293 1.293a1 1 0 01-1.414 1.414L15 11.414l-1.293 1.293a1 1 0 01-1.414-1.414L13.586 10l-1.293-1.293a1 1 0 010-1.414z" /></svg>}
          </button>
          <button onClick={() => confirm("Reset progress?") && setState(s => ({...s, currentMalaCount: 0, totalMalas: 0, overallTotal: 0}))} className="p-2 text-slate-300 hover:text-rose-500 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-4xl px-4 z-10">
        {activeTab === 'chant' && (
          <div className="flex flex-col items-center py-10 animate-in zoom-in duration-300">
            <div className="relative w-80 h-80 md:w-96 md:h-96 flex items-center justify-center">
              <svg className="absolute w-full h-full transform -rotate-90">
                <circle cx="50%" cy="50%" r="45%" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-pink-100/40" />
                <circle cx="50%" cy="50%" r="45%" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="283%" strokeDashoffset={`${progressOffset}%`} strokeLinecap="round" className="text-pink-500 transition-all duration-100" />
              </svg>
              <div onClick={handleChant} className="relative z-10 w-64 h-64 md:w-80 md:h-80 bg-white rounded-full shadow-2xl flex flex-col items-center justify-center tap-target active:bg-pink-50 cursor-pointer">
                <h2 className="text-8xl md:text-9xl font-bold radha-gradient spiritual-font leading-none animate-floating">राधा</h2>
                <div className="mt-8 flex flex-col items-center">
                  <span className="text-6xl font-light text-slate-800 tabular-nums">{state.currentMalaCount}</span>
                  <span className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mt-2">Bead {state.currentMalaCount}/{MALA_SIZE}</span>
                </div>
              </div>
            </div>
            
            <div className="mt-12 w-full max-w-sm p-8 bg-white/40 rounded-[3rem] border border-white/50 backdrop-blur-md shadow-sm text-center">
              <p className="text-slate-600 italic text-sm font-medium leading-relaxed">"{quote}"</p>
              <div className="mt-4 pt-4 border-t border-pink-100">
                <p className="text-pink-500 font-bold text-xs spiritual-font tracking-wide">{DEVOTIONAL_PHRASES[phraseIndex]}</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div className="w-full max-w-2xl mx-auto space-y-4 animate-in fade-in slide-in-from-bottom-4">
            <div className="flex justify-center mb-6">
              <div className="bg-white/50 p-1 rounded-full border border-pink-100 flex gap-1">
                {['chants', 'malas'].map(u => (
                  <button key={u} onClick={() => setViewUnit(u as any)} className={`px-6 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all ${viewUnit === u ? 'bg-pink-500 text-white shadow-lg shadow-pink-200' : 'text-pink-300'}`}>
                    {u}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { l: 'Today', v: state.stats.daily, c: 'text-rose-500' },
                { l: 'This Week', v: state.stats.weekly, c: 'text-pink-600' },
                { l: 'This Month', v: state.stats.monthly, c: 'text-fuchsia-600' },
                { l: 'Overall', v: state.overallTotal, c: 'text-slate-800' }
              ].map((s, i) => (
                <div key={i} className="bg-white/80 backdrop-blur-sm p-8 rounded-[2.5rem] shadow-sm border border-pink-50 text-center">
                  <p className="text-[10px] uppercase tracking-widest text-slate-400 font-black mb-1">{s.l}</p>
                  <p className={`text-4xl font-black tabular-nums ${s.c}`}>{viewUnit === 'malas' ? (s.v / MALA_SIZE).toFixed(1) : s.v.toLocaleString()}</p>
                  <p className="text-[9px] uppercase font-bold text-slate-300 tracking-tighter mt-2">{viewUnit}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'sadhana' && (
          <div className="w-full max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4">
            <div className="bg-white/80 backdrop-blur-sm p-8 rounded-[3rem] shadow-sm border border-pink-50">
              <h3 className="text-xl font-bold text-pink-600 spiritual-font mb-6">Daily Spiritual Goals</h3>
              <div className="space-y-3">
                {state.tasks.map(t => (
                  <div key={t.id} className="flex items-center justify-between bg-white/50 p-4 rounded-2xl border border-pink-50">
                    <div className="flex items-center gap-4">
                      <button onClick={() => setState(s => ({...s, tasks: s.tasks.map(x => x.id === t.id ? {...x, completed: !x.completed} : x)}))} className={`w-6 h-6 rounded-lg border flex items-center justify-center transition-all ${t.completed ? 'bg-pink-500 border-pink-500 text-white' : 'border-pink-200'}`}>{t.completed && '✓'}</button>
                      <span className={`text-sm font-medium ${t.completed ? 'text-slate-300 line-through' : 'text-slate-600'}`}>{t.text}</span>
                    </div>
                    <button onClick={() => setState(s => ({...s, tasks: s.tasks.filter(x => x.id !== t.id)}))} className="text-rose-200 hover:text-rose-500">×</button>
                  </div>
                ))}
                <form onSubmit={e => { e.preventDefault(); const val = (e.target as any).input.value; if(!val) return; setState(s => ({...s, tasks: [...s.tasks, {id: Date.now().toString(), text: val, completed: false}]})); (e.target as any).input.value = ''; }} className="flex gap-2 mt-6">
                  <input name="input" placeholder="Add a goal..." className="flex-1 px-6 py-3 rounded-2xl bg-pink-50/50 border border-pink-100 text-sm focus:outline-none" />
                  <button type="submit" className="bg-pink-500 text-white px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest shadow-lg shadow-pink-100">Add</button>
                </form>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Nav & Footer */}
      <nav className="fixed bottom-24 left-1/2 -translate-x-1/2 w-[90%] max-w-md bg-white/90 backdrop-blur-2xl border border-pink-100 p-2 rounded-[2.5rem] shadow-2xl z-40 flex gap-2">
        {['chant', 'dashboard', 'sadhana'].map(t => (
          <button key={t} onClick={() => setActiveTab(t as any)} className={`flex-1 py-4 rounded-3xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === t ? 'bg-pink-500 text-white shadow-xl shadow-pink-200' : 'text-slate-400'}`}>
            {t}
          </button>
        ))}
      </nav>

      <div className="fixed bottom-0 left-0 w-full bg-white/80 backdrop-blur-xl border-t border-pink-100 p-6 flex justify-around items-center z-20 rounded-t-[3rem]">
        <div className="flex flex-col items-center">
          <span className="text-3xl font-black text-pink-600 tabular-nums">{state.totalMalas}</span>
          <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Malas Completed</span>
        </div>
        <div className="h-10 w-px bg-pink-100" />
        <div className="flex flex-col items-center">
          <span className="text-3xl font-black text-slate-700 tabular-nums">{state.overallTotal}</span>
          <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Total Chants</span>
        </div>
      </div>

      {/* Overlays */}
      {showMalaAnimation && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-white/70 backdrop-blur-xl animate-in fade-in">
          <div className="text-center">
            <h2 className="text-[15rem] radha-gradient spiritual-font animate-bounce drop-shadow-2xl">राधा</h2>
            <div className="bg-pink-500 text-white px-10 py-3 rounded-full font-black text-sm tracking-[0.5em] uppercase shadow-2xl animate-pulse mt-[-4rem]">Mala Complete</div>
          </div>
        </div>
      )}

      {showNameModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-white/95 backdrop-blur-3xl">
          <div className="bg-white rounded-[4rem] p-12 w-full max-w-sm shadow-2xl border border-pink-50 flex flex-col items-center text-center">
            <div className="w-24 h-24 bg-pink-50 rounded-full flex items-center justify-center mb-8 shadow-inner"><span className="text-5xl radha-gradient spiritual-font">रा</span></div>
            <h3 className="text-3xl font-black text-slate-800 mb-4">Identify Yourself</h3>
            <input autoFocus value={nameInput} onChange={e => setNameInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && nameInput && (setState(s => ({...s, userName: nameInput})), setShowNameModal(false))} className="w-full px-8 py-6 rounded-[2.5rem] bg-pink-50/50 border-2 border-pink-100 text-xl text-center mb-8 outline-none focus:border-pink-300" placeholder="Your Name..." />
            <button onClick={() => nameInput && (setState(s => ({...s, userName: nameInput})), setShowNameModal(false))} className="w-full py-6 rounded-[2.5rem] bg-pink-500 text-white font-black text-sm uppercase tracking-widest shadow-xl shadow-pink-200">Enter My Haven</button>
          </div>
        </div>
      )}
    </div>
  );
};

createRoot(document.getElementById('root')!).render(<App />);