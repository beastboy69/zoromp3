import { useEffect } from 'react';
import { useAudioEngine } from './useAudioEngine';
import { useSongs } from './useSongs';
import { useStore } from '@/state/store';

export function useMediaSession() {
  const player = useAudioEngine();
  const { songs } = useSongs();
  const { queue, queueIndex } = useStore();

  useEffect(() => {
    if (!('mediaSession' in navigator)) return;

    const currentItem = queue[queueIndex];
    const currentSong = songs.find((s) => s.id === currentItem?.songId);

    if (currentSong) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentSong.title,
        artist: currentSong.artist || undefined,
        album: currentSong.album || undefined,
        artwork: currentSong.coverDataUrl ? [{ src: currentSong.coverDataUrl, sizes: '512x512', type: 'image/png' }] : [],
      });
    }

    navigator.mediaSession.setActionHandler('play', () => player.play());
    navigator.mediaSession.setActionHandler('pause', () => player.pause());
    navigator.mediaSession.setActionHandler('previoustrack', () => player.previous());
    navigator.mediaSession.setActionHandler('nexttrack', () => player.next());
    navigator.mediaSession.setActionHandler('seekto', (details) => {
      if (details.seekTime != null) player.seek(details.seekTime);
    });

    const updatePositionState = () => {
      if ('setPositionState' in navigator.mediaSession) {
        navigator.mediaSession.setPositionState!({
          duration: player.duration,
          playbackRate: 1,
          position: player.currentTime,
        });
      }
    };

    updatePositionState();
    const id = setInterval(updatePositionState, 1000);
    return () => clearInterval(id);
  }, [player.isPlaying, player.currentTime, player.duration, queue, queueIndex, songs, player]);
}


