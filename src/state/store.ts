/**
 * Zustand store for global state
 * Player state, queue, and UI state
 */

import { create } from 'zustand';
import { Song } from '../types/song';
import { PlayerState, RepeatMode, QueueItem } from '../types/player';

interface AppState {
  // Player state
  player: PlayerState;
  queue: QueueItem[];
  queueIndex: number;
  
  // UI state
  showNowPlaying: boolean;
  searchQuery: string;
  selectedPlaylistId: string | null;
  
  // Player actions
  setCurrentSong: (songId: string | null) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  setVolume: (volume: number) => void;
  setMuted: (muted: boolean) => void;
  setRepeatMode: (mode: RepeatMode) => void;
  toggleShuffle: () => void;
  
  // Queue actions
  setQueue: (songs: Song[]) => void;
  addToQueue: (songId: string) => void;
  removeFromQueue: (index: number) => void;
  clearQueue: () => void;
  playNext: () => void;
  playPrevious: () => void;
  
  // UI actions
  setShowNowPlaying: (show: boolean) => void;
  setSearchQuery: (query: string) => void;
  setSelectedPlaylist: (id: string | null) => void;
}

export const useStore = create<AppState>((set, get) => ({
  // Initial player state
  player: {
    currentSongId: null,
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    volume: 1,
    isMuted: false,
    repeatMode: 'off',
    isShuffled: false,
  },
  queue: [],
  queueIndex: -1,
  showNowPlaying: false,
  searchQuery: '',
  selectedPlaylistId: null,

  // Player actions
  setCurrentSong: (songId) =>
    set((state) => ({
      player: { ...state.player, currentSongId: songId },
    })),

  setIsPlaying: (isPlaying) =>
    set((state) => ({
      player: { ...state.player, isPlaying },
    })),

  setCurrentTime: (time) =>
    set((state) => ({
      player: { ...state.player, currentTime: time },
    })),

  setDuration: (duration) =>
    set((state) => ({
      player: { ...state.player, duration },
    })),

  setVolume: (volume) =>
    set((state) => ({
      player: { ...state.player, volume },
    })),

  setMuted: (muted) =>
    set((state) => ({
      player: { ...state.player, isMuted: muted },
    })),

  setRepeatMode: (mode) =>
    set((state) => ({
      player: { ...state.player, repeatMode: mode },
    })),

  toggleShuffle: () =>
    set((state) => {
      const isShuffled = !state.player.isShuffled;
      let newQueue = [...state.queue];
      
      if (isShuffled) {
        // Shuffle queue (keeping current song at index)
        const currentItem = newQueue[state.queueIndex];
        const rest = newQueue.filter((_, i) => i !== state.queueIndex);
        for (let i = rest.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [rest[i], rest[j]] = [rest[j], rest[i]];
        }
        newQueue = [currentItem, ...rest];
      }
      
      return {
        player: { ...state.player, isShuffled },
        queue: newQueue,
        queueIndex: 0,
      };
    }),

  // Queue actions
  setQueue: (songs) => {
    const queue = songs.map((song) => ({
      songId: song.id,
      addedAt: Date.now(),
    }));
    
    set({
      queue,
      queueIndex: queue.length > 0 ? 0 : -1,
    });
  },

  addToQueue: (songId) =>
    set((state) => ({
      queue: [...state.queue, { songId, addedAt: Date.now() }],
    })),

  removeFromQueue: (index) =>
    set((state) => {
      const newQueue = state.queue.filter((_, i) => i !== index);
      let newIndex = state.queueIndex;
      
      if (index < state.queueIndex) {
        newIndex = Math.max(0, newIndex - 1);
      } else if (index === state.queueIndex) {
        newIndex = Math.min(newIndex, newQueue.length - 1);
      }
      
      return {
        queue: newQueue,
        queueIndex: newIndex,
      };
    }),

  clearQueue: () =>
    set({
      queue: [],
      queueIndex: -1,
    }),

  playNext: () =>
    set((state) => {
      const { queue, queueIndex, player } = state;
      
      if (queue.length === 0) return {};
      
      // Handle repeat one
      if (player.repeatMode === 'one') {
        return {};
      }
      
      // Calculate next index
      let nextIndex = queueIndex + 1;
      
      // Handle repeat all
      if (nextIndex >= queue.length) {
        if (player.repeatMode === 'all') {
          nextIndex = 0;
        } else {
          return { player: { ...player, isPlaying: false } };
        }
      }
      
      return {
        queueIndex: nextIndex,
        player: { ...player, currentSongId: queue[nextIndex].songId },
      };
    }),

  playPrevious: () =>
    set((state) => {
      const { queue, queueIndex, player } = state;
      
      if (queue.length === 0) return {};
      
      // If more than 3 seconds played, restart current song
      if (player.currentTime > 3) {
        return { player: { ...player, currentTime: 0 } };
      }
      
      // Calculate previous index
      let prevIndex = queueIndex - 1;
      
      if (prevIndex < 0) {
        if (player.repeatMode === 'all') {
          prevIndex = queue.length - 1;
        } else {
          prevIndex = 0;
        }
      }
      
      return {
        queueIndex: prevIndex,
        player: { ...player, currentSongId: queue[prevIndex].songId },
      };
    }),

  // UI actions
  setShowNowPlaying: (show) => set({ showNowPlaying: show }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setSelectedPlaylist: (id) => set({ selectedPlaylistId: id }),
}));
