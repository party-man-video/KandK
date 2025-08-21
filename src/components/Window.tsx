import React, { useState, useEffect, useCallback, useRef } from 'react';
import type { WindowInstance, GeminiResponse, PhotoLocation } from '../types';
import { AppPhase } from '../types';
import Landing from './Landing';
import GlobeView from './GlobeView';
import AIPlanner from './AIPlanner';
import AboutPage from './AboutPage';
import ServicesPage from './ServicesPage';
import StreetView from './StreetView';
import Spinner from './ui/Spinner';
import { getPhotoSuggestions } from '../services/geminiService';

interface WindowProps {
  windowData: WindowInstance;
  onClose: (id: number) => void;
  onMinimize: (id: number) => void;
  onMaximize: (id: number) => void;
  onFocus: (id: number) => void;
  onUpdate: (id: number, updates: Partial<WindowInstance>) => void;
  onAddWindow: (phase: AppPhase, options?: { title?: string, data?: any }) => void;
}

const WindowComponent: React.FC<WindowProps> = ({
  windowData,
  onClose,
  onMinimize,
  onMaximize,
  onFocus,
  onUpdate,
  onAddWindow,
}) => {
  const { id, position, size, zIndex, isMaximized, phase, data, error, title } = windowData;
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const titleBarRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (isMaximized) return;
    onFocus(id);
    setIsDragging(true);
    setDragOffset({
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    });
  }, [id, onFocus, position, isMaximized]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging && !isMaximized) {
        onUpdate(id, {
          position: {
            x: e.clientX - dragOffset.x,
            y: e.clientY - dragOffset.y,
          },
        });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragOffset, id, onUpdate, isMaximized]);

  const handleSearch = useCallback(async (location: string) => {
    onUpdate(id, { phase: AppPhase.LOADING, error: null });
    try {
      const resultData = await getPhotoSuggestions(location);
      if (resultData && resultData.locations && resultData.locations.length > 0) {
        onUpdate(id, { data: resultData, phase: AppPhase.RESULTS, title: location });
      } else {
        throw new Error("Could not find any suitable locations. Please try a different search.");
      }
    } catch (err) {
      console.error(err);
      onUpdate(id, {
        phase: AppPhase.LANDING,
        error: err instanceof Error ? err.message : "An unknown error occurred.",
      });
    }
  }, [id, onUpdate]);

  const renderContent = () => {
    switch (phase) {
      case AppPhase.LANDING:
        return <Landing onSearch={handleSearch} error={error} />;
      case AppPhase.LOADING:
        return (
          <div className="flex flex-col items-center justify-center text-center text-gray-700 h-full p-5">
            <Spinner />
            <p className="mt-4 text-lg tracking-wider">Finding your forever...</p>
          </div>
        );
      case AppPhase.RESULTS:
        return data && <GlobeView data={data as GeminiResponse} onAddWindow={onAddWindow} />;
      case AppPhase.AI_PLANNER:
        return <AIPlanner />;
      case AppPhase.ABOUT:
        return <AboutPage />;
      case AppPhase.SERVICES:
        return <ServicesPage />;
      case AppPhase.STREET_VIEW:
        return data && <StreetView location={data as PhotoLocation} />;
      default:
        return null;
    }
  };

  const style = isMaximized ? {} : {
    top: `${position.y}px`,
    left: `${position.x}px`,
    width: `${size.width}px`,
    height: `${size.height}px`,
    zIndex,
  };

  return (
    <div
      className={`osx-window ${isMaximized ? 'maximized' : ''}`}
      style={style}
      onMouseDown={() => onFocus(id)}
    >
      <div className="osx-title-bar" ref={titleBarRef} onMouseDown={handleMouseDown}>
        <div className="title-bar-buttons">
          <div className="title-bar-button red" onClick={() => onClose(id)}></div>
          <div className="title-bar-button yellow" onClick={() => onMinimize(id)}></div>
          <div className="title-bar-button green" onClick={() => onMaximize(id)}></div>
        </div>
        <div className="window-title">{title}</div>
      </div>
      <div className="window-content">
        {renderContent()}
      </div>
    </div>
  );
};

export default WindowComponent;