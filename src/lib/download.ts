// lib/download.ts - Download blob as file

/**
 * Download a Blob as a file
 */
export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.style.display = 'none';
  
  document.body.appendChild(link);
  link.click();
  
  // Cleanup
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Create and download a file from string content
 */
export function downloadString(content: string, fileName: string, mimeType: string = 'text/plain'): void {
  const blob = new Blob([content], { type: mimeType });
  downloadBlob(blob, fileName);
}

/**
 * Create and download a file from ArrayBuffer
 */
export function downloadArrayBuffer(buffer: ArrayBuffer, fileName: string, mimeType: string): void {
  const blob = new Blob([buffer], { type: mimeType });
  downloadBlob(blob, fileName);
}
