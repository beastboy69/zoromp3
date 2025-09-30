/**
 * Seek Bar Component
 * Timeline slider with current/total time
 */

import React from 'react';
import { Slider } from '../ui/slider';
import { useAudioEngine } from '@/hooks/useAudioEngine';

export const SeekBar: React.FC = () => {
  const { currentTime, duration, seek } = useAudioEngine();

  const formatTime = (seconds: number) => {
    if (!isFinite(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full space-y-2">
      <Slider
        value={[currentTime]}
        max={duration || 100}
        step={0.1}
        onValueChange={([v]) => seek(v)}
        className="w-full"
      />
      
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{formatTime(currentTime)}</span>
        <span>{formatTime(duration)}</span>
      </div>
    </div>
  );
};
