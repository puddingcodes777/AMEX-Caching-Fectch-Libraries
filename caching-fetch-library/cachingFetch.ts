import { useState, useEffect } from "react";

type UseCachingFetch = (url: string) => {
  isLoading: boolean;
  data: unknown;
  error: Error | null;
};

// Cache implementation using Map for better performance with string keys
// Stores successful responses and errors
const cache = new Map<string, { data: unknown; error: Error | null }>();

// Tracks ongoing fetch requests to prevent duplicate requests for the same URL
const activeFetches = new Map<string, Promise<void>>();

/**
 * Custom hook for fetching data with caching capabilities
 * @param url - The URL to fetch data from
 * @returns An object containing loading state, data, and error
 */
export const useCachingFetch: UseCachingFetch = (url) => {
  // State to track loading status, data, and errors
  const [state, setState] = useState<{
    isLoading: boolean;
    data: unknown;
    error: Error | null;
  }>({
    isLoading: true,
    data: null,
    error: null,
  });

  useEffect(() => {
    let isMounted = true; // Flag to track component mount status

    const fetchData = async () => {
      // Check if data is already cached
      const cached = cache.get(url);
      if (cached) {
        // If cached data exists, update state and return early
        if (isMounted) {
          setState({
            isLoading: false,
            data: cached.data,
            error: cached.error,
          });
        }
        return;
      }

      try {
        // Check if there's already an ongoing fetch for this URL
        if (!activeFetches.has(url)) {
          // If not, initiate a new fetch
          const fetchPromise = fetch(url)
            .then(async (res) => {
              if (!res.ok) {
                throw new Error(`HTTP error! status: ${res.status}`);
              }
              return await res.json();
            })
            .then((data) => {
              // On success, cache the data
              cache.set(url, { data, error: null });
            })
            .catch((error) => {
              // On error, cache the error
              cache.set(url, { data: null, error });
            })
            .finally(() => {
              // Clean up the active fetch
              activeFetches.delete(url);
            });

          // Track this active fetch
          activeFetches.set(url, fetchPromise);
        }

        // Wait for the ongoing fetch to complete (either this one or a previous one)
        await activeFetches.get(url);

        // Update state with the cached result if component is still mounted
        if (isMounted) {
          const cached = cache.get(url);
          setState({
            isLoading: false,
            data: cached?.data ?? null,
            error: cached?.error ?? null,
          });
        }
      } catch (error) {
        // Handle any unexpected errors
        if (isMounted) {
          setState({
            isLoading: false,
            data: null,
            error: error instanceof Error ? error : new Error(String(error)),
          });
        }
      }
    };

    // Trigger the data fetching
    fetchData();

    // Cleanup function to prevent state updates after unmount
    return () => {
      isMounted = false;
    };
  }, [url]); // Only re-run effect if URL changes

  return state;
};

/**
 * Preloads data for server-side rendering
 * @param url - The URL to fetch data from
 */
export const preloadCachingFetch = async (url: string): Promise<void> => {
  // Return early if data is already cached
  if (cache.has(url)) return;

  try {
    // Fetch data from the URL
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    // Cache the successful response
    cache.set(url, { data, error: null });
  } catch (error) {
    // Cache the error if fetch fails
    cache.set(url, {
      data: null,
      error: error instanceof Error ? error : new Error(String(error)),
    });
  }
};

/**
 * Serializes the cache for transfer from server to client
 * @returns A string representation of the cache
 */
export const serializeCache = (): string => {
  // Convert Map to array of entries and stringify
  return JSON.stringify(Array.from(cache.entries()));
};

/**
 * Initializes the cache from serialized data
 * @param serializedCache - The serialized cache string
 */
export const initializeCache = (serializedCache: string): void => {
  // Parse the serialized cache
  const entries = JSON.parse(serializedCache) as Array<
    [string, { data: unknown; error: Error | null }]
  >;
  // Clear existing cache and populate with deserialized data
  cache.clear();
  entries.forEach(([key, value]) => {
    cache.set(key, value);
  });
};

/**
 * Clears all cached data and active fetches
 * Useful for testing or cache invalidation
 */
export const wipeCache = (): void => {
  cache.clear();
  activeFetches.clear();
};