// Stays within the page padding (right-3 < px-4, right-5 < px-6) so nothing scrolls sideways.
export default function PeelBadge() {
  return (
    <div
      className="pop peel absolute -top-7 -right-3 z-10 h-22 w-22 rotate-12 sm:-right-5"
      style={{ '--d': '300ms' }}
    >
      <span className="peel-face" aria-hidden="true" />
      <span className="absolute inset-0 grid place-items-center pb-1 text-center text-lg leading-[0.9] font-extrabold text-ink">
        <span>
          4s
          <br />
          max
        </span>
      </span>
      <span className="peel-flap" aria-hidden="true" />
    </div>
  );
}
