import { useEffect, useRef, useState } from 'react';
import { FileVideo, LoaderCircle } from 'lucide-react';
import StepTitle from './StepTitle.jsx';
import PickStep from './PickStep.jsx';
import TrimTimeline from './TrimTimeline.jsx';
import { FrameControls, FramePreview } from './Frame.jsx';
import ExportStep from './ExportStep.jsx';
import { checkFile } from '../lib/source.js';
import { fetchLink } from '../lib/fetchLink.js';
import { initialTrim } from '../lib/trim.js';
import { exportSticker, getFFmpeg, isFFmpegReady, toPreviewMp4 } from '../lib/ffmpeg.js';

function probeVideo(url) {
  return new Promise((resolve, reject) => {
    const v = document.createElement('video');
    v.preload = 'metadata';
    v.muted = true;
    v.onloadedmetadata = () =>
      Number.isFinite(v.duration) && v.duration > 0 && v.videoWidth
        ? resolve({ duration: v.duration, width: v.videoWidth, height: v.videoHeight })
        : reject(new Error('unplayable'));
    v.onerror = () => reject(new Error('unplayable'));
    v.src = url;
  });
}

const stickerName = (name) =>
  `${name.replace(/\.[^.]+$/, '').replace(/[^\w-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'clip'}-sticker.webp`;

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function ToolCard() {
  const [source, setSource] = useState(null);
  const [status, setStatus] = useState(null); // { kind: 'busy' | 'error', text }
  const [trim, setTrim] = useState({ start: 0, end: 0 });
  const [frame, setFrame] = useState({ mode: 'fill', pos: 0.5, bg: 'transparent' });
  const [result, setResult] = useState(null);
  const [exporting, setExporting] = useState(null);
  const [exportError, setExportError] = useState('');
  const [playing, setPlaying] = useState(false);

  const videoRef = useRef(null);
  const playheadRef = useRef(null);
  const trimTitleRef = useRef(null);
  const trimRef = useRef(trim);
  trimRef.current = trim;
  const scrubbing = useRef(false);
  const wasPlaying = useRef(false);

  const busy = status?.kind === 'busy' || !!exporting;

  // A file dropped just outside the dropzone shouldn't navigate away and lose the work.
  useEffect(() => {
    const stop = (e) => e.dataTransfer?.types?.includes('Files') && e.preventDefault();
    window.addEventListener('dragover', stop);
    window.addEventListener('drop', stop);
    return () => {
      window.removeEventListener('dragover', stop);
      window.removeEventListener('drop', stop);
    };
  }, []);

  useEffect(() => {
    if (source) trimTitleRef.current?.focus();
  }, [source]);

  // Loop playback inside the trim window and move the playhead without re-rendering.
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !source) return;
    let raf;
    const tick = () => {
      const { start, end } = trimRef.current;
      if (!scrubbing.current && (v.currentTime >= end - 0.02 || v.currentTime < start - 0.05)) v.currentTime = start;
      if (playheadRef.current) playheadRef.current.style.left = `${(v.currentTime / source.duration) * 100}%`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [source]);

  const clearResult = () => {
    setResult((r) => {
      if (r) URL.revokeObjectURL(r.url);
      return null;
    });
    setExportError('');
  };

  async function load(blob, name) {
    const { ext, error } = checkFile(blob, name);
    if (error) return setStatus({ kind: 'error', text: error });
    setStatus({ kind: 'busy', text: 'Opening your clip…' });
    try {
      let previewUrl = URL.createObjectURL(blob);
      let meta = await probeVideo(previewUrl).catch(() => null);
      if (!meta) {
        URL.revokeObjectURL(previewUrl);
        setStatus({
          kind: 'busy',
          text: isFFmpegReady()
            ? 'Getting it ready for the preview…'
            : 'Loading the converter (about 30 MB, only the first time)…',
        });
        previewUrl = URL.createObjectURL(await toPreviewMp4(blob, ext));
        meta = await probeVideo(previewUrl);
      }
      clearResult();
      setSource((old) => {
        if (old) URL.revokeObjectURL(old.previewUrl);
        return { blob, name, ext, previewUrl, ...meta };
      });
      setTrim(initialTrim(meta.duration));
      setFrame((f) => ({ ...f, pos: 0.5 }));
      setStatus(null);
      getFFmpeg().catch(() => {}); // warm up so export starts faster
    } catch (e) {
      console.error(e);
      setStatus({
        kind: 'error',
        text: 'We couldn’t read that clip. It may be damaged or in a format we can’t open. Try an MP4 or GIF.',
      });
    }
  }

  async function loadLink(text) {
    setStatus({ kind: 'busy', text: 'Fetching your link…' });
    try {
      const { blob, name } = await fetchLink(text);
      await load(blob, name);
    } catch (e) {
      setStatus({ kind: 'error', text: e.message });
    }
  }

  function reset() {
    clearResult();
    setSource((old) => {
      if (old) URL.revokeObjectURL(old.previewUrl);
      return null;
    });
    setStatus(null);
  }

  const changeTrim = (t) => {
    setTrim(t);
    clearResult();
  };
  const changeFrame = (patch) => {
    setFrame((f) => ({ ...f, ...patch }));
    clearResult();
  };

  const scrub = (t) => {
    const v = videoRef.current;
    if (!scrubbing.current) {
      scrubbing.current = true;
      wasPlaying.current = !v.paused;
      v.pause();
    }
    v.currentTime = t;
  };
  const scrubEnd = () => {
    if (!scrubbing.current) return;
    scrubbing.current = false;
    const v = videoRef.current;
    v.currentTime = trimRef.current.start;
    if (wasPlaying.current) v.play().catch(() => {});
  };
  const togglePlay = () => {
    const v = videoRef.current;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  async function make() {
    clearResult();
    setExporting({ ratio: 0, attempt: 0, loading: !isFFmpegReady() });
    try {
      const blob = await exportSticker({
        blob: source.blob,
        ext: source.ext,
        trim,
        frame,
        onProgress: (ratio, attempt) => setExporting({ ratio, attempt }),
      });
      setResult({ blob, url: URL.createObjectURL(blob), size: blob.size, length: trim.end - trim.start });
    } catch (e) {
      console.error(e);
      setExportError('Something went wrong while making the sticker. Try a shorter trim or another clip.');
    } finally {
      setExporting(null);
    }
  }

  const aspect = source ? source.width / source.height : 1;

  return (
    <div className="surface relative rounded-[24px] border-[2.5px] border-ink bg-paper p-5 pt-7 text-ink shadow-[8px_8px_0_0_rgb(0_0_0/0.3)] sm:p-8 sm:pt-9">
      <span aria-hidden="true" className="tape -top-3 left-8 -rotate-6" />
      <span aria-hidden="true" className="tape tape-sky -top-3 right-8 rotate-[5deg]" />
      <h2 className="sr-only">Make a sticker</h2>

      <StepTitle n={1}>Grab a clip</StepTitle>
      {source ? (
        <div className="mt-3 flex items-center gap-3 rounded-2xl border-2 border-ink/15 bg-paper-2 p-3">
          <FileVideo className="shrink-0 text-stone" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-bold">{source.name}</p>
            <p className="text-sm text-stone">
              {source.duration.toFixed(1)}s · {source.width}×{source.height}
            </p>
          </div>
          <button type="button" className="btn btn-paper px-4 text-sm" onClick={reset} disabled={busy}>
            Change
          </button>
        </div>
      ) : (
        <PickStep busy={busy} onFile={load} onLink={loadLink} />
      )}

      <div aria-live="polite">
        {status?.kind === 'busy' && (
          <p className="mt-4 flex items-center gap-2 font-semibold">
            <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
            {status.text}
          </p>
        )}
        {status?.kind === 'error' && (
          <p role="alert" className="mt-4 rounded-xl bg-pink/15 px-3 py-2 text-sm font-semibold text-[#9c0f46]">
            {status.text}
          </p>
        )}
      </div>

      {source && (
        <>
          <section className="mt-8" aria-labelledby="step-trim">
            <StepTitle ref={trimTitleRef} n={2}>
              <span id="step-trim">Snip</span>
            </StepTitle>
            <FramePreview
              key={source.previewUrl}
              videoRef={videoRef}
              src={source.previewUrl}
              frame={frame}
              aspect={aspect}
              onFrame={changeFrame}
              autoPlay={!reducedMotion()}
              playing={playing}
              onTogglePlay={togglePlay}
              onPlayState={setPlaying}
            />
            <TrimTimeline
              duration={source.duration}
              value={trim}
              onChange={changeTrim}
              onScrub={scrub}
              onScrubEnd={scrubEnd}
              playheadRef={playheadRef}
            />
          </section>

          <section className="mt-8" aria-labelledby="step-frame">
            <StepTitle n={3}>
              <span id="step-frame">Square it</span>
            </StepTitle>
            <FrameControls frame={frame} aspect={aspect} onFrame={changeFrame} />
          </section>

          <section className="mt-8" aria-labelledby="step-export">
            <StepTitle n={4}>
              <span id="step-export">Send it</span>
            </StepTitle>
            <ExportStep
              onMake={make}
              exporting={exporting}
              result={result}
              error={exportError}
              fileName={stickerName(source.name)}
            />
          </section>
        </>
      )}
    </div>
  );
}
