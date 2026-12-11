export const MAX_FILE_BYTES = 20 * 1024 * 1024;

const TYPE_EXT = {
  'video/mp4': 'mp4',
  'video/quicktime': 'mov',
  'video/webm': 'webm',
  'image/gif': 'gif',
  'video/x-m4v': 'mp4',
};
const EXTS = ['mp4', 'm4v', 'mov', 'webm', 'gif'];

export function formatBytes(n) {
  return n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`;
}

export function fileExt(type, name = '') {
  if (TYPE_EXT[type]) return TYPE_EXT[type];
  const clean = name.toLowerCase().split(/[?#]/)[0];
  return EXTS.find((e) => clean.endsWith(`.${e}`)) ?? null;
}

// Returns { ext } or { error } with a message the user can act on.
export function checkFile({ size, type }, name) {
  const ext = fileExt(type, name);
  if (!ext) {
    const what = type.startsWith('image/') ? 'a still image' : 'a file type we can’t use';
    return { error: `That looks like ${what}. Pick a video or GIF: MP4, MOV, WebM or GIF.` };
  }
  if (size > MAX_FILE_BYTES) {
    return { error: `That clip is ${formatBytes(size)}. The limit is 20 MB, so try a shorter or smaller version.` };
  }
  if (size === 0) return { error: 'That file is empty. Try another one.' };
  return { ext };
}

// Turns pasted text into something we can download from the browser.
export function parseLink(text) {
  let u;
  try {
    u = new URL(text.trim());
  } catch {
    return { error: 'That doesn’t look like a link. It should start with https://' };
  }
  if (!/^https?:$/.test(u.protocol)) return { error: 'Only http and https links work here.' };

  const host = u.hostname.replace(/^(www|mobile)\./, '');

  if (/^(x|twitter|fxtwitter|vxtwitter|fixupx|fixvx)\.com$/.test(host)) {
    const m = u.pathname.match(/\/status(?:es)?\/(\d+)/);
    return m
      ? { kind: 'x', id: m[1] }
      : { error: 'Link to a single post. The address should contain /status/ and a number.' };
  }

  if (host === 'giphy.com' || host.endsWith('.giphy.com')) {
    const m =
      u.pathname.match(/\/media\/(?:v1\.[^/]+\/)?([A-Za-z0-9]+)\//) ||
      u.pathname.match(/^\/([A-Za-z0-9]+)\.(?:gif|mp4|webp)$/) ||
      u.pathname.match(/^\/(?:gifs|stickers|embed)\/(?:[^/]*-)?([A-Za-z0-9]+)\/?$/);
    return m
      ? { kind: 'direct', url: `https://i.giphy.com/${m[1]}.mp4` }
      : { error: 'We couldn’t find a GIF in that Giphy link. Open the GIF itself and copy its address.' };
  }

  if (host === 'tenor.com') {
    return {
      error: 'Tenor page links can’t be opened from the browser. Right-click the GIF, choose “Copy image address” and paste that instead (it starts with media.tenor.com).',
    };
  }

  return { kind: 'direct', url: u.href };
}

// Smallest MP4 that still covers a 512px sticker; avoids pulling 1080p files toward the 20 MB limit.
export function pickXVideoUrl(video) {
  const mp4s = (video.variants ?? [])
    .filter((v) => v.content_type === 'video/mp4' && v.url)
    .sort((a, b) => (a.bitrate ?? 0) - (b.bitrate ?? 0));
  const shortSide = (u) => {
    const m = u.match(/\/(\d+)x(\d+)\//);
    return m ? Math.min(+m[1], +m[2]) : 0;
  };
  return (mp4s.find((v) => shortSide(v.url) >= 512) ?? mp4s.at(-1))?.url ?? video.url;
}
