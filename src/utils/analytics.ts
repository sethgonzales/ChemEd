// Google Analytics 4: the chemed-app web stream (public, in every page's
// source; not a secret)
export const GA_ID = 'G-50LM34LYS7';

/** Only the built site counts visits, so developing doesn't skew the numbers */
export const analyticsOn = (env = process.env.NODE_ENV) => env === 'production';

/** gtag's setup, with Google signals and ad personalization off: usage only */
export const analyticsScript = () => `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}', {
  allow_google_signals: false,
  allow_ad_personalization_signals: false
});`;
