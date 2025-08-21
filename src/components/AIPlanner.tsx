import React, { useState, useCallback } from 'react';
import { getWeddingIdeas } from '../services/geminiService';
import Spinner from './ui/Spinner';

const AIPlanner: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);
    setResponse('');

    try {
      const ideas = await getWeddingIdeas(prompt);
      setResponse(ideas);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [prompt, isLoading]);

  return (
    <div className="w-full h-full max-w-4xl mx-auto flex flex-col p-4 animate-fade-in">
      <div className="text-center mb-8">
        <h2 className="text-4xl sm:text-5xl text-gray-800 font-thin">Inspiration Studio</h2>
        <p className="text-gray-600 mt-2">Dream a little...</p>
      </div>

      <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto flex items-start space-x-2">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., Give me unique elopement ideas for a mountain setting in the fall..."
          className="aqua-textarea flex-grow"
          rows={3}
          aria-label="Wedding ideas prompt"
          disabled={isLoading}
        />
        <button
          type="submit"
          className="aqua-button"
          disabled={!prompt.trim() || isLoading}
          aria-label="Generate ideas"
        >
          Generate
        </button>
      </form>

      <div className="flex-grow w-full max-w-2xl mx-auto mt-6 overflow-y-auto pr-2">
        {isLoading && (
          <div className="flex flex-col items-center justify-center text-center text-gray-600 h-full">
            <Spinner />
            <p className="mt-4 text-md tracking-wider">Dreaming up some ideas...</p>
          </div>
        )}
        {error && <p className="text-red-500 text-center">{error}</p>}
        {response && (
          <div className="animate-fade-in">
            <div className="bg-white p-4 md:p-6 rounded-lg border border-gray-300 whitespace-pre-wrap text-gray-700 leading-relaxed text-sm">
              {response}
            </div>
            <div className="text-center mt-6">
              <a
                href="https://www.kendraandkendra.co/contact"
                target="_blank"
                rel="noopener noreferrer"
                className="aqua-button inline-block"
              >
                Let's make this happen!
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIPlanner;