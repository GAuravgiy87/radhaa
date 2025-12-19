
import React, { useState, useEffect } from 'react';
import { SpiritualQuote } from '../types';
import { fetchSpiritualInspiration } from '../services/geminiService';
import { DEFAULT_QUOTE } from '../constants';

const DEVOTIONAL_PHRASES = [
  "राधे राधे गोविंदा, गोपाल तेरा नाम।",
  "राधा मेरी स्वामिनी, मैं राधे का दास।",
  "वृंदावन सो वन नहीं, नन्दगाँव सो गाँव।",
  "राधा नाम की महिमा न्यारी, लागे मोहे सबसे प्यारी।",
  "जहाँ राधा वहाँ माधव, जहाँ प्रेम वहाँ भक्ति।",
  "राधा नाम जपो रे भाई, भवसागर से मुक्ति पाई।",
  "श्री राधा रानी की जय, बरसाने वाली की जय!"
];

const InspirationCard: React.FC = () => {
  const [quote, setQuote] = useState<SpiritualQuote>(DEFAULT_QUOTE);
  const [loading, setLoading] = useState(false);
  const [phraseIndex, setPhraseIndex] = useState(0);

  const getNewInspiration = async () => {
    setLoading(true);
    const newQuote = await fetchSpiritualInspiration();
    setQuote(newQuote);
    setLoading(false);
  };

  useEffect(() => {
    getNewInspiration();
    
    // Rotate sub-phrases every 4 seconds
    const interval = setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % DEVOTIONAL_PHRASES.length);
    }, 4000);
    
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full max-w-sm mx-auto p-5 bg-white/40 rounded-3xl border border-white/50 backdrop-blur-sm shadow-sm mt-2 text-center transition-all duration-500">
      <div className="mb-2 text-pink-200">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mx-auto fill-current" viewBox="0 0 24 24">
            <path d="M14.017 21L14.017 18C14.017 16.8954 14.9124 16 16.017 16H19.017C19.5693 16 20.017 15.5523 20.017 15V9C20.017 8.44772 19.5693 8 19.017 8H16.017C14.9124 8 14.017 7.10457 14.017 6V5C14.017 3.89543 14.9124 3 16.017 3H19.017C21.2261 3 23.017 4.79086 23.017 7V15C23.017 17.2091 21.2261 19 19.017 19H16.017V21H14.017ZM1 21L1 18C1 16.8954 1.89543 16 3 16H6C6.55228 16 7 15.5523 7 15V9C7 8.44772 6.55228 8 6 8H3C1.89543 8 1 7.10457 1 6V5C1 3.89543 1.89543 3 3 3H6C8.20914 3 10 4.79086 10 7V15C10 17.2091 8.20914 19 6 19H3V21H1Z" />
        </svg>
      </div>
      
      {loading ? (
        <div className="h-10 flex items-center justify-center">
          <div className="animate-pulse h-2 w-24 bg-pink-200 rounded"></div>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-slate-600 italic text-sm font-medium leading-relaxed px-4">"{quote.text}"</p>
          
          <div className="pt-2 border-t border-pink-50/50">
            <p className="text-pink-500 font-bold text-[11px] spiritual-font tracking-wide animate-in fade-in slide-in-from-bottom-1 duration-700">
              {DEVOTIONAL_PHRASES[phraseIndex]}
            </p>
          </div>

          <button 
            onClick={getNewInspiration}
            className="mt-1 text-[9px] text-pink-400 font-bold uppercase tracking-widest hover:text-pink-600 transition-colors"
          >
            Refresh Wisdom
          </button>
        </div>
      )}
    </div>
  );
};

export default React.memo(InspirationCard);
