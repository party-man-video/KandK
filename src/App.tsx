import React, { useState, useCallback, useEffect } from 'react';
import Footer from './components/Footer';
import WindowComponent from './components/Window';
import type { WindowInstance, PhotoLocation } from './types';
import { AppPhase } from './types';

let windowIdCounter = 0;
let windowZIndexCounter = 1;

const themes = [
    { name: 'Pink', bg: '#2b0f23', c1: '#ff69b4', c2: '#da70d6', c3: '#c71585', c4: '#ff1493', c5: '#db7093', c6: '#ff86c8' },
    { name: 'Green', bg: '#0f2b1a', c1: '#4caf50', c2: '#8bc34a', c3: '#388e3c', c4: '#aed581', c5: '#2e7d32', c6: '#9ccc65' },
    { name: 'Blue', bg: '#0f1a2b', c1: '#2196f3', c2: '#64b5f6', c3: '#1976d2', c4: '#90caf9', c5: '#0d47a1', c6: '#42a5f5' },
    { name: 'Red', bg: '#2b0f0f', c1: '#f44336', c2: '#ef5350', c3: '#d32f2f', c4: '#e57373', c5: '#b71c1c', c6: '#ff8a80' },
    { name: 'Purple', bg: '#1a0f2b', c1: '#9c27b0', c2: '#ba68c8', c3: '#7b1fa2', c4: '#ce93d8', c5: '#4a148c', c6: '#ab47bc' },
];

const App: React.FC = () => {
  const [windows, setWindows] = useState<WindowInstance[]>([]);
  const [themeIndex, setThemeIndex] = useState(0);

  useEffect(() => {
    const currentTheme = themes[themeIndex];
    const root = document.documentElement;
    root.style.setProperty('--lava-bg', currentTheme.bg);
    root.style.setProperty('--blob-color-1', currentTheme.c1);
    root.style.setProperty('--blob-color-2', currentTheme.c2);
    root.style.setProperty('--blob-color-3', currentTheme.c3);
    root.style.setProperty('--blob-color-4', currentTheme.c4);
    root.style.setProperty('--blob-color-5', currentTheme.c5);
    root.style.setProperty('--blob-color-6', currentTheme.c6);
  }, [themeIndex]);

  const handleLogoClick = () => {
    setThemeIndex(prevIndex => (prevIndex + 1) % themes.length);
  };

  const createWindow = useCallback((phase: AppPhase, options?: { title?: string, data?: any }): WindowInstance => {
    const id = windowIdCounter++;
    const randomX = Math.floor(Math.random() * (window.innerWidth - 600));
    const randomY = Math.floor(Math.random() * (window.innerHeight - 500));
    
    const getDefaultTitle = (p: AppPhase) => {
        switch (p) {
            case AppPhase.LANDING: return "Find Your Forever";
            case AppPhase.AI_PLANNER: return "Inspiration Studio";
            case AppPhase.ABOUT: return "About K & K";
            case AppPhase.SERVICES: return "Our Services";
            case AppPhase.STREET_VIEW: return "Street View";
            default: return "K & K";
        }
    }

    return {
      id,
      phase,
      title: options?.title || getDefaultTitle(phase),
      position: { x: Math.max(20, randomX), y: Math.max(20, randomY) },
      size: { width: 640, height: 480 },
      zIndex: windowZIndexCounter++,
      isMinimized: false,
      isMaximized: false,
      data: options?.data || null,
      error: null,
    };
  }, []);

  useEffect(() => {
    // Create the initial landing window on mount
    setWindows([createWindow(AppPhase.LANDING)]);
  }, [createWindow]);
  

  const addWindow = useCallback((phase: AppPhase, options?: { title?: string, data?: any }) => {
    setWindows(prev => [...prev, createWindow(phase, options)]);
  }, [createWindow]);

  const updateWindow = useCallback((id: number, updates: Partial<WindowInstance>) => {
    setWindows(prev => prev.map(w => w.id === id ? { ...w, ...updates } : w));
  }, []);

  const removeWindow = useCallback((id: number) => {
    setWindows(prev => prev.filter(w => w.id !== id));
  }, []);

  const bringToFront = useCallback((id: number) => {
    setWindows(prev => {
        const topZ = Math.max(...prev.map(w => w.zIndex));
        return prev.map(w => w.id === id ? { ...w, zIndex: topZ + 1 } : w);
    });
  }, []);

  const minimizeWindow = useCallback((id: number) => {
    updateWindow(id, { isMinimized: true });
  }, [updateWindow]);

  const maximizeWindow = useCallback((id: number) => {
    const window = windows.find(w => w.id === id);
    if (window) {
      updateWindow(id, { isMaximized: !window.isMaximized });
    }
  }, [windows, updateWindow]);
  
  const restoreWindow = useCallback((id: number) => {
      updateWindow(id, { isMinimized: false });
      bringToFront(id);
  }, [updateWindow, bringToFront]);

  return (
    <>
      <div id="branding-logo" onClick={handleLogoClick}>
        K & K
      </div>
      <div className="lava-lamp">
          <div className="blob"></div>
          <div className="blob"></div>
          <div className="blob"></div>
          <div className="blob"></div>
          <div className="blob"></div>
          <div className="blob"></div>
      </div>
      <div className="w-screen h-screen font-sans">
        {windows.filter(w => !w.isMinimized).map(win => (
          <WindowComponent
            key={win.id}
            windowData={win}
            onClose={removeWindow}
            onMinimize={minimizeWindow}
            onMaximize={maximizeWindow}
            onFocus={bringToFront}
            onUpdate={updateWindow}
            onAddWindow={addWindow}
          />
        ))}
        <Footer
          windows={windows}
          onAddWindow={addWindow}
          onRestoreWindow={restoreWindow}
          onBringToFront={bringToFront}
        />
      </div>
    </>
  );
};

export default App;