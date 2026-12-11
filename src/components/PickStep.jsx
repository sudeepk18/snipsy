import { useRef, useState } from 'react';
import { ClipboardPaste, Film, Upload } from 'lucide-react';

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
        <div className="relative mb-5" aria-hidden="true">
          <span className="tile block rounded-md bg-paper p-2 pb-6 shadow-[4px_4px_0_0_var(--color-ink)] ring-[2.5px] ring-ink" style={{ '--tilt': '-5deg' }}>
            <span className="grid h-16 w-24 place-items-center rounded-sm bg-[repeating-linear-gradient(135deg,var(--color-sky)_0_10px,#6fd0f3_10px_20px)] text-ink">
              <Film size={30} strokeWidth={2.25} />
            </span>
          </span>
          <span className="tile absolute -top-3 -right-8 rounded-md border-2 border-ink bg-sun px-2 py-0.5 text-xs font-extrabold text-ink" style={{ '--tilt': '10deg' }}>
            GIF · MP4 · MOV
          </span>
        </div>
        <button
          type="button"
          className="btn btn-pink px-5 text-base sm:px-6 sm:text-lg"
          disabled={busy}
          onClick={() => input.current?.click()}
          aria-describedby="drop-hint"
        >
          <Upload size={20} strokeWidth={2.5} aria-hidden="true" />
          Pick a video or GIF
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
          {over ? 'Let go to drop it in.' : '…or drag it in. MP4, MOV, WebM or GIF up to 20 MB.'}
        </p>
      </div>

      <div className="my-5 flex items-center gap-3 text-sm font-bold text-stone">
        <span className="h-0.5 flex-1 rounded bg-ink/15" />
        or
        <span className="h-0.5 flex-1 rounded bg-ink/15" />
      </div>

      <form onSubmit={submit}>
        <label htmlFor="clip-link" className="font-bold">
          Got a link?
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
            <ClipboardPaste size={16} strokeWidth={2.5} aria-hidden="true" />
            Paste
          </button>
        </div>
        <p id="link-help" className="mt-2 text-sm text-stone">
          X (Twitter), Giphy, Tenor and direct file links all work.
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
