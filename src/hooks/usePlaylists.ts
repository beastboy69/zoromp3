/**
 * Playlists hook
 * Manages playlists from IndexedDB
 */

import { useEffect, useState } from 'react';
import { Playlist } from '../types/playlist';
import { getAllPlaylists, createPlaylist, updatePlaylist, deletePlaylist, addSongsToPlaylist, removeSongFromPlaylist } from '../services/playlistService';
import { liveQuery } from 'dexie';
import { playlistDb } from '@/services/playlistService';

export function usePlaylists() {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    setLoading(true);
    try {
      const all = await getAllPlaylists();
      setPlaylists(all);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
    const sub = liveQuery(() => playlistDb.playlists.orderBy('updatedAt').reverse().toArray()).subscribe({
      next: (pls) => {
        setPlaylists(pls);
        setLoading(false);
      },
      error: () => refresh(),
    });
    return () => sub.unsubscribe();
  }, []);

  const create = async (name: string, description?: string) => {
    await createPlaylist(name, description);
    await refresh();
  };

  const update = async (id: string, updates: Partial<Playlist>) => {
    await updatePlaylist(id, updates);
    await refresh();
  };

  const remove = async (id: string) => {
    await deletePlaylist(id);
    await refresh();
  };

  const addSongs = async (id: string, songIds: string[]) => {
    await addSongsToPlaylist(id, songIds);
    await refresh();
  };

  const removeSong = async (id: string, songId: string) => {
    await removeSongFromPlaylist(id, songId);
    await refresh();
  };

  return {
    playlists,
    loading,
    refresh,
    create,
    update,
    remove,
    addSongs,
    removeSong,
  };
}
