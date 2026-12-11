import { useRef } from 'react';
import { MAX_LEN, moveEnd, moveStart, moveWindow } from '../lib/trim.js';

const pct = (t, d) => `${(t / d) * 100}%`;
const sec = (t) => `${t.toFixed(1)}s`;

export default function TrimTimeline({ duration, value, onChange, onScrub, onScrubEnd, playheadRef }) {
  const track = useRef(null);

  const timeAt = (x) => {
    const r = track.current.getBoundingClientRect();
    return Math.min(Math.max((x - r.left) / r.width, 0), 1) * duration;
  };

  const drag = (kind) => (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.focus();
    const v0 = value;
    const t0 = timeAt(e.clientX);
    const compute = (t) =>
      kind === 'start'
        ? moveStart(t, v0, duration)
        : kind === 'end'
          ? moveEnd(t, v0, duration)
          : moveWindow(v0.start + t - t0, v0, duration);
    const move = (ev) => {
      const next = compute(timeAt(ev.clientX));
      onChange(next);
      onScrub(kind === 'end' ? next.end : next.start);
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      onScrubEnd();
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };

  const key = (kind) => (e) => {
    const step = e.shiftKey ? 1 : 0.1;
    const delta = { ArrowLeft: -step, ArrowDown: -step, ArrowRight: step, ArrowUp: step, PageDown: -1, PageUp: 1 }[e.key];
    let t;
    if (delta !== undefined) t = value[kind] + delta;
    else if (e.key === 'Home') t = 0;
    else if (e.key === 'End') t = duration;
    else return;
    e.preventDefault();
    onChange(kind === 'start' ? moveStart(t, value, duration) : moveEnd(t, value, duration));
  };

  const len = value.end - value.start;

  const handle = (kind, label) => (
    <div
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={Number(duration.toFixed(1))}
      aria-valuenow={Number(value[kind].toFixed(1))}
      aria-valuetext={`${value[kind].toFixed(1)} seconds`}
      onPointerDown={drag(kind)}
      onKeyDown={key(kind)}
      className="group absolute inset-y-0 z-10 flex w-11 -translate-x-1/2 cursor-ew-resize touch-none justify-center rounded-lg"
      style={{ left: pct(value[kind], duration) }}
    >
      <span className="my-[-6px] w-3.5 rounded-full border-[2.5px] border-ink bg-paper shadow-[2px_2px_0_0_var(--color-ink)] transition-[scale] duration-150 ease-spring group-hover:scale-x-125 group-active:scale-x-125" />
    </div>
  );

  return (
    <div>
      <div className="mt-4 flex items-baseline justify-between text-sm font-semibold text-stone">
        <span>
          {sec(value.start)} to {sec(value.end)}
        </span>
        <span aria-live="polite" className={len >= MAX_LEN - 0.05 ? 'font-bold text-ink' : ''}>
          {sec(len)} of {MAX_LEN}s max
        </span>
      </div>
      <div
        ref={track}
        className="relative mx-4 mt-3 h-14 rounded-xl border-[2.5px] border-ink bg-paper-2 bg-[repeating-linear-gradient(90deg,transparent_0_11px,rgb(26_23_20/0.08)_11px_13px)]"
      >
        <div
          className="absolute inset-y-0 cursor-grab touch-none border-y-[2.5px] border-ink bg-sun/80 active:cursor-grabbing"
          style={{ left: pct(value.start, duration), width: pct(len, duration) }}
          onPointerDown={drag('window')}
          aria-hidden="true"
        />
        <div
          ref={playheadRef}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-y-1.5 w-0.5 rounded bg-pink"
          style={{ left: pct(value.start, duration) }}
        />
        {handle('start', 'Trim start')}
        {handle('end', 'Trim end')}
      </div>
      <div className="mx-4 mt-1 flex justify-between text-xs text-stone" aria-hidden="true">
        <span>0s</span>
        <span>{sec(duration)}</span>
      </div>
      <p className="mt-2 text-sm text-stone">Drag the handles or the yellow window. Arrow keys nudge by 0.1s.</p>
    </div>
  );
}
