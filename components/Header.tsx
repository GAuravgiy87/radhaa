
import React from 'react';

interface HeaderProps {
  onReset: () => void;
  isSoundEnabled: boolean;
  onToggleSound: () => void;
}

const Header: React.FC<HeaderProps> = ({ onReset, isSoundEnabled, onToggleSound }) => {
  return (
    <header className="w-full max-w-2xl mx-auto px-6 py-4 flex items-center justify-between mt-2 z-30">
      <div className="flex flex-col">
        <h1 className="text-2xl font-bold text-pink-600 spiritual-font">Radhe Radhe</h1>
        <p className="text-[10px] text-slate-400 font-semibold tracking-widest uppercase">Mala Counter</p>
      </div>
      
      <div className="flex items-center gap-4">
        <button 
          onClick={onToggleSound}
          className={`p-2 transition-colors rounded-full ${isSoundEnabled ? 'text-pink-500 bg-pink-50' : 'text-slate-400 bg-slate-50'}`}
          title={isSoundEnabled ? "Mute Sound" : "Unmute Sound"}
        >
          {isSoundEnabled ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.978 5.978 0 0115 10a5.978 5.978 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.979 3.979 0 0013 10a3.979 3.979 0 00-1.172-2.828 1 1 0 010-1.415z" clipRule="evenodd" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM12.293 7.293a1 1 0 011.414 0L15 8.586l1.293-1.293a1 1 0 111.414 1.414L16.414 10l1.293 1.293a1 1 0 01-1.414 1.414L15 11.414l-1.293 1.293a1 1 0 01-1.414-1.414L13.586 10l-1.293-1.293a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          )}
        </button>

        <button 
          onClick={() => {
            if (confirm("Reset all counts? This will clear your progress.")) {
              onReset();
            }
          }}
          className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
          title="Reset Progress"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>
    </header>
  );
};

export default React.memo(Header);
