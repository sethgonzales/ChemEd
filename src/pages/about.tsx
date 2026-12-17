import Link from 'next/link';
import Container from '~/components/container';
import { GAMES, SIMULATIONS, SITE } from '~/constants';

const link =
  'text-secondary-500 underline hover:text-white focus-visible:outline-2 focus-visible:outline-white';

const List = ({ pages }: { pages: typeof SIMULATIONS }) => (
  <ul className="mt-1 list-disc pl-5">
    {pages
      .filter((p) => p.ready)
      .map((p) => (
        <li key={p.path}>
          <Link href={p.path} className={link}>
            {p.title}
          </Link>
        </li>
      ))}
  </ul>
);

export default function About() {
  return (
    <Container
      backHref="/"
      header="About ChemEd"
      description="Interactive chemistry simulations for students."
    >
      <div className="flex max-w-3xl flex-col gap-4 text-sm">
        <p>
          ChemEd is a set of free, interactive chemistry simulations for General
          Chemistry and AP Chemistry students. Each one lets students see the
          chemistry happen, try it themselves, and check their work.
        </p>
        <div>
          <h3 className="font-semibold">Featured simulations</h3>
          <List pages={GAMES} />
        </div>
        <div>
          <h3 className="font-semibold">Simulations</h3>
          <List pages={SIMULATIONS} />
        </div>
        <p>
          Every real-world value in ChemEd is checked against a published
          source, and each page lists its sources at the bottom.
        </p>
        <p>
          It works on phones and tablets as well as computers, and by keyboard.
          There are no accounts and no ads: see the{' '}
          <Link href="/privacy" className={link}>
            privacy policy
          </Link>
          .
        </p>
        <p>
          Questions, ideas or a mistake to report? Email{' '}
          <a href={`mailto:${SITE.contact}`} className={link}>
            {SITE.contact}
          </a>
          .
        </p>
      </div>
    </Container>
  );
}
