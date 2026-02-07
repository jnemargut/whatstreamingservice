import { useState } from 'react';
import { SearchBar } from './components/SearchBar';
import { ResultsView } from './components/ResultsView';
import type { SearchResult } from './api/tmdb';
import './App.css';

function App() {
  const [selected, setSelected] = useState<SearchResult | null>(null);
  const apiKey = import.meta.env.VITE_TMDB_API_KEY;

  if (!apiKey) {
    return (
      <div className="app">
        <div className="app-setup">
          <h1>Setup Required</h1>
          <p>Create a <code>.env</code> file in the project root with your TMDB API key:</p>
          <pre>VITE_TMDB_API_KEY=your_key_here</pre>
          <p>
            Get a free API key at{' '}
            <a href="https://www.themoviedb.org/settings/api" target="_blank" rel="noopener noreferrer">
              themoviedb.org
            </a>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">What's Streaming?</h1>
        <p className="app-subtitle">Find where to watch any movie or TV show</p>
        <SearchBar onSelect={setSelected} />
      </header>
      <main className="app-main">
        {selected && <ResultsView selected={selected} />}
      </main>
      <footer className="app-footer">
        Data provided by <a href="https://www.themoviedb.org/" target="_blank" rel="noopener noreferrer">TMDB</a> &amp; <a href="https://www.justwatch.com/" target="_blank" rel="noopener noreferrer">JustWatch</a>
      </footer>
    </div>
  );
}

export default App;
