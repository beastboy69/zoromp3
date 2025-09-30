/**
 * FileUpload component
 * Handles drag-drop and file selection for audio files
 */

import React, { useCallback, useState } from 'react';
import { Upload, Music } from 'lucide-react';
import { calcHash, parseMetadata } from '../services/hashWorker';
import { addSong } from '../services/dexieService';
import { Button } from './ui/button';
import { toast } from 'sonner';

interface FileUploadProps {
  onUploadComplete?: () => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onUploadComplete }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });

  const processFiles = useCallback(async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const audioFiles = Array.from(files).filter(file => 
      file.type.startsWith('audio/')
    );

    if (audioFiles.length === 0) {
      toast.error('No audio files found');
      return;
    }

    setIsProcessing(true);
    setProgress({ current: 0, total: audioFiles.length });

    let successCount = 0;
    let skipCount = 0;

    for (let i = 0; i < audioFiles.length; i++) {
      const file = audioFiles[i];
      
      try {
        setProgress({ current: i + 1, total: audioFiles.length });
        
        // Compute hash in worker
        const sha256 = await calcHash(file);
        // Parse metadata in worker (non-blocking main thread)
        let parsed;
        try {
          parsed = await parseMetadata(file);
        } catch (e) {
          parsed = undefined;
        }
        // Add to database (will dedupe automatically)
        const song = await addSong(file, sha256, parsed);
        
        if (song) {
          successCount++;
        }
      } catch (err) {
        console.error('Failed to process file:', file.name, err);
        skipCount++;
      }
    }

    setIsProcessing(false);
    setProgress({ current: 0, total: 0 });

    if (successCount > 0) {
      toast.success(`Added ${successCount} song${successCount > 1 ? 's' : ''}`);
    }
    if (skipCount > 0) {
      toast.warning(`Skipped ${skipCount} duplicate${skipCount > 1 ? 's' : ''}`);
    }

    onUploadComplete?.();
  }, [onUploadComplete]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    processFiles(e.dataTransfer.files);
  }, [processFiles]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    processFiles(e.target.files);
    e.target.value = ''; // Reset input
  }, [processFiles]);

  return (
    <div
      className={`
        relative border-2 border-dashed rounded-xl p-8 text-center transition-all
        ${isDragging 
          ? 'border-primary bg-primary/5 scale-[1.02]' 
          : 'border-border bg-card hover:border-primary/50 hover:bg-card/80'
        }
        ${isProcessing ? 'pointer-events-none opacity-60' : ''}
      `}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
    >
      <input
        id="file-upload"
        type="file"
        multiple
        accept="audio/*"
        className="hidden"
        onChange={handleFileInput}
        disabled={isProcessing}
      />

      <div className="flex flex-col items-center gap-4">
        <div className="p-4 bg-primary/10 rounded-full">
          {isProcessing ? (
            <Music className="w-8 h-8 text-primary animate-pulse" />
          ) : (
            <Upload className="w-8 h-8 text-primary" />
          )}
        </div>

        {isProcessing ? (
          <div className="space-y-2">
            <p className="text-lg font-medium">Processing files...</p>
            <p className="text-sm text-muted-foreground">
              {progress.current} of {progress.total}
            </p>
            <div className="w-64 h-2 bg-secondary rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-primary transition-all duration-300"
                style={{ width: `${(progress.current / progress.total) * 100}%` }}
              />
            </div>
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">Add Music Files</h3>
              <p className="text-sm text-muted-foreground max-w-md">
                Drag and drop your audio files here, or click to browse
              </p>
            </div>

            <label htmlFor="file-upload">
              <Button asChild className="cursor-pointer">
                <span>
                  <Upload className="w-4 h-4 mr-2" />
                  Select Files
                </span>
              </Button>
            </label>

            <p className="text-xs text-muted-foreground">
              Supports MP3, FLAC, WAV, OGG, and more
            </p>
          </>
        )}
      </div>
    </div>
  );
};
