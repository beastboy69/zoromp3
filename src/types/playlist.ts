export interface Playlist {
  id: string;
  name: string;
  description?: string;
  coverUrl?: string;
  songIds: string[];
  createdAt: number;
  updatedAt: number;
  isSmartPlaylist?: boolean;
  smartRules?: SmartPlaylistRules;
}

export interface SmartPlaylistRules {
  type: 'recently-added' | 'most-played' | 'custom';
  limit?: number;
  filters?: Record<string, unknown>;
}
