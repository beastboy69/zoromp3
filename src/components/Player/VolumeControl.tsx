/**
 * Volume Control Component
 * Volume slider with mute button
 */

import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { Button } from '../ui/button';
import { Slider } from '../ui/slider';
import { useAudioEngine } from '@/hooks/useAudioEngine';

export const VolumeControl: React.FC = () => {
  const { volume, isMuted, changeVolume, toggleMute } = useAudioEngine();

  return (
    <div className="flex items-center gap-2 min-w-[120px]">
      <Button
        variant="ghost"
        size="icon"
        onClick={toggleMute}
        className="flex-shrink-0"
      >
        {isMuted || volume === 0 ? (
          <VolumeX className="w-4 h-4" />
        ) : (
          <Volume2 className="w-4 h-4" />
        )}
      </Button>
      
      <Slider
        value={[isMuted ? 0 : volume]}
        max={1}
        step={0.01}
        onValueChange={([v]) => changeVolume(v)}
        className="w-24"
      />
    </div>
  );
};
