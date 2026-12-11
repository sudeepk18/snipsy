import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';

const LINKS = [
  { href: '#tool', label: 'Animated sticker maker', note: 'You’re here' },
  { href: '#faq', label: 'Good to know' },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const wrap = useRef(null);
  const button = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => !wrap.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 pt-5 sm:px-6">
      <a href="#top" className="flex min-h-11 items-center gap-2.5 rounded-lg" aria-label="peel home">
        <span
          className="tile grid h-10 w-10 place-items-center rounded-xl border-[2.5px] border-ink bg-sun text-xl font-extrabold text-ink shadow-[2px_2px_0_0_var(--color-ink)]"
          style={{ '--tilt': '-9deg' }}
          aria-hidden="true"
        >
          p.
        </span>
        <span className="text-2xl font-extrabold tracking-tight">peel</span>
      </a>

      <div ref={wrap} className="relative">
        <button
          ref={button}
          type="button"
          className="btn btn-outline-light"
          aria-expanded={open}
          aria-controls="tools-menu"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          Tools
        </button>
        {open && (
          <ul
            id="tools-menu"
            className="surface pop absolute right-0 z-40 mt-3 w-64 origin-top-right rounded-2xl border-[2.5px] border-ink bg-paper p-2 text-ink shadow-[4px_4px_0_0_var(--color-ink)]"
          >
            {LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  aria-current={l.note ? 'page' : undefined}
                  className="flex min-h-11 items-center justify-between rounded-xl px-3 py-2 font-semibold hover:bg-paper-2"
                >
                  {l.label}
                  {l.note && <span className="text-xs font-bold text-stone">{l.note}</span>}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </header>
  );
}
