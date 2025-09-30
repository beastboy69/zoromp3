/**
 * Helper wrapper for SHA-256 Web Worker
 * Usage: const sha = await calcHash(file)
 */

export function createShaWorker(): Worker {
  return new Worker(new URL('../workers/shaWorker.ts', import.meta.url), { 
    type: 'module' 
  });
}

export function calcHash(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const worker = createShaWorker();
    
    const timeout = setTimeout(() => {
      worker.terminate();
      reject(new Error('Hash calculation timed out'));
    }, 30_000);

    worker.addEventListener('message', (ev: MessageEvent) => {
      clearTimeout(timeout);
      const data = ev.data;
      
      if (data?.sha256) {
        resolve(data.sha256);
      } else {
        reject(new Error(data?.error || 'Hash worker error'));
      }
      
      worker.terminate();
    });

    worker.addEventListener('error', (err) => {
      clearTimeout(timeout);
      worker.terminate();
      reject(err);
    });

    worker.postMessage(file);
  });
}

/**
 * Metadata parsing via Worker
 */
export function createMetadataWorker(): Worker {
  return new Worker(new URL('../workers/metadataWorker.ts', import.meta.url), {
    type: 'module',
  });
}

export interface ParsedMetadataResult {
  title: string;
  artist?: string;
  album?: string;
  duration?: number;
  coverDataUrl?: string | null;
}

export function parseMetadata(file: File): Promise<ParsedMetadataResult> {
  return new Promise((resolve, reject) => {
    const worker = createMetadataWorker();
    const timeout = setTimeout(() => {
      worker.terminate();
      reject(new Error('Metadata parsing timed out'));
    }, 30_000);

    worker.addEventListener('message', (ev: MessageEvent) => {
      clearTimeout(timeout);
      const data = ev.data as { ok: boolean; error?: string } & ParsedMetadataResult;
      if (data && data.ok) {
        const { title, artist, album, duration, coverDataUrl } = data;
        resolve({ title, artist, album, duration, coverDataUrl });
      } else {
        reject(new Error(data?.error || 'Metadata worker error'));
      }
      worker.terminate();
    });

    worker.addEventListener('error', (err) => {
      clearTimeout(timeout);
      worker.terminate();
      reject(err);
    });

    worker.postMessage(file);
  });
}
