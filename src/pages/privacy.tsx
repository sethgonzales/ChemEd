import Container from '~/components/container';
import { SITE } from '~/constants';

const link =
  'text-secondary-500 underline hover:text-white focus-visible:outline-2 focus-visible:outline-white';

// the date this policy last changed: update it with the policy
const UPDATED = 'December 16, 2026';

export default function Privacy() {
  return (
    <Container
      backHref="/"
      header="Privacy Policy"
      description={`Last updated ${UPDATED}.`}
      sources={['gaDataCollection', 'gaSafeguarding']}
    >
      <div className="flex max-w-3xl flex-col gap-4 text-sm">
        <section>
          <h3 className="font-semibold">
            No accounts, no personal information
          </h3>
          <p>
            ChemEd has no accounts and no sign-in. It never asks for a name,
            email address or any other personal information, and it shows no
            ads.
          </p>
        </section>
        <section>
          <h3 className="font-semibold">What stays in your browser</h3>
          <p>
            ChemEd remembers a few things in your own browser’s storage, on your
            device: the theme, the font, the sound settings, how you designed
            your Guide, whether it’s hidden and whether it has said hello, your
            Dungeon Quest setup and progress, and your Balloon Riser stars. None
            of it is sent to ChemEd. Clearing this site’s data in your browser
            removes it.
          </p>
        </section>
        <section>
          <h3 className="font-semibold">Google Analytics</h3>
          <p>
            ChemEd uses Google Analytics to count visits, so we can see which
            pages are used. Google Analytics collects the number of visitors,
            statistics about their visits, an approximate location, and the
            browser and device, and it keeps a random ID in a cookie named _ga
            to tell visits apart. Google says it does not log or store IP
            addresses. ChemEd turns off Google signals and ad personalization,
            so this data isn’t used for advertising.
          </p>
          <p className="mt-2">
            You can block or delete the cookie in your browser’s settings, or
            use the{' '}
            <a
              href="https://tools.google.com/dlpage/gaoptout"
              target="_blank"
              rel="noreferrer"
              className={link}
            >
              Google Analytics opt-out add-on
            </a>
            . How Google handles this data is described in{' '}
            <a
              href="https://policies.google.com/privacy"
              target="_blank"
              rel="noreferrer"
              className={link}
            >
              Google’s Privacy Policy
            </a>
            .
          </p>
        </section>
        <section>
          <h3 className="font-semibold">Hosting</h3>
          <p>ChemEd’s pages are served by Google’s Firebase Hosting.</p>
        </section>
        <section>
          <h3 className="font-semibold">Questions</h3>
          <p>
            Email{' '}
            <a href={`mailto:${SITE.contact}`} className={link}>
              {SITE.contact}
            </a>
            .
          </p>
        </section>
      </div>
    </Container>
  );
}
