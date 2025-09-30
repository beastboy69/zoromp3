/**
 * Web Worker for SHA-256 hashing
 * Computes hash off main thread to avoid blocking UI
 */

self.addEventListener('message', async (ev: MessageEvent) => {
  const file = ev.data as File;
  
  try {
    const arrayBuffer = await file.arrayBuffer();
    
    // Compute SHA-256 using Web Crypto API
    const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
    
    // Convert to hex string
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
    
    // Send result back
    self.postMessage({ sha256: hashHex, name: file.name });
  } catch (err) {
    self.postMessage({ error: String(err) });
  }
});

export {};
