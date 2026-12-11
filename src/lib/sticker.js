// WhatsApp animated sticker: WebP, 512x512, at most 500 KB.
export const STICKER_SIZE = 512;
export const MAX_STICKER_BYTES = 500 * 1024;

// Tried in order until the file fits under MAX_STICKER_BYTES.
export const ATTEMPTS = [
  { fps: 15, q: 75 },
  { fps: 12, q: 60 },
  { fps: 10, q: 45 },
  { fps: 10, q: 30 },
  { fps: 8, q: 20 },
];

export function stickerFilter({ mode, pos, bg }, fps) {
  const s = STICKER_SIZE;
  const p = pos.toFixed(4);
  const color = bg === 'transparent' ? 'black@0' : `0x${bg.slice(1)}`;
  const shape =
    mode === 'fill'
      ? `scale=${s}:${s}:force_original_aspect_ratio=increase,crop=${s}:${s}:(iw-${s})*${p}:(ih-${s})*${p}`
      : `scale=${s}:${s}:force_original_aspect_ratio=decrease,format=rgba,pad=${s}:${s}:(ow-iw)/2:(oh-ih)/2:color=${color}`;
  return `fps=${fps},${shape},format=yuva420p`;
}

export function stickerArgs(input, { start, end }, frame, { fps, q }, output) {
  return [
    '-i', input,
    '-ss', start.toFixed(3),
    '-t', (end - start).toFixed(3),
    '-an',
    '-vf', stickerFilter(frame, fps),
    '-c:v', 'libwebp_anim',
    '-lossless', '0',
    '-q:v', String(q),
    '-compression_level', '4',
    '-loop', '0',
    output,
  ];
}
