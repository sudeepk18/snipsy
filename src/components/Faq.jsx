import { ChevronDown } from 'lucide-react';

const ITEMS = [
  {
    q: 'Will it show up as a sticker in WhatsApp?',
    a: 'Yes. snipsy exports the format WhatsApp uses for animated stickers: a 512×512 WebP under 500 KB. The surest route is WhatsApp Web or Desktop: drag the file into a chat and it arrives as a sticker you can tap to save. Sharing straight from a phone sends it as a normal image on some devices.',
  },
  {
    q: 'Which links can I paste?',
    a: 'Public posts on X (Twitter), Giphy GIF links, Tenor media links (right-click the GIF and copy the image address) and direct links to MP4, MOV, WebM or GIF files. Some sites block downloads from other pages. If a link fails, save the clip and drop it in.',
  },
  {
    q: 'Does it work on iPhone and Android?',
    a: 'Yes, in current Safari, Chrome, Firefox and Samsung Internet. Converting takes a lot of memory, so on older phones keep clips short. The converter downloads once (about 30 MB) the first time you use it.',
  },
  {
    q: 'Do you keep my clips?',
    a: 'No. There is no server: snipping and converting happen in your browser and your files never leave your device. When you paste a link, your browser downloads the file from that site. For X posts it first asks the public FxTwitter API where the video is.',
  },
];

const NOTES = [
  { color: 'bg-sun', tilt: '-1.5deg', tape: 'tape-sky' },
  { color: 'bg-sky', tilt: '1.2deg', tape: 'tape-pink' },
  { color: 'bg-pink', tilt: '1deg', tape: 'tape-sky' },
  { color: 'bg-paper', tilt: '-1.2deg', tape: '' },
];

export default function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="mx-auto max-w-5xl scroll-mt-6 px-4 pt-20 sm:px-6">
      <h2 id="faq-title" className="text-center text-4xl font-extrabold tracking-tight">
        Questions, answered
      </h2>
      <div className="mt-10 grid items-start gap-6 md:grid-cols-2">
        {ITEMS.map(({ q, a }, i) => {
          const n = NOTES[i % NOTES.length];
          return (
            <details
              key={q}
              className={`note group relative rounded-sm p-1 text-ink shadow-[4px_5px_0_0_rgb(0_0_0/0.3)] ${n.color}`}
              style={{ '--tilt': n.tilt }}
            >
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 rounded-sm px-4 pt-5 pb-4 text-lg font-extrabold">
                <span aria-hidden="true" className={`tape ${n.tape} -top-3 left-1/2 w-20 -translate-x-1/2 -rotate-2`} />
                <h3>{q}</h3>
                <ChevronDown aria-hidden="true" className="chev shrink-0 transition-[rotate] duration-300 ease-spring" size={22} strokeWidth={2.75} />
              </summary>
              <p className="px-4 pb-5 leading-relaxed">{a}</p>
            </details>
          );
        })}
      </div>
    </section>
  );
}
