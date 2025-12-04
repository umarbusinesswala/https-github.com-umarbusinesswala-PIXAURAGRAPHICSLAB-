import React from 'react';
import { AppMode } from '../types';

interface NavbarProps {
  setMode: (mode: AppMode) => void;
  currentMode: AppMode;
  isLoggedIn: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ setMode, currentMode, isLoggedIn }) => {
  return (
    <nav className="w-full bg-black/50 backdrop-blur-md border-b border-white/10 px-6 py-4 flex justify-between items-center sticky top-0 z-50">
      <div 
        className="flex items-center gap-3 cursor-pointer group"
        onClick={() => setMode(AppMode.HOME)}
      >
        <div className="w-10 h-10 bg-lime-500 rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(132,204,22,0.4)] group-hover:shadow-[0_0_25px_rgba(132,204,22,0.6)] transition-all">
            <span className="text-black font-bold text-xl">PX</span>
        </div>
        <h1 className="text-xl md:text-2xl font-bold text-white tracking-wide">
          PIXAURA <span className="text-lime-400">GRAPHICS</span> LAB
        </h1>
      </div>

      {isLoggedIn && (
        <div className="hidden md:flex gap-8">
          <button 
              onClick={() => setMode(AppMode.HOME)}
              className={`text-sm font-medium transition-all ${currentMode === AppMode.HOME ? 'text-lime-400 drop-shadow-[0_0_5px_rgba(132,204,22,0.5)]' : 'text-slate-400 hover:text-white'}`}
          >
            Studio
          </button>
          <button 
            onClick={() => setMode(AppMode.HOME)}
            className="text-sm font-medium text-slate-400 hover:text-white transition-colors flex items-center gap-2"
          >
            Templates <span className="text-[10px] bg-lime-500/20 text-lime-400 px-1 rounded border border-lime-500/30 shadow-[0_0_10px_rgba(132,204,22,0.2)]">AI LIBRARY</span>
          </button>
          <button className="text-sm font-medium text-slate-400 hover:text-white transition-colors cursor-not-allowed">
            Projects
          </button>
        </div>
      )}

      <div className="flex items-center gap-4">
        {isLoggedIn ? (
           <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-lime-400 to-emerald-500 p-[2px]">
             <div className="w-full h-full rounded-full bg-black flex items-center justify-center text-xs font-bold text-lime-400">
               U
             </div>
           </div>
        ) : (
          <div className="hidden sm:block px-3 py-1 rounded-full border border-lime-500/30 bg-lime-500/5 text-lime-400 text-xs font-mono tracking-wider shadow-[0_0_10px_rgba(132,204,22,0.1)]">
            AI POWERED
          </div>
        )}
      </div>
    </nav>
  );
};