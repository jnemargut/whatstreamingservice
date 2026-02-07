import { useState, useEffect, useRef } from 'react';
import { searchTitles, posterURL, type SearchResult } from '../api/tmdb';
import { useDebounce } from '../hooks/useDebounce';
import './SearchBar.css';

interface Props {
  onSelect: (result: SearchResult) => void;
}

export function SearchBar({ onSelect }: Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const debouncedQuery = useDebounce(query, 300);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults([]);
      setIsOpen(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    searchTitles(debouncedQuery).then((data) => {
      if (!cancelled) {
        setResults(data);
        setIsOpen(data.length > 0);
        setLoading(false);
        setActiveIndex(-1);
      }
    });
    return () => { cancelled = true; };
  }, [debouncedQuery]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function handleSelect(result: SearchResult) {
    setQuery(result.title);
    setIsOpen(false);
    onSelect(result);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (!isOpen) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (i < results.length - 1 ? i + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (i > 0 ? i - 1 : results.length - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      handleSelect(results[activeIndex]);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  }

  return (
    <div className="search-bar" ref={containerRef}>
      <div className="search-input-wrapper">
        <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8" />
          <path d="M21 21l-4.35-4.35" />
        </svg>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search for a movie or TV show..."
          autoFocus
        />
        {loading && <span className="search-spinner" />}
      </div>

      {isOpen && (
        <ul className="search-dropdown">
          {results.map((r, i) => (
            <li
              key={`${r.media_type}-${r.id}`}
              className={`search-item ${i === activeIndex ? 'active' : ''}`}
              onMouseEnter={() => setActiveIndex(i)}
              onClick={() => handleSelect(r)}
            >
              <img
                className="search-item-poster"
                src={posterURL(r.poster_path, 'w92') || undefined}
                alt=""
                loading="lazy"
              />
              <div className="search-item-info">
                <span className="search-item-title">{r.title}</span>
                <span className="search-item-meta">
                  {r.release_year && <span>{r.release_year}</span>}
                  <span className="search-item-type">{r.media_type === 'movie' ? 'Movie' : 'TV'}</span>
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
