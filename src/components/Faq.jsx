import { useId, useState } from 'react';
import { Plus } from 'lucide-react';

const ITEMS = [
  {
    q: 'Will it show up as a sticker in WhatsApp?',
    a: 'Yes. peel exports the format WhatsApp uses for animated stickers: a 512×512 WebP under 500 KB. The surest route is WhatsApp Web or Desktop: drag the file into a chat and it arrives as a sticker you can tap to save. Sharing straight from a phone sends it as a normal image on some devices.',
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
    a: 'No. There is no server: trimming and converting happen in your browser and your files never leave your device. When you paste a link, your browser downloads the file from that site. For X posts it first asks the public FxTwitter API where the video is.',
  },
];

function Row({ q, a }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <li className="border-b-2 border-cream/15">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
          className="group flex w-full items-center justify-between gap-4 py-4 text-left text-lg font-bold"
        >
          {q}
          <span
            aria-hidden="true"
            className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border-[2.5px] border-cream transition-[rotate,background-color,color] duration-300 ease-spring group-hover:bg-cream/10 ${
              open ? 'rotate-45 bg-sun text-ink! border-ink' : ''
            }`}
          >
            <Plus size={20} strokeWidth={2.75} />
          </span>
        </button>
      </h3>
      <div
        id={id}
        inert={!open}
        className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
      >
        <p className="overflow-hidden pr-14 text-sage">
          <span className="block pb-5">{a}</span>
        </p>
      </div>
    </li>
  );
}

export default function Faq() {
  return (
    <section id="faq" className="mt-12 scroll-mt-6" aria-labelledby="faq-title">
      <h2 id="faq-title" className="text-3xl font-extrabold tracking-tight">
        Good to know
      </h2>
      <ul className="mt-3 border-t-2 border-cream/15">
        {ITEMS.map((item) => (
          <Row key={item.q} {...item} />
        ))}
      </ul>
    </section>
  );
}
