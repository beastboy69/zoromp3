/**
 * Now Playing Component
 * Fullscreen view with album art and controls
 */

import React from 'react';
import { X, Music2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSongs } from '@/hooks/useSongs';
import { useStore } from '@/state/store';
import { PlayerControls } from './PlayerControls';
import { SeekBar } from './SeekBar';
import { VolumeControl } from './VolumeControl';
import { Button } from '../ui/button';
import { useAudioEngine } from '@/hooks/useAudioEngine';
import { useMediaSession } from '@/hooks/useMediaSession';

export const NowPlaying: React.FC = () => {
  const { songs } = useSongs();
  const { queue, queueIndex, showNowPlaying, setShowNowPlaying } = useStore();
  const { bands } = useAudioEngine();
  useMediaSession();
  const currentItem = queue[queueIndex];
  const currentSong = songs.find((s) => s.id === currentItem?.songId);

  if (!showNowPlaying || !currentSong) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: '100%' }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: '100%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        className="fixed inset-0 bg-background z-50 overflow-hidden"
      >
        {/* Background with blur */}
        <div className="absolute inset-0 overflow-hidden">
          {currentSong.coverDataUrl && (
            <motion.div
              initial={{ scale: 1.2, opacity: 0 }}
              animate={{ scale: 1, opacity: 0.3 }}
              transition={{ duration: 0.6 }}
              className="w-full h-full"
            >
              <img
                src={currentSong.coverDataUrl}
                alt=""
                className="w-full h-full object-cover blur-3xl"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/80 to-background" />
            </motion.div>
          )}
        </div>

        {/* Content */}
        <div className="relative h-full flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-4 md:p-6">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowNowPlaying(false)}
            >
              <X className="w-6 h-6" />
            </Button>
            
            <h2 className="text-sm font-medium">Now Playing</h2>
            
            <div className="w-10" /> {/* Spacer */}
          </div>

          {/* Album Art */}
          <div className="flex-1 flex items-center justify-center p-6 md:p-12">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="relative w-full max-w-md aspect-square"
            >
              <div className="absolute inset-0 bg-gradient-primary rounded-2xl blur-2xl opacity-20 animate-pulse-glow" />
              
              <div className="relative w-full h-full bg-card rounded-2xl overflow-hidden shadow-2xl">
                {currentSong.coverDataUrl ? (
                  <img
                    src={currentSong.coverDataUrl}
                    alt={currentSong.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-secondary">
                    <Music2 className="w-24 h-24 text-muted-foreground" />
                  </div>
                )}
                {/* Simple visualizer bars */}
                <div className="absolute bottom-0 left-0 right-0 p-4 flex gap-2 items-end">
                  {bands.map((v, i) => (
                    <div key={i} className="flex-1 bg-primary/40 rounded" style={{ height: `${Math.max(8, v * 120)}px` }} />
                  ))}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Song Info */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="px-6 md:px-12 pb-4 text-center"
          >
            <h1 className="text-2xl md:text-3xl font-bold mb-2 line-clamp-2">
              {currentSong.title}
            </h1>
            <p className="text-lg text-muted-foreground">
              {currentSong.artist || 'Unknown Artist'}
            </p>
            {currentSong.album && (
              <p className="text-sm text-muted-foreground mt-1">
                {currentSong.album}
              </p>
            )}
          </motion.div>

          {/* Controls */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="px-6 md:px-12 pb-6 md:pb-8 space-y-6"
          >
            {/* Seek Bar */}
            <SeekBar />

            {/* Playback Controls */}
            <div className="flex items-center justify-center">
              <PlayerControls />
            </div>

            {/* Volume (desktop only) */}
            <div className="hidden md:flex justify-center">
              <VolumeControl />
            </div>
          </motion.div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
