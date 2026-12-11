import { MAX_FILE_BYTES, formatBytes, parseLink, pickXVideoUrl } from './source.js';

// X posts: the public FxTwitter API returns the video URL with CORS enabled.
async function resolveX(id) {
  let res;
  try {
    res = await fetch(`https://api.fxtwitter.com/status/${id}`);
  } catch {
    throw new Error('We couldn’t reach X right now. Check your connection and try again.');
  }
  if (res.status === 404) throw new Error('We couldn’t find that post. It may be private, deleted or age-restricted.');
  if (!res.ok) throw new Error(`X didn’t answer (error ${res.status}). Try again in a minute.`);
  const video = (await res.json()).tweet?.media?.videos?.[0];
  if (!video?.url) throw new Error('That post has no video or GIF in it.');
  return { url: pickXVideoUrl(video), name: `x-${id}.mp4` };
}

export async function fetchLink(text) {
  const parsed = parseLink(text);
  if (parsed.error) throw new Error(parsed.error);

  const { url, name } =
    parsed.kind === 'x'
      ? await resolveX(parsed.id)
      : { url: parsed.url, name: decodeURIComponent(new URL(parsed.url).pathname.split('/').pop() || 'clip') };

  let res;
  try {
    // video.twimg.com answers 403 to requests with a foreign Referer.
    res = await fetch(url, { referrerPolicy: 'no-referrer' });
  } catch {
    throw new Error('That site won’t let other pages download its files. Save the clip to your device and drop it in instead.');
  }
  if (!res.ok) throw new Error(`The link answered with an error (${res.status}). Check that it’s public.`);

  const length = Number(res.headers.get('content-length'));
  if (length > MAX_FILE_BYTES) {
    throw new Error(`That clip is ${formatBytes(length)}. The limit is 20 MB, so try a shorter one.`);
  }
  const blob = await res.blob();
  return { blob, name };
}
