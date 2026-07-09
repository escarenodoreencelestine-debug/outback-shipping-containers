// Forces a file download (saves to disk) for a URL, preferring a fetched blob
// so the browser saves it rather than opening it in a viewer. Falls back to an
// anchor with the download attribute if fetch is blocked by CORS.
export async function triggerFileDownload(url, filename) {
  if (!url) return;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error('fetch failed');
    const blob = await res.blob();
    const objUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = objUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(objUrl), 1500);
    return;
  } catch { /* fall through to anchor fallback */ }
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  document.body.appendChild(a);
  a.click();
  a.remove();
}