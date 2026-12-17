import { Html, Head, Main, NextScript } from 'next/document';
import { fontScript } from '~/utils/font';
import { themeScript } from '~/utils/theme';

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        {/* iPhones otherwise turn numbers like a citation's pages (2832–2838)
            into phone links before React loads, and hydration breaks */}
        <meta name="format-detection" content="telephone=no" />
        {/* an 8-bit atom; the .ico, the same atom drawn smooth, for older browsers */}
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        {/* sets the theme's colors before the first paint, so a refresh
            doesn't flash white while React loads */}
        <script dangerouslySetInnerHTML={{ __html: themeScript() }} />
        {/* and the readable font, if chosen, so the pixel font doesn't flash */}
        <script dangerouslySetInnerHTML={{ __html: fontScript() }} />
      </Head>
      <body className="antialiased">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
