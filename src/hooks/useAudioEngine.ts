import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { audioEngine } from '@/services/audioEngine';
import { useStore } from '@/state/store';
import type { Song } from '@/types/song';
import { useSongs } from './useSongs';

export type RepeatMode = 'off' | 'one' | 'all';

export function useAudioEngine() {
  const {
    player,
    queue,
    queueIndex,
    setCurrentSong,
    setIsPlaying,
    setCurrentTime,
    setDuration,
    setVolume,
    setMuted,
    setRepeatMode,
    toggleShuffle,
    playNext,
    playPrevious,
  } = useStore();

  const rafRef = useRef<number | null>(null);
  const [bands, setBands] = useState<[number, number, number, number]>([0, 0, 0, 0]);

  const currentSongId = useMemo(() => player.currentSongId, [player.currentSongId]);
  const { songs } = useSongs();

  const loadAndPlay = useCallback(async (song: Song | undefined, crossfadeMs = 200): Promise<void> => {
    if (!song) return;
    try {
      setCurrentSong(song.id);
      // Crossfade: fade down, swap, fade up
      await audioEngine.fadeTo(0.0, crossfadeMs);
      await audioEngine.loadSong(song.blobKey);
      setDuration(audioEngine.getDuration());
      await audioEngine.play();
      await audioEngine.fadeTo(player.volume, crossfadeMs);
      setIsPlaying(true);
    } catch (e) {
      setIsPlaying(false);
    }
  }, [setCurrentSong, setDuration, setIsPlaying, player.volume]);

  const play = useCallback(async () => {
    await audioEngine.play();
    setIsPlaying(true);
  }, [setIsPlaying]);

  const pause = useCallback(() => {
    audioEngine.pause();
    setIsPlaying(false);
  }, [setIsPlaying]);

  const seek = useCallback((time: number) => {
    audioEngine.seek(time);
    setCurrentTime(time);
  }, [setCurrentTime]);

  const next = useCallback(() => {
    playNext();
  }, [playNext]);

  const previous = useCallback(() => {
    playPrevious();
  }, [playPrevious]);

  const changeVolume = useCallback((v: number) => {
    audioEngine.setVolume(v);
    setVolume(v);
  }, [setVolume]);

  const toggleMute = useCallback(() => {
    const newMuted = !player.isMuted;
    audioEngine.setMuted(newMuted);
    setMuted(newMuted);
  }, [player.isMuted, setMuted]);

  useEffect(() => {
    audioEngine.onTimeUpdate((t) => setCurrentTime(t));
    audioEngine.onLoaded((d) => setDuration(d));
    audioEngine.onEnded(() => {
      if (player.repeatMode === 'one') {
        audioEngine.seek(0);
        audioEngine.play();
      } else {
        playNext();
      }
    });
    audioEngine.onError(() => setIsPlaying(false));
    return () => {
      audioEngine.destroy();
    };
  }, [setCurrentTime, setDuration, setIsPlaying, playNext, player.repeatMode]);

  // Auto load current queue item when queueIndex/currentSongId changes
  useEffect(() => {
    const currentQueueItem = queue[queueIndex];
    if (!currentQueueItem) return;
    const song = songs.find((s) => s.id === currentQueueItem.songId);
    if (!song) return;
    if (currentQueueItem.songId !== currentSongId) {
      // Auto-load and crossfade to the selected queue item
      loadAndPlay(song, 180);
    }
  }, [queue, queueIndex, currentSongId, songs, loadAndPlay]);

  // Visualizer update at ~60fps
  useEffect(() => {
    const loop = () => {
      setBands(audioEngine.getAnalyserBands());
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return {
    isPlaying: player.isPlaying,
    currentTime: player.currentTime,
    duration: player.duration,
    volume: player.volume,
    isMuted: player.isMuted,
    repeatMode: player.repeatMode as RepeatMode,
    isShuffled: player.isShuffled,
    queue,
    queueIndex,
    bands,

    play,
    pause,
    seek,
    next,
    previous,
    changeVolume,
    toggleMute,
    toggleShuffle,
    setRepeatMode,
    playSongById: loadAndPlay,
  };
}


