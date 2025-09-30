/**
 * Dexie service for IndexedDB operations
 * Handles songs metadata and blob storage separately
 */

import Dexie, { Table } from 'dexie';
import { Song, BlobRecord, Playlist } from '../types/song';
import { v4 as uuidv4 } from 'uuid';
import type { ParsedMetadataResult } from './hashWorker';

export class ZoroDB extends Dexie {
  songs!: Table<Song, string>;
  blobs!: Table<BlobRecord, string>;
  playlists!: Table<Playlist, string>;

  constructor() {
    super('zoro_mp3_db');
    
    this.version(1).stores({
      songs: 'id, sha256, title, artist, album, createdAt',
      blobs: 'key',
    });

    this.version(2).stores({
      playlists: 'id, name',
    });
  }
}

export const db = new ZoroDB();

/**
 * Add a song to the database with deduplication by SHA-256
 * @param file - Audio file to add
 * @param sha256 - Precomputed SHA-256 hash (computed in worker)
 * @returns Song record
 */
export async function addSong(file: File, sha256: string, parsed?: ParsedMetadataResult): Promise<Song> {
  // Check for existing song with same hash
  const existing = await db.songs.where('sha256').equals(sha256).first();
  if (existing) {
    console.log('Song already exists, skipping duplicate:', existing.title);
    return existing;
  }

  // Store blob with unique key
  const blobKey = uuidv4();
  await db.blobs.put({ key: blobKey, blob: file });

  // Use provided parsed metadata (from worker) or fallback to file name
  const title = parsed?.title ?? file.name.replace(/\.[^/.]+$/, '');
  const artist = parsed?.artist;
  const album = parsed?.album;
  const duration = parsed?.duration;
  const coverDataUrl = parsed?.coverDataUrl ?? null;

  const song: Song = {
    id: uuidv4(),
    title,
    artist,
    album,
    duration,
    mimeType: file.type,
    size: file.size,
    blobKey,
    sha256,
    coverDataUrl,
    createdAt: Date.now(),
  };

  await db.songs.put(song);
  console.log('Added song:', song.title);
  
  return song;
}

/**
 * Get blob URL for playback
 * @param blobKey - Key to blob in blobs table
 * @returns Object URL or null
 */
export async function getBlobUrl(blobKey: string): Promise<string | null> {
  const record = await db.blobs.get(blobKey);
  if (!record) return null;
  return URL.createObjectURL(record.blob);
}

/**
 * Convert blob to data URL
 */
function blobToDataURL(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * Seed mock songs for performance testing
 * @param count - Number of mock songs to create
 */
export async function seedMockSongs(count: number): Promise<void> {
  const mockSongs: Song[] = [];
  
  for (let i = 0; i < count; i++) {
    mockSongs.push({
      id: `mock-${i}`,
      title: `Song ${i}`,
      artist: `Artist ${i % 100}`,
      album: `Album ${Math.floor(i / 100)}`,
      duration: 180 + (i % 120),
      mimeType: 'audio/mpeg',
      size: 1024 * 1024 * 3, // ~3MB
      blobKey: `mock-blob-${i}`,
      sha256: `mocksha256-${i}`,
      coverDataUrl: null,
      createdAt: Date.now() - i * 1000,
    });
  }

  await db.songs.bulkPut(mockSongs);
  console.log(`Seeded ${count} mock songs`);
}

/**
 * Get all songs ordered by creation date
 */
export async function getAllSongs(): Promise<Song[]> {
  return db.songs.orderBy('createdAt').reverse().toArray();
}

/**
 * Delete a song and its blob
 */
export async function deleteSong(songId: string): Promise<void> {
  const song = await db.songs.get(songId);
  if (song) {
    await db.blobs.delete(song.blobKey);
    await db.songs.delete(songId);
  }
}

/**
 * Clear all data
 */
export async function clearAll(): Promise<void> {
  await db.songs.clear();
  await db.blobs.clear();
}
