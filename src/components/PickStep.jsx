import { useRef, useState } from 'react';
import { Upload } from 'lucide-react';

const TILES = [
  { label: 'GIF', color: 'bg-sun', tilt: '-14deg', pos: '-translate-x-10 translate-y-1' },
  { label: 'MOV', color: 'bg-sky', tilt: '12deg', pos: 'translate-x-10 translate-y-1' },
  { label: 'MP4', color: 'bg-pink', tilt: '-2deg', pos: '-translate-y-1' },
];

export default function PickStep({ busy, onFile, onLink }) {
  const [over, setOver] = useState(false);
  const [link, setLink] = useState('');
  const [clipError, setClipError] = useState('');
  const depth = useRef(0);
  const input = useRef(null);

  const drop = (e) => {
    e.preventDefault();
    depth.current = 0;
    setOver(false);
    if (busy) return;
    const file = e.dataTransfer.files[0];
    const url = e.dataTransfer.getData('text/uri-list') || e.dataTransfer.getData('text/plain');
    if (file) onFile(file, file.name);
    else if (url) onLink(url.split('\n')[0]);
  };

  const submit = async (e) => {
    e.preventDefault();
    setClipError('');
    let text = link.trim();
    if (!text) {
      try {
        text = (await navigator.clipboard.readText()).trim();
        setLink(text);
      } catch {
        setClipError('We couldn’t read your clipboard. Paste the link into the box instead.');
        return;
      }
      if (!text) return setClipError('Your clipboard is empty. Copy a link first.');
    }
    onLink(text);
  };

  return (
    <>
      <div
        onDragEnter={(e) => {
          e.preventDefault();
          depth.current += 1;
          setOver(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = 'copy';
        }}
        onDragLeave={() => {
          depth.current -= 1;
          if (depth.current <= 0) setOver(false);
        }}
        onDrop={drop}
        className={`dropzone mt-4 flex flex-col items-center rounded-[20px] border-[2.5px] border-dashed px-4 pt-7 pb-6 text-center transition-[background-color,border-color,scale] duration-200 ${
          over ? 'is-over scale-[1.02] border-solid border-pink bg-pink/15' : 'border-ink/45 bg-paper-2'
        }`}
      >
        <div className="relative mb-5 h-20 w-40" aria-hidden="true">
          {TILES.map((t) => (
            <span
              key={t.label}
              className={`tile absolute inset-x-0 mx-auto grid h-16 w-14 place-items-center rounded-xl border-[2.5px] border-ink text-sm font-extrabold shadow-[3px_3px_0_0_var(--color-ink)] ${t.color} ${t.pos}`}
              style={{ '--tilt': t.tilt }}
            >
              {t.label}
            </span>
          ))}
        </div>
        <button
          type="button"
          className="btn btn-pink px-5 text-base sm:px-6 sm:text-lg"
          disabled={busy}
          onClick={() => input.current?.click()}
          aria-describedby="drop-hint"
        >
          <Upload size={20} strokeWidth={2.5} aria-hidden="true" />
          Choose a video or GIF
        </button>
        <input
          ref={input}
          type="file"
          hidden
          accept="video/mp4,video/quicktime,video/webm,image/gif,.mp4,.m4v,.mov,.webm,.gif"
          onChange={(e) => {
            const file = e.target.files[0];
            e.target.value = '';
            if (file) onFile(file, file.name);
          }}
        />
        <p id="drop-hint" className="mt-3 text-sm text-stone">
          {over ? 'Let go to drop it in.' : 'or drop it here. MP4, MOV, WebM or GIF, up to 20 MB.'}
        </p>
      </div>

      <div className="my-5 flex items-center gap-3 text-sm font-bold text-stone">
        <span className="h-0.5 flex-1 rounded bg-ink/15" />
        or
        <span className="h-0.5 flex-1 rounded bg-ink/15" />
      </div>

      <form onSubmit={submit}>
        <label htmlFor="clip-link" className="font-bold">
          Paste a link
        </label>
        <div className="field mt-2 flex items-center gap-2 rounded-full border-[2.5px] border-ink bg-paper py-1 pr-1 pl-5">
          <input
            id="clip-link"
            type="url"
            inputMode="url"
            autoComplete="off"
            spellCheck="false"
            placeholder="https://x.com/…/status/…"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            aria-describedby="link-help"
            className="min-h-11 min-w-0 flex-1 bg-transparent placeholder:text-stone/70"
          />
          <button type="submit" disabled={busy} className="btn btn-paper shrink-0 px-4 shadow-none!">
            Paste
          </button>
        </div>
        <p id="link-help" className="mt-2 text-sm text-stone">
          Works with X (Twitter), Giphy, Tenor and direct file links.
        </p>
        {clipError && (
          <p role="alert" className="mt-2 text-sm font-semibold text-[#b0124f]">
            {clipError}
          </p>
        )}
      </form>
    </>
  );
}
