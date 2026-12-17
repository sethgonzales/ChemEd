import Link from 'next/link';

const link =
  'underline hover:text-white focus-visible:outline-2 focus-visible:outline-white';

/** About and Privacy, small at the bottom of every page */
export default function SiteFooter() {
  return (
    <footer className="mt-10 flex justify-center gap-6 text-xs text-white/70">
      <Link href="/about" className={link}>
        About
      </Link>
      <Link href="/privacy" className={link}>
        Privacy Policy
      </Link>
    </footer>
  );
}
