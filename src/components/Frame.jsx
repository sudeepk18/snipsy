import { useRef } from 'react';
import { Pause, Play } from 'lucide-react';

export const BACKGROUNDS = [
  { value: 'transparent', name: 'See-through' },
  { value: '#FFFDF6', name: 'Cream' },
  { value: '#FFFFFF', name: 'White' },
  { value: '#FF5A9E', name: 'Pink' },
  { value: '#FFD23F', name: 'Yellow' },
  { value: '#4CC3F0', name: 'Blue' },
  { value: '#1F4A3B', name: 'Green' },
  { value: '#1A1714', name: 'Black' },
];

const clamp01 = (v) => Math.min(Math.max(v, 0), 1);

// Square preview that mirrors the export: object-fit/position match the ffmpeg crop and pad.
export function FramePreview({ videoRef, src, frame, aspect, onFrame, autoPlay, playing, onTogglePlay, onPlayState }) {
  const box = useRef(null);
  const canPan = frame.mode === 'fill' && Math.abs(aspect - 1) > 0.01;
  const horizontal = aspect > 1;

  const pan = (e) => {
    if (!canPan || e.button !== 0) return;
    e.preventDefault();
    const overflow = box.current.clientWidth * (Math.max(aspect, 1 / aspect) - 1);
    const p0 = frame.pos;
    const c0 = horizontal ? e.clientX : e.clientY;
    const move = (ev) => onFrame({ pos: clamp01(p0 - ((horizontal ? ev.clientX : ev.clientY) - c0) / overflow) });
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };

  const transparent = frame.mode === 'fit' && frame.bg === 'transparent';

  return (
    <div className="relative mx-auto mt-4 w-full max-w-72">
      <div
        ref={box}
        onPointerDown={pan}
        className={`aspect-square overflow-hidden rounded-2xl border-[2.5px] border-ink shadow-[4px_4px_0_0_var(--color-ink)] ${transparent ? 'checker' : ''} ${canPan ? 'cursor-grab touch-none active:cursor-grabbing' : ''}`}
        style={transparent ? undefined : { background: frame.mode === 'fit' ? frame.bg : '#1A1714' }}
      >
        <video
          ref={videoRef}
          src={src}
          muted
          loop
          playsInline
          autoPlay={autoPlay}
          preload="auto"
          aria-label="Preview of your sticker"
          onPlay={() => onPlayState(true)}
          onPause={() => onPlayState(false)}
          className="pointer-events-none h-full w-full select-none"
          style={{
            objectFit: frame.mode === 'fill' ? 'cover' : 'contain',
            objectPosition: `${frame.pos * 100}% ${frame.pos * 100}%`,
          }}
        />
      </div>
      <button
        type="button"
        onClick={onTogglePlay}
        aria-label={playing ? 'Pause preview' : 'Play preview'}
        className="btn btn-paper absolute -bottom-3 -left-3 h-11 w-11 p-0"
      >
        {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
      </button>
    </div>
  );
}

function Segmented({ legend, name, value, options, onChange }) {
  return (
    <fieldset>
      <legend className="font-bold">{legend}</legend>
      <div className="mt-2 flex w-fit gap-1 rounded-full border-[2.5px] border-ink bg-paper-2 p-1">
        {options.map((o) => (
          <label key={o.value} className="cursor-pointer">
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="peer sr-only"
            />
            <span className="flex min-h-11 items-center rounded-full px-4 font-bold transition-colors peer-checked:bg-ink peer-checked:text-cream peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink">
              {o.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function FrameControls({ frame, aspect, onFrame }) {
  const canPan = frame.mode === 'fill' && Math.abs(aspect - 1) > 0.01;
  return (
    <div className="mt-4 space-y-5">
      <Segmented
        legend="Square it up"
        name="frame-mode"
        value={frame.mode}
        onChange={(mode) => onFrame({ mode })}
        options={[
          { value: 'fill', label: 'Fill' },
          { value: 'fit', label: 'Fit' },
        ]}
      />
      <p className="-mt-3 text-sm text-stone">
        {frame.mode === 'fill' ? 'Fill crops the edges so the clip covers the whole square.' : 'Fit shows the whole clip and fills the gaps with a background.'}
      </p>

      {canPan && (
        <div>
          <label htmlFor="frame-pos" className="font-bold">
            Position {aspect > 1 ? '(left to right)' : '(top to bottom)'}
          </label>
          <input
            id="frame-pos"
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={frame.pos}
            onChange={(e) => onFrame({ pos: Number(e.target.value) })}
            className="mt-1 block h-11 w-full accent-pink"
          />
          <p className="text-sm text-stone">Or drag the clip in the preview.</p>
        </div>
      )}

      {frame.mode === 'fit' && (
        <fieldset>
          <legend className="font-bold">Background</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {BACKGROUNDS.map((b) => (
              <label key={b.value} className="cursor-pointer" title={b.name}>
                <input
                  type="radio"
                  name="frame-bg"
                  value={b.value}
                  checked={frame.bg === b.value}
                  onChange={() => onFrame({ bg: b.value })}
                  className="peer sr-only"
                />
                <span className="sr-only">{b.name}</span>
                <span
                  aria-hidden="true"
                  className={`block h-11 w-11 rounded-full border-[2.5px] border-ink transition-[scale,box-shadow] duration-150 ease-spring peer-checked:scale-110 peer-checked:shadow-[0_0_0_3px_var(--color-paper),0_0_0_5.5px_var(--color-ink)] peer-focus-visible:outline-3 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-ink ${b.value === 'transparent' ? 'checker' : ''}`}
                  style={b.value === 'transparent' ? undefined : { background: b.value }}
                />
              </label>
            ))}
          </div>
        </fieldset>
      )}
    </div>
  );
}
