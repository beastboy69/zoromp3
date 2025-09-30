/**
 * Web Worker for audio metadata parsing using music-metadata-browser
 * Extracts: title, artist, album, duration (sec), and cover data URL
 */

import { parseBuffer } from 'music-metadata-browser';

// Convert Uint8Array to base64 string for data URL
function uint8ToBase64(u8: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < u8.length; i += chunkSize) {
    const chunk = u8.subarray(i, i + chunkSize);
    binary += String.fromCharCode.apply(null, Array.from(chunk) as unknown as number[]);
  }
  // @ts-expect-error atob/btoa available in worker global scope
  return btoa(binary);
}

self.addEventListener('message', async (ev: MessageEvent) => {
  const file = ev.data as File;

  try {
    const buffer = await file.arrayBuffer();
    const metadata = await parseBuffer(new Uint8Array(buffer), { mimeType: file.type, size: file.size });

    const title = metadata.common.title || file.name.replace(/\.[^/.]+$/, '');
    const artist = metadata.common.artist;
    const album = metadata.common.album;
    const duration = metadata.format.duration ? Math.round(metadata.format.duration) : undefined;

    let coverDataUrl: string | null = null;
    const picture = metadata.common.picture?.[0];
    if (picture) {
      const base64 = uint8ToBase64(picture.data);
      coverDataUrl = `data:${picture.format};base64,${base64}`;
    }

    self.postMessage({
      ok: true,
      title,
      artist,
      album,
      duration,
      coverDataUrl,
    });
  } catch (error) {
    self.postMessage({ ok: false, error: String(error) });
  }
});

export {};


