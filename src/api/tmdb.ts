const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE = 'https://image.tmdb.org/t/p';

export function posterURL(path: string | null, size: 'w92' | 'w185' | 'w342' | 'w500' = 'w185') {
  if (!path) return null;
  return `${IMAGE_BASE}/${size}${path}`;
}

export function logoURL(path: string) {
  return `${IMAGE_BASE}/w92${path}`;
}

export interface SearchResult {
  id: number;
  media_type: 'movie' | 'tv';
  title: string;
  poster_path: string | null;
  release_year: string;
  overview: string;
}

export interface WatchProvider {
  logo_path: string;
  provider_id: number;
  provider_name: string;
}

export interface WatchProviders {
  flatrate: WatchProvider[];
  free: WatchProvider[];
  ads: WatchProvider[];
  rent: WatchProvider[];
  buy: WatchProvider[];
  link?: string;
}

export async function searchTitles(query: string): Promise<SearchResult[]> {
  if (!query.trim()) return [];
  const res = await fetch(
    `${BASE_URL}/search/multi?api_key=${API_KEY}&query=${encodeURIComponent(query)}&include_adult=false&language=en-US&page=1`
  );
  const data = await res.json();
  return (data.results || [])
    .filter((r: any) => r.media_type === 'movie' || r.media_type === 'tv')
    .slice(0, 8)
    .map((r: any) => ({
      id: r.id,
      media_type: r.media_type,
      title: r.media_type === 'movie' ? r.title : r.name,
      poster_path: r.poster_path,
      release_year: (r.media_type === 'movie' ? r.release_date : r.first_air_date)?.slice(0, 4) || '',
      overview: r.overview || '',
    }));
}

// Deep link URL patterns for major streaming services, keyed by TMDB provider_id
const PROVIDER_SEARCH_URLS: Record<number, (title: string) => string> = {
  8:    (t) => `https://www.netflix.com/search?q=${e(t)}`,       // Netflix
  1796: (t) => `https://www.netflix.com/search?q=${e(t)}`,       // Netflix basic with Ads
  9:    (t) => `https://www.amazon.com/s?k=${e(t)}&i=instant-video`, // Amazon Prime Video
  10:   (t) => `https://www.amazon.com/s?k=${e(t)}&i=instant-video`, // Amazon Video
  119:  (t) => `https://www.amazon.com/s?k=${e(t)}&i=instant-video`, // Amazon Prime Video
  337:  (t) => `https://www.disneyplus.com/search/${e(t)}`,      // Disney+
  15:   (t) => `https://www.hulu.com/search?q=${e(t)}`,          // Hulu
  1899: (t) => `https://play.max.com/search?q=${e(t)}`,          // Max
  384:  (t) => `https://play.max.com/search?q=${e(t)}`,          // HBO Max
  350:  (t) => `https://tv.apple.com/search?term=${e(t)}`,       // Apple TV+
  2:    (t) => `https://tv.apple.com/search?term=${e(t)}`,       // Apple iTunes
  531:  (t) => `https://www.paramountplus.com/search/?q=${e(t)}`, // Paramount+
  386:  (t) => `https://www.peacocktv.com/watch/search?q=${e(t)}`, // Peacock
  387:  (t) => `https://www.peacocktv.com/watch/search?q=${e(t)}`, // Peacock Premium
  73:   (t) => `https://tubitv.com/search/${e(t)}`,              // Tubi
  300:  (t) => `https://pluto.tv/search/details?q=${e(t)}`,     // Pluto TV
  283:  (t) => `https://www.crunchyroll.com/search?q=${e(t)}`,   // Crunchyroll
  43:   (t) => `https://www.starz.com/search?q=${e(t)}`,         // Starz
  257:  (t) => `https://www.fubo.tv/search?q=${e(t)}`,           // fuboTV
  3:    (t) => `https://play.google.com/store/search?q=${e(t)}&c=movies`, // Google Play
  192:  (t) => `https://www.youtube.com/results?search_query=${e(t)}`, // YouTube
  7:    (t) => `https://www.vudu.com/content/browse/search?searchString=${e(t)}`, // Vudu
};

function e(s: string) { return encodeURIComponent(s); }

export function getProviderDeepLink(providerId: number, providerName: string, title: string): string {
  const builder = PROVIDER_SEARCH_URLS[providerId];
  if (builder) return builder(title);
  // Fallback: Google search for the title on that service
  return `https://www.google.com/search?q=${e(title)}+watch+on+${e(providerName)}`;
}

export async function getWatchProviders(id: number, type: 'movie' | 'tv'): Promise<WatchProviders> {
  const res = await fetch(
    `${BASE_URL}/${type}/${id}/watch/providers?api_key=${API_KEY}`
  );
  const data = await res.json();
  const us = data.results?.US || {};
  return {
    flatrate: us.flatrate || [],
    free: us.free || [],
    ads: us.ads || [],
    rent: us.rent || [],
    buy: us.buy || [],
    link: us.link,
  };
}
