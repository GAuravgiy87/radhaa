
import React from 'react';

interface MalaStatsProps {
  totalMalas: number;
  overallTotal: number;
}

const MalaStats: React.FC<MalaStatsProps> = ({ totalMalas, overallTotal }) => {
  return (
    <div className="fixed bottom-0 left-0 w-full bg-white/80 backdrop-blur-md border-t border-pink-100 p-5 flex justify-around items-center shadow-lg rounded-t-3xl md:rounded-none z-20">
      <div className="flex flex-col items-center">
        <span className="text-2xl md:text-3xl font-bold text-pink-600 tabular-nums">
          {totalMalas}
        </span>
        <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">
          Total Malas
        </span>
      </div>
      
      <div className="h-10 w-px bg-pink-100" />
      
      <div className="flex flex-col items-center">
        <span className="text-2xl md:text-3xl font-bold text-slate-700 tabular-nums">
          {overallTotal}
        </span>
        <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">
          Total Chants
        </span>
      </div>
      
      <div className="h-10 w-px bg-pink-100 hidden sm:block" />

      <div className="flex flex-col items-center hidden sm:flex">
        <div className="bg-pink-500 text-white px-3 py-1 rounded-full text-[10px] font-bold animate-pulse-soft">
          DEVOTION
        </div>
      </div>
    </div>
  );
};

export default React.memo(MalaStats);
