/**
 * Trigger a browser download of text content.
 * @param {string} filename  Suggested filename.
 * @param {string} text      File content.
 * @param {string} [mime]    MIME type (defaults to text/plain).
 */
export function downloadText(filename, text, mime = 'text/plain') {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
