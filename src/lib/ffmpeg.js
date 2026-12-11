import { FFmpeg } from '@ffmpeg/ffmpeg';
import coreURL from '@ffmpeg/core?url';
import wasmURL from '@ffmpeg/core/wasm?url';
import { ATTEMPTS, MAX_STICKER_BYTES, stickerArgs } from './sticker.js';

let loading;
let ready = false;

export const isFFmpegReady = () => ready;

// Single-threaded core: no SharedArrayBuffer, so no COOP/COEP headers needed.
export function getFFmpeg() {
  if (!loading) {
    loading = (async () => {
      const ff = new FFmpeg();
      await ff.load({ coreURL, wasmURL });
      ready = true;
      return ff;
    })();
    loading.catch(() => {
      loading = undefined;
    });
  }
  return loading;
}

async function run(ff, args, onTime) {
  const onLog = ({ message }) => {
    const m = /time=(\d+):(\d+):([\d.]+)/.exec(message);
    if (m) onTime?.(+m[1] * 3600 + +m[2] * 60 + +m[3]);
  };
  ff.on('log', onLog);
  try {
    const code = await ff.exec(args);
    if (code !== 0) throw new Error(`ffmpeg exited with code ${code}`);
  } finally {
    ff.off('log', onLog);
  }
}

async function withInput(blob, ext, fn) {
  const ff = await getFFmpeg();
  const input = `input.${ext}`;
  await ff.writeFile(input, new Uint8Array(await blob.arrayBuffer()));
  try {
    return await fn(ff, input);
  } finally {
    await ff.deleteFile(input).catch(() => {});
  }
}

async function readOut(ff, name, type) {
  const data = await ff.readFile(name);
  await ff.deleteFile(name).catch(() => {});
  return new Blob([data], { type });
}

// For clips the <video> element can't play (GIF, some MOV codecs).
export function toPreviewMp4(blob, ext) {
  return withInput(blob, ext, async (ff, input) => {
    await run(ff, [
      '-i', input, '-an',
      '-vf', "scale='trunc(min(720,iw)/2)*2':-2,format=yuv420p",
      '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '26',
      '-movflags', '+faststart',
      'preview.mp4',
    ]);
    return readOut(ff, 'preview.mp4', 'video/mp4');
  });
}

// onProgress(ratio 0..1, attempt index). Lowers fps and quality until it fits 500 KB.
export function exportSticker({ blob, ext, trim, frame, onProgress }) {
  const len = trim.end - trim.start;
  return withInput(blob, ext, async (ff, input) => {
    let out;
    for (const [i, attempt] of ATTEMPTS.entries()) {
      onProgress?.(0, i);
      await run(ff, stickerArgs(input, trim, frame, attempt, 'sticker.webp'), (t) =>
        onProgress?.(Math.min(t / len, 1), i),
      );
      out = await readOut(ff, 'sticker.webp', 'image/webp');
      if (out.size <= MAX_STICKER_BYTES) break;
    }
    return out;
  });
}
