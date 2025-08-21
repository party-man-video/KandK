import React, { useState } from 'react';
import { AppPhase, WindowInstance } from '../types';

interface FooterProps {
  windows: WindowInstance[];
  onAddWindow: (phase: AppPhase) => void;
  onRestoreWindow: (id: number) => void;
  onBringToFront: (id: number) => void;
}

const Footer: React.FC<FooterProps> = ({ windows, onAddWindow, onRestoreWindow }) => {
  const [isPortfolioOpen, setIsPortfolioOpen] = useState(false);
  const minimizedWindows = windows.filter(w => w.isMinimized);

  const handleLinkClick = (url: string) => {
      window.open(url, '_blank');
  };

  return (
    <footer className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[99999]">
        <div 
            className="flex items-end bg-white/30 backdrop-blur-xl border border-white/40 rounded-2xl p-2 shadow-lg space-x-4"
        >
        <nav>
          <ul className="flex justify-center items-end space-x-2">
            <li onClick={() => onAddWindow(AppPhase.LANDING)} className="group relative flex flex-col items-center cursor-pointer transition-transform duration-200 hover:scale-125 hover:-translate-y-2">
                <span className="absolute bottom-full mb-2 hidden group-hover:block bg-gray-800 text-white text-xs rounded py-1 px-2">Explore</span>
                <div className="w-14 h-14 bg-gray-200 rounded-xl flex items-center justify-center text-3xl shadow-md">🗺️</div>
            </li>
            <li onClick={() => onAddWindow(AppPhase.ABOUT)} className="group relative flex flex-col items-center cursor-pointer transition-transform duration-200 hover:scale-125 hover:-translate-y-2">
                <span className="absolute bottom-full mb-2 hidden group-hover:block bg-gray-800 text-white text-xs rounded py-1 px-2">About Us</span>
                <div className="w-14 h-14 bg-gray-200 rounded-xl flex items-center justify-center text-3xl shadow-md">📷</div>
            </li>
            <li onClick={() => onAddWindow(AppPhase.AI_PLANNER)} className="group relative flex flex-col items-center cursor-pointer transition-transform duration-200 hover:scale-125 hover:-translate-y-2">
                <span className="absolute bottom-full mb-2 hidden group-hover:block bg-gray-800 text-white text-xs rounded py-1 px-2">Planner</span>
                <div className="w-14 h-14 bg-gray-200 rounded-xl flex items-center justify-center text-3xl shadow-md">✨</div>
            </li>
            <div onMouseEnter={() => setIsPortfolioOpen(true)} onMouseLeave={() => setIsPortfolioOpen(false)} className="relative">
                <li className="group relative flex flex-col items-center cursor-pointer transition-transform duration-200 hover:scale-125 hover:-translate-y-2">
                    <span className="absolute bottom-full mb-2 hidden group-hover:block bg-gray-800 text-white text-xs rounded py-1 px-2">Portfolio</span>
                    <div className="w-14 h-14 bg-gray-200 rounded-xl flex items-center justify-center text-3xl shadow-md">🖼️</div>
                </li>
                 {isPortfolioOpen && (
                    <div className="absolute bottom-full mb-2 w-48 bg-white/70 backdrop-blur-xl rounded-lg shadow-lg p-2 animate-fade-in-fast cursor-pointer">
                        <ul className="text-sm text-gray-800 font-medium">
                            <li onClick={() => handleLinkClick("https://www.kendraandkendra.co/gallery/engagements")} className="p-2 hover:bg-black/10 rounded-md">Engagements</li>
                            <li onClick={() => handleLinkClick("https://www.kendraandkendra.co/gallery/weddings")} className="p-2 hover:bg-black/10 rounded-md">Weddings</li>
                            <li onClick={() => handleLinkClick("https://www.kendraandkendra.co/gallery/everything-else")} className="p-2 hover:bg-black/10 rounded-md">Everything Else</li>
                        </ul>
                    </div>
                )}
            </div>
            <li onClick={() => onAddWindow(AppPhase.SERVICES)} className="group relative flex flex-col items-center cursor-pointer transition-transform duration-200 hover:scale-125 hover:-translate-y-2">
                <span className="absolute bottom-full mb-2 hidden group-hover:block bg-gray-800 text-white text-xs rounded py-1 px-2">Services</span>
                <div className="w-14 h-14 bg-gray-200 rounded-xl flex items-center justify-center text-3xl shadow-md">💼</div>
            </li>
             <li onClick={() => handleLinkClick("https://www.kendraandkendra.co/contact")} className="group relative flex flex-col items-center cursor-pointer transition-transform duration-200 hover:scale-125 hover:-translate-y-2">
                <span className="absolute bottom-full mb-2 hidden group-hover:block bg-gray-800 text-white text-xs rounded py-1 px-2">Contact</span>
                <div className="w-14 h-14 bg-gray-200 rounded-xl flex items-center justify-center text-3xl shadow-md">💌</div>
            </li>
          </ul>
        </nav>
        {minimizedWindows.length > 0 && <div className="border-l border-white/50 h-10 self-center"></div>}
        <div className="flex items-end space-x-3 pr-2">
            {minimizedWindows.map(win => (
                <div key={win.id} className="minimized-item" onClick={() => onRestoreWindow(win.id)}>
                    <div className="w-10 h-10 bg-gray-200 rounded-lg flex items-center justify-center text-xl shadow-md text-gray-700">
                        {win.phase === AppPhase.AI_PLANNER && '✨'}
                        {win.phase === AppPhase.ABOUT && '📷'}
                        {win.phase === AppPhase.SERVICES && '💼'}
                        {(win.phase === AppPhase.LANDING || win.phase === AppPhase.RESULTS || win.phase === AppPhase.LOADING) && '🗺️'}
                    </div>
                </div>
            ))}
        </div>
      </div>
    </footer>
  );
};

export default Footer;