import React from 'react';

const ServicesPage: React.FC = () => {
  return (
    <div className="w-full h-full max-w-3xl mx-auto p-4 text-gray-800 animate-fade-in">
      <h2 className="text-3xl font-bold text-black mb-6 text-center">Our Services</h2>
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-black border-b border-gray-300 pb-1">Elopements</h3>
          <p className="text-sm text-gray-700 mt-2">
            For the wildly adventurous. Let's find an epic, intimate spot—just the two of you—and create magic. Whether it's a mountaintop, a desert, or a forgotten coastline, your ceremony will be unforgettable.
          </p>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-black border-b border-gray-300 pb-1">Weddings</h3>
          <p className="text-sm text-gray-700 mt-2">
            From intimate gatherings to full-day celebrations, we focus on storytelling. We capture the grand moments and the quiet, in-between ones that make your day uniquely yours.
          </p>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-black border-b border-gray-300 pb-1">Engagements & Couples</h3>
          <p className="text-sm text-gray-700 mt-2">
            This is more than just a photoshoot; it's a date. We'll hang out, explore a place that feels like you, and capture the authentic connection you share. No awkwardness, just fun.
          </p>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-black border-b border-gray-300 pb-1">Everything Else</h3>
          <p className="text-sm text-gray-700 mt-2">
            Authentic storytelling for brands, creatives, and individuals. We bring our signature raw and intimate style to help tell your unique story.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ServicesPage;
