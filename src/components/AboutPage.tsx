import React, { useState } from 'react';
import HorseRunnerGame from './games/HorseRunnerGame';
import KnifeThrowGame from './games/KnifeThrowGame';

const AccordionItem: React.FC<{ title: string; children: React.ReactNode; isOpen: boolean; onToggle: () => void; }> = ({ title, children, isOpen, onToggle }) => {
    return (
        <div className="border-b border-gray-300 last:border-b-0">
            <button
                onClick={onToggle}
                className="w-full text-left p-4 focus:outline-none flex justify-between items-center transition-colors duration-200 hover:bg-gray-100"
                aria-expanded={isOpen}
            >
                <h3 className="text-lg font-semibold text-black">{title}</h3>
                <span className={`transform transition-transform duration-300 text-gray-500 ${isOpen ? 'rotate-90' : ''}`}>
                    ▶
                </span>
            </button>
            {isOpen && (
                <div className="p-4 bg-gray-50 border-t border-gray-200">
                    {children}
                </div>
            )}
        </div>
    );
};


const AboutPage: React.FC = () => {
  const [openItem, setOpenItem] = useState<string | null>(null);

  const handleToggle = (title: string) => {
    setOpenItem(prev => (prev === title ? null : title));
  };

  return (
    <div className="w-full h-full max-w-3xl mx-auto p-4 md:p-8 text-gray-800 animate-fade-in flex flex-col">
      <div className="flex-shrink-0">
        <h2 className="text-3xl font-bold text-black mb-6 text-center">WE'RE KENDRA & KENDRA.</h2>
        <div className="space-y-4 text-justify text-sm leading-relaxed">
          <p>
            Two photographers wildly in love, and wildly in love with what we do. We're here for the couples who aren't afraid to be themselves, who live for adventure, and who believe love is the greatest one of all.
          </p>
          <p>
            Our style is about capturing the real, raw, and intimate moments. We ditch the stiff poses for belly laughs, happy tears, and quiet connections. We want to tell your story, the one that's uniquely, beautifully, and unapologetically yours.
          </p>
          <p>
            We believe your photos should be more than just pretty pictures—they should be a feeling. They should take you back to that exact moment, to the wind in your hair, the warmth of your partner's hand, and the epic landscape that surrounded you.
          </p>
          <p className="font-semibold text-center pt-4">
            Your love story is an epic journey. We're just here to capture the map.
          </p>
        </div>
      </div>
      
      <div className="mt-8">
        <h3 className="text-2xl font-bold text-black mb-4 text-center">Meet the Kendras</h3>
        <div className="rounded-lg border border-gray-300 overflow-hidden bg-white">
            <AccordionItem 
                title="Kendra W."
                isOpen={openItem === 'Kendra W.'}
                onToggle={() => handleToggle('Kendra W.')}
            >
                <HorseRunnerGame />
            </AccordionItem>
            <AccordionItem 
                title="Kendra S."
                isOpen={openItem === 'Kendra S.'}
                onToggle={() => handleToggle('Kendra S.')}
            >
                <KnifeThrowGame />
            </AccordionItem>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
