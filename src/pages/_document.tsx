import { Html, Head, Main, NextScript } from 'next/document';
import { fontScript } from '~/utils/font';
import { guideScript } from '~/utils/guide-storage';
import { themeScript } from '~/utils/theme';

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        {/* iPhones otherwise turn numbers like a citation's pages (2832–2838)
            into phone links before React loads, and hydration breaks */}
        <meta name="format-detection" content="telephone=no" />
        {/* sets the theme's colours before the first paint, so a refresh
            doesn't flash white while React loads */}
        <script dangerouslySetInnerHTML={{ __html: themeScript() }} />
        {/* and the readable font, if chosen, so the pixel font doesn't flash */}
        <script dangerouslySetInnerHTML={{ __html: fontScript() }} />
        {/* and, on a first visit, keeps the app covered for the design screen */}
        <script dangerouslySetInnerHTML={{ __html: guideScript() }} />
      </Head>
      <body className="antialiased">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
