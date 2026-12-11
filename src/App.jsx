import { HandMetal, Scissors, Send, ShieldCheck, Sparkles, Upload, UserRoundX } from 'lucide-react';
import Faq from './components/Faq.jsx';
import ToolCard from './components/ToolCard.jsx';

const TRUST = [
  { label: 'Free, no watermark', icon: Sparkles, tilt: '-2deg', dot: 'bg-sun' },
  { label: 'No sign-up', icon: UserRoundX, tilt: '1.5deg', dot: 'bg-pink' },
  { label: 'Runs on your device', icon: ShieldCheck, tilt: '-1deg', dot: 'bg-sky' },
];

const HOW = [
  { icon: Upload, color: 'bg-sun', tilt: '-3deg', title: 'Grab a clip', text: 'Upload a video or GIF, or paste a link from X, Giphy or Tenor.' },
  { icon: Scissors, color: 'bg-pink', tilt: '2deg', title: 'Snip & square', text: 'Keep up to four seconds, then crop or fit it into a square.' },
  { icon: Send, color: 'bg-sky', tilt: '-1.5deg', title: 'Send it', text: 'Download the sticker or share it straight to WhatsApp.' },
];

function Logo({ small }) {
  return (
    <span className="flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className={`tile grid place-items-center rounded-xl border-[2.5px] border-ink bg-pink font-extrabold text-ink shadow-[2px_2px_0_0_var(--color-ink)] ${small ? 'h-8 w-8 text-base' : 'h-10 w-10 text-xl'}`}
        style={{ '--tilt': '8deg' }}
      >
        s.
      </span>
      <span className={`font-extrabold tracking-tight ${small ? 'text-xl' : 'text-2xl'}`}>snipsy</span>
    </span>
  );
}

// Decorative stickers around the headline; wide screens only.
function Scatter() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden xl:block">
      <span
        className="tile pointer-events-auto absolute top-6 left-4 grid h-24 w-20 place-items-center rounded-xl border-[2.5px] border-ink bg-sun text-lg font-extrabold text-ink shadow-[4px_4px_0_0_var(--color-ink)]"
        style={{ '--tilt': '-14deg' }}
      >
        GIF
      </span>
      <span
        className="tile pointer-events-auto absolute bottom-2 left-20 rounded-md bg-paper p-2 pb-5 shadow-[4px_4px_0_0_rgb(0_0_0/0.35)]"
        style={{ '--tilt': '7deg' }}
      >
        <span className="grid h-16 w-20 place-items-center rounded bg-sky text-ink">
          <HandMetal size={30} strokeWidth={2.25} />
        </span>
      </span>
      <span className="tile pointer-events-auto absolute top-0 right-6 h-28 w-28" style={{ '--tilt': '12deg' }}>
        <span className="burst absolute inset-0 bg-ink" />
        <span className="burst absolute inset-[4px] grid place-items-center bg-pink text-center text-sm leading-none font-extrabold text-ink">
          4 SEC
          <br />
          MAX
        </span>
      </span>
      <span
        className="tile pointer-events-auto absolute right-16 bottom-6 rounded-lg border-[2.5px] border-ink bg-paper px-4 py-2 font-extrabold text-ink shadow-[4px_4px_0_0_var(--color-ink)]"
        style={{ '--tilt': '-6deg' }}
      >
        <span className="tape tape-sky -top-4 left-1/2 w-16 -translate-x-1/2 rotate-3" />
        512×512 · WebP
      </span>
    </div>
  );
}

export default function App() {
  return (
    <div id="top" className="flex min-h-dvh flex-col">
      <a href="#tool" className="btn btn-paper sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50">
        Skip to the sticker maker
      </a>

      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 pt-5 sm:px-6">
        <a href="#top" className="flex min-h-11 items-center rounded-lg" aria-label="snipsy home">
          <Logo />
        </a>
        <nav aria-label="Main">
          <ul className="flex items-center gap-1 font-semibold text-sage sm:gap-4">
            <li>
              <a href="#how" className="inline-flex min-h-11 items-center rounded-lg px-2 hover:text-cream">
                How it works
              </a>
            </li>
            <li>
              <a href="#faq" className="inline-flex min-h-11 items-center rounded-lg px-2 hover:text-cream">
                FAQ
              </a>
            </li>
          </ul>
        </nav>
      </header>

      <main className="flex-1">
        <section className="relative mx-auto max-w-6xl px-4 pt-10 pb-12 text-center sm:px-6 lg:pt-16 lg:pb-16">
          <Scatter />
          <h1 className="relative mx-auto max-w-3xl text-[clamp(3rem,9vw,5.5rem)] leading-[0.92] font-extrabold tracking-[-0.045em] text-balance">
            <span className="whitespace-nowrap">Snip it.</span> <span className="whitespace-nowrap">Loop it.</span>
            <br />
            <span className="mt-3 inline-block -rotate-2 rounded-2xl border-[3px] border-ink bg-sun px-4 pb-1 text-ink shadow-[5px_5px_0_0_var(--color-ink)]">
              Send it.
            </span>
          </h1>
          <p className="relative mx-auto mt-7 max-w-xl text-lg leading-snug text-sage">
            Turn any short video or GIF into an animated WhatsApp sticker. Keep the best four seconds, square it up, done.
          </p>
          <ul className="relative mt-7 flex flex-wrap justify-center gap-3" aria-label="Why snipsy">
            {TRUST.map(({ label, icon: Icon, tilt, dot }, i) => (
              <li
                key={label}
                className="pop flex min-h-11 items-center gap-2 rounded-md bg-paper px-3.5 py-1.5 font-bold text-ink shadow-[3px_3px_0_0_rgb(0_0_0/0.35)]"
                style={{ rotate: tilt, '--d': `${120 + i * 110}ms` }}
              >
                <span aria-hidden="true" className={`grid h-6 w-6 place-items-center rounded-full ${dot}`}>
                  <Icon size={14} strokeWidth={2.5} />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </section>

        <section id="tool" tabIndex={-1} aria-label="Sticker maker" className="mx-auto w-full max-w-2xl scroll-mt-6 px-4 sm:px-6">
          <ToolCard />
        </section>

        <section id="how" aria-labelledby="how-title" className="mx-auto max-w-5xl scroll-mt-6 px-4 pt-20 sm:px-6">
          <h2 id="how-title" className="text-center text-4xl font-extrabold tracking-tight">
            How it works
          </h2>
          <ol className="mt-10 grid gap-8 sm:grid-cols-3">
            {HOW.map(({ icon: Icon, color, tilt, title, text }, i) => (
              <li key={title} className="tile rounded-md bg-paper p-3 pb-5 text-ink shadow-[5px_5px_0_0_rgb(0_0_0/0.35)]" style={{ '--tilt': tilt }}>
                <div aria-hidden="true" className={`grid aspect-[4/3] place-items-center rounded ${color}`}>
                  <Icon size={44} strokeWidth={2} />
                </div>
                <h3 className="mt-4 text-xl font-extrabold">
                  <span className="text-stone">{i + 1}. </span>
                  {title}
                </h3>
                <p className="mt-1 text-stone">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <Faq />
      </main>

      <footer className="mt-20 border-t-2 border-dashed border-cream/20">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-4 py-8 text-center text-sage sm:px-6">
          <Logo small />
          <p>snipsy makes animated WhatsApp stickers on your device. Nothing gets uploaded.</p>
          <a
            href="#tool"
            className="inline-flex min-h-11 items-center font-bold text-cream underline decoration-2 underline-offset-4 hover:decoration-pink"
          >
            Make a sticker
          </a>
        </div>
      </footer>
    </div>
  );
}
