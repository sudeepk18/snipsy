import { useMemo, useState } from 'react';
import { CheckCheck, Download, Share2 } from 'lucide-react';
import { formatBytes } from '../lib/source.js';
import { MAX_STICKER_BYTES } from '../lib/sticker.js';

function ChatPreview({ url }) {
  return (
    <figure className="mt-5 overflow-hidden rounded-2xl border-[2.5px] border-ink">
      <div className="flex items-center gap-3 bg-[#008069] px-4 py-2.5 text-white">
        <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-full border-2 border-ink bg-pink font-extrabold text-ink">
          s.
        </span>
        <div>
          <p className="leading-tight font-bold">Group chat</p>
          <p className="text-xs opacity-85">online</p>
        </div>
      </div>
      <div className="space-y-2 bg-[#efeae2] bg-[radial-gradient(rgb(0_0_0/0.06)_1px,transparent_1px)] bg-size-[14px_14px] px-3 py-4 text-[#111b21]">
        <p className="w-fit max-w-[75%] rounded-xl rounded-tl-sm bg-white px-3 py-1.5 text-sm shadow-sm">
          send something funny
          <span className="ml-2 text-[11px] text-[#667781]">12:03</span>
        </p>
        <div className="ml-auto w-40 sm:w-44">
          <img src={url} alt="Your animated sticker" width="512" height="512" className="h-auto w-full" />
          <p className="mt-1 ml-auto flex w-fit items-center gap-1 rounded-full bg-white/85 px-1.5 text-[11px] text-[#667781]">
            12:04 <CheckCheck size={14} className="text-[#53bdeb]" aria-label="Read" />
          </p>
        </div>
      </div>
      <figcaption className="sr-only">Your sticker as it looks in a WhatsApp-style chat</figcaption>
    </figure>
  );
}

export default function ExportStep({ onMake, exporting, result, error, fileName }) {
  const [shareMsg, setShareMsg] = useState('');
  const file = useMemo(() => result && new File([result.blob], fileName, { type: 'image/webp' }), [result, fileName]);
  const canShare = !!file && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] });
  const done = exporting ? Math.round(exporting.ratio * 100) : 0;
  const fits = result && result.size <= MAX_STICKER_BYTES;

  const share = async () => {
    setShareMsg('');
    try {
      await navigator.share({ files: [file] });
    } catch (e) {
      if (e.name !== 'AbortError') setShareMsg('Sharing didn’t work in this browser. Download the file instead.');
    }
  };

  return (
    <div className="mt-4">
      {!result && (
        <>
          <p className="text-sm text-stone">You’ll get a 512×512 animated WebP, the format WhatsApp uses for stickers.</p>
          <button type="button" className="btn btn-pink mt-3 w-full text-lg" onClick={onMake} disabled={!!exporting}>
            {exporting ? 'Making your sticker…' : 'Make my sticker'}
          </button>
        </>
      )}

      {exporting && (
        <div className="mt-4">
          <div className="flex justify-between gap-3 text-sm font-semibold">
            <span>
              {exporting.loading
                ? 'Loading the converter (about 30 MB, only the first time)…'
                : exporting.attempt
                  ? 'Squeezing it under 500 KB…'
                  : 'Cutting out your frames…'}
            </span>
            <span>{done}%</span>
          </div>
          <div
            role="progressbar"
            aria-label="Sticker progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={done}
            className="mt-2 h-4 overflow-hidden rounded-full border-[2.5px] border-ink bg-paper-2"
          >
            <div className="h-full bg-pink transition-[width] duration-200" style={{ width: `${done}%` }} />
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-3 rounded-xl bg-pink/15 px-3 py-2 text-sm font-semibold text-[#9c0f46]">
          {error}
        </p>
      )}

      {result && (
        <>
          <ChatPreview url={result.url} />
          <p className="mt-3 text-sm font-semibold">
            {formatBytes(result.size)} · 512×512 · {result.length.toFixed(1)}s.{' '}
            {fits ? (
              <span className="text-[#1d6b45]">Fits WhatsApp’s 500 KB limit.</span>
            ) : (
              <span className="text-[#9c0f46]">Still over WhatsApp’s 500 KB limit. Trim it shorter and try again.</span>
            )}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <a className="btn btn-pink flex-1" href={result.url} download={fileName}>
              <Download size={18} strokeWidth={2.5} aria-hidden="true" />
              Download
            </a>
            {canShare && (
              <button type="button" className="btn btn-paper flex-1" onClick={share}>
                <Share2 size={18} strokeWidth={2.5} aria-hidden="true" />
                Share
              </button>
            )}
          </div>
          {shareMsg && (
            <p role="alert" className="mt-2 text-sm font-semibold text-[#9c0f46]">
              {shareMsg}
            </p>
          )}
        </>
      )}
    </div>
  );
}
