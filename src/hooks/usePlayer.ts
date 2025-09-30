/**
 * Player hook
 * Manages audio playback and synchronizes with store
 */

import { useEffect, useCallback } from 'react';
import { useStore } from '../state/store';
import { audioEngine } from '../services/audioEngine';
import { useSongs } from './useSongs';
import { toast } from 'sonner';

export function usePlayer() {
  const { songs } = useSongs();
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

  const currentSong = songs.find((s) => s.id === player.currentSongId);

  // Load and play song
  const loadAndPlay = useCallback(
    async (songId: string) => {
      const song = songs.find((s) => s.id === songId);
      if (!song) return;

      try {
        setCurrentSong(songId);
        await audioEngine.loadSong(song.blobKey);
        setDuration(audioEngine.getDuration());
        await audioEngine.play();
        setIsPlaying(true);
      } catch (err) {
        console.error('Failed to play song:', err);
        toast.error('Failed to play song');
        setIsPlaying(false);
      }
    },
    [songs, setCurrentSong, setDuration, setIsPlaying]
  );

  // Play/Pause
  const togglePlay = useCallback(async () => {
    if (!player.currentSongId) {
      // Start playing first song in queue
      if (queue.length > 0) {
        await loadAndPlay(queue[0].songId);
      }
      return;
    }

    if (player.isPlaying) {
      audioEngine.pause();
      setIsPlaying(false);
    } else {
      await audioEngine.play();
      setIsPlaying(true);
    }
  }, [player.currentSongId, player.isPlaying, queue, loadAndPlay, setIsPlaying]);

  // Seek
  const seek = useCallback(
    (time: number) => {
      audioEngine.seek(time);
      setCurrentTime(time);
    },
    [setCurrentTime]
  );

  // Volume
  const changeVolume = useCallback(
    (volume: number) => {
      audioEngine.setVolume(volume);
      setVolume(volume);
    },
    [setVolume]
  );

  // Mute
  const toggleMute = useCallback(() => {
    const newMuted = !player.isMuted;
    audioEngine.setMuted(newMuted);
    setMuted(newMuted);
  }, [player.isMuted, setMuted]);

  // Setup audio engine callbacks
  useEffect(() => {
    audioEngine.onTimeUpdate((time) => {
      setCurrentTime(time);
    });

    audioEngine.onEnded(() => {
      if (player.repeatMode === 'one') {
        audioEngine.seek(0);
        audioEngine.play();
      } else {
        playNext();
      }
    });

    audioEngine.onLoaded((duration) => {
      setDuration(duration);
    });

    audioEngine.onError((error) => {
      console.error('Audio engine error:', error);
      toast.error('Playback error');
      setIsPlaying(false);
    });

    return () => {
      audioEngine.destroy();
    };
  }, [setCurrentTime, setDuration, setIsPlaying, playNext, player.repeatMode]);

  // Watch for current song changes
  useEffect(() => {
    if (player.currentSongId && queue[queueIndex]?.songId === player.currentSongId) {
      loadAndPlay(player.currentSongId);
    }
  }, [player.currentSongId, queueIndex, queue, loadAndPlay]);

  return {
    currentSong,
    isPlaying: player.isPlaying,
    currentTime: player.currentTime,
    duration: player.duration,
    volume: player.volume,
    isMuted: player.isMuted,
    repeatMode: player.repeatMode,
    isShuffled: player.isShuffled,
    
    togglePlay,
    seek,
    changeVolume,
    toggleMute,
    setRepeatMode,
    toggleShuffle,
    playNext,
    playPrevious,
    playSong: loadAndPlay,
  };
}
