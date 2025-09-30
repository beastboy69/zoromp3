export interface Song {
  id: string; // uuid
  title: string;
  artist?: string;
  album?: string;
  duration?: number; // seconds
  mimeType: string;
  size: number;
  blobKey: string; // reference to blobs table
  sha256: string;
  coverDataUrl?: string | null;
  createdAt: number;
}

export interface BlobRecord {
  key: string;
  blob: Blob;
}

export interface Playlist {
  id: string; // uuid
  name: string;
  songIds: string[];
  createdAt: number;
  updatedAt: number;
}
