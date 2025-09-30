/**
 * Player Controls Component
 * Main playback controls (play/pause/prev/next)
 */

import React from 'react';
import { Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Repeat1 } from 'lucide-react';
import { Button } from '../ui/button';
import { useAudioEngine } from '@/hooks/useAudioEngine';
import { motion } from 'framer-motion';

export const PlayerControls: React.FC = () => {
  const {
    isPlaying,
    repeatMode,
    isShuffled,
    play,
    pause,
    next,
    previous,
    setRepeatMode,
    toggleShuffle,
  } = useAudioEngine();

  const handleRepeatToggle = () => {
    const modes: Array<'off' | 'all' | 'one'> = ['off', 'all', 'one'];
    const currentIndex = modes.indexOf(repeatMode);
    const nextMode = modes[(currentIndex + 1) % modes.length];
    setRepeatMode(nextMode);
  };

  return (
    <div className="flex items-center justify-center gap-2">
      {/* Shuffle */}
      <Button
        variant="ghost"
        size="icon"
        onClick={toggleShuffle}
        className={isShuffled ? 'text-primary' : 'text-muted-foreground'}
      >
        <Shuffle className="w-4 h-4" />
      </Button>

      {/* Previous */}
      <Button variant="ghost" size="icon" onClick={previous}>
        <SkipBack className="w-5 h-5" />
      </Button>

      {/* Play/Pause */}
      <motion.div whileTap={{ scale: 0.95 }}>
        <Button
          size="icon"
          onClick={() => (isPlaying ? pause() : play())}
          className="w-12 h-12 rounded-full shadow-glow"
        >
          {isPlaying ? (
            <Pause className="w-6 h-6" />
          ) : (
            <Play className="w-6 h-6 ml-0.5" />
          )}
        </Button>
      </motion.div>

      {/* Next */}
      <Button variant="ghost" size="icon" onClick={next}>
        <SkipForward className="w-5 h-5" />
      </Button>

      {/* Repeat */}
      <Button
        variant="ghost"
        size="icon"
        onClick={handleRepeatToggle}
        className={repeatMode !== 'off' ? 'text-primary' : 'text-muted-foreground'}
      >
        {repeatMode === 'one' ? (
          <Repeat1 className="w-4 h-4" />
        ) : (
          <Repeat className="w-4 h-4" />
        )}
      </Button>
    </div>
  );
};
