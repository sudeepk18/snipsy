export default function Footer() {
  return (
    <footer className="border-t-2 border-cream/15">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sage sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>peel turns short clips into animated WhatsApp stickers, right in your browser.</p>
        <a
          href="#tool"
          className="inline-flex min-h-11 items-center font-bold text-cream underline decoration-2 underline-offset-4 hover:decoration-pink"
        >
          Back to the tool
        </a>
      </div>
    </footer>
  );
}
