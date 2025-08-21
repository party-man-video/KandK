import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import Globe, { type GlobeMethods } from 'react-globe.gl';
import type { GeminiResponse, PhotoLocation, GlobePoint } from '../types';
import { AppPhase } from '../types';

interface GlobeViewProps {
  data: GeminiResponse;
  onAddWindow: (phase: AppPhase, options?: { title?: string; data?: any }) => void;
}

const GlobeView: React.FC<GlobeViewProps> = ({ data, onAddWindow }) => {
  const globeEl = useRef<GlobeMethods | undefined>(undefined);
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedLocation, setSelectedLocation] = useState<PhotoLocation | null>(null);
  const [isGlobeReady, setIsGlobeReady] = useState(false);
  const [isIntroAnimationDone, setIntroAnimationDone] = useState(false);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight,
        });
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    
    // Also handle resize of the component itself using ResizeObserver
    let resizeObserver: ResizeObserver;
    if (containerRef.current) {
        resizeObserver = new ResizeObserver(handleResize);
        resizeObserver.observe(containerRef.current);
    }
    
    return () => {
        window.removeEventListener('resize', handleResize);
        if (resizeObserver && containerRef.current) {
            resizeObserver.unobserve(containerRef.current);
        }
    };
  }, []);

  const pointsData: GlobePoint[] = useMemo(() => data.locations.map(loc => ({
    ...loc,
    size: 0.7,
    color: 'rgba(255, 248, 231, 0.85)',
  })), [data.locations]);

  useEffect(() => {
    if (isGlobeReady && globeEl.current) {
      globeEl.current.pointOfView({ 
        lat: data.center.latitude, 
        lng: data.center.longitude, 
        altitude: 1.5 
      }, 2500);
      
      const timer = setTimeout(() => {
        setIntroAnimationDone(true);
      }, 2500);

      return () => clearTimeout(timer);
    }
  }, [data.center, isGlobeReady]);

  const handleLocationClick = useCallback((location: PhotoLocation, openStreetView: boolean = false) => {
    setSelectedLocation(location);
    if (globeEl.current) {
      globeEl.current.pointOfView({
        lat: location.latitude,
        lng: location.longitude,
        altitude: 0.1
      }, 2000);
    }
    if (openStreetView) {
        onAddWindow(AppPhase.STREET_VIEW, { title: `${location.name} - Street View`, data: location });
    }
  }, [onAddWindow]);

  const handleContactClick = () => {
    window.open("https://www.kendraandkendra.co/contact", '_blank');
  };
  
  return (
    <div ref={containerRef} className="w-full h-full absolute inset-0 rounded-b-lg overflow-hidden">
      <Globe
        ref={globeEl}
        width={dimensions.width}
        height={dimensions.height}
        globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
        backgroundColor="rgba(0,0,0,0)"
        pointsData={pointsData}
        pointAltitude="size"
        pointColor="color"
        pointLabel={d => (d as GlobePoint).name}
        onPointClick={d => handleLocationClick(d as PhotoLocation, true)}
        onGlobeReady={() => setIsGlobeReady(true)}
        atmosphereColor="#FFFFFF" 
        atmosphereAltitude={0.25}
      />
      
      <div 
        className={`absolute top-4 left-4 w-[90%] max-w-sm p-3 bg-gray-200/80 backdrop-blur-sm rounded-lg border border-gray-400/50 shadow-lg transition-all duration-1000 ease-out z-10 ${isIntroAnimationDone ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-10'}`}
      >
        <div className="space-y-2 max-h-[calc(100%-2rem)] overflow-y-auto pr-2">
          {data.locations.map((loc) => (
            <div 
              key={loc.name}
              onClick={() => handleLocationClick(loc)}
              className={`p-3 rounded-md cursor-pointer transition-all duration-300 ${selectedLocation?.name === loc.name ? 'bg-blue-400/50' : 'bg-black/5 hover:bg-black/10'}`}
            >
              <h4 className="font-semibold text-gray-900">{loc.name}</h4>
              <p className="text-sm text-gray-700 mt-1">{loc.description}</p>
              <div className="flex justify-between items-center mt-2">
                <p 
                    onClick={(e) => {
                        e.stopPropagation();
                        handleContactClick();
                    }}
                    className="text-sm text-blue-600 hover:underline font-semibold cursor-pointer"
                    >
                        Want to Shoot Here?
                </p>
                <button 
                    onClick={(e) => {
                        e.stopPropagation();
                        handleLocationClick(loc, true);
                    }}
                    className="text-xs font-semibold text-gray-700 bg-white/80 px-2 py-1 rounded-md border border-gray-400/50 hover:bg-white"
                >
                    Street View
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GlobeView;