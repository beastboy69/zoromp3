/**
 * Main Index page - ZOROmp3
 * Sprint 2 & 3: Player, Playlists, Now Playing
 */

import React from 'react';
import { FileUpload } from '../components/FileUpload';
import { LibraryList } from '../components/LibraryList';
import { MiniPlayer } from '../components/Player/MiniPlayer';
import { NowPlaying } from '../components/Player/NowPlaying';
import { Music2 } from 'lucide-react';
import { useSongs } from '../hooks/useSongs';
import { motion } from 'framer-motion';

const Index = () => {
  const { refresh } = useSongs();

  return (
    <div className="min-h-screen bg-gradient-subtle pb-24 md:pb-32">
      {/* Header */}
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10"
      >
        <div className="container mx-auto px-4 md:px-6 py-4">
          <div className="flex items-center gap-3">
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.6 }}
              className="p-2 bg-gradient-primary rounded-lg"
            >
              <Music2 className="w-6 h-6 text-white" />
            </motion.div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                ZOROmp3
              </h1>
              <p className="text-xs text-muted-foreground">
                Offline Music Player
              </p>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="container mx-auto px-4 md:px-6 py-6 md:py-8 space-y-6 md:space-y-8">
        {/* Upload Section */}
        <motion.section
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          <FileUpload onUploadComplete={refresh} />
        </motion.section>

        {/* Library Section */}
        <motion.section
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <LibraryList />
        </motion.section>
      </main>

      {/* Mini Player (bottom dock) */}
      <MiniPlayer />

      {/* Now Playing (fullscreen) */}
      <NowPlaying />
    </div>
  );
};

export default Index;

