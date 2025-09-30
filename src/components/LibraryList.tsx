/**
 * LibraryList component
 * Virtualized list of songs with search and filtering
 */

import React, { useRef, useMemo } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useSongs } from '../hooks/useSongs';
import { useStore } from '../state/store';
import { SongRow } from './SongRow';
import { SearchBar } from './SearchBar';
import { Music, Database, RefreshCw, ListPlus } from 'lucide-react';
import { Button } from './ui/button';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { usePlaylists } from '@/hooks/usePlaylists';

export const LibraryList: React.FC = () => {
  const { songs, loading, refresh, seedMockSongs } = useSongs();
  const { player, searchQuery, setQueue } = useStore();
  const parentRef = useRef<HTMLDivElement>(null);
  const { create: createPlaylist, addSongs: addSongsToPlaylist } = usePlaylists();

  // Filter songs based on search
  const filteredSongs = useMemo(() => {
    if (!searchQuery.trim()) return songs;

    const query = searchQuery.toLowerCase();
    return songs.filter(
      (song) =>
        song.title.toLowerCase().includes(query) ||
        song.artist?.toLowerCase().includes(query) ||
        song.album?.toLowerCase().includes(query)
    );
  }, [songs, searchQuery]);

  const virtualizer = useVirtualizer({
    count: filteredSongs.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 72,
    overscan: 10,
  });

  const handleSeed = async () => {
    toast.info('Seeding 10,000 songs...');
    await seedMockSongs(10000);
    toast.success('Seeded 10,000 songs');
  };

  const handlePlayAll = () => {
    setQueue(filteredSongs);
    toast.success(`Added ${filteredSongs.length} songs to queue`);
  };

  const handleAddToPlaylist = async () => {
    if (filteredSongs.length === 0) {
      toast.info('Nothing to add');
      return;
    }
    const name = `Playlist ${new Date().toLocaleString()}`;
    const pl = await createPlaylist(name);
    await addSongsToPlaylist(pl.id, filteredSongs.map(s => s.id));
    toast.success(`Created "${name}" with ${filteredSongs.length} songs`);
  };

  if (loading && songs.length === 0) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center space-y-4">
          <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto" />
          <p className="text-muted-foreground">Loading library...</p>
        </div>
      </div>
    );
  }

  if (songs.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center h-96 space-y-6"
      >
        <div className="p-6 bg-secondary/30 rounded-full">
          <Music className="w-12 h-12 text-muted-foreground" />
        </div>
        <div className="text-center space-y-2">
          <h3 className="text-xl font-semibold">Your library is empty</h3>
          <p className="text-muted-foreground max-w-md">
            Upload your first audio files to get started, or seed test data for development
          </p>
        </div>
        <Button onClick={handleSeed} variant="outline">
          <Database className="w-4 h-4 mr-2" />
          Seed 10k Songs (Dev)
        </Button>
      </motion.div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Your Library</h2>
          <p className="text-sm text-muted-foreground">
            {filteredSongs.length.toLocaleString()} song{filteredSongs.length !== 1 ? 's' : ''}
            {searchQuery && ` (filtered from ${songs.length})`}
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={handlePlayAll} variant="default" size="sm">
            Play All
          </Button>
          <Button onClick={handleAddToPlaylist} variant="outline" size="sm">
            <ListPlus className="w-4 h-4 mr-2" />
            Add to Playlist
          </Button>
          <Button onClick={handleSeed} variant="outline" size="sm">
            <Database className="w-4 h-4 mr-2" />
            Seed 10k
          </Button>
          <Button onClick={refresh} variant="outline" size="sm">
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Search */}
      <SearchBar />

      {/* Virtualized List */}
      <div
        ref={parentRef}
        className="h-[calc(100vh-24rem)] md:h-[calc(100vh-20rem)] overflow-auto bg-card border border-border rounded-lg shadow-card"
      >
        {filteredSongs.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-muted-foreground">No songs found</p>
          </div>
        ) : (
          <div
            style={{
              height: `${virtualizer.getTotalSize()}px`,
              width: '100%',
              position: 'relative',
            }}
          >
            {virtualizer.getVirtualItems().map((virtualItem) => {
              const song = filteredSongs[virtualItem.index];
              if (!song) return null;

              return (
                <div
                  key={song.id}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: `${virtualItem.size}px`,
                    transform: `translateY(${virtualItem.start}px)`,
                  }}
                >
                  <SongRow
                    song={song}
                    isSelected={player.currentSongId === song.id}
                    isPlaying={player.currentSongId === song.id && player.isPlaying}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

