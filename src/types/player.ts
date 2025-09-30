export type RepeatMode = 'off' | 'one' | 'all';

export interface PlayerState {
  currentSongId: string | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  repeatMode: RepeatMode;
  isShuffled: boolean;
}

export interface QueueItem {
  songId: string;
  addedAt: number;
}
