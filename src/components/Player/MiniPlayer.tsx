/**
 * Mini Player Component
 * Bottom dock player with controls
 */

import React from 'react';
import { Music2, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSongs } from '@/hooks/useSongs';
import { useStore } from '@/state/store';
import { useAudioEngine } from '@/hooks/useAudioEngine';
import { PlayerControls } from './PlayerControls';
import { SeekBar } from './SeekBar';
import { VolumeControl } from './VolumeControl';

export const MiniPlayer: React.FC = () => {
  const { songs } = useSongs();
  const { queue, queueIndex } = useStore();
  const { setShowNowPlaying } = useStore();
  const currentItem = queue[queueIndex];
  const currentSong = songs.find((s) => s.id === currentItem?.songId);

  if (!currentSong) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-lg border-t border-border shadow-2xl z-50"
      >
        {/* Mobile: Compact View */}
        <div className="md:hidden">
          <div className="px-4 py-3">
            <div className="flex items-center gap-3 mb-2">
              {/* Cover */}
              <button
                onClick={() => setShowNowPlaying(true)}
                className="flex-shrink-0 w-12 h-12 bg-secondary rounded-md overflow-hidden"
              >
                {currentSong.coverDataUrl ? (
                  <img
                    src={currentSong.coverDataUrl}
                    alt={currentSong.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Music2 className="w-5 h-5 text-muted-foreground" />
                  </div>
                )}
              </button>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="font-medium truncate">{currentSong.title}</div>
                <div className="text-sm text-muted-foreground truncate">
                  {currentSong.artist || 'Unknown Artist'}
                </div>
              </div>

              {/* Expand Button */}
              <button
                onClick={() => setShowNowPlaying(true)}
                className="flex-shrink-0 p-2 hover:bg-secondary rounded-full"
              >
                <ChevronUp className="w-5 h-5" />
              </button>
            </div>

            {/* Seek Bar (mobile) */}
            <SeekBar />
          </div>

          {/* Controls (mobile) */}
          <div className="px-4 pb-4">
            <PlayerControls />
          </div>
        </div>

        {/* Desktop: Full View */}
        <div className="hidden md:block">
          <div className="container mx-auto px-6 py-4">
            <div className="grid grid-cols-[1fr_2fr_1fr] gap-6 items-center">
              {/* Left: Song Info */}
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex-shrink-0 w-14 h-14 bg-secondary rounded-md overflow-hidden">
                  {currentSong.coverDataUrl ? (
                    <img
                      src={currentSong.coverDataUrl}
                      alt={currentSong.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Music2 className="w-6 h-6 text-muted-foreground" />
                    </div>
                  )}
                </div>

                <div className="min-w-0">
                  <div className="font-medium truncate">{currentSong.title}</div>
                  <div className="text-sm text-muted-foreground truncate">
                    {currentSong.artist || 'Unknown Artist'}
                  </div>
                </div>
              </div>

              {/* Center: Controls + Seek */}
              <div className="flex flex-col gap-2">
                <PlayerControls />
                <SeekBar />
              </div>

              {/* Right: Volume */}
              <div className="flex justify-end">
                <VolumeControl />
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
