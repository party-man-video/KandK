import React from 'react';
import type { PhotoLocation } from '../types';

interface StreetViewProps {
  location: PhotoLocation;
}

const StreetView: React.FC<StreetViewProps> = ({ location }) => {
  const { latitude, longitude, name } = location;
  // Use cbp parameter to force street-level panoramic view
  // cbp=11,0,0,0,0 -> 11 is view mode, then heading, pitch, zoom, fov
  const streetViewUrl = `https://maps.google.com/maps?q&layer=c&cbll=${latitude},${longitude}&cbp=11,0,0,0,0&output=svembed`;

  return (
    <div className="w-full h-full bg-black flex flex-col items-center justify-center">
      <iframe
        width="100%"
        height="100%"
        style={{ border: 0 }}
        loading="lazy"
        allowFullScreen
        src={streetViewUrl}
        title={`Street View of ${name}`}
      ></iframe>
    </div>
  );
};

export default StreetView;