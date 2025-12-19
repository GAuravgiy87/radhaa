import React, { useMemo } from 'react';
import { MALA_SIZE } from '../constants';

interface CounterDisplayProps {
  currentCount: number;
  onIncrement: () => void;
}

const CounterDisplay: React.FC<CounterDisplayProps> = ({ currentCount, onIncrement }) => {
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const progress = (currentCount / MALA_SIZE);
  const offset = circumference * (1 - progress);

  const handlePointerDown = (e: React.PointerEvent) => {
    // Immediate call
    onIncrement();
    
    // Haptic feedback
    if (window.navigator.vibrate) {
      window.navigator.vibrate(10);
    }
  };

  // We memoize the non-changing parts of the SVG to prevent re-parsing
  const backgroundCircle = useMemo(() => (
    <circle
      cx="50%"
      cy="50%"
      r={`${radius}%`}
      stroke="currentColor"
      strokeWidth="8"
      fill="transparent"
      className="text-pink-100/40"
    />
  ), []);

  return (
    <div className="flex flex-col items-center justify-center p-4 md:p-8 select-none" style={{ contain: 'layout' }}>
      <div className="relative w-72 h-72 md:w-96 md:h-96 flex items-center justify-center pointer-events-none">
        {/* Progress Ring */}
        <svg 
          className="absolute w-full h-full transform -rotate-90 pointer-events-none"
          style={{ transform: 'rotate(-90deg) translate3d(0,0,0)' }}
        >
          {backgroundCircle}
          <circle
            cx="50%"
            cy="50%"
            r={`${radius}%`}
            stroke="currentColor"
            strokeWidth="10"
            fill="transparent"
            strokeDasharray={`${circumference}%`}
            strokeDashoffset={`${offset}%`}
            strokeLinecap="round"
            className="text-pink-500"
            style={{ 
              transition: 'stroke-dashoffset 0.1s linear',
              willChange: 'stroke-dashoffset'
            }}
          />
        </svg>

        {/* Tapping Core - High speed optimization */}
        <div
          onPointerDown={handlePointerDown}
          className="relative z-10 w-64 h-64 md:w-80 md:h-80 bg-white rounded-full shadow-2xl flex flex-col items-center justify-center tap-target overflow-hidden cursor-pointer pointer-events-auto active:bg-pink-50/30 transition-colors duration-75"
        >
          <div className="flex flex-col items-center pointer-events-none">
            <span className="text-6xl md:text-8xl font-bold radha-gradient spiritual-font select-none leading-none mb-1">
              राधा
            </span>
            <span className="text-pink-400 font-semibold tracking-widest uppercase text-xs md:text-sm select-none opacity-80">
              RADHA
            </span>
            
            <div className="mt-6 flex flex-col items-center">
               <span className="text-5xl md:text-6xl font-light text-slate-800 tabular-nums leading-none">
                {currentCount}
              </span>
              <div className="mt-2 h-0.5 w-12 bg-pink-100 rounded-full" />
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-2">
                BEAD {currentCount}/{MALA_SIZE}
              </span>
            </div>
          </div>
        </div>
      </div>
      
      <p className="mt-8 text-pink-300 text-[10px] font-bold uppercase tracking-[0.3em] animate-pulse pointer-events-none">
        Constant Chanting is Peace
      </p>
    </div>
  );
};

export default React.memo(CounterDisplay);