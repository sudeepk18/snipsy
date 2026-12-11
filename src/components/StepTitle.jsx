export default function StepTitle({ n, children, ref }) {
  return (
    <h3 ref={ref} tabIndex={-1} className="flex items-center gap-3 text-xl font-extrabold tracking-tight">
      <span
        aria-hidden="true"
        className="rounded-md bg-ink px-2 py-0.5 text-sm tracking-widest text-cream tabular-nums"
        style={{ rotate: '-3deg' }}
      >
        0{n}
      </span>
      <span>
        <span className="sr-only">Step {n}: </span>
        {children}
      </span>
      <span aria-hidden="true" className="h-0.5 flex-1 rounded bg-[repeating-linear-gradient(90deg,var(--color-ink)_0_6px,transparent_6px_11px)] opacity-25" />
    </h3>
  );
}
