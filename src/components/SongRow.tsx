/**
 * SongRow component
 * Individual song item with play indicator
 */

import React from 'react';
import { Music2, Clock, Play, Pause } from 'lucide-react';
import { Song } from '../types/song';
import { useStore } from '../state/store';
import { useAudioEngine } from '@/hooks/useAudioEngine';
import { useSongs } from '@/hooks/useSongs';
import { motion } from 'framer-motion';

interface SongRowProps {
  song: Song;
  isSelected?: boolean;
  isPlaying?: boolean;
}

export const SongRow: React.FC<SongRowProps> = ({ song, isSelected, isPlaying }) => {
  const { setQueue } = useStore();
  const { play, pause, playSongById, isPlaying: playing } = useAudioEngine();
  const { songs } = useSongs();

  const formatDuration = (seconds?: number) => {
    if (!seconds) return '--:--';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleClick = () => {
    if (isSelected) {
      if (playing) {
        pause();
      } else {
        play();
      }
    } else {
      const songIndex = songs.findIndex((s: Song) => s.id === song.id);
      if (songIndex !== -1) {
        const newQueue = [...songs.slice(songIndex), ...songs.slice(0, songIndex)];
        setQueue(newQueue);
        playSongById(song, 120);
      }
    }
  };

  return (
    <motion.div
      whileHover={{ backgroundColor: 'hsl(var(--secondary) / 0.5)' }}
      className={`
        flex items-center gap-3 p-3 cursor-pointer transition-all group
        ${isSelected ? 'bg-primary/10 border-l-2 border-primary' : ''}
      `}
      onClick={handleClick}
    >
      {/* Play Indicator / Cover Art */}
      <div className="relative w-12 h-12 bg-secondary rounded-md overflow-hidden flex-shrink-0">
        {song.coverDataUrl ? (
          <>
            <img 
              src={song.coverDataUrl} 
              alt={`${song.title} cover`}
              className="w-full h-full object-cover"
            />
            {isSelected && (
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                {isPlaying ? (
                  <Pause className="w-5 h-5 text-white" />
                ) : (
                  <Play className="w-5 h-5 text-white" />
                )}
              </div>
            )}
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            {isSelected && isPlaying ? (
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 1 }}
              >
                <Music2 className="w-5 h-5 text-primary" />
              </motion.div>
            ) : (
              <Music2 className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
            )}
          </div>
        )}
      </div>

      {/* Song Info */}
      <div className="flex-1 min-w-0">
        <div className={`font-medium truncate transition-colors ${
          isSelected ? 'text-primary' : 'group-hover:text-primary'
        }`}>
          {song.title}
        </div>
        <div className="text-sm text-muted-foreground truncate">
          {song.artist || 'Unknown Artist'}
          {song.album && ` • ${song.album}`}
        </div>
      </div>

      {/* Duration */}
      <div className="flex items-center gap-1 text-sm text-muted-foreground flex-shrink-0">
        <Clock className="w-3 h-3" />
        {formatDuration(song.duration)}
      </div>
    </motion.div>
  );
};
