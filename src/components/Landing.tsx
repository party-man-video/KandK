import React, { useState, useEffect } from 'react';

interface LandingProps {
  onSearch: (location: string) => void;
  error: string | null;
}

const exampleLocations = [
  "Scottish Highlands",
  "Santorini, Greece",
  "Patagonia, Chile",
  "Dolomites, Italy",
  "Queenstown, New Zealand",
  "Lofoten Islands, Norway",
  "Moab, Utah",
  "Isle of Skye, Scotland",
];

const Landing: React.FC<LandingProps> = ({ onSearch, error }) => {
  const [location, setLocation] = useState('');
  const [placeholder, setPlaceholder] = useState('');

  useEffect(() => {
    const randomIndex = Math.floor(Math.random() * exampleLocations.length);
    setPlaceholder(`e.g., ${exampleLocations[randomIndex]}`);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (location.trim()) {
      onSearch(location.trim());
    }
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-center px-4">
      <h2
        className="text-4xl sm:text-5xl md:text-6xl text-gray-800 font-thin animate-fade-in"
      >
        Where is Forever for you?
      </h2>
      
      <div className="mt-12 w-full max-w-md animate-fade-in">
        <form onSubmit={handleSubmit} className="relative w-full mx-auto flex items-center space-x-4">
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder={placeholder}
            className="aqua-input flex-grow"
            aria-label="Location search input"
          />
          <button 
            type="submit"
            className="aqua-button"
            disabled={!location.trim()}
            aria-label="Search location"
          >
            Search
          </button>
        </form>
        {error && <p className="text-red-500 mt-4 text-sm">{error}</p>}
      </div>
    </div>
  );
};

export default Landing;