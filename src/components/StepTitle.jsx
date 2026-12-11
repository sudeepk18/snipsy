export default function StepTitle({ n, children, ref }) {
  return (
    <h3 ref={ref} tabIndex={-1} className="flex items-center gap-3 text-xl font-extrabold tracking-tight focus:outline-none">
      <span
        aria-hidden="true"
        className="tile grid h-9 w-9 place-items-center rounded-xl border-[2.5px] border-ink bg-sun text-base shadow-[2px_2px_0_0_var(--color-ink)]"
        style={{ '--tilt': '-6deg' }}
      >
        {n}
      </span>
      <span>
        <span className="sr-only">Step {n}: </span>
        {children}
      </span>
    </h3>
  );
}
