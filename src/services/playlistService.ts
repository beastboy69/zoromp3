/**
 * Playlist Service
 * Manages playlists in IndexedDB
 */

import Dexie, { Table } from 'dexie';
import { Playlist } from '../types/playlist';
import { v4 as uuidv4 } from 'uuid';
import { db } from './dexieService';

// Extend existing DB
class PlaylistDB extends Dexie {
  playlists!: Table<Playlist, string>;

  constructor() {
    super('zoro_mp3_db');
    
    // Increment version and add playlists table
    this.version(2).stores({
      songs: 'id, sha256, title, artist, album, createdAt',
      blobs: 'key',
      playlists: 'id, name, createdAt, updatedAt',
    });
  }
}

export const playlistDb = db as unknown as PlaylistDB;

/**
 * Create a new playlist
 */
export async function createPlaylist(
  name: string,
  description?: string,
  songIds: string[] = []
): Promise<Playlist> {
  const playlist: Playlist = {
    id: uuidv4(),
    name,
    description,
    songIds,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  await playlistDb.playlists.put(playlist);
  return playlist;
}

/**
 * Get all playlists
 */
export async function getAllPlaylists(): Promise<Playlist[]> {
  return playlistDb.playlists.orderBy('updatedAt').reverse().toArray();
}

/**
 * Get playlist by ID
 */
export async function getPlaylist(id: string): Promise<Playlist | undefined> {
  return playlistDb.playlists.get(id);
}

/**
 * Update playlist
 */
export async function updatePlaylist(
  id: string,
  updates: Partial<Omit<Playlist, 'id' | 'createdAt'>>
): Promise<void> {
  await playlistDb.playlists.update(id, {
    ...updates,
    updatedAt: Date.now(),
  });
}

/**
 * Delete playlist
 */
export async function deletePlaylist(id: string): Promise<void> {
  await playlistDb.playlists.delete(id);
}

/**
 * Add songs to playlist
 */
export async function addSongsToPlaylist(
  playlistId: string,
  songIds: string[]
): Promise<void> {
  const playlist = await getPlaylist(playlistId);
  if (!playlist) throw new Error('Playlist not found');

  const newSongIds = [...new Set([...playlist.songIds, ...songIds])];
  await updatePlaylist(playlistId, { songIds: newSongIds });
}

/**
 * Remove song from playlist
 */
export async function removeSongFromPlaylist(
  playlistId: string,
  songId: string
): Promise<void> {
  const playlist = await getPlaylist(playlistId);
  if (!playlist) throw new Error('Playlist not found');

  const songIds = playlist.songIds.filter((id) => id !== songId);
  await updatePlaylist(playlistId, { songIds });
}

/**
 * Reorder songs in playlist
 */
export async function reorderPlaylistSongs(
  playlistId: string,
  songIds: string[]
): Promise<void> {
  await updatePlaylist(playlistId, { songIds });
}
