import { useEffect, useState } from 'react';
import { getWatchProviders, getProviderDeepLink, posterURL, logoURL, type SearchResult, type WatchProviders, type WatchProvider } from '../api/tmdb';
import './ResultsView.css';

interface Props {
  selected: SearchResult;
}

export function ResultsView({ selected }: Props) {
  const [providers, setProviders] = useState<WatchProviders | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setProviders(null);
    getWatchProviders(selected.id, selected.media_type).then((data) => {
      setProviders(data);
      setLoading(false);
    });
  }, [selected.id, selected.media_type]);

  const poster = posterURL(selected.poster_path, 'w342');
  const subscriptionProviders = providers?.flatrate || [];
  const freeProviders = [...(providers?.free || []), ...(providers?.ads || [])];
  // Deduplicate free providers that also appear in flatrate
  const dedupedFree = freeProviders.filter(
    (f) => !subscriptionProviders.some((s) => s.provider_id === f.provider_id)
  );
  const rentProviders = providers?.rent || [];
  const buyProviders = providers?.buy || [];
  // Deduplicate buy providers that also appear in rent
  const dedupedBuy = buyProviders.filter(
    (b) => !rentProviders.some((r) => r.provider_id === b.provider_id)
  );

  const hasStreaming = subscriptionProviders.length > 0 || dedupedFree.length > 0;
  const hasPaid = rentProviders.length > 0 || dedupedBuy.length > 0;

  return (
    <div className="results-view">
      <div className="results-header">
        {poster ? (
          <img className="results-poster" src={poster} alt={selected.title} />
        ) : (
          <div className="results-poster results-poster-placeholder" />
        )}
        <div className="results-info">
          <h2 className="results-title">
            {selected.title}
            {selected.release_year && <span className="results-year"> ({selected.release_year})</span>}
          </h2>
          <span className="results-type-badge">
            {selected.media_type === 'movie' ? 'Movie' : 'TV Show'}
          </span>
          {selected.overview && <p className="results-overview">{selected.overview}</p>}
        </div>
      </div>

      {loading ? (
        <div className="results-loading">
          <span className="results-spinner" />
          <span>Finding streaming options...</span>
        </div>
      ) : (
        <div className="results-providers">
          {/* Subscription / Free section */}
          {hasStreaming ? (
            <div className="provider-section provider-section-free">
              {subscriptionProviders.length > 0 && (
                <>
                  <h3 className="provider-section-title">Included With Your Subscription</h3>
                  <ProviderGrid title={selected.title} providers={subscriptionProviders} />
                </>
              )}
              {dedupedFree.length > 0 && (
                <>
                  <h3 className="provider-section-title">Free With Ads</h3>
                  <ProviderGrid title={selected.title} providers={dedupedFree} />
                </>
              )}
            </div>
          ) : (
            <div className="provider-section provider-section-free">
              <h3 className="provider-section-title">Streaming Availability</h3>
              <p className="provider-none">Not available on any subscription or free streaming services in the US.</p>
            </div>
          )}

          {/* Rent / Buy section — visually separated */}
          {hasPaid && (
            <div className="provider-section provider-section-paid">
              <div className="paid-divider">
                <span>Costs Extra</span>
              </div>
              {rentProviders.length > 0 && (
                <>
                  <h3 className="provider-section-title paid-title">Available to Rent</h3>
                  <ProviderGrid title={selected.title} providers={rentProviders} />
                </>
              )}
              {dedupedBuy.length > 0 && (
                <>
                  <h3 className="provider-section-title paid-title">Available to Buy</h3>
                  <ProviderGrid title={selected.title} providers={dedupedBuy} />
                </>
              )}
            </div>
          )}

          {providers?.link && (
            <a className="results-justwatch" href={providers.link} target="_blank" rel="noopener noreferrer">
              View on JustWatch &rarr;
            </a>
          )}
        </div>
      )}
    </div>
  );
}

function ProviderGrid({ providers, title }: { providers: WatchProvider[]; title: string }) {
  return (
    <div className="provider-grid">
      {providers.map((p) => (
        <a
          key={p.provider_id}
          className="provider-card"
          href={getProviderDeepLink(p.provider_id, p.provider_name, title)}
          target="_blank"
          rel="noopener noreferrer"
        >
          <img src={logoURL(p.logo_path)} alt={p.provider_name} className="provider-logo" />
          <span className="provider-name">{p.provider_name}</span>
        </a>
      ))}
    </div>
  );
}
