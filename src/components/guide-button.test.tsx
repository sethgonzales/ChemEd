import { Suspense } from 'react';
import { act } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { GuideProvider } from '~/components/guide';
import { DEFAULT_LOOK } from '~/utils/guide-look';
import { saveGuide } from '~/utils/guide-storage';
import GuideButton from './guide-button';

// as in _app: the header sits in a Suspense boundary, which React hydrates
// after the provider has already read the saved Guide
const app = (
  <GuideProvider>
    <Suspense fallback={null}>
      <GuideButton />
    </Suspense>
  </GuideProvider>
);

describe('the Guide’s header button', () => {
  it('hydrates cleanly over the static page, which can’t know the Guide', async () => {
    saveGuide(DEFAULT_LOOK);
    const container = document.createElement('div');
    container.innerHTML = renderToString(app);
    document.body.appendChild(container);
    const onRecoverableError = jest.fn();
    await act(async () => {
      hydrateRoot(container, app, { onRecoverableError });
    });
    expect(onRecoverableError).not.toHaveBeenCalled();
    // and the button still turns up once the page is running
    expect(container.querySelector('button span.sr-only')?.textContent).toBe(
      'Change your Guide',
    );
  });
});
