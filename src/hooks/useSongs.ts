/**
 * React hook for managing songs from Dexie
 * Provides reactive access to song collection
 */

import { useEffect, useState } from 'react';
import { db, getAllSongs, seedMockSongs } from '../services/dexieService';
import { liveQuery } from 'dexie';
import type { Song } from '../types/song';

export function useSongs() {
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    setLoading(true);
    try {
      const allSongs = await getAllSongs();
      setSongs(allSongs);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    // Initial load
    refresh();

    // Subscribe to Dexie changes reactively
    const subscription = liveQuery(() => db.songs.orderBy('createdAt').reverse().toArray()).subscribe({
      next: (allSongs) => {
        if (!isMounted) return;
        setSongs(allSongs);
        setLoading(false);
      },
      error: () => {
        // Fallback to manual refresh on error
        refresh();
      },
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  return {
    songs,
    loading,
    refresh,
    seedMockSongs: async (count: number) => {
      await seedMockSongs(count);
      await refresh();
    },
  };
}
