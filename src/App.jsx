import { Smartphone, Sparkles, UserRoundX } from 'lucide-react';
import Header from './components/Header.jsx';
import Faq from './components/Faq.jsx';
import ToolCard from './components/ToolCard.jsx';
import Footer from './components/Footer.jsx';

const BADGES = [
  { label: 'Free, no watermark', icon: Sparkles, color: 'bg-sun', tilt: '-8deg' },
  { label: 'No account', icon: UserRoundX, color: 'bg-pink', tilt: '6deg' },
  { label: 'Made on your device', icon: Smartphone, color: 'bg-sky', tilt: '-4deg' },
];

export default function App() {
  return (
    <div id="top" className="flex min-h-dvh flex-col">
      <a
        href="#tool"
        className="btn btn-paper sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50"
      >
        Skip to the sticker maker
      </a>
      <Header />

      <main className="mx-auto grid w-full max-w-6xl flex-1 gap-x-16 gap-y-10 px-4 pt-6 pb-16 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] lg:grid-rows-[auto_1fr] lg:pt-12">
        <div className="lg:col-start-1">
          <h1 className="text-[clamp(2.75rem,8vw,5rem)] leading-[0.95] font-extrabold tracking-[-0.04em] text-balance text-cream">
            Peel off the best{' '}
            <span className="bg-[linear-gradient(transparent_62%,var(--color-pink)_62%,var(--color-pink)_88%,transparent_88%)] box-decoration-clone">
              four seconds.
            </span>
          </h1>
          <p className="mt-5 max-w-md text-lg leading-snug text-sage">
            Drop in a clip or paste a link. Trim it, frame it, and send it as an animated WhatsApp sticker.
          </p>
        </div>

        <section
          id="tool"
          tabIndex={-1}
          aria-label="Sticker maker"
          className="scroll-mt-6 focus:outline-none lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start"
        >
          <ToolCard />
        </section>

        <div className="lg:col-start-1">
          <ul className="flex flex-wrap gap-3" aria-label="Why peel">
            {BADGES.map(({ label, icon: Icon, color, tilt }, i) => (
              <li
                key={label}
                className="pop flex min-h-11 items-center gap-2.5 rounded-full border-2 border-cream/25 bg-forest/70 py-1.5 pr-4 pl-2 font-semibold"
                style={{ '--d': `${150 + i * 110}ms` }}
              >
                <span
                  className={`tile grid h-7 w-7 place-items-center rounded-md border-2 border-ink text-ink ${color}`}
                  style={{ '--tilt': tilt }}
                  aria-hidden="true"
                >
                  <Icon size={15} strokeWidth={2.5} />
                </span>
                {label}
              </li>
            ))}
          </ul>
          <Faq />
        </div>
      </main>

      <Footer />
    </div>
  );
}
